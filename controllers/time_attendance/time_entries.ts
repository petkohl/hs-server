import { TimeEntry, User } from 'database/models';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get time entries for a user
 * @route GET /api/v1/time-attendance/time-entries
 * @route GET /api/v1/time-attendance/time-entries/:user_id
 * @access Private (Employee can see own, Manager/HR can see team members)
 */
export const getTimeEntries = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { start_date, end_date } = req.query;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Determine which user's entries to fetch
  const targetUserId = user_id ? parseInt(user_id) : requestingUserId;

  // Check permissions: user can only see own entries unless they are HR or manager
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    // Check if requesting user is manager of target user
    const targetUser = await User.findByPk(targetUserId);
    if (targetUser?.manager_id !== requestingUserId) {
      return next(
        new ErrorResponse(
          'Nicht berechtigt, diese Zeiterfassungen einzusehen',
          403
        )
      );
    }
  }

  const whereClause: any = {
    user_id: targetUserId,
  };

  // Filter by date range
  if (start_date || end_date) {
    whereClause.entry_date = {};
    if (start_date) {
      whereClause.entry_date[Op.gte] = start_date as string;
    }
    if (end_date) {
      whereClause.entry_date[Op.lte] = end_date as string;
    }
  }

  const timeEntries = await TimeEntry.findAll({
    where: whereClause,
    include: [{ model: User, as: 'user' }],
    order: [['entry_date', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: timeEntries.length,
    data: timeEntries,
  });
});

/**
 * Create a new time entry
 * @route POST /api/v1/time-attendance/time-entries
 * @access Private (All authenticated users)
 */
export const createTimeEntry = asyncHandler(async (req, res, next) => {
  const { entry_date, hours_worked, entry_type, absence_type_id, notes } =
    req.body;
  const user_id = req.user!.user_id;

  // Check if entry already exists for this date
  const existingEntry = await TimeEntry.findOne({
    where: {
      user_id,
      entry_date,
    },
  });

  if (existingEntry) {
    return next(
      new ErrorResponse(
        'Für dieses Datum existiert bereits eine Zeiterfassung',
        400
      )
    );
  }

  const timeEntry = await TimeEntry.create({
    user_id,
    entry_date,
    hours_worked,
    entry_type: entry_type || 'work',
    absence_type_id: entry_type === 'absence' ? absence_type_id : null,
    notes,
  });

  res.status(201).json({
    success: true,
    data: timeEntry,
  });
});

/**
 * Update a time entry
 * @route PUT /api/v1/time-attendance/time-entries/:time_entry_id
 * @access Private (Employee can update own, HR can update any)
 */
export const updateTimeEntry = asyncHandler(async (req, res, next) => {
  const { time_entry_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const timeEntry = await TimeEntry.findByPk(parseInt(time_entry_id));

  if (!timeEntry) {
    return next(
      new ErrorResponse(
        `Zeiterfassung mit ID ${time_entry_id} nicht gefunden`,
        404
      )
    );
  }

  // Check permissions: user can only update own entries unless they are HR
  if (
    timeEntry.user_id !== requestingUserId &&
    requestingUser?.kind !== 'hr'
  ) {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, diese Zeiterfassung zu ändern',
        403
      )
    );
  }

  const { entry_date, hours_worked, entry_type, absence_type_id, notes } =
    req.body;

  // Check if entry date is being changed and if new date already has an entry
  if (entry_date && entry_date !== timeEntry.entry_date) {
    const existingEntry = await TimeEntry.findOne({
      where: {
        user_id: timeEntry.user_id,
        entry_date,
        time_entry_id: { [Op.ne]: parseInt(time_entry_id) },
      },
    });

    if (existingEntry) {
      return next(
        new ErrorResponse(
          'Für dieses Datum existiert bereits eine Zeiterfassung',
          400
        )
      );
    }
  }

  await timeEntry.update({
    entry_date: entry_date ?? timeEntry.entry_date,
    hours_worked: hours_worked ?? timeEntry.hours_worked,
    entry_type: entry_type ?? timeEntry.entry_type,
    absence_type_id:
      entry_type === 'absence'
        ? absence_type_id ?? timeEntry.absence_type_id
        : null,
    notes: notes !== undefined ? notes : timeEntry.notes,
  });

  res.status(200).json({
    success: true,
    data: timeEntry,
  });
});

/**
 * Delete a time entry
 * @route DELETE /api/v1/time-attendance/time-entries/:time_entry_id
 * @access Private (Employee can delete own, HR can delete any)
 */
export const deleteTimeEntry = asyncHandler(async (req, res, next) => {
  const { time_entry_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const timeEntry = await TimeEntry.findByPk(parseInt(time_entry_id));

  if (!timeEntry) {
    return next(
      new ErrorResponse(
        `Zeiterfassung mit ID ${time_entry_id} nicht gefunden`,
        404
      )
    );
  }

  // Check permissions: user can only delete own entries unless they are HR
  if (
    timeEntry.user_id !== requestingUserId &&
    requestingUser?.kind !== 'hr'
  ) {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, diese Zeiterfassung zu löschen',
        403
      )
    );
  }

  await timeEntry.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});

