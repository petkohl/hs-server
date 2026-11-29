import express from 'express';

import {
  forgotPassword,
  login,
  logout,
  register,
  resetPassword,
  unregister,
  updatePassword,
} from '../controllers/auth';

const router = express.Router();
import { protect } from '../middleware/auth';

// prefixed /auth...
router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.put('/update-password/', protect, updatePassword);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:reset_token', resetPassword);
router.delete('/unregister', protect, unregister);

export default router;
