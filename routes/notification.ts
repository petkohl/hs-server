import express from 'express';

import {
  deleteNotification,
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  markAsRead,
} from '../controllers/notification';
import { protect } from '../middleware/auth';

const router = express.Router();

// All notification routes require authentication
router.use(protect);

// Notification routes
router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/:notification_id/read', markAsRead);
router.put('/mark-all-read', markAllAsRead);
router.delete('/:notification_id', deleteNotification);

export default router;
