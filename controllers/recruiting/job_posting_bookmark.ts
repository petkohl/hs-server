import { Position } from 'database/models/position';
import { JobBookmark } from 'database/models/recruiting/job_bookmark';
import { JobPosting } from 'database/models/recruiting/job_posting';
import { User } from 'database/models/user';
import asyncHandler from 'middleware/async';
import ErrorResponse from 'utils/errorResponse';

/**
 * Bookmark a job posting
 * @route POST /api/v1/recruiting/:job_posting_id/bookmark
 * @access Private (Employee only)
 */
export const bookmarkJobPosting = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;
  const { notes } = req.body;

  // Verify job posting exists
  const jobPosting = await JobPosting.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
    },
  });

  if (!jobPosting) {
    return next(
      new ErrorResponse(`Job posting with id ${job_posting_id} not found`, 404)
    );
  }

  // Check if already bookmarked
  const existingBookmark = await JobBookmark.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      user_id: user.user_id,
    },
  });

  if (existingBookmark) {
    return next(new ErrorResponse('Job posting is already bookmarked', 400));
  }

  // Create bookmark
  const bookmark = await JobBookmark.create({
    job_posting_id: parseInt(job_posting_id),
    user_id: user.user_id,
    notes: notes || null,
  });

  res.status(201).json({
    success: true,
    message: 'Job posting bookmarked successfully',
    data: bookmark,
  });
});

/**
 * Remove bookmark
 * @route DELETE /api/v1/recruiting/:job_posting_id/bookmark
 * @access Private (Employee only)
 */
export const removeBookmark = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;

  const bookmark = await JobBookmark.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      user_id: user.user_id,
    },
  });

  if (!bookmark) {
    return next(new ErrorResponse('Job posting is not bookmarked', 404));
  }

  await bookmark.destroy();

  res.status(200).json({
    success: true,
    message: 'Bookmark removed successfully',
  });
});

/**
 * Get user's bookmarked job postings
 * @route GET /api/v1/recruiting/my-bookmarks
 * @access Private (Employee only)
 */
export const getMyBookmarks = asyncHandler(async (req, res, next) => {
  const { user } = req;

  const bookmarks = await JobBookmark.findAll({
    where: {
      user_id: user.user_id,
    },
    include: [
      {
        model: JobPosting,
        required: false, // Include even if job posting is deleted/archived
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
    count: bookmarks.length,
    data: bookmarks,
  });
});

/**
 * Check if user has bookmarked a job posting
 * @route GET /api/v1/recruiting/:job_posting_id/bookmark-status
 * @access Private (Employee only)
 */
export const getBookmarkStatus = asyncHandler(async (req, res, next) => {
  const { job_posting_id } = req.params;
  const { user } = req;

  const bookmark = await JobBookmark.findOne({
    where: {
      job_posting_id: parseInt(job_posting_id),
      user_id: user.user_id,
    },
  });

  res.status(200).json({
    success: true,
    isBookmarked: !!bookmark,
    bookmark: bookmark || null,
  });
});
