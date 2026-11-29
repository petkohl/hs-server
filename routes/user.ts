import express from 'express';

import {
  getMe,
  switchRole,
  updatePreferences,
  updateUser,
  getHRUsers,
} from '../controllers/user';

const router = express.Router({ mergeParams: true });

import {
  deleteAvatarImage,
  updateAvatar,
  updateAvatarImage,
} from '../controllers/avatar';
import { protect, requireHr } from '../middleware/role';

router.use(protect);

// prefixed /users...
router.get('/me', protect, getMe);
router.get('/hr-users', protect, requireHr, getHRUsers);
router.route('/').put(protect, updateUser);
router.put('/switch-role', protect, switchRole);
router.route('/preferences').put(updatePreferences);
router
  .route('/avatar-image')
  .put(protect, updateAvatarImage)
  .delete(protect, deleteAvatarImage);
router.route('/avatar').put(protect, updateAvatar);

export default router;
