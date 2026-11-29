import express from 'express';

import {
  getInterviewsForApplication,
  scheduleInterview,
} from '../controllers/recruiting/job_application_interview';
import {
  getMessagesForApplication,
  getMyApplicationMessages,
  getMyUnreadMessageCount,
  sendMessageToCandidate,
  sendMessageToHR,
} from '../controllers/recruiting/job_application_message';
import {
  createJobPosting,
  deleteJobPosting,
  getJobPosting,
  getJobPostings,
  getManagedJobPostings,
  updateJobPosting,
} from '../controllers/recruiting/job_posting';
import {
  bookmarkJobPosting,
  getBookmarkStatus,
  getMyBookmarks,
  removeBookmark,
} from '../controllers/recruiting/job_posting_bookmark';
import {
  getJobPostingCandidates,
  updateApplicationPriority,
  updateApplicationsSortOrder,
} from '../controllers/recruiting/job_posting_candidates';
import {
  getLikeStatus,
  getMyLikes,
  likeJobPosting,
  unlikeJobPosting,
} from '../controllers/recruiting/job_posting_like';
import {
  getMatchedJobPostings,
  getMatchingOptions,
  getMatchingWeights,
  updateMatchingWeights,
} from '../controllers/recruiting/job_posting_matching';
import {
  getJobPostingMatchingOptions,
  getJobPostingMatchingWeights,
  getMatchedProfiles,
  updateJobPostingMatchingWeights,
} from '../controllers/recruiting/job_posting_profile_matching';

const router = express.Router({ mergeParams: true });

import { protect, requireHr } from '../middleware/role';

// Get managed job postings (HR only - must be before /:job_posting_id)
router.route('/managed').get(protect, requireHr, getManagedJobPostings);

// Get matched job postings (Employee only - must be before /:job_posting_id)
router.route('/matched').get(protect, getMatchedJobPostings);

// Get/Update matching weights (Employee only - must be before /:job_posting_id)
router.route('/matching-options').get(protect, getMatchingOptions);
router.route('/matching-weights').get(protect, getMatchingWeights);
router.route('/matching-weights').put(protect, updateMatchingWeights);

// Get my bookmarks (Employee only)
router.route('/my-bookmarks').get(protect, getMyBookmarks);

// Get my likes (Employee only)
router.route('/my-likes').get(protect, getMyLikes);

// Get unread message count for employee's applications (Employee only)
router
  .route('/my-applications/messages/unread-count')
  .get(protect, getMyUnreadMessageCount);

// Send message to HR (Employee only - must be before /:job_posting_id)
router
  .route('/my-applications/:job_application_id/message')
  .post(protect, sendMessageToHR);

// Get messages for employee's own application (Employee only - must be before /:job_posting_id)
router
  .route('/my-applications/:job_application_id/messages')
  .get(protect, getMyApplicationMessages);

// Get all job postings
router.route('/').get(protect, getJobPostings);

// Create a new job posting (HR only)
router.route('/').post(protect, requireHr, createJobPosting);

// Bulk update sort order (HR only - must be before /:job_posting_id)
router
  .route('/applications/sort-order')
  .put(protect, requireHr, updateApplicationsSortOrder);

// Update application priority (HR only - must be before /:job_posting_id)
router
  .route('/applications/:job_application_id/priority')
  .put(protect, requireHr, updateApplicationPriority);

// Send message to candidate (HR only - must be before /:job_posting_id)
router
  .route('/applications/:job_application_id/message')
  .post(protect, requireHr, sendMessageToCandidate);

// Get messages for application (HR only - must be before /:job_posting_id)
router
  .route('/applications/:job_application_id/messages')
  .get(protect, requireHr, getMessagesForApplication);

// Schedule interview for candidate (HR only - must be before /:job_posting_id)
router
  .route('/applications/:job_application_id/interview')
  .post(protect, requireHr, scheduleInterview);

// Get interviews for application (HR only - must be before /:job_posting_id)
router
  .route('/applications/:job_application_id/interviews')
  .get(protect, requireHr, getInterviewsForApplication);

// Get candidates for a job posting (HR only - must be before /:job_posting_id)
router
  .route('/:job_posting_id/candidates')
  .get(protect, requireHr, getJobPostingCandidates);

// HR Profile Matching (must be before /:job_posting_id)
router
  .route('/:job_posting_id/matching-options')
  .get(protect, requireHr, getJobPostingMatchingOptions);
router
  .route('/:job_posting_id/matching-weights')
  .get(protect, requireHr, getJobPostingMatchingWeights);
router
  .route('/:job_posting_id/matching-weights')
  .put(protect, requireHr, updateJobPostingMatchingWeights);
router
  .route('/:job_posting_id/matched-profiles')
  .get(protect, requireHr, getMatchedProfiles);

// Like/Unlike job posting (Employee only - must be before /:job_posting_id)
router.route('/:job_posting_id/like').post(protect, likeJobPosting);
router.route('/:job_posting_id/like').delete(protect, unlikeJobPosting);
router.route('/:job_posting_id/like-status').get(protect, getLikeStatus);

// Bookmark/Unbookmark job posting (Employee only - must be before /:job_posting_id)
router.route('/:job_posting_id/bookmark').post(protect, bookmarkJobPosting);
router.route('/:job_posting_id/bookmark').delete(protect, removeBookmark);
router
  .route('/:job_posting_id/bookmark-status')
  .get(protect, getBookmarkStatus);

// Get, update, or delete a specific job posting
router.route('/:job_posting_id').get(protect, getJobPosting);
router.route('/:job_posting_id').put(protect, requireHr, updateJobPosting);
router.route('/:job_posting_id').delete(protect, requireHr, deleteJobPosting);

export default router;
