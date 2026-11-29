import express from 'express';

import {
  createCvCertificate,
  createCvEducation,
  createCvLife,
  createCvPosition,
  createCvProject,
  deleteCvCertificate,
  deleteCvEducation,
  deleteCvLife,
  deleteCvPosition,
  deleteCvProject,
  deleteGoal,
  deleteInterest,
  deleteKeyword,
  deleteLanguage,
  deleteLink,
  deleteProfilePdf,
  deleteSkill,
  getAllSkills,
  getAvailableLanguages,
  getAvailableLinks,
  getGoals,
  getInterests,
  getKeywords,
  getLanguages,
  getLinks,
  getProfile,
  getProfilePdf,
  getSkills,
  queryProfiles,
  setGoal,
  setInterest,
  setKeyword,
  setLanguage,
  setLink,
  setSkill,
  updateCvCertificate,
  updateCvEducation,
  updateCvLife,
  updateCvPosition,
  updateCvProject,
  updateProfile,
  uploadProfilePdf,
} from '../controllers/profile';

const router = express.Router({ mergeParams: true });

import { protect } from '../middleware/auth';
import { canViewProfile } from '../middleware/profileAccess';

// prefixed /profile...
router.route('/query/:encodedQueryString').get(protect, queryProfiles);

router
  .route('/pdf/')
  .put(protect, uploadProfilePdf)
  .delete(protect, deleteProfilePdf);

router.route('/goals/:profile_id').get(protect, getGoals);
router.route('/goal/').post(protect, setGoal);
router.route('/goal/:goal_id').delete(protect, deleteGoal);

router.route('/skills/all').get(protect, getAllSkills);
router.route('/skills/:profile_id').get(protect, getSkills);
router.route('/skill/').post(protect, setSkill);
router.route('/skill/:skill_id').delete(protect, deleteSkill);

router.route('/interests/:profile_id').get(protect, getInterests);
router.route('/interest/').post(protect, setInterest);
router.route('/interest/:interest_id').delete(protect, deleteInterest);

router.route('/keywords/:profile_id').get(protect, getKeywords);
router.route('/keyword/').post(protect, setKeyword);
router.route('/keyword/:keyword_id').delete(protect, deleteKeyword);

router.route('/available-links/').get(getAvailableLinks);
router.route('/links/:profile_id').get(protect, getLinks);
router.route('/link/').post(protect, setLink);
router.route('/link/:profile_link_id').delete(protect, deleteLink);

router.route('/available-languages/').get(getAvailableLanguages);
router.route('/available-languages/').get(getAvailableLinks);
router.route('/languages/:profile_id').get(protect, getLanguages);
router.route('/language/').post(protect, setLanguage);
router.route('/language/:language_id').delete(protect, deleteLanguage);

router.route('/cv/certificate/').post(protect, createCvCertificate);
router
  .route('/cv/certificate/:cv_certificate_id')
  .put(protect, updateCvCertificate)
  .delete(protect, deleteCvCertificate);

router.route('/cv/education/').post(protect, createCvEducation);
router
  .route('/cv/education/:cv_education_id')
  .put(protect, updateCvEducation)
  .delete(protect, deleteCvEducation);

router.route('/cv/life/').post(protect, createCvLife);
router
  .route('/cv/life/:cv_life_id')
  .put(protect, updateCvLife)
  .delete(protect, deleteCvLife);

router.route('/cv/position/').post(protect, createCvPosition);
router
  .route('/cv/position/:cv_position_id')
  .put(protect, updateCvPosition)
  .delete(protect, deleteCvPosition);

router.route('/cv/project/:cv_position_id').post(protect, createCvProject);
router
  .route('/cv/project/:cv_project_id')
  .put(protect, updateCvProject)
  .delete(protect, deleteCvProject);

router.route('/:user_id').get(protect, canViewProfile, getProfile); // get user object with profile attached > user_id param is optional
router.route('/').get(protect, getProfile); // get user object with profile attached > user_id param is optional
router.route('/').put(protect, updateProfile); // get user object with profile attached > user_id param is optional

export default router;
