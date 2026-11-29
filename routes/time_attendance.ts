import express from 'express';

import {
  approveHR,
  approveManager,
  cancelAbsenceRequest,
  createAbsenceRequest,
  createTimeEntry,
  deleteTimeEntry,
  getAbsenceRequest,
  getAbsenceRequests,
  getAbsenceType,
  getAbsenceTypes,
  getAllAbsenceRequestsForHR,
  getPendingHRRequests,
  getPendingManagerRequests,
  getSettings,
  getStatistics,
  getTimeEntries,
  rejectHR,
  rejectManager,
  submitAbsenceRequest,
  updateAbsenceRequest,
  updateSettings,
  updateTimeEntry,
} from '../controllers/time_attendance';

const router = express.Router({ mergeParams: true });

import { protect, requireHr } from '../middleware/role';

// ====================================
// SETTINGS ROUTES
// ====================================

// Get settings for a user
router
  .route('/settings/:user_id')
  .get(protect, getSettings)
  .put(protect, requireHr, updateSettings);

// ====================================
// STATISTICS ROUTES
// ====================================

// Get statistics for a user
router.route('/statistics/:user_id').get(protect, getStatistics);

// ====================================
// ABSENCE TYPES ROUTES
// ====================================

// Get all active absence types
router.route('/absence-types').get(protect, getAbsenceTypes);

// Get single absence type
router.route('/absence-types/:absence_type_id').get(protect, getAbsenceType);

// ====================================
// TIME ENTRIES ROUTES
// ====================================

// Get time entries (own or for specific user)
router.route('/time-entries').get(protect, getTimeEntries);
router.route('/time-entries/:user_id').get(protect, getTimeEntries);

// Create time entry
router.route('/time-entries').post(protect, createTimeEntry);

// Update time entry
router.route('/time-entries/:time_entry_id').put(protect, updateTimeEntry);

// Delete time entry
router.route('/time-entries/:time_entry_id').delete(protect, deleteTimeEntry);

// ====================================
// ABSENCE REQUESTS ROUTES
// ====================================

// Get pending requests for manager approval
router
  .route('/absence-requests/pending-manager')
  .get(protect, getPendingManagerRequests);

// Get all absence requests for HR (all employees)
router
  .route('/absence-requests/all')
  .get(protect, requireHr, getAllAbsenceRequestsForHR);

// Get pending requests for HR approval
router
  .route('/absence-requests/pending-hr')
  .get(protect, requireHr, getPendingHRRequests);

// Get absence requests (own or for specific user)
router.route('/absence-requests').get(protect, getAbsenceRequests);
router.route('/absence-requests/:user_id').get(protect, getAbsenceRequests);

// Get single absence request
router
  .route('/absence-requests/:absence_request_id')
  .get(protect, getAbsenceRequest);

// Create absence request
router.route('/absence-requests').post(protect, createAbsenceRequest);

// Update absence request (only draft)
router
  .route('/absence-requests/:absence_request_id')
  .put(protect, updateAbsenceRequest);

// Submit absence request
router
  .route('/absence-requests/:absence_request_id/submit')
  .post(protect, submitAbsenceRequest);

// Manager approval
router
  .route('/absence-requests/:absence_request_id/approve-manager')
  .post(protect, approveManager);

router
  .route('/absence-requests/:absence_request_id/reject-manager')
  .post(protect, rejectManager);

// HR approval
router
  .route('/absence-requests/:absence_request_id/approve-hr')
  .post(protect, requireHr, approveHR);

router
  .route('/absence-requests/:absence_request_id/reject-hr')
  .post(protect, requireHr, rejectHR);

// Cancel absence request
router
  .route('/absence-requests/:absence_request_id/cancel')
  .post(protect, cancelAbsenceRequest);

export default router;
