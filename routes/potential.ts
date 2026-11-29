import express from 'express';

import {
  approvePotential,
  createPotential,
  deletePotential,
  getAvailableCategories,
  getPotential,
  getPotentials,
  getPotentialsByUser,
  getPotentialsByYear,
  getPotentialStats,
  submitPotential,
  updatePotential,
} from '../controllers/potential';

const router = express.Router({ mergeParams: true });

import { protect, requireEmployee, requireHr } from '../middleware/role';

// Get all potential assessments (with optional filters)
router.route('/').get(protect, getPotentials);

// Create a new potential assessment
router.route('/').post(protect, createPotential);

// Get potential assessments for a specific user
router.route('/user/:user_id').get(protect, getPotentialsByUser);

// Get potential assessments by year
router.route('/year/:year').get(protect, getPotentialsByYear);

// Get available categories for assessment type
router
  .route('/categories/:assessment_type')
  .get(protect, getAvailableCategories);

// Get potential assessment statistics
router.route('/stats/:year').get(protect, getPotentialStats);

// Get, update, or delete a specific potential assessment
router.route('/:potential_id').get(protect, getPotential);
router.route('/:potential_id').put(protect, updatePotential);
router.route('/:potential_id').delete(protect, requireHr, deletePotential);

// Submit a potential assessment (DRAFT -> SUBMITTED)
router.route('/:potential_id/submit').put(protect, submitPotential);

// Approve a potential assessment (SUBMITTED -> APPROVED) - HR only
router.route('/:potential_id/approve').put(protect, requireHr, approvePotential);

export default router;
