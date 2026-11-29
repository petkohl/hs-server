import express from 'express';

import {
  createBatchRatings,
  createInvitation,
  createPeoplePrinciple,
  createRating,
  createYearlyEvaluation,
  deleteInvitation,
  deletePeoplePrinciple,
  deleteRating,
  getInvitationStats,
  getOrCreateRatingForInvitation,
  getPeoplePrinciples,
  getRatingScale,
  getUserInvitations,
  getUserRatings,
  getUserYears,
  getYearDetails,
  getYearlyProgress,
  searchUsers,
  sendInvitations,
  testEndpoint,
  updateInvitationStatus,
  updatePeoplePrinciple,
  updateRating,
} from '../controllers/people_principle';
import { protect } from '../middleware/auth';

const router = express.Router();

// Public routes
router.get('/', getPeoplePrinciples);
router.get('/rating-scale', getRatingScale);

// Protected routes
router.use(protect);

// Test route
router.get('/test', testEndpoint);

// User search route
router.get('/users/search', searchUsers);

// Rating routes
router.get('/ratings/user/:userId', getUserRatings);
router.post('/ratings', createRating);
router.post('/ratings/batch', createBatchRatings);
router.put('/ratings/:id', updateRating);
router.delete('/ratings/:id', deleteRating);

// Invitation routes
router.get('/invitations/user/:userId', getUserInvitations);
router.get('/invitations/stats/user/:userId/year/:year', getInvitationStats);
router.get('/invitations/:invitationId/rating', getOrCreateRatingForInvitation);
router.post('/invitations', createInvitation);
router.post('/invitations/send', sendInvitations);
router.put('/invitations/:id/status', updateInvitationStatus);
router.delete('/invitations/:id', deleteInvitation);

// Year-based routes
router.get('/years/user/:userId', getUserYears);
router.get('/years/:year/user/:userId', getYearDetails);
router.get('/years/:year/progress/user/:userId', getYearlyProgress);
router.post('/years/:year/user/:userId/evaluate', createYearlyEvaluation);

// Admin only routes
//router.post('/', authorize('admin'), createPeoplePrinciple);
//router.put('/:id', authorize('admin'), updatePeoplePrinciple);
//router.delete('/:id', authorize('admin'), deletePeoplePrinciple);

export default router;
