import {
  ContractData,
  ContractDocument,
  SalaryHistoryEntry,
} from 'database/models';
import { User } from 'database/models/user';

import asyncHandler from '../middleware/async';
import ErrorResponse from '../utils/errorResponse';

/**
 * Get contract data for a user
 * @route GET /api/v1/contract-data/:user_id
 * @access Private (own data) / HR (all data) - Authorization handled by canViewHRData middleware
 */
export const getContractData = asyncHandler(async (req, res, next) => {
  const { user_id } = req.params;

  // Authorization is handled by canViewHRData middleware in routes
  const contractData = await ContractData.findOne({
    where: { user_id: parseInt(user_id) },
    include: [
      {
        model: SalaryHistoryEntry,
        as: 'salary_history',
        separate: true,
        order: [['effective_date', 'DESC']],
      },
      {
        model: ContractDocument,
        as: 'contract_documents',
        separate: true,
        order: [['upload_date', 'DESC']],
      },
    ],
  });

  if (!contractData) {
    return next(
      new ErrorResponse(`Contract data not found for user ${user_id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: contractData,
  });
});

/**
 * Get all contracts (HR only)
 * @route GET /api/v1/contract-data
 * @access Private/HR
 */
export const getAllContractData = asyncHandler(async (req, res, next) => {
  const { compensation_type, working_hours_model } = req.query;

  const whereClause: any = {};

  if (compensation_type) {
    whereClause.compensation_type = compensation_type;
  }

  if (working_hours_model) {
    whereClause.working_hours_model = working_hours_model;
  }

  const contractData = await ContractData.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        attributes: ['user_id', 'first_name', 'last_name', 'email'],
      },
    ],
    order: [['contract_start_date', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: contractData.length,
    data: contractData,
  });
});

/**
 * Create contract data for a user
 * @route POST /api/v1/contract-data
 * @access Private/HR
 */
export const createContractData = asyncHandler(async (req, res, next) => {
  const {
    user_id,
    contract_start_date,
    contract_end_date,
    working_hours_model,
    weekly_hours,
    daily_hours,
    flexible_hours,
    compensation_type,
    annual_salary,
    hourly_rate,
    currency,
    bonus_eligible,
    bonus_percentage,
    bonus_target_amount,
    collective_agreement,
    special_agreements,
    has_nda,
    has_non_compete,
  } = req.body;

  const contractData = await ContractData.create({
    user_id,
    contract_start_date,
    contract_end_date,
    working_hours_model,
    weekly_hours,
    daily_hours,
    flexible_hours,
    compensation_type,
    annual_salary,
    hourly_rate,
    currency,
    bonus_eligible,
    bonus_percentage,
    bonus_target_amount,
    collective_agreement,
    special_agreements,
    has_nda,
    has_non_compete,
  });

  res.status(201).json({
    success: true,
    data: contractData,
  });
});

/**
 * Update contract data
 * @route PUT /api/v1/contract-data/:contract_id
 * @access Private/HR
 */
export const updateContractData = asyncHandler(async (req, res, next) => {
  const { contract_id } = req.params;

  let contractData = await ContractData.findByPk(parseInt(contract_id));

  if (!contractData) {
    return next(
      new ErrorResponse(`Contract not found with id ${contract_id}`, 404)
    );
  }

  contractData = await contractData.update(req.body);

  res.status(200).json({
    success: true,
    data: contractData,
  });
});

/**
 * Delete contract data
 * @route DELETE /api/v1/contract-data/:contract_id
 * @access Private/HR
 */
export const deleteContractData = asyncHandler(async (req, res, next) => {
  const { contract_id } = req.params;

  const contractData = await ContractData.findByPk(parseInt(contract_id));

  if (!contractData) {
    return next(
      new ErrorResponse(`Contract not found with id ${contract_id}`, 404)
    );
  }

  await contractData.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Create salary history entry
 * @route POST /api/v1/contract-data/:contract_id/salary-history
 * @access Private/HR
 */
export const createSalaryHistory = asyncHandler(async (req, res, next) => {
  const { contract_id } = req.params;
  const { effective_date, annual_salary, hourly_rate, change_reason, notes } =
    req.body;

  // Check if contract exists
  const contract = await ContractData.findByPk(parseInt(contract_id));
  if (!contract) {
    return next(
      new ErrorResponse(`Contract not found with id ${contract_id}`, 404)
    );
  }

  const salaryHistory = await SalaryHistoryEntry.create({
    contract_id: parseInt(contract_id),
    effective_date,
    annual_salary,
    hourly_rate,
    change_reason,
    notes,
  });

  res.status(201).json({
    success: true,
    data: salaryHistory,
  });
});

/**
 * Update salary history entry
 * @route PUT /api/v1/contract-data/salary-history/:salary_history_id
 * @access Private/HR
 */
export const updateSalaryHistory = asyncHandler(async (req, res, next) => {
  const { salary_history_id } = req.params;

  let salaryHistory = await SalaryHistoryEntry.findByPk(
    parseInt(salary_history_id)
  );

  if (!salaryHistory) {
    return next(
      new ErrorResponse(
        `Salary history not found with id ${salary_history_id}`,
        404
      )
    );
  }

  salaryHistory = await salaryHistory.update(req.body);

  res.status(200).json({
    success: true,
    data: salaryHistory,
  });
});

/**
 * Delete salary history entry
 * @route DELETE /api/v1/contract-data/salary-history/:salary_history_id
 * @access Private/HR
 */
export const deleteSalaryHistory = asyncHandler(async (req, res, next) => {
  const { salary_history_id } = req.params;

  const salaryHistory = await SalaryHistoryEntry.findByPk(
    parseInt(salary_history_id)
  );

  if (!salaryHistory) {
    return next(
      new ErrorResponse(
        `Salary history not found with id ${salary_history_id}`,
        404
      )
    );
  }

  await salaryHistory.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * Create contract document
 * @route POST /api/v1/contract-data/:contract_id/document
 * @access Private/HR
 */
export const createContractDocument = asyncHandler(async (req, res, next) => {
  const { contract_id } = req.params;
  const { document_type, document_name, file_path, signed, signature_date } =
    req.body;

  // Check if contract exists
  const contract = await ContractData.findByPk(parseInt(contract_id));
  if (!contract) {
    return next(
      new ErrorResponse(`Contract not found with id ${contract_id}`, 404)
    );
  }

  const contractDocument = await ContractDocument.create({
    contract_id: parseInt(contract_id),
    document_type,
    document_name,
    file_path,
    signed,
    signature_date,
  });

  res.status(201).json({
    success: true,
    data: contractDocument,
  });
});

/**
 * Update contract document
 * @route PUT /api/v1/contract-data/document/:document_id
 * @access Private/HR
 */
export const updateContractDocument = asyncHandler(async (req, res, next) => {
  const { document_id } = req.params;

  let contractDocument = await ContractDocument.findByPk(parseInt(document_id));

  if (!contractDocument) {
    return next(
      new ErrorResponse(`Document not found with id ${document_id}`, 404)
    );
  }

  contractDocument = await contractDocument.update(req.body);

  res.status(200).json({
    success: true,
    data: contractDocument,
  });
});

/**
 * Delete contract document
 * @route DELETE /api/v1/contract-data/document/:document_id
 * @access Private/HR
 */
export const deleteContractDocument = asyncHandler(async (req, res, next) => {
  const { document_id } = req.params;

  const contractDocument = await ContractDocument.findByPk(
    parseInt(document_id)
  );

  if (!contractDocument) {
    return next(
      new ErrorResponse(`Document not found with id ${document_id}`, 404)
    );
  }

  await contractDocument.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});
