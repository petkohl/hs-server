import express from 'express';

import {
  createSuccessionPlan,
  deleteSuccessionPlan,
  getSuccessionPlanCounts,
  getSuccessionPlans,
  searchCandidates,
  updatePriorities,
  updateSuccessionPlan,
} from '../controllers/successionPlanning';
import { protect } from '../middleware/auth';

const router = express.Router({ mergeParams: true });

// Search candidates (before other routes to avoid conflicts)
router.route('/candidates/search').get(protect, searchCandidates);

// Get succession plan counts for all positions
router.route('/counts').get(protect, getSuccessionPlanCounts);

// Get succession plans for a position
router.route('/position/:position_id').get(protect, getSuccessionPlans);

// Update priorities (bulk update for drag & drop - before /:id routes)
router.route('/priorities/bulk').put(protect, updatePriorities);

// Create succession plan
router.route('/').post(protect, createSuccessionPlan);

// Update succession plan
router.route('/:succession_plan_id').put(protect, updateSuccessionPlan);

// Delete succession plan
router.route('/:succession_plan_id').delete(protect, deleteSuccessionPlan);

export default router;
