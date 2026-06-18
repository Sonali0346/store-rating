const express = require('express');
const { param } = require('express-validator');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { getStoreRatings, getStoreSummary } = require('../controllers/ownerController');

const router = express.Router();

router.use(protect, authorize('owner'));

router.get(
  '/store/:storeId/ratings',
  [param('storeId').isInt().withMessage('Store ID must be an integer')],
  validateRequest,
  getStoreRatings
);

router.get(
  '/store/:storeId/summary',
  [param('storeId').isInt().withMessage('Store ID must be an integer')],
  validateRequest,
  getStoreSummary
);

module.exports = router;
