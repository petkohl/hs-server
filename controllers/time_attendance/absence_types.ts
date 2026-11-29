import { AbsenceType } from 'database/models/time_attendance/absence_type';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get all active absence types
 * @route GET /api/v1/time-attendance/absence-types
 * @access Private (All authenticated users)
 */
export const getAbsenceTypes = asyncHandler(async (req, res, next) => {
  const absenceTypes = await AbsenceType.findAll({
    where: {
      is_active: true,
    },
    order: [['name_de', 'ASC']],
  });

  res.status(200).json({
    success: true,
    count: absenceTypes.length,
    data: absenceTypes,
  });
});

/**
 * Get single absence type by ID
 * @route GET /api/v1/time-attendance/absence-types/:absence_type_id
 * @access Private (All authenticated users)
 */
export const getAbsenceType = asyncHandler(async (req, res, next) => {
  const { absence_type_id } = req.params;

  const absenceType = await AbsenceType.findByPk(parseInt(absence_type_id));

  if (!absenceType) {
    return next(
      new ErrorResponse(
        `Abwesenheitstyp mit ID ${absence_type_id} nicht gefunden`,
        404
      )
    );
  }

  res.status(200).json({
    success: true,
    data: absenceType,
  });
});

