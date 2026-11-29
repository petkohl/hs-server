import { Request, Response } from 'express';
import { Op } from 'sequelize';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';

import { JobApplication } from '../../database/models/recruiting/job_application';
import { JobApplicationMessage } from '../../database/models/recruiting/job_application_message';
import { JobPosting } from '../../database/models/recruiting/job_posting';
/**
 * Send a message to a candidate
 * @route POST /api/v1/recruiting/applications/:job_application_id/message
 * @access Private (HR only)
 */
export const sendMessageToCandidate = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { job_application_id } = req.params;
    const { subject, message } = req.body;

    if (!message) {
      return next(new ErrorResponse('Message is required', 400));
    }

    // Verify job application exists
    const jobApplication = await JobApplication.findOne({
      where: { job_application_id: parseInt(job_application_id) },
      include: [
        {
          model: JobPosting,
          as: 'job_posting',
          required: true,
        },
      ],
    });

    if (!jobApplication) {
      return next(
        new ErrorResponse(
          `Job application with id ${job_application_id} not found`,
          404
        )
      );
    }

    // Verify HR has access to this job posting
    const jobPosting = jobApplication.job_posting;
    if (
      jobPosting.hr_manager_id !== user.user_id &&
      jobPosting.company_id !== user.company_id
    ) {
      return next(new ErrorResponse('Access denied to this job posting', 403));
    }

    // Create message
    const newMessage = await JobApplicationMessage.create({
      job_application_id: parseInt(job_application_id),
      sent_by: user.user_id,
      subject: subject?.trim() || null,
      message: message.trim(),
      is_read: false,
    });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: newMessage,
    });
  }
);

/**
 * Get messages for a job application
 * @route GET /api/v1/recruiting/applications/:job_application_id/messages
 * @access Private (HR only)
 */
export const getMessagesForApplication = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { job_application_id } = req.params;
    const markAsRead = req.query.markAsRead === 'true';

    // Verify job application exists
    const jobApplication = await JobApplication.findOne({
      where: { job_application_id: parseInt(job_application_id) },
      include: [
        {
          model: JobPosting,
          as: 'job_posting',
          required: true,
        },
      ],
    });

    if (!jobApplication) {
      return next(
        new ErrorResponse(
          `Job application with id ${job_application_id} not found`,
          404
        )
      );
    }

    // Verify HR has access to this job posting
    const jobPosting = jobApplication.job_posting;
    if (
      jobPosting.hr_manager_id !== user.user_id &&
      jobPosting.company_id !== user.company_id
    ) {
      return next(new ErrorResponse('Access denied to this job posting', 403));
    }

    // Get messages
    const messages = await JobApplicationMessage.findAll({
      where: { job_application_id: parseInt(job_application_id) },
      order: [['created_at', 'ASC']],
      include: [
        {
          model: JobApplication,
          as: 'job_application',
          required: false,
        },
      ],
    });

    // Count unread messages from employee (sent by employee, not by HR)
    const unreadFromEmployee = messages.filter(
      (msg) => !msg.is_read && msg.sent_by !== user.user_id
    );

    // Mark messages as read only if markAsRead is true (when dialog is opened)
    if (markAsRead && unreadFromEmployee.length > 0) {
      await JobApplicationMessage.update(
        { is_read: true },
        {
          where: {
            message_id: unreadFromEmployee.map((msg) => msg.message_id),
          },
        }
      );
    }

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
      unreadCount: unreadFromEmployee.length,
    });
  }
);

/**
 * Send a message to HR (from employee)
 * @route POST /api/v1/recruiting/my-applications/:job_application_id/message
 * @access Private (Employee only)
 */
export const sendMessageToHR = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { job_application_id } = req.params;
    const { subject, message } = req.body;

    if (!message) {
      return next(new ErrorResponse('Message is required', 400));
    }

    // Verify job application exists and belongs to the user
    const jobApplication = await JobApplication.findOne({
      where: {
        job_application_id: parseInt(job_application_id),
        user_id: user.user_id,
      },
      include: [
        {
          model: JobPosting,
          as: 'job_posting',
          required: true,
        },
      ],
    });

    if (!jobApplication) {
      return next(
        new ErrorResponse(
          `Job application with id ${job_application_id} not found or access denied`,
          404
        )
      );
    }

    // Create message
    const newMessage = await JobApplicationMessage.create({
      job_application_id: parseInt(job_application_id),
      sent_by: user.user_id,
      subject: subject?.trim() || null,
      message: message.trim(),
      is_read: false,
    });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: newMessage,
    });
  }
);

/**
 * Get messages for employee's own job application
 * @route GET /api/v1/recruiting/my-applications/:job_application_id/messages
 * @access Private (Employee only)
 */
export const getMyApplicationMessages = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;
    const { job_application_id } = req.params;

    // Verify job application exists and belongs to the user
    const jobApplication = await JobApplication.findOne({
      where: {
        job_application_id: parseInt(job_application_id),
        user_id: user.user_id,
      },
    });

    if (!jobApplication) {
      return next(
        new ErrorResponse(
          `Job application with id ${job_application_id} not found or access denied`,
          404
        )
      );
    }

    // Get messages
    const messages = await JobApplicationMessage.findAll({
      where: { job_application_id: parseInt(job_application_id) },
      order: [['created_at', 'ASC']],
      include: [
        {
          model: JobApplication,
          as: 'job_application',
          required: false,
        },
      ],
    });

    // Mark messages as read if they were sent by HR (not by the employee)
    const unreadMessages = messages.filter(
      (msg) => !msg.is_read && msg.sent_by !== user.user_id
    );

    if (unreadMessages.length > 0) {
      await JobApplicationMessage.update(
        { is_read: true },
        {
          where: {
            message_id: unreadMessages.map((msg) => msg.message_id),
          },
        }
      );
    }

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
      unreadCount: unreadMessages.length,
    });
  }
);

/**
 * Get unread message count for employee's applications
 * @route GET /api/v1/recruiting/my-applications/messages/unread-count
 * @access Private (Employee only)
 */
export const getMyUnreadMessageCount = asyncHandler(
  async (req: Request, res: Response, next) => {
    const { user } = req;

    // Get all user's applications
    const applications = await JobApplication.findAll({
      where: {
        user_id: user.user_id,
        status: 'liked',
      },
      attributes: ['job_application_id'],
    });

    const applicationIds = applications.map((app) => app.job_application_id);

    if (applicationIds.length === 0) {
      return res.status(200).json({
        success: true,
        unreadCount: 0,
        unreadByApplication: {},
      });
    }

    // Get all messages for these applications
    const allMessages = await JobApplicationMessage.findAll({
      where: {
        job_application_id: applicationIds,
      },
      attributes: ['job_application_id', 'is_read', 'sent_by'],
    });

    // Count unread messages per application (sent by HR, not by the employee)
    const unreadByApplication: Record<number, number> = {};
    const totalByApplication: Record<number, number> = {};

    allMessages.forEach((msg) => {
      const appId = msg.job_application_id;
      
      // Count total messages
      totalByApplication[appId] = (totalByApplication[appId] || 0) + 1;
      
      // Count unread messages (sent by HR, not by the employee)
      if (!msg.is_read && msg.sent_by !== user.user_id) {
        unreadByApplication[appId] = (unreadByApplication[appId] || 0) + 1;
      }
    });

    const totalUnreadCount = Object.values(unreadByApplication).reduce(
      (sum, count) => sum + count,
      0
    );

    res.status(200).json({
      success: true,
      unreadCount: totalUnreadCount,
      unreadByApplication,
      totalByApplication,
    });
  }
);
