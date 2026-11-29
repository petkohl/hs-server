import express from 'express';

import {
  cancelInvitation,
  createInvitation,
  getInvitableUsers,
  getInvitations,
  respondToInvitation,
  searchUsers,
} from '../controllers/okr/invitations';
import {
  approveKeyResult,
  bulkUpdateProgress,
  createKeyResult,
  deleteKeyResult,
  getKeyResult,
  getKeyResultAnalytics,
  getKeyResults,
  rateKeyResult,
  recalculateAllProgress,
  rejectKeyResult,
  reorderKeyResults,
  submitKeyResult,
  updateKeyResult,
  updateKeyResultProgress,
} from '../controllers/okr/keyResults';
import {
  calculateObjectiveScore,
  confirmObjectives,
  createObjective,
  deleteObjective,
  getInvitedObjectives,
  getObjective,
  getObjectives,
  releaseObjective,
  reorderObjectives,
  updateObjective,
} from '../controllers/okr/objectives';
import { protect } from '../middleware/auth';
import {
  canCreateKeyResults,
  canEditKeyResult,
  canManageObjectiveKeyResults,
  canRateKeyResult,
  canUpdateProgress,
} from '../middleware/okrAccess';

const router = express.Router();

router.use(protect);

// Objectives routes
router.get('/objectives/:user_instance_id', getObjectives);
router.get('/objectives/invited/:user_id', getInvitedObjectives);
router.get('/objectives/detail/:objective_id', getObjective);
router.post('/objectives/:user_instance_id', createObjective);
router.put('/objectives/:objective_id/release', releaseObjective);
router.put('/objectives/:objective_id', updateObjective);
router.delete('/objectives/:objective_id', deleteObjective);
router.post('/objectives/:user_instance_id/reorder', reorderObjectives);
router.post(
  '/objectives/:objective_id/calculate-score',
  calculateObjectiveScore
);
router.put('/objectives/confirm/:user_instance_id', confirmObjectives);

// Key Results routes
router.post('/key-results/recalculate-all', recalculateAllProgress); // Admin endpoint
router.get('/key-results/:objective_id', canCreateKeyResults, getKeyResults);
router.get('/key-results/detail/:key_result_id', getKeyResult);
router.post('/key-results/:objective_id', canCreateKeyResults, createKeyResult);
router.put('/key-results/:key_result_id', canEditKeyResult, updateKeyResult);
router.post(
  '/key-results/:key_result_id/progress',
  canUpdateProgress,
  updateKeyResultProgress
);
router.post(
  '/key-results/:key_result_id/rate',
  canRateKeyResult,
  rateKeyResult
);
router.post('/key-results/:key_result_id/submit', protect, submitKeyResult);
router.post('/key-results/:key_result_id/approve', protect, approveKeyResult);
router.post('/key-results/:key_result_id/reject', protect, rejectKeyResult);
router.delete('/key-results/:key_result_id', canEditKeyResult, deleteKeyResult);
router.post(
  '/key-results/:objective_id/reorder',
  canManageObjectiveKeyResults,
  reorderKeyResults
);
router.post(
  '/key-results/bulk-update-progress',
  canUpdateProgress,
  bulkUpdateProgress
);
router.get('/key-results/:key_result_id/analytics', getKeyResultAnalytics);

// Invitations routes
router.get('/invitations', getInvitations);
router.get('/invitations/invitable-users/:objective_id', getInvitableUsers);
router.get('/invitations/search-users', searchUsers);
router.post('/invitations', createInvitation);
router.put('/invitations/:invitation_id/respond', respondToInvitation);
router.delete('/invitations/:invitation_id', cancelInvitation);

export default router;
