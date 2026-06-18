const express = require('express');
const { query, body } = require('express-validator');
const { getStores, getStoreById, getStoreDetails } = require('../controllers/storeController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get(
  '/',
  [
    query('search').optional().isString().trim(),
    query('address').optional().isString().trim(),
  ],
  validateRequest,
  getStores
);

const { optionalAuth } = require('../middleware/authMiddleware');

router.get('/:id', getStoreById);
router.get('/:id/details', optionalAuth, getStoreDetails);

module.exports = router;
