import {
  AbsenceRequest,
  AbsenceRequestDate,
  AbsenceType,
  Notification,
  TimeEntry,
  User,
} from 'database/models';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Helper function to calculate days between dates (excluding weekends)
 */
function calculateWorkingDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  let count = 0;
  const current = new Date(start);

  while (current <= end) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      // Not Sunday (0) or Saturday (6)
      count++;
    }
    current.setDate(current.getDate() + 1);
  }

  return count;
}

/**
 * Helper function to generate dates array between start and end date
 */
function generateDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  const current = new Date(start);

  while (current <= end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

/**
 * Get absence requests for a user
 * @route GET /api/v1/time-attendance/absence-requests
 * @route GET /api/v1/time-attendance/absence-requests/:user_id
 * @access Private (Employee can see own, Manager/HR can see team members)
 */
export const getAbsenceRequests = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { status } = req.query;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Determine which user's requests to fetch
  const targetUserId = user_id ? parseInt(user_id) : requestingUserId;

  // Check permissions: user can only see own requests unless they are HR or manager
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    const targetUser = await User.findByPk(targetUserId);
    if (targetUser?.manager_id !== requestingUserId) {
      return next(
        new ErrorResponse(
          'Nicht berechtigt, diese Anträge einzusehen',
          403
        )
      );
    }
  }

  const whereClause: any = {
    user_id: targetUserId,
  };

  if (status) {
    whereClause.status = status as string;
  }

  const absenceRequests = await AbsenceRequest.findAll({
    where: whereClause,
    include: [
      { model: User, as: 'user' },
      { model: AbsenceType, as: 'absence_type' },
      { model: User, as: 'manager' },
      { model: AbsenceRequestDate, as: 'dates' },
    ],
    order: [['created_at', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: absenceRequests.length,
    data: absenceRequests,
  });
});

/**
 * Get pending requests for manager approval
 * @route GET /api/v1/time-attendance/absence-requests/pending-manager
 * @access Private (Manager)
 */
export const getPendingManagerRequests = asyncHandler(
  async (req, res, next) => {
    const requestingUserId = req.user!.user_id;

    // Get all users where requesting user is manager
    const teamMembers = await User.findAll({
      where: { manager_id: requestingUserId },
      attributes: ['user_id'],
    });

    const teamMemberIds = teamMembers.map((u) => u.user_id);

    if (teamMemberIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    const absenceRequests = await AbsenceRequest.findAll({
      where: {
        user_id: { [Op.in]: teamMemberIds },
        status: 'pending_manager',
      },
      include: [
        { model: User, as: 'user' },
        { model: AbsenceType, as: 'absence_type' },
        { model: AbsenceRequestDate, as: 'dates' },
      ],
      order: [['created_at', 'ASC']],
    });

    res.status(200).json({
      success: true,
      count: absenceRequests.length,
      data: absenceRequests,
    });
  }
);

/**
 * Get all absence requests for HR (all employees)
 * @route GET /api/v1/time-attendance/absence-requests/all
 * @access Private (HR)
 */
export const getAllAbsenceRequestsForHR = asyncHandler(async (req, res, next) => {
  const requestingUser = await User.findByPk(req.user!.user_id);

  if (requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nur HR kann diese Anfrage durchführen', 403)
    );
  }

  // Get all absence requests
  const absenceRequests = await AbsenceRequest.findAll({
    where: {
      status: {
        [Op.in]: ['pending', 'approved', 'rejected'],
      },
    },
    include: [
      { model: User, as: 'user' },
      { model: AbsenceType, as: 'absence_type' },
      { model: User, as: 'manager' },
      { model: AbsenceRequestDate, as: 'dates' },
    ],
    order: [['created_at', 'DESC']],
  });

  console.log('[HR] Loaded absence requests:', absenceRequests.length);

  res.status(200).json({
    success: true,
    count: absenceRequests.length,
    data: absenceRequests,
  });
});

/**
 * Get pending requests for HR approval
 * @route GET /api/v1/time-attendance/absence-requests/pending-hr
 * @access Private (HR)
 */
export const getPendingHRRequests = asyncHandler(async (req, res, next) => {
  const requestingUser = await User.findByPk(req.user!.user_id);

  if (requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nur HR kann diese Anfrage durchführen', 403)
    );
  }

  const absenceRequests = await AbsenceRequest.findAll({
    where: {
      status: 'pending',
    },
    include: [
      { model: User, as: 'user' },
      { model: AbsenceType, as: 'absence_type' },
      { model: User, as: 'manager' },
      { model: AbsenceRequestDate, as: 'dates' },
    ],
    order: [['created_at', 'ASC']],
  });

  res.status(200).json({
    success: true,
    count: absenceRequests.length,
    data: absenceRequests,
  });
});

/**
 * Get single absence request by ID
 * @route GET /api/v1/time-attendance/absence-requests/:absence_request_id
 * @access Private
 */
export const getAbsenceRequest = asyncHandler(async (req, res, next) => {
  const { absence_request_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const absenceRequest = await AbsenceRequest.findByPk(
    parseInt(absence_request_id),
    {
      include: [
        { model: User, as: 'user' },
        { model: AbsenceType, as: 'absence_type' },
        { model: User, as: 'manager' },
        { model: User, as: 'approved_by' },
        { model: AbsenceRequestDate, as: 'dates' },
      ],
    }
  );

  if (!absenceRequest) {
    return next(
      new ErrorResponse(
        `Abwesenheitsantrag mit ID ${absence_request_id} nicht gefunden`,
        404
      )
    );
  }

  // Check permissions
  if (
    absenceRequest.user_id !== requestingUserId &&
    requestingUser?.kind !== 'hr' &&
    absenceRequest.manager_id !== requestingUserId
  ) {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, diesen Antrag einzusehen',
        403
      )
    );
  }

  res.status(200).json({
    success: true,
    data: absenceRequest,
  });
});

/**
 * Create a new absence request
 * @route POST /api/v1/time-attendance/absence-requests
 * @access Private (All authenticated users)
 */
export const createAbsenceRequest = asyncHandler(async (req, res, next) => {
  const { absence_type_id, start_date, end_date, reason } = req.body;
  const user_id = req.user!.user_id;

  // Validate dates
  if (new Date(start_date) > new Date(end_date)) {
    return next(
      new ErrorResponse('Startdatum muss vor Enddatum liegen', 400)
    );
  }

  // Get absence type
  const absenceType = await AbsenceType.findByPk(parseInt(absence_type_id));
  if (!absenceType) {
    return next(
      new ErrorResponse('Abwesenheitstyp nicht gefunden', 404)
    );
  }

  // Calculate days count
  const daysCount = calculateWorkingDays(start_date, end_date);

  // Get user's manager
  const user = await User.findByPk(user_id);
  const managerId = user?.manager_id || null;

  // Create absence request
  const absenceRequest = await AbsenceRequest.create({
    user_id,
    absence_type_id: parseInt(absence_type_id),
    start_date,
    end_date,
    days_count: daysCount,
    reason,
    status: 'pending',
    manager_id: managerId,
  });

  // Create date entries
  const dates = generateDateRange(start_date, end_date);
  const weeklyHours = 8; // Default, should come from settings
  const hoursPerDay = weeklyHours;

  await AbsenceRequestDate.bulkCreate(
    dates.map((date) => ({
      absence_request_id: absenceRequest.absence_request_id,
      date,
      hours: hoursPerDay,
    }))
  );

  // Reload with associations
  await absenceRequest.reload({
    include: [
      { model: User, as: 'user' },
      { model: AbsenceType, as: 'absence_type' },
      { model: AbsenceRequestDate, as: 'dates' },
    ],
  });

  res.status(201).json({
    success: true,
    data: absenceRequest,
  });
});

/**
 * Update an absence request (only if status is draft)
 * @route PUT /api/v1/time-attendance/absence-requests/:absence_request_id
 * @access Private (Employee can update own draft requests)
 */
export const updateAbsenceRequest = asyncHandler(async (req, res, next) => {
  const { absence_request_id } = req.params;
  const { absence_type_id, start_date, end_date, reason } = req.body;
  const requestingUserId = req.user!.user_id;

  const absenceRequest = await AbsenceRequest.findByPk(
    parseInt(absence_request_id)
  );

  if (!absenceRequest) {
    return next(
      new ErrorResponse(
        `Abwesenheitsantrag mit ID ${absence_request_id} nicht gefunden`,
        404
      )
    );
  }

  // Check permissions: only owner can update
  if (absenceRequest.user_id !== requestingUserId) {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, diesen Antrag zu ändern',
        403
      )
    );
  }

  // Can only update if status is draft
  if (absenceRequest.status !== 'draft') {
    return next(
      new ErrorResponse(
        'Antrag kann nur im Entwurfsstatus geändert werden',
        400
      )
    );
  }

  // Validate dates if provided
  const finalStartDate = start_date || absenceRequest.start_date;
  const finalEndDate = end_date || absenceRequest.end_date;

  if (new Date(finalStartDate) > new Date(finalEndDate)) {
    return next(
      new ErrorResponse('Startdatum muss vor Enddatum liegen', 400)
    );
  }

  // Recalculate days if dates changed
  let daysCount = absenceRequest.days_count;
  if (start_date || end_date) {
    daysCount = calculateWorkingDays(finalStartDate, finalEndDate);
  }

  // Update absence request
  await absenceRequest.update({
    absence_type_id: absence_type_id
      ? parseInt(absence_type_id)
      : absenceRequest.absence_type_id,
    start_date: finalStartDate,
    end_date: finalEndDate,
    days_count: daysCount,
    reason: reason !== undefined ? reason : absenceRequest.reason,
  });

  // Update date entries if dates changed
  if (start_date || end_date) {
    // Delete old dates
    await AbsenceRequestDate.destroy({
      where: { absence_request_id: absenceRequest.absence_request_id },
    });

    // Create new dates
    const dates = generateDateRange(finalStartDate, finalEndDate);
    const weeklyHours = 8; // Default, should come from settings
    const hoursPerDay = weeklyHours;

    await AbsenceRequestDate.bulkCreate(
      dates.map((date) => ({
        absence_request_id: absenceRequest.absence_request_id,
        date,
        hours: hoursPerDay,
      }))
    );
  }

  // Reload with associations
  await absenceRequest.reload({
    include: [
      { model: User, as: 'user' },
      { model: AbsenceType, as: 'absence_type' },
      { model: AbsenceRequestDate, as: 'dates' },
    ],
  });

  res.status(200).json({
    success: true,
    data: absenceRequest,
  });
});

/**
 * Submit an absence request for approval
 * @route POST /api/v1/time-attendance/absence-requests/:absence_request_id/submit
 * @access Private (Employee can submit own draft requests)
 */
export const submitAbsenceRequest = asyncHandler(async (req, res, next) => {
  const { absence_request_id } = req.params;
  const requestingUserId = req.user!.user_id;

  const absenceRequest = await AbsenceRequest.findByPk(
    parseInt(absence_request_id),
    {
      include: [
        { model: AbsenceType, as: 'absence_type' },
        { model: User, as: 'user' },
        { model: User, as: 'manager' },
      ],
    }
  );

  if (!absenceRequest) {
    return next(
      new ErrorResponse(
        `Abwesenheitsantrag mit ID ${absence_request_id} nicht gefunden`,
        404
      )
    );
  }

  // Check permissions: only owner can submit
  if (absenceRequest.user_id !== requestingUserId) {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, diesen Antrag einzureichen',
        403
      )
    );
  }

  // Can only submit if status is draft
  if (absenceRequest.status !== 'draft') {
    return next(
      new ErrorResponse(
        'Antrag kann nur im Entwurfsstatus eingereicht werden',
        400
      )
    );
  }

  // Determine next status based on absence type requirements
  let nextStatus: 'pending_manager' | 'pending_hr' | 'approved' = 'approved';

  if (absenceRequest.absence_type.requires_manager_approval) {
    nextStatus = 'pending_manager';
  } else if (absenceRequest.absence_type.requires_hr_approval) {
    nextStatus = 'pending_hr';
  }

  await absenceRequest.update({
    status: nextStatus,
  });

  // Send notifications
  setImmediate(async () => {
    try {
      if (nextStatus === 'pending_manager' && absenceRequest.manager_id) {
        await Notification.create({
          user_id: absenceRequest.manager_id,
          type: 'time_attendance_request_submitted',
          title: 'Neuer Abwesenheitsantrag',
          message: `${absenceRequest.user.first_name} ${absenceRequest.user.last_name} hat einen Abwesenheitsantrag eingereicht.`,
          target_role: 'employee',
          data: {
            absence_request_id: absenceRequest.absence_request_id,
            user_id: absenceRequest.user_id,
          },
          is_read: false,
        });
      } else if (nextStatus === 'pending_hr') {
        // Notify HR users (simplified - should notify all HR users)
        // This would need to be enhanced to notify all HR users
      }
    } catch (error) {
      console.error(
        '[ABSENCE REQUEST] Failed to send notification:',
        error
      );
    }
  });

  res.status(200).json({
    success: true,
    data: absenceRequest,
  });
});

/**
 * Approve absence request (Manager)
 * @route POST /api/v1/time-attendance/absence-requests/:absence_request_id/approve-manager
 * @access Private (Manager)
 */
export const approveManager = asyncHandler(async (req, res, next) => {
  const { absence_request_id } = req.params;
  const requestingUserId = req.user!.user_id;

  const absenceRequest = await AbsenceRequest.findByPk(
    parseInt(absence_request_id),
    {
      include: [
        { model: AbsenceType, as: 'absence_type' },
        { model: User, as: 'user' },
      ],
    }
  );

  if (!absenceRequest) {
    return next(
      new ErrorResponse(
        `Abwesenheitsantrag mit ID ${absence_request_id} nicht gefunden`,
        404
      )
    );
  }

  // Check if requesting user is the manager
  if (absenceRequest.manager_id !== requestingUserId) {
    return next(
      new ErrorResponse(
        'Nur der zuständige Manager kann diesen Antrag genehmigen',
        403
      )
    );
  }

  // Can only approve if status is pending_manager
  if (absenceRequest.status !== 'pending_manager') {
    return next(
      new ErrorResponse(
        `Antrag kann nur im Status 'pending_manager' genehmigt werden`,
        400
      )
    );
  }

  // Determine next status
  let nextStatus: 'pending_hr' | 'approved' = 'approved';
  if (absenceRequest.absence_type.requires_hr_approval) {
    nextStatus = 'pending_hr';
  }

  await absenceRequest.update({
    status: nextStatus,
    manager_approved_at: new Date(),
  });

  // Send notifications
  setImmediate(async () => {
    try {
      await Notification.create({
        user_id: absenceRequest.user_id,
        type: 'time_attendance_request_manager_approved',
        title: 'Abwesenheitsantrag genehmigt',
        message: 'Ihr Abwesenheitsantrag wurde von Ihrem Manager genehmigt.',
        target_role: 'employee',
        data: {
          absence_request_id: absenceRequest.absence_request_id,
        },
        is_read: false,
      });

      if (nextStatus === 'pending_hr') {
        // Notify HR users
      }
    } catch (error) {
      console.error(
        '[ABSENCE REQUEST] Failed to send notification:',
        error
      );
    }
  });

  res.status(200).json({
    success: true,
    data: absenceRequest,
  });
});

/**
 * Reject absence request (Manager)
 * @route POST /api/v1/time-attendance/absence-requests/:absence_request_id/reject-manager
 * @access Private (Manager)
 */
export const rejectManager = asyncHandler(async (req, res, next) => {
  const { absence_request_id } = req.params;
  const { rejection_reason } = req.body;
  const requestingUserId = req.user!.user_id;

  const absenceRequest = await AbsenceRequest.findByPk(
    parseInt(absence_request_id),
    {
      include: [{ model: User, as: 'user' }],
    }
  );

  if (!absenceRequest) {
    return next(
      new ErrorResponse(
        `Abwesenheitsantrag mit ID ${absence_request_id} nicht gefunden`,
        404
      )
    );
  }

  // Check if requesting user is the manager
  if (absenceRequest.manager_id !== requestingUserId) {
    return next(
      new ErrorResponse(
        'Nur der zuständige Manager kann diesen Antrag ablehnen',
        403
      )
    );
  }

  // Can only reject if status is pending_manager
  if (absenceRequest.status !== 'pending_manager') {
    return next(
      new ErrorResponse(
        `Antrag kann nur im Status 'pending_manager' abgelehnt werden`,
        400
      )
    );
  }

  await absenceRequest.update({
    status: 'rejected',
    manager_rejected_at: new Date(),
    manager_rejection_reason: rejection_reason,
  });

  // Send notification
  setImmediate(async () => {
    try {
      await Notification.create({
        user_id: absenceRequest.user_id,
        type: 'time_attendance_request_manager_rejected',
        title: 'Abwesenheitsantrag abgelehnt',
        message: `Ihr Abwesenheitsantrag wurde von Ihrem Manager abgelehnt.${rejection_reason ? ` Grund: ${rejection_reason}` : ''}`,
        target_role: 'employee',
        data: {
          absence_request_id: absenceRequest.absence_request_id,
          rejection_reason,
        },
        is_read: false,
      });
    } catch (error) {
      console.error(
        '[ABSENCE REQUEST] Failed to send notification:',
        error
      );
    }
  });

  res.status(200).json({
    success: true,
    data: absenceRequest,
  });
});

/**
 * Approve absence request (HR)
 * @route POST /api/v1/time-attendance/absence-requests/:absence_request_id/approve-hr
 * @access Private (HR)
 */
export const approveHR = asyncHandler(async (req, res, next) => {
  const { absence_request_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  if (requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nur HR kann diesen Antrag genehmigen', 403)
    );
  }

  const absenceRequest = await AbsenceRequest.findByPk(
    parseInt(absence_request_id),
    {
      include: [
        { model: AbsenceType, as: 'absence_type' },
        { model: User, as: 'user' },
        { model: AbsenceRequestDate, as: 'dates' },
      ],
    }
  );

  if (!absenceRequest) {
    return next(
      new ErrorResponse(
        `Abwesenheitsantrag mit ID ${absence_request_id} nicht gefunden`,
        404
      )
    );
  }

  // Can only approve if status is pending
  if (absenceRequest.status !== 'pending') {
    return next(
      new ErrorResponse(
        `Antrag kann nur im Status 'pending' genehmigt werden`,
        400
      )
    );
  }

  await absenceRequest.update({
    status: 'approved',
    hr_approved_at: new Date(),
    approved_by_user_id: requestingUserId,
  });

  // Create time entries for approved absence
  if (absenceRequest.dates && absenceRequest.dates.length > 0) {
    await TimeEntry.bulkCreate(
      absenceRequest.dates.map((date) => ({
        user_id: absenceRequest.user_id,
        entry_date: date.date,
        hours_worked: date.hours,
        entry_type: 'absence',
        absence_type_id: absenceRequest.absence_type_id,
        notes: `Abwesenheitsantrag ${absenceRequest.absence_request_id}`,
      })),
      {
        ignoreDuplicates: true,
      }
    );
  }

  // Send notification
  setImmediate(async () => {
    try {
      await Notification.create({
        user_id: absenceRequest.user_id,
        type: 'time_attendance_request_hr_approved',
        title: 'Abwesenheitsantrag genehmigt',
        message: 'Ihr Abwesenheitsantrag wurde von HR genehmigt.',
        target_role: 'employee',
        data: {
          absence_request_id: absenceRequest.absence_request_id,
        },
        is_read: false,
      });
    } catch (error) {
      console.error(
        '[ABSENCE REQUEST] Failed to send notification:',
        error
      );
    }
  });

  res.status(200).json({
    success: true,
    data: absenceRequest,
  });
});

/**
 * Reject absence request (HR)
 * @route POST /api/v1/time-attendance/absence-requests/:absence_request_id/reject-hr
 * @access Private (HR)
 */
export const rejectHR = asyncHandler(async (req, res, next) => {
  const { absence_request_id } = req.params;
  const { rejection_reason } = req.body;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  if (requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nur HR kann diesen Antrag ablehnen', 403)
    );
  }

  const absenceRequest = await AbsenceRequest.findByPk(
    parseInt(absence_request_id),
    {
      include: [{ model: User, as: 'user' }],
    }
  );

  if (!absenceRequest) {
    return next(
      new ErrorResponse(
        `Abwesenheitsantrag mit ID ${absence_request_id} nicht gefunden`,
        404
      )
    );
  }

  // Can only reject if status is pending
  if (absenceRequest.status !== 'pending') {
    return next(
      new ErrorResponse(
        `Antrag kann nur im Status 'pending' abgelehnt werden`,
        400
      )
    );
  }

  await absenceRequest.update({
    status: 'rejected',
    hr_rejected_at: new Date(),
    hr_rejection_reason: rejection_reason,
  });

  // Send notification
  setImmediate(async () => {
    try {
      await Notification.create({
        user_id: absenceRequest.user_id,
        type: 'time_attendance_request_hr_rejected',
        title: 'Abwesenheitsantrag abgelehnt',
        message: `Ihr Abwesenheitsantrag wurde von HR abgelehnt.${rejection_reason ? ` Grund: ${rejection_reason}` : ''}`,
        target_role: 'employee',
        data: {
          absence_request_id: absenceRequest.absence_request_id,
          rejection_reason,
        },
        is_read: false,
      });
    } catch (error) {
      console.error(
        '[ABSENCE REQUEST] Failed to send notification:',
        error
      );
    }
  });

  res.status(200).json({
    success: true,
    data: absenceRequest,
  });
});

/**
 * Cancel an absence request
 * @route POST /api/v1/time-attendance/absence-requests/:absence_request_id/cancel
 * @access Private (Employee can cancel own requests)
 */
export const cancelAbsenceRequest = asyncHandler(async (req, res, next) => {
  const { absence_request_id } = req.params;
  const requestingUserId = req.user!.user_id;

  const absenceRequest = await AbsenceRequest.findByPk(
    parseInt(absence_request_id)
  );

  if (!absenceRequest) {
    return next(
      new ErrorResponse(
        `Abwesenheitsantrag mit ID ${absence_request_id} nicht gefunden`,
        404
      )
    );
  }

  // Check permissions: only owner can cancel
  if (absenceRequest.user_id !== requestingUserId) {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, diesen Antrag zu stornieren',
        403
      )
    );
  }

  // Can only cancel if not already approved or rejected
  if (
    absenceRequest.status === 'approved' ||
    absenceRequest.status === 'rejected'
  ) {
    return next(
      new ErrorResponse(
        'Genehmigte oder abgelehnte Anträge können nicht storniert werden',
        400
      )
    );
  }

  await absenceRequest.update({
    status: 'rejected',
  });

  res.status(200).json({
    success: true,
    data: absenceRequest,
  });
});

