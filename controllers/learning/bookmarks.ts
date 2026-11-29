import { Course, CourseBookmark } from 'database/models';

import asyncHandler from '../../middleware/async';
import ErrorResponse from '../../utils/errorResponse';

/**
 * Get user's bookmarked courses
 * @route GET /api/v1/learning/bookmarks
 * @access Private
 */
export const getMyBookmarks = asyncHandler(async (req, res, next) => {
  const userId = req.user.user_id;

  const bookmarks = await CourseBookmark.findAll({
    where: { user_id: userId },
    include: [
      {
        model: Course,
        as: 'course',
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
 * Bookmark a course
 * @route POST /api/v1/learning/courses/:course_id/bookmark
 * @access Private
 */
export const bookmarkCourse = asyncHandler(async (req, res, next) => {
  const { course_id } = req.params;
  const userId = req.user.user_id;

  // Check if course exists
  const course = await Course.findByPk(parseInt(course_id));
  if (!course) {
    return next(
      new ErrorResponse(`Kurs mit ID ${course_id} nicht gefunden`, 404)
    );
  }

  // Check if already bookmarked
  const existingBookmark = await CourseBookmark.findOne({
    where: {
      course_id: parseInt(course_id),
      user_id: userId,
    },
  });

  if (existingBookmark) {
    return next(new ErrorResponse('Kurs ist bereits vorgemerkt', 400));
  }

  // Create bookmark
  const bookmark = await CourseBookmark.create({
    course_id: parseInt(course_id),
    user_id: userId,
    notes: req.body.notes || null,
  });

  res.status(201).json({
    success: true,
    message: 'Kurs wurde vorgemerkt',
    data: bookmark,
  });
});

/**
 * Remove bookmark
 * @route DELETE /api/v1/learning/bookmarks/:bookmark_id
 * @access Private
 */
export const removeBookmark = asyncHandler(async (req, res, next) => {
  const { bookmark_id } = req.params;
  const userId = req.user.user_id;

  // Find bookmark and verify it belongs to the user
  const bookmark = await CourseBookmark.findOne({
    where: {
      bookmark_id: parseInt(bookmark_id),
      user_id: userId,
    },
  });

  if (!bookmark) {
    return next(
      new ErrorResponse(`Vormerkung mit ID ${bookmark_id} nicht gefunden`, 404)
    );
  }

  await bookmark.destroy();

  res.status(200).json({
    success: true,
    message: 'Vormerkung wurde entfernt',
    data: {},
  });
});
