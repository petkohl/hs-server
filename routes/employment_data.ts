import express from 'express';

import {
  createEmploymentData,
  deleteEmploymentData,
  getAllEmploymentData,
  getEmploymentData,
  updateEmploymentData,
} from '../controllers/employment_data';
import { protect, requireHr } from '../middleware/role';
import { canViewHRData } from '../middleware/hrAdminAccess';

const router = express.Router();

// Employment Data routes
router
  .route('/')
  .get(protect, requireHr, getAllEmploymentData)
  .post(protect, requireHr, createEmploymentData);

router
  .route('/:user_id')
  .get(protect, canViewHRData, getEmploymentData)
  .put(protect, requireHr, updateEmploymentData)
  .delete(protect, requireHr, deleteEmploymentData);

export default router;
