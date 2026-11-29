import {
  AbsenceRequest,
  AbsenceType,
  ContractData,
  TimeAttendanceSettings,
  User,
} from 'database/models';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get time attendance statistics for a user
 * @route GET /api/v1/time-attendance/statistics/:user_id
 * @access Private (Employee can see own, Manager/HR can see team members)
 */
export const getStatistics = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const targetUserId = parseInt(user_id);

  // Check permissions: user can only see own statistics unless they are HR or manager
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    // Check if requesting user is manager of target user
    const targetUser = await User.findByPk(targetUserId);
    if (targetUser?.manager_id !== requestingUserId) {
      return next(
        new ErrorResponse(
          'Nicht berechtigt, diese Statistiken einzusehen',
          403
        )
      );
    }
  }

  // Get settings for the user
  let settings = await TimeAttendanceSettings.findOne({
    where: { user_id: targetUserId },
  });

  // If no settings exist, try to get weekly_hours from contract_data and create default settings
  if (!settings) {
    const contractData = await ContractData.findOne({
      where: { user_id: targetUserId },
      order: [['contract_start_date', 'DESC']],
    });

    if (contractData) {
      // Create default settings from contract data
      const currentYear = new Date().getFullYear();
      settings = await TimeAttendanceSettings.create({
        user_id: targetUserId,
        weekly_hours: contractData.weekly_hours,
        annual_vacation_days: 30, // Default, should be configurable
        current_year: currentYear,
      });
    } else {
      return next(
        new ErrorResponse(
          `Keine Einstellungen für Benutzer ${user_id} gefunden`,
          404
        )
      );
    }
  }

  const currentYear = settings.current_year;
  const yearStart = new Date(currentYear, 0, 1);
  const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59);

  // Get all approved absence requests for the current year
  const approvedRequests = await AbsenceRequest.findAll({
    where: {
      user_id: targetUserId,
      status: 'approved',
      [Op.or]: [
        {
          start_date: {
            [Op.between]: [
              yearStart.toISOString().split('T')[0],
              yearEnd.toISOString().split('T')[0],
            ],
          },
        },
        {
          end_date: {
            [Op.between]: [
              yearStart.toISOString().split('T')[0],
              yearEnd.toISOString().split('T')[0],
            ],
          },
        },
      ],
    },
    include: [
      {
        model: AbsenceType,
        as: 'absence_type',
      },
    ],
  });

  // Calculate statistics
  let vacationDaysUsed = 0;
  let sickDaysUsed = 0;
  let specialDaysUsed = 0;

  for (const request of approvedRequests) {
    const absenceType = request.absence_type;
    if (!absenceType) continue;

    const days = request.days_count;

    if (absenceType.key === 'vacation') {
      vacationDaysUsed += days;
    } else if (absenceType.key === 'sick') {
      sickDaysUsed += days;
    } else if (!absenceType.deducts_from_vacation) {
      // Special days that don't deduct from vacation
      specialDaysUsed += days;
    }
  }

  const vacationDaysRemaining =
    settings.annual_vacation_days - vacationDaysUsed;

  res.status(200).json({
    success: true,
    data: {
      year: currentYear,
      annual_vacation_days: settings.annual_vacation_days,
      vacation_days_used: vacationDaysUsed,
      vacation_days_remaining: Math.max(0, vacationDaysRemaining),
      sick_days_used: sickDaysUsed,
      special_days_used: specialDaysUsed,
    },
  });
});

