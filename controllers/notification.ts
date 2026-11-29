import { Request, Response } from 'express';
import asyncHandler from 'middleware/async';

import { Notification } from '../database/models/notification';

// Get all notifications for current user
export const getNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.user_id;
    const currentRole = (req.session as any)?.currentRole;

    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }


    // Build where clause to filter by user and role
    const whereClause: any = { user_id: userId };

    const notifications = await Notification.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']],
      limit: 50, // Limit to last 50 notifications
    });

    res.json(notifications);
  }
);

// Get unread notifications count
export const getUnreadCount = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.user_id;
    const currentRole = (req.session as any)?.currentRole;

    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }


    // Build where clause to filter by user and unread status
    const whereClause: any = {
      user_id: userId,
      is_read: false,
    };

    const count = await Notification.count({
      where: whereClause,
    });

    res.json({ count });
  }
);

// Mark notification as read
export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const { notification_id } = req.params;
  const userId = req.user?.user_id;

  if (!userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // Verify the notification belongs to the user
  const notification = await Notification.findOne({
    where: {
      notification_id: parseInt(notification_id),
      user_id: userId,
    },
  });

  if (!notification) {
    return res.status(404).json({ error: 'Notification not found' });
  }

  await notification.update({ is_read: true, read_at: new Date() });
  res.json({ success: true });
});

// Mark all notifications as read
export const markAllAsRead = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    await Notification.update(
    { is_read: true, read_at: new Date() },
    { where: { user_id: userId, is_read: false } }
  );
    res.json({ success: true });
  }
);

// Delete notification
export const deleteNotification = asyncHandler(
  async (req: Request, res: Response) => {
    const { notification_id } = req.params;
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Verify the notification belongs to the user
    const notification = await Notification.findOne({
      where: {
        notification_id: parseInt(notification_id),
        user_id: userId,
      },
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await notification.destroy();
    res.json({ success: true });
  }
);
