import express from 'express';

import {
  createContractData,
  createContractDocument,
  createSalaryHistory,
  deleteContractData,
  deleteContractDocument,
  deleteSalaryHistory,
  getAllContractData,
  getContractData,
  updateContractData,
  updateContractDocument,
  updateSalaryHistory,
} from '../controllers/contract_data';
import { protect, requireHr } from '../middleware/role';
import { canViewHRData } from '../middleware/hrAdminAccess';

const router = express.Router();

// Contract Data routes
router
  .route('/')
  .get(protect, requireHr, getAllContractData)
  .post(protect, requireHr, createContractData);

router.route('/:user_id').get(protect, canViewHRData, getContractData);

router
  .route('/:contract_id')
  .put(protect, requireHr, updateContractData)
  .delete(protect, requireHr, deleteContractData);

// Salary History routes
router
  .route('/:contract_id/salary-history')
  .post(protect, requireHr, createSalaryHistory);

router
  .route('/salary-history/:salary_history_id')
  .put(protect, requireHr, updateSalaryHistory)
  .delete(protect, requireHr, deleteSalaryHistory);

// Contract Document routes
router
  .route('/:contract_id/document')
  .post(protect, requireHr, createContractDocument);

router
  .route('/document/:document_id')
  .put(protect, requireHr, updateContractDocument)
  .delete(protect, requireHr, deleteContractDocument);

export default router;
