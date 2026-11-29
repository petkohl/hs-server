import express from 'express';

import {
  createTrainingModule,
  deleteTrainingModule,
  getTrainingCertificate,
  getTrainingModule,
  getTrainingModules,
  getTrainingProgress,
  updateTrainingModule,
  updateTrainingProgress,
} from '../controllers/online_training';
import { uploadTrainingVideo } from '../controllers/online_training/video_upload';

const router = express.Router({ mergeParams: true });

import { protect, requireHr } from '../middleware/role';

// ====================================
// TRAINING MODULES ROUTES
// ====================================

// Get all training modules (all users can view, HR sees all including inactive)
router.route('/modules').get(protect, getTrainingModules);

// Create a new training module (HR only)
router.route('/modules').post(protect, requireHr, createTrainingModule);

// Get, update, or delete a specific training module
router.route('/modules/:module_id').get(protect, getTrainingModule);
router
  .route('/modules/:module_id')
  .put(protect, requireHr, updateTrainingModule);
router
  .route('/modules/:module_id')
  .delete(protect, requireHr, deleteTrainingModule);

// Get user progress for a training module
router.route('/modules/:module_id/progress').get(protect, getTrainingProgress);

// Get certificate for a training module
router
  .route('/modules/:module_id/certificate')
  .get(protect, getTrainingCertificate);

// ====================================
// TRAINING PROGRESS ROUTES
// ====================================

// Update training progress
router.route('/progress').put(protect, updateTrainingProgress);

// ====================================
// VIDEO UPLOAD ROUTES
// ====================================

// Upload video (HR only)
router.route('/video/upload').post(protect, requireHr, uploadTrainingVideo);

export default router;
