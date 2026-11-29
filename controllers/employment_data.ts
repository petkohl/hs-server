import { EmploymentData } from 'database/models';
import { Avatar } from 'database/models/avatar';
import { User } from 'database/models/user';

import asyncHandler from '../middleware/async';
import ErrorResponse from '../utils/errorResponse';

/**
 * Get employment data for a user
 * @route GET /api/v1/employment-data/:user_id
 * @access Private (own data) / HR (all data) - Authorization handled by canViewHRData middleware
 */
export const getEmploymentData = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;

  // Authorization is handled by canViewHRData middleware in routes
  const employmentData = await EmploymentData.findOne({
    where: { user_id: parseInt(user_id) },
    include: [
      {
        model: User,
        as: 'supervisor',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        include: [
          {
            model: Avatar,
            attributes: ['filename', 'initials', 'user_color'],
          },
        ],
      },
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        include: [
          {
            model: Avatar,
            attributes: ['filename', 'initials', 'user_color'],
          },
        ],
      },
    ],
  });

  if (!employmentData) {
    return next(
      new ErrorResponse(`Employment data not found for user ${user_id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: employmentData,
  });
});

/**
 * Get all employment data (HR only)
 * @route GET /api/v1/employment-data
 * @access Private/HR
 */
export const getAllEmploymentData = asyncHandler(async (req, res, next) => {
  const { department, contract_status, employment_type } = req.query;

  const whereClause: any = {};

  if (department) {
    whereClause.department = department;
  }

  if (contract_status) {
    whereClause.contract_status = contract_status;
  }

  if (employment_type) {
    whereClause.employment_type = employment_type;
  }

  const employmentData = await EmploymentData.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        include: [
          {
            model: Avatar,
            attributes: ['filename', 'initials', 'user_color'],
          },
        ],
      },
      {
        model: User,
        as: 'supervisor',
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
        include: [
          {
            model: Avatar,
            attributes: ['filename', 'initials', 'user_color'],
          },
        ],
      },
    ],
    order: [['start_date', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: employmentData.length,
    data: employmentData,
  });
});

/**
 * Create employment data for a user
 * @route POST /api/v1/employment-data
 * @access Private/HR
 */
export const createEmploymentData = asyncHandler(async (req, res, next) => {
  const {
    user_id,
    employee_number,
    start_date,
    end_date,
    probation_end_date,
    employment_type,
    department,
    cost_center,
    supervisor_user_id,
    position_title,
    work_location,
    remote_work_percentage,
    work_location_type,
    contract_status,
    contract_type,
  } = req.body;

  // Check if employment data already exists for this user
  const existingData = await EmploymentData.findOne({ where: { user_id } });
  if (existingData) {
    return next(
      new ErrorResponse('Employment data already exists for this user', 400)
    );
  }

  // Check if employee number is unique
  const existingEmployeeNumber = await EmploymentData.findOne({
    where: { employee_number },
  });
  if (existingEmployeeNumber) {
    return next(new ErrorResponse('Employee number already exists', 400));
  }

  const employmentData = await EmploymentData.create({
    user_id,
    employee_number,
    start_date,
    end_date,
    probation_end_date,
    employment_type,
    department,
    cost_center,
    supervisor_user_id,
    position_title,
    work_location,
    remote_work_percentage,
    work_location_type,
    contract_status,
    contract_type,
  });

  res.status(201).json({
    success: true,
    data: employmentData,
  });
});

/**
 * Update employment data
 * @route PUT /api/v1/employment-data/:user_id
 * @access Private/HR
 */
export const updateEmploymentData = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;

  let employmentData = await EmploymentData.findOne({
    where: { user_id: parseInt(user_id) },
  });

  if (!employmentData) {
    return next(
      new ErrorResponse(`Employment data not found for user ${user_id}`, 404)
    );
  }

  employmentData = await employmentData.update(req.body);

  res.status(200).json({
    success: true,
    data: employmentData,
  });
});

/**
 * Delete employment data
 * @route DELETE /api/v1/employment-data/:user_id
 * @access Private/HR
 */
export const deleteEmploymentData = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;

  const employmentData = await EmploymentData.findOne({
    where: { user_id: parseInt(user_id) },
  });

  if (!employmentData) {
    return next(
      new ErrorResponse(`Employment data not found for user ${user_id}`, 404)
    );
  }

  await employmentData.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});
