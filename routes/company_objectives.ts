import express from 'express';

import {
  createCompanyObjective,
  deleteCompanyObjective,
  getCompanyObjective,
  getCompanyObjectives,
  getCompanyObjectivesByCategories,
  getCompanyObjectivesByYear,
  updateCompanyObjective,
} from '../controllers/company_objectives';

const router = express.Router({ mergeParams: true });

import { protect } from '../middleware/auth';

// Get all objectives (with optional filters)
router.route('/').get(protect, getCompanyObjectives);

// Create a new objective
router.route('/').post(protect, createCompanyObjective);

// Get objectives for a specific year
router.route('/:year').get(protect, getCompanyObjectivesByYear);

// Get objectives grouped by categories for a specific year
router.route('/:year/categories').get(protect, getCompanyObjectivesByCategories);

// Get, update, or delete a specific objective
router.route('/objective/:objective_id').get(protect, getCompanyObjective);
router.route('/:objective_id').put(protect, updateCompanyObjective);
router.route('/:objective_id').delete(protect, deleteCompanyObjective);

export default router;
