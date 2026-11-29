import {
  ContractData,
  TimeAttendanceSettings,
  User,
} from 'database/models';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get time attendance settings for a user
 * @route GET /api/v1/time-attendance/settings/:user_id
 * @access Private (Employee can see own, Manager/HR can see team members)
 */
export const getSettings = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Check permissions: user can only see own settings unless they are HR
  if (
    parseInt(user_id) !== requestingUserId &&
    requestingUser?.kind !== 'hr'
  ) {
    return next(
      new ErrorResponse('Nicht berechtigt, diese Einstellungen einzusehen', 403)
    );
  }

  let settings = await TimeAttendanceSettings.findOne({
    where: { user_id: parseInt(user_id) },
    include: [{ model: User, as: 'user' }],
  });

  // If no settings exist, try to get weekly_hours from contract_data
  if (!settings) {
    const contractData = await ContractData.findOne({
      where: { user_id: parseInt(user_id) },
      order: [['contract_start_date', 'DESC']],
    });

    if (contractData) {
      // Create default settings from contract data
      const currentYear = new Date().getFullYear();
      settings = await TimeAttendanceSettings.create({
        user_id: parseInt(user_id),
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

  res.status(200).json({
    success: true,
    data: settings,
  });
});

/**
 * Update time attendance settings for a user
 * @route PUT /api/v1/time-attendance/settings/:user_id
 * @access Private (HR only)
 */
export const updateSettings = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { weekly_hours, annual_vacation_days, current_year } = req.body;

  const requestingUser = await User.findByPk(req.user!.user_id);

  // Only HR can update settings
  if (requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nur HR kann Einstellungen ändern', 403)
    );
  }

  let settings = await TimeAttendanceSettings.findOne({
    where: { user_id: parseInt(user_id) },
  });

  if (!settings) {
    // Create new settings if they don't exist
    settings = await TimeAttendanceSettings.create({
      user_id: parseInt(user_id),
      weekly_hours: weekly_hours || 40,
      annual_vacation_days: annual_vacation_days || 30,
      current_year: current_year || new Date().getFullYear(),
    });
  } else {
    // Update existing settings
    await settings.update({
      weekly_hours: weekly_hours ?? settings.weekly_hours,
      annual_vacation_days:
        annual_vacation_days ?? settings.annual_vacation_days,
      current_year: current_year ?? settings.current_year,
    });
  }

  res.status(200).json({
    success: true,
    data: settings,
  });
});

