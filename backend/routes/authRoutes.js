const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateCustomer } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiters');
const authController = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  authLimiter,
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.').isLength({ min: 2, max: 100 }),
    body('email').trim().isEmail().withMessage('Valid email address is required.'),
    body('mobile').trim().matches(/^\+?[0-9]{7,15}$/).withMessage('Valid mobile number (7-15 digits) is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match.');
      }
      return true;
    }),
  ],
  validateRequest,
  authController.registerCustomer
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Valid email address is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  authController.loginCustomer
);

router.get('/me', authenticateCustomer, authController.getMe);

router.put(
  '/profile',
  authenticateCustomer,
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.').isLength({ min: 2, max: 100 }),
    body('email').trim().isEmail().withMessage('Valid email address is required.'),
    body('mobile').trim().matches(/^\+?[0-9]{7,15}$/).withMessage('Valid mobile number is required.'),
  ],
  validateRequest,
  authController.updateProfile
);

router.put(
  '/change-password',
  authenticateCustomer,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters long.'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match.');
      }
      return true;
    }),
  ],
  validateRequest,
  authController.changePassword
);

module.exports = router;
