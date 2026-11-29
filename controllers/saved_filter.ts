import { Notification } from 'database/models/notification';
import { SavedFilter } from 'database/models/saved_filter';
import { User } from 'database/models/user';
import { Request, Response } from 'express';
import asyncHandler from 'middleware/async';
import { Op } from 'sequelize';
import ErrorResponse from 'utils/errorResponse';

/**
 * Get all saved filters for a user
 * @route GET /api/v1/saved-filters
 * @access Private
 */
export const getSavedFilters = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_id, kind } = req.user!;
    const { filter_type = 'potential' } = req.query;

    const whereClause: any = {
      filter_type,
    };

    // HR users can see their own filters, shared filters, and filters shared with them
    if (kind === 'hr') {
      whereClause[Op.or] = [
        { created_by_user_id: user_id }, // Show all filters created by user (original and shared copies)
        { is_shared: true },
        {
          shared_with_user_id: user_id,
          created_by_user_id: { [Op.ne]: user_id }, // Exclude filters created by the user themselves
        },
      ];
    } else {
      // Employees can see their own filters and filters shared with them (but not their own shared filters)
      whereClause[Op.or] = [
        { created_by_user_id: user_id }, // Show all filters created by user (original and shared copies)
        {
          shared_with_user_id: user_id,
          created_by_user_id: { [Op.ne]: user_id }, // Exclude filters created by the user themselves
        },
      ];
    }

    const filters = await SavedFilter.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'created_by_user',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
        {
          model: User,
          as: 'shared_with_user',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
      ],
      order: [
        ['is_shared', 'DESC'],
        ['usage_count', 'DESC'],
        ['created_at', 'DESC'],
      ],
    });

    // For each filter, find all users it was shared with
    const filtersWithSharingInfo = await Promise.all(
      filters.map(async (filter) => {
        const filterData = filter.toJSON();

        // Find all users this filter was shared with
        // For original filters: find all shared copies
        // For shared copies: find the original filter and its shared copies
        let searchName = filter.name;
        const searchType = filter.filter_type;

        // If this is a shared copy, we need to find the original filter name
        if (filter.shared_with_user_id) {
          // Remove "(geteilt)" suffix to get original name
          searchName = filter.name.replace(' (geteilt)', '');
        }

        // Find all shared copies for this filter (both original name and "(geteilt)" name)
        const sharedCopies = await SavedFilter.findAll({
          where: {
            created_by_user_id: filter.created_by_user_id,
            shared_with_user_id: { [Op.ne]: null },
            filter_type: searchType,
            [Op.or]: [
              { name: searchName },
              { name: `${searchName} (geteilt)` },
            ],
          },
          include: [
            {
              model: User,
              as: 'shared_with_user',
              attributes: ['user_id', 'first_name', 'last_name', 'email'],
            },
          ],
        });

        filterData.shared_with_users = sharedCopies.map((copy) => ({
          user_id: copy.shared_with_user?.user_id,
          name: `${copy.shared_with_user?.first_name || ''} ${copy.shared_with_user?.last_name || ''}`.trim(),
          email: copy.shared_with_user?.email || '',
        }));

        return filterData;
      })
    );

    res.status(200).json(filtersWithSharingInfo);
  }
);

/**
 * Get a specific saved filter by ID
 * @route GET /api/v1/saved-filters/:filterId
 * @access Private
 */
export const getSavedFilter = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_id, kind } = req.user!;
    const { filterId } = req.params;

    const filter = await SavedFilter.findByPk(filterId, {
      include: [
        {
          model: User,
          as: 'created_by_user',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
      ],
    });

    if (!filter) {
      throw new ErrorResponse('Filter nicht gefunden', 404);
    }

    // Check if user can access this filter
    if (!filter.canAccess(user_id, kind)) {
      throw new ErrorResponse('Keine Berechtigung für diesen Filter', 403);
    }

    // Increment usage count
    await filter.incrementUsage();

    res.status(200).json({
      success: true,
      data: filter,
    });
  }
);

/**
 * Create a new saved filter
 * @route POST /api/v1/saved-filters
 * @access Private
 */
export const createSavedFilter = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_id, kind } = req.user!;
    const {
      name,
      description,
      filter_data,
      is_shared = false,
      filter_type = 'potential',
    } = req.body;

    console.log('Creating saved filter:', {
      name,
      description,
      filter_type,
      is_shared,
      filter_data,
      user_id,
      kind,
    });

    if (!name || !filter_data) {
      throw new ErrorResponse('Name und Filter-Daten sind erforderlich', 400);
    }

    // Only HR users can create shared filters
    if (is_shared && kind !== 'hr') {
      throw new ErrorResponse(
        'Nur HR-Mitarbeiter können geteilte Filter erstellen',
        403
      );
    }

    const filter = await SavedFilter.create({
      created_by_user_id: user_id,
      name,
      description,
      filter_data,
      is_shared,
      filter_type,
    });

    // Fetch the created filter with user info
    const createdFilter = await SavedFilter.findByPk(filter.filter_id, {
      include: [
        {
          model: User,
          as: 'created_by_user',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
      ],
    });

    res.status(201).json({
      success: true,
      data: createdFilter,
    });
  }
);

/**
 * Update a saved filter
 * @route PUT /api/v1/saved-filters/:filterId
 * @access Private
 */
export const updateSavedFilter = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_id, kind } = req.user!;
    const { filterId } = req.params;
    const { name, description, filter_data, is_shared } = req.body;

    const filter = await SavedFilter.findByPk(filterId);

    if (!filter) {
      throw new ErrorResponse('Filter nicht gefunden', 404);
    }

    // Only the creator can update the filter
    if (filter.created_by_user_id !== user_id) {
      throw new ErrorResponse(
        'Nur der Ersteller kann den Filter bearbeiten',
        403
      );
    }

    // Only HR users can make filters shared
    if (is_shared && kind !== 'hr') {
      throw new ErrorResponse('Nur HR-Mitarbeiter können Filter teilen', 403);
    }

    await filter.update({
      name,
      description,
      filter_data,
      is_shared,
    });

    // Fetch the updated filter with user info
    const updatedFilter = await SavedFilter.findByPk(filterId, {
      include: [
        {
          model: User,
          as: 'created_by_user',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
      ],
    });

    res.status(200).json({
      success: true,
      data: updatedFilter,
    });
  }
);

/**
 * Delete a saved filter
 * @route DELETE /api/v1/saved-filters/:filterId
 * @access Private
 */
export const deleteSavedFilter = asyncHandler(
  async (req: Request, res: Response) => {
    const { user_id } = req.user!;
    const { filterId } = req.params;

    const filter = await SavedFilter.findByPk(filterId);

    if (!filter) {
      throw new ErrorResponse('Filter nicht gefunden', 404);
    }

    // Only the creator can delete the filter
    if (filter.created_by_user_id !== user_id) {
      throw new ErrorResponse('Nur der Ersteller kann den Filter löschen', 403);
    }

    await filter.destroy();

    res.status(200).json({
      success: true,
      message: 'Filter erfolgreich gelöscht',
    });
  }
);

/**
 * Get shared filters (for HR users)
 * @route GET /api/v1/saved-filters/shared
 * @access Private (HR only)
 */
export const getSharedFilters = asyncHandler(
  async (req: Request, res: Response) => {
    const { kind } = req.user!;
    const { filter_type = 'potential' } = req.query;

    // Check if user is HR
    if (kind !== 'hr') {
      throw new ErrorResponse(
        'Nur HR-Mitarbeiter können geteilte Filter anzeigen',
        403
      );
    }

    const filters = await SavedFilter.findAll({
      where: {
        is_shared: true,
        filter_type: filter_type as string,
      },
      include: [
        {
          model: User,
          as: 'created_by_user',
          attributes: ['user_id', 'first_name', 'last_name', 'email'],
        },
      ],
      order: [
        ['usage_count', 'DESC'],
        ['created_at', 'DESC'],
      ],
    });

    res.status(200).json(filters);
  }
);

/**
 * Share a filter with specific users
 * @route POST /api/v1/saved-filters/:filterId/share
 * @access Private
 */
export const shareFilter = asyncHandler(async (req: Request, res: Response) => {
  const { user_id, kind } = req.user!;
  const { filterId } = req.params;
  const { user_ids, message } = req.body;

  if (!user_ids || !Array.isArray(user_ids) || user_ids.length === 0) {
    throw new ErrorResponse('Benutzer-IDs sind erforderlich', 400);
  }

  const filter = await SavedFilter.findByPk(filterId);

  if (!filter) {
    throw new ErrorResponse('Filter nicht gefunden', 404);
  }

  // Only the creator can share the filter
  if (filter.created_by_user_id !== user_id) {
    throw new ErrorResponse('Nur der Ersteller kann den Filter teilen', 403);
  }

  // Filter out the creator from the target users (don't share with yourself)
  const targetUserIds = user_ids.filter((id: number) => id !== user_id);

  if (targetUserIds.length === 0) {
    throw new ErrorResponse(
      'Sie können den Filter nicht mit sich selbst teilen',
      400
    );
  }

  // Verify that all target users exist
  const targetUsers = await User.findAll({
    where: {
      user_id: {
        [Op.in]: targetUserIds,
      },
    },
    attributes: ['user_id', 'first_name', 'last_name', 'email'],
  });

  if (targetUsers.length !== targetUserIds.length) {
    throw new ErrorResponse('Einige Benutzer wurden nicht gefunden', 400);
  }

  // Create shared filter copies for each target user (excluding the creator)
  const sharedFilters = await Promise.all(
    targetUserIds.map(async (targetUserId: number) => {
      return await SavedFilter.create({
        created_by_user_id: user_id,
        shared_with_user_id: targetUserId,
        name: `${filter.name} (geteilt)`,
        description: message || filter.description,
        filter_data: filter.filter_data,
        is_shared: false, // Individual copy, not globally shared
        filter_type: filter.filter_type,
      });
    })
  );

  // Create notifications for each target user
  const notifications = await Promise.all(
    targetUserIds.map(async (targetUserId: number) => {
      const targetUser = targetUsers.find((u) => u.user_id === targetUserId);
      const creator = await User.findByPk(user_id, {
        attributes: ['first_name', 'last_name'],
      });

      // Create notification for all target users
      return await Notification.create({
        user_id: targetUserId,
        type: 'filter_shared',
        title: 'Neuer geteilter Filter',
        message: `${creator?.first_name} ${creator?.last_name} hat den Filter "${filter.name}" mit Ihnen geteilt.`,
        data: {
          filter_id: filter.filter_id,
          shared_filter_id: sharedFilters.find(
            (sf) => sf.shared_with_user_id === targetUserId
          )?.filter_id,
          creator_name: `${creator?.first_name} ${creator?.last_name}`,
          filter_name: filter.name,
          filter_type: filter.filter_type,
          message: message || null,
        },
        target_role: 'hr', // Only show in HR role
      });
    })
  );

  // Filter out null notifications
  const validNotifications = notifications.filter((n) => n !== null);

  res.status(201).json({
    success: true,
    message: `Filter wurde mit ${targetUserIds.length} Benutzern geteilt${validNotifications.length > 0 ? ` (${validNotifications.length} Benachrichtigungen gesendet)` : ''}`,
    data: {
      shared_filters: sharedFilters,
      target_users: targetUsers,
      notifications_sent: validNotifications.length,
    },
  });
});
