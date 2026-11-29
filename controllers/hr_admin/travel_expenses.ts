import { EmploymentData, HRProcess, TravelExpense, User } from 'database/models';
import { Op } from 'sequelize';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get travel expenses for a user
 * @route GET /api/v1/hr-admin/travel-expenses
 * @route GET /api/v1/hr-admin/travel-expenses/:user_id
 * @access Private (Employee can see own, HR can see all)
 */
export const getTravelExpenses = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;
  const { start_date, end_date } = req.query;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Determine which user's travel expenses to fetch
  const targetUserId = user_id ? parseInt(user_id) : requestingUserId;

  // Check permissions: user can only see own travel expenses unless they are HR
  if (targetUserId !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse('Nicht berechtigt, diese Reisekosten einzusehen', 403)
    );
  }

  const whereClause: any = {
    user_id: targetUserId,
  };

  if (start_date) {
    whereClause.travel_start_date = {
      [Op.gte]: new Date(start_date as string),
    };
  }

  if (end_date) {
    whereClause.travel_end_date = {
      ...whereClause.travel_end_date,
      [Op.lte]: new Date(end_date as string),
    };
  }

  const travelExpenses = await TravelExpense.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: HRProcess,
        as: 'related_process',
        attributes: ['process_id', 'status', 'process_type'],
      },
    ],
    order: [['travel_start_date', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: travelExpenses.length,
    data: travelExpenses,
  });
});

/**
 * Get single travel expense
 * @route GET /api/v1/hr-admin/travel-expenses/expense/:travel_expense_id
 * @access Private
 */
export const getTravelExpense = asyncHandler(async (req, res, next) => {
  const { travel_expense_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  const travelExpense = await TravelExpense.findByPk(travel_expense_id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
      {
        model: HRProcess,
        as: 'related_process',
        attributes: ['process_id', 'status', 'process_type'],
      },
    ],
  });

  if (!travelExpense) {
    return next(new ErrorResponse('Reisekostenabrechnung nicht gefunden', 404));
  }

  // Check permissions
  if (
    travelExpense.user_id !== requestingUserId &&
    requestingUser?.kind !== 'hr'
  ) {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, diese Reisekostenabrechnung einzusehen',
        403
      )
    );
  }

  res.status(200).json({
    success: true,
    data: travelExpense,
  });
});

/**
 * Create travel expense
 * @route POST /api/v1/hr-admin/travel-expenses
 * @access Private
 */
export const createTravelExpense = asyncHandler(async (req, res, next) => {
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  // Get user_id from body (HR can specify, employee uses own)
  const userId = req.body.user_id
    ? parseInt(req.body.user_id)
    : requestingUserId;

  // Check permissions: HR can create for anyone, employee only for themselves
  if (userId !== requestingUserId && requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse(
        'Nicht berechtigt, Reisekostenabrechnung für andere Benutzer zu erstellen',
        403
      )
    );
  }

  // Get employee data for auto-fill
  const employmentData = await EmploymentData.findOne({
    where: { user_id: userId },
  });

  // Create travel expense
  const travelExpenseData = {
    ...req.body,
    user_id: userId,
    // Auto-fill from employment data if not provided
    employee_number:
      req.body.employee_number || employmentData?.employee_number || null,
    department:
      req.body.department || employmentData?.department || '',
    cost_center:
      req.body.cost_center || employmentData?.cost_center || null,
  };

  const travelExpense = await TravelExpense.create(travelExpenseData);

  res.status(201).json({
    success: true,
    data: travelExpense,
  });
});

/**
 * Update travel expense
 * @route PUT /api/v1/hr-admin/travel-expenses/:travel_expense_id
 * @access Private (HR only)
 */
export const updateTravelExpense = asyncHandler(async (req, res, next) => {
  const { travel_expense_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  if (requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse(
        'Nur HR kann Reisekostenabrechnungen bearbeiten',
        403
      )
    );
  }

  const travelExpense = await TravelExpense.findByPk(travel_expense_id);

  if (!travelExpense) {
    return next(new ErrorResponse('Reisekostenabrechnung nicht gefunden', 404));
  }

  await travelExpense.update(req.body);

  res.status(200).json({
    success: true,
    data: travelExpense,
  });
});

/**
 * Delete travel expense
 * @route DELETE /api/v1/hr-admin/travel-expenses/:travel_expense_id
 * @access Private (HR only)
 */
export const deleteTravelExpense = asyncHandler(async (req, res, next) => {
  const { travel_expense_id } = req.params;
  const requestingUserId = req.user!.user_id;
  const requestingUser = await User.findByPk(requestingUserId);

  if (requestingUser?.kind !== 'hr') {
    return next(
      new ErrorResponse(
        'Nur HR kann Reisekostenabrechnungen löschen',
        403
      )
    );
  }

  const travelExpense = await TravelExpense.findByPk(travel_expense_id);

  if (!travelExpense) {
    return next(new ErrorResponse('Reisekostenabrechnung nicht gefunden', 404));
  }

  await travelExpense.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});

