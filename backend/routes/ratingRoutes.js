const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { submitRating, updateRating } = require('../controllers/ratingController');

const router = express.Router();

router.post(
  '/:storeId/rating',
  protect,
  [
    param('storeId').isInt().withMessage('Store ID must be an integer'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
  ],
  validateRequest,
  submitRating
);

router.put(
  '/:storeId/rating',
  protect,
  [
    param('storeId').isInt().withMessage('Store ID must be an integer'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
  ],
  validateRequest,
  updateRating
);

module.exports = router;
