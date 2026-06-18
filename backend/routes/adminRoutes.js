const express = require('express');
const { body, param } = require('express-validator');
const {
  createUser,
  createStore,
  getAllUsers,
  getAllStores,
  getDashboardStats,
  getUserById,
  getStoreRatingsAdmin,
} = require('../controllers/adminController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.post(
  '/users',
  [
    body('name')
      .isLength({ min: 20, max: 60 })
      .withMessage('Name must be 20-60 characters'),
    body('email').isEmail().withMessage('Must be a valid email'),
    body('password')
      .isLength({ min: 8, max: 16 })
      .matches(/[A-Z]/)
      .withMessage('Password must contain at least one uppercase letter')
      .matches(/[!@#$%^&*(),.?":{}|<>]/)
      .withMessage('Password must contain at least one special character'),
    body('role').isIn(['admin','user', 'owner']).withMessage('Role must be admin, user or owner'),
  ],
  validateRequest,
  createUser
);

router.get('/users', getAllUsers);
router.get('/users/:id', [ param('id').isInt().withMessage('User ID must be integer') ], getUserById);

router.post(
  '/stores',
  [
    body('name')
      .isLength({ min: 20, max: 60 })
      .withMessage('Store name must be 20-60 characters'),
    body('address')
      .isLength({ max: 400 })
      .withMessage('Address must be 400 characters or less'),
  ],
  validateRequest,
  createStore
);

router.get('/stores', getAllStores);
router.get('/stores/:storeId/ratings', [ param('storeId').isInt().withMessage('Store ID must be integer') ], getStoreRatingsAdmin);
router.get('/dashboard', getDashboardStats);

module.exports = router;
