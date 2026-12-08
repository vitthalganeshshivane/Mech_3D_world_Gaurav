const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateCustomer, authenticateAdmin } = require('../middleware/auth');
const reviewController = require('../controllers/reviewController');

const router = express.Router();

router.get('/reviews/public', reviewController.listPublicReviews);
router.get('/reviews/my', authenticateCustomer, reviewController.listMyReviews);
router.post(
  '/reviews',
  authenticateCustomer,
  [
    body('productId').notEmpty().withMessage('Product ID is required.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('title').trim().notEmpty().withMessage('Review title is required.'),
    body('content').trim().notEmpty().withMessage('Review content is required.'),
  ],
  validateRequest,
  reviewController.submitReview
);

router.get('/admin/reviews', authenticateAdmin, reviewController.listAdminReviews);
router.put('/admin/reviews/:id/moderate', authenticateAdmin, reviewController.moderateReview);
router.delete('/admin/reviews/:id', authenticateAdmin, reviewController.deleteReview);

module.exports = router;
