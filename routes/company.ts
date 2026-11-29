import express from 'express';

import {
  createCompany,
  deleteCompany,
  getAllCompanies,
  getCompany,
  getCompaniesSimple,
  updateCompany,
} from '../controllers/company';

const router = express.Router({ mergeParams: true });

import { protect } from '../middleware/auth';

router.route('/simple').get(protect, getCompaniesSimple);
router.route('/:company_id').get(protect, getCompany);
router.route('/:company_id').put(protect, updateCompany);
router.route('/').post(protect, createCompany);
router.route('/').get(protect, getAllCompanies);
router.route('/:company_id').delete(protect, deleteCompany);

export default router;
