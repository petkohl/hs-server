import express from 'express';

import {
  activateTemplate,
  completeUserInstance,
  confirmUserInstance,
  createGoals,
  createTemplate,
  deleteGoal,
  getAllTemplates,
  getRatingScale,
  getResolvedTemplateForUser,
  getTemplate,
  getTemplates,
  getUserGoalAgreements,
  getUserInstance,
  saveFinalReview,
  saveInterimReview,
  startFinalReview,
  updateDevelopmentGoals,
  updateGoal,
  updateTemplate,
} from '../controllers/goal_agreement/index';
import {
  protect,
  requireHrAdmin,
  requireHrGoalAgreement,
  requireTemplateAdmin,
  requireTemplateAdminPermissions,
} from '../middleware/role';

const router = express.Router();

// User goal agreement routes (more specific routes first)
router.get('/user/:user_id/goal-agreements', protect, getUserGoalAgreements);
router.get('/user-instances/:user_instance_id', protect, getUserInstance);
router.post('/user-instances/:user_instance_id/goals', protect, createGoals);

router.put('/goals/:agoal_id', protect, updateGoal);
router.delete('/goals/:agoal_id', protect, deleteGoal);
router.post(
  '/user-instances/:user_instance_id/complete',
  protect,
  completeUserInstance
);
router.post(
  '/user-instances/:user_instance_id/confirm',
  protect,
  confirmUserInstance
);
router.post(
  '/user-instances/:user_instance_id/interim-review',
  protect,
  saveInterimReview
);
router.post(
  '/user-instances/:user_instance_id/final-review',
  protect,
  saveFinalReview
);
router.post(
  '/user-instances/:user_instance_id/start-final-review',
  protect,
  startFinalReview
);
router.put(
  '/user-instances/:user_instance_id/development-goals',
  protect,
  updateDevelopmentGoals
);

// Template routes
// Template-Admin & HR-Admin Routes (Template Management)
router.get(
  '/templates/all',
  protect,
  requireTemplateAdminPermissions,
  getAllTemplates
); // All templates (for Template Admin)
router.get('/templates/company/:company_id', protect, getTemplates); // Company templates (Template Admin, HR Admin or company users)
router.get(
  '/templates/resolve/:company_id/:user_level',
  protect,
  getResolvedTemplateForUser
); // Resolved template with inheritance
router.get('/templates/:template_id', protect, getTemplate);
router.post(
  '/templates',
  protect,
  requireTemplateAdminPermissions,
  createTemplate
); // Only Template Admin can create
router.put(
  '/templates/:template_id',
  protect,
  requireTemplateAdminPermissions,
  updateTemplate
); // Only Template Admin can update
router.post(
  '/templates/:template_id/activate',
  protect,
  requireTemplateAdminPermissions,
  activateTemplate
); // Only Template Admin can activate

// Rating scale routes
router.get('/rating-scales/:type', protect, getRatingScale);

export default router;
