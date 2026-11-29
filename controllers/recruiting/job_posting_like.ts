import { Position } from 'database/models/position';
import { JobApplication } from 'database/models/recruiting/job_application';
import { JobBookmark } from 'database/models/recruiting/job_bookmark';
import { JobPosting } from 'database/models/recruiting/job_posting';
import { User } from 'database/models/user';
import asyncHandler from 'middleware/async';
import { Op } from 'sequelize';
import ErrorResponse from 'utils/errorResponse';

/**
 * Like a job posting (create application)
 * @route POST /api/v1/recruiting/:job_posting_id/like
 * @access Private (Employee only)
 */
export const likeJobPosting = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;
  const { motivation_text } = req.body;

  // Verify job posting exists and is online
  const jobPosting = await JobPosting.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      status: 'online', // Only allow liking online job postings
    },
  });

  if (!jobPosting) {
    return next(
      new ErrorResponse(
        `Job posting with id ${job_posting_id} not found or not available`,
        404
      )
    );
  }

  // Check if an application already exists (regardless of status) to avoid unique constraint error
  const existingApplication = await JobApplication.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      user_id: user.user_id,
    },
  });

  // If bookmarked, remove bookmark when liking (bookmark first, then like removes bookmark)
  const existingBookmark = await JobBookmark.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      user_id: user.user_id,
    },
  });

  if (existingBookmark) {
    await existingBookmark.destroy();
  }

  let application;
  if (existingApplication) {
    // If application exists and is already liked, return error
    if (existingApplication.status === 'liked') {
      return next(new ErrorResponse('Job posting is already liked', 400));
    }
    // If application exists but is withdrawn, update status to liked
    await existingApplication.update({
      status: 'liked',
      motivation_text:
        motivation_text || existingApplication.motivation_text || null,
    });
    application = existingApplication;
  } else {
    // Create new application (like) if no existing one
    // Use try-catch to handle race condition where two requests try to create at the same time
    try {
      application = await JobApplication.create({
        job_posting_id: parseInt(job_posting_id),
        user_id: user.user_id,
        motivation_text: motivation_text || null,
        status: 'liked',
      });
    } catch (error: any) {
      // If unique constraint error, the application was created by another request
      // Fetch the existing one
      if (
        error.name === 'SequelizeUniqueConstraintError' ||
        error.name === 'UniqueConstraintError'
      ) {
        const createdApplication = await JobApplication.findOne({
          where: {
            job_posting_id: parseInt(job_posting_id),
            user_id: user.user_id,
          },
        });
        if (createdApplication) {
          // If it was created as 'liked', return it
          if (createdApplication.status === 'liked') {
            application = createdApplication;
          } else {
            // If it was created as 'withdrawn' (shouldn't happen), update it
            await createdApplication.update({ status: 'liked' });
            application = createdApplication;
          }
        } else {
          // If we can't find it, return the original error
          return next(new ErrorResponse('Failed to create application', 500));
        }
      } else {
        // For other errors, pass them through
        throw error;
      }
    }
  }

  res.status(201).json({
    success: true,
    message: 'Job posting liked successfully',
    data: application,
  });
});

/**
 * Unlike a job posting (withdraw application)
 * @route DELETE /api/v1/recruiting/:job_posting_id/like
 * @access Private (Employee only)
 */
export const unlikeJobPosting = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;

  const application = await JobApplication.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      user_id: user.user_id,
      status: 'liked',
    },
  });

  if (!application) {
    return next(new ErrorResponse('Job posting is not liked', 404));
  }

  // Update status to withdrawn instead of deleting
  await application.update({ status: 'withdrawn' });

  res.status(200).json({
    success: true,
    message: 'Job posting unliked successfully',
  });
});

/**
 * Get user's liked job postings
 * @route GET /api/v1/recruiting/my-likes
 * @access Private (Employee only)
 */
export const getMyLikes = asyncHandler(async (req, res, next) => {
  const { user } = req;

  const applications = await JobApplication.findAll({
    where: {
      user_id: user.user_id,
      status: 'liked',
    },
    include: [
      {
        model: JobPosting,
        include: [
          {
            model: Position,
            attributes: ['position_id', 'position_title'],
            required: false,
          },
        ],
      },
    ],
    order: [['created_at', 'DESC']],
  });

  res.status(200).json({
    success: true,
    count: applications.length,
    data: applications,
  });
});

/**
 * Check if user has liked a job posting
 * @route GET /api/v1/recruiting/:job_posting_id/like-status
 * @access Private (Employee only)
 */
export const getLikeStatus = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;

  const application = await JobApplication.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      user_id: user.user_id,
      status: 'liked',
    },
  });

  res.status(200).json({
    success: true,
    isLiked: !!application,
    application: application || null,
  });
});
