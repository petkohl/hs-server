import express from 'express';

import {
  createChild,
  createEmergencyContact,
  createPersonalData,
  deleteChild,
  deleteEmergencyContact,
  deletePersonalData,
  getPersonalData,
  updateChild,
  updateEmergencyContact,
  updatePersonalData,
} from '../controllers/personal_data';
import { protect, requireHr } from '../middleware/role';
import { canUpdateHRData, canViewHRData } from '../middleware/hrAdminAccess';

const router = express.Router();

// Personal Data routes
router.route('/').post(protect, requireHr, createPersonalData);

router
  .route('/:user_id')
  .get(protect, canViewHRData, getPersonalData)
  .put(protect, canUpdateHRData, updatePersonalData)
  .delete(protect, requireHr, deletePersonalData);

// Emergency Contact routes
router
  .route('/:user_id/emergency-contact')
  .post(protect, requireHr, createEmergencyContact);

router
  .route('/emergency-contact/:emergency_contact_id')
  .put(protect, requireHr, updateEmergencyContact)
  .delete(protect, requireHr, deleteEmergencyContact);

// Child routes
router.route('/:user_id/child').post(protect, requireHr, createChild);

router
  .route('/child/:child_id')
  .put(protect, requireHr, updateChild)
  .delete(protect, requireHr, deleteChild);

export default router;
