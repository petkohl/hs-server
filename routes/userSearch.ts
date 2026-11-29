import express from 'express';

import { searchUsers } from '../controllers/userSearch';
import { protect } from '../middleware/auth';

const router = express.Router();

// All routes are protected
router.use(protect);

// GET /api/v1/user/search - Search users
router.get('/search', searchUsers);

export default router;
