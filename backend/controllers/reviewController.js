const Review = require('../models/Review');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { notifyAdmin, notifyCustomer } = require('../services/notificationService');

async function listPublicReviews(req, res, next) {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const filter = { moderationStatus: 'Approved' };
    if (req.query.productId) filter.product = req.query.productId;

    const reviews = await Review.find(filter)
      .populate('customer', 'fullName')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .limit(limit);

    return sendSuccess(res, { reviews });
  } catch (err) {
    next(err);
  }
}

async function listMyReviews(req, res, next) {
  try {
    const reviews = await Review.find({ customer: req.user._id })
      .populate('product', 'name slug mainImage')
      .sort({ createdAt: -1 });
    return sendSuccess(res, { reviews });
  } catch (err) {
    next(err);
  }
}

async function submitReview(req, res, next) {
  try {
    const { productId, rating, title, content } = req.body;
    const product = await Product.findOne({ _id: productId, status: 'published', isDeleted: false });
    if (!product) return sendError(res, 'Product not found.', 404);

    const existing = await Review.findOne({ product: product._id, customer: req.user._id });
    if (existing) {
      return sendError(res, 'You have already submitted a review for this product.', 409);
    }

    const review = await Review.create({
      product: product._id,
      customer: req.user._id,
      rating: Number(rating),
      title: title.trim(),
      content: content.trim(),
      moderationStatus: 'Pending Approval',
    });

    await notifyAdmin({
      title: 'New Product Review Awaiting Moderation',
      message: `${req.user.fullName} submitted a ${rating}-star review for "${product.name}".`,
      type: 'review_submitted',
      relatedReview: review._id,
      actionUrl: '/admin/reviews',
    });

    return sendSuccess(
      res,
      { review },
      'Review submitted and is pending administrator approval.',
      201
    );
  } catch (err) {
    next(err);
  }
}

async function listAdminReviews(req, res, next) {
  try {
    const filter = {};
    if (req.query.moderationStatus) filter.moderationStatus = req.query.moderationStatus;
    const reviews = await Review.find(filter)
      .populate('customer', 'fullName email')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 });
    return sendSuccess(res, { reviews });
  } catch (err) {
    next(err);
  }
}

async function moderateReview(req, res, next) {
  try {
    const { moderationStatus, moderationNote = '' } = req.body;
    if (!['Approved', 'Rejected', 'Hidden'].includes(moderationStatus)) {
      return sendError(res, 'Invalid moderation status.', 400);
    }

    const review = await Review.findById(req.params.id).populate('product', 'name slug');
    if (!review) return sendError(res, 'Review not found.', 404);

    review.moderationStatus = moderationStatus;
    review.moderationNote = moderationNote;
    review.moderatedBy = req.admin._id;
    review.moderatedAt = new Date();
    await review.save();

    await notifyCustomer({
      customerId: review.customer,
      title: `Review ${moderationStatus}`,
      message: `Your review for "${review.product?.name || 'a product'}" was marked as ${moderationStatus}.`,
      type: 'review_moderated',
      relatedReview: review._id,
      actionUrl: '/account/reviews',
    });

    return sendSuccess(res, { review }, `Review ${moderationStatus.toLowerCase()}.`);
  } catch (err) {
    next(err);
  }
}

async function deleteReview(req, res, next) {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 'Review not found.', 404);
    return sendSuccess(res, null, 'Review deleted.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPublicReviews,
  listMyReviews,
  submitReview,
  listAdminReviews,
  moderateReview,
  deleteReview,
};
