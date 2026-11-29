import express from 'express';

import {
  createSavedFilter,
  deleteSavedFilter,
  getSavedFilter,
  getSavedFilters,
  getSharedFilters,
  shareFilter,
  updateSavedFilter,
} from '../controllers/saved_filter';
import { protect, requireHr } from '../middleware/role';

const router = express.Router();

// All routes are protected
router.use(protect);

// GET /api/saved-filters - Get all saved filters for user
router.get('/', getSavedFilters);

// GET /api/saved-filters/shared - Get shared filters (HR only)
router.get('/shared', getSharedFilters);

// GET /api/saved-filters/:filterId - Get specific filter
router.get('/:filterId', getSavedFilter);

// POST /api/saved-filters - Create new filter
router.post('/', createSavedFilter);

// PUT /api/saved-filters/:filterId - Update filter
router.put('/:filterId', updateSavedFilter);

// DELETE /api/saved-filters/:filterId - Delete filter
router.delete('/:filterId', deleteSavedFilter);

// POST /api/saved-filters/:filterId/share - Share filter with users
router.post('/:filterId/share', shareFilter);

export default router;
