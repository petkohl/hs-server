import express from 'express';

import {
  filterProfiles,
  getAllProfiles,
  getCompanyProfiles,
} from '../controllers/profiles';

const router = express.Router({ mergeParams: true });

import { protect } from '../middleware/role';

// prefixed /profiles...

router.route('/').get(protect, getCompanyProfiles);
router.route('/all').get(protect, getAllProfiles); // Get all profiles (no filtering)
router.route('/').post(protect, filterProfiles); // Test Route von Julian, Finger weg!!!

export default router;
