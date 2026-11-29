import express from 'express';

import {
  bookmarkCourse,
  cancelRegistration,
  createCourse,
  createSession,
  deleteCourse,
  deleteSession,
  getCourse,
  getCourses,
  getCourseSessions,
  getCourseStats,
  getManagedCourses,
  getMyBookmarks,
  getMyRegistrations,
  getSession,
  getSessionRegistrations,
  getTrainers,
  registerForSession,
  removeBookmark,
  updateCourse,
  updateRegistration,
  updateSession,
} from '../controllers/learning';

const router = express.Router({ mergeParams: true });

import { protect, requireHr } from '../middleware/role';

// ====================================
// COURSES ROUTES
// ====================================

// Get managed courses (HR only - must be before /courses/:course_id)
router.route('/courses/managed').get(protect, requireHr, getManagedCourses);

// Get all courses (all users)
router.route('/courses').get(protect, getCourses);

// Create a new course (HR only)
router.route('/courses').post(protect, requireHr, createCourse);

// Get, update, or delete a specific course
router.route('/courses/:course_id').get(protect, getCourse);
router.route('/courses/:course_id').put(protect, requireHr, updateCourse);
router.route('/courses/:course_id').delete(protect, requireHr, deleteCourse);

// Get course statistics (HR only)
router
  .route('/courses/:course_id/stats')
  .get(protect, requireHr, getCourseStats);

// ====================================
// SESSIONS ROUTES
// ====================================

// Get all trainers (for session forms)
router.route('/trainers').get(protect, requireHr, getTrainers);

// Get all sessions for a course (all authenticated users)
router
  .route('/courses/:course_id/sessions')
  .get(protect, getCourseSessions)
  .post(protect, requireHr, createSession);

// Get, update, or delete a specific session (HR only)
router
  .route('/sessions/:session_id')
  .get(protect, requireHr, getSession)
  .put(protect, requireHr, updateSession)
  .delete(protect, requireHr, deleteSession);

// ====================================
// REGISTRATIONS ROUTES
// ====================================

// Get my registrations (all users - own data)
router.route('/registrations').get(protect, getMyRegistrations);

// Register for a session (all users)
router
  .route('/sessions/:session_id/register')
  .post(protect, registerForSession);

// Cancel registration (own or HR)
router
  .route('/registrations/:registration_id')
  .delete(protect, cancelRegistration);

// Update registration (HR only)
router
  .route('/registrations/:registration_id')
  .put(protect, requireHr, updateRegistration);

// Get all registrations for a session (HR only)
router
  .route('/sessions/:session_id/registrations')
  .get(protect, requireHr, getSessionRegistrations);

// ====================================
// BOOKMARKS ROUTES
// ====================================

// Remove bookmark (all users) - must be before /bookmarks route
router.route('/bookmarks/:bookmark_id').delete(protect, removeBookmark);

// Get my bookmarks (all users)
router.route('/bookmarks').get(protect, getMyBookmarks);

// Bookmark a course (all users)
router.route('/courses/:course_id/bookmark').post(protect, bookmarkCourse);

export default router;
