const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: [1, 'Rating must be between 1 and 5.'],
      max: [5, 'Rating must be between 1 and 5.'],
    },
    title: {
      type: String,
      required: [true, 'Review title is required.'],
      trim: true,
      maxlength: [120, 'Review title cannot exceed 120 characters.'],
    },
    content: {
      type: String,
      required: [true, 'Review content is required.'],
      trim: true,
      maxlength: [2000, 'Review content cannot exceed 2000 characters.'],
    },
    moderationStatus: {
      type: String,
      enum: ['Pending Approval', 'Approved', 'Rejected', 'Hidden'],
      default: 'Pending Approval',
      index: true,
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    moderatedAt: {
      type: Date,
      default: null,
    },
    moderationNote: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

reviewSchema.index({ product: 1, customer: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
