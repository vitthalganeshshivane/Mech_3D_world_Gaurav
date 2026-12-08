const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateAdmin } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiters');
const adminAuthController = require('../controllers/adminAuthController');

const router = express.Router();

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Valid administrator email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  adminAuthController.loginAdmin
);

router.get('/me', authenticateAdmin, adminAuthController.getAdminMe);

router.put(
  '/change-password',
  authenticateAdmin,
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
  adminAuthController.changeAdminPassword
);

module.exports = router;
