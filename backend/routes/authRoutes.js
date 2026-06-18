const express = require('express');
const { body } = require('express-validator');
const { register, login, updatePassword } = require('../controllers/authController');
const { validateRequest } = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const passwordRules = [
  body('password')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8-16 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage('Password must contain at least one special character'),
];

router.post(
  '/register',
  [
    body('name')
      .isLength({ min: 20, max: 60 })
      .withMessage('Name must be 20-60 characters'),
    body('email').isEmail().withMessage('Must be a valid email'),
    ...passwordRules,
    body('role')
      .isIn(['admin', 'user', 'owner'])
      .withMessage('Role must be admin, user, or owner'),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Must be a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  login
);

router.put(
  '/update-password',
  protect,
  [
    body('oldPassword').notEmpty().withMessage('Old password required'),
    body('newPassword')
      .isLength({ min: 8, max: 16 })
      .withMessage('Password must be 8-16 characters')
      .matches(/[A-Z]/)
      .withMessage('Password must contain at least one uppercase letter')
      .matches(/[!@#$%^&*(),.?":{}|<>]/)
      .withMessage('Password must contain at least one special character'),
  ],
  validateRequest,
  updatePassword
);

module.exports = router;
