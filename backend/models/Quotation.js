const mongoose = require('mongoose');

const quotationLineItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    customizationDetails: { type: String, default: '' },
  },
  { _id: true }
);

const quotationSchema = new mongoose.Schema(
  {
    quotationNumber: {
      type: String,
      required: true,
      unique: true,
    },
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      required: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    lineItems: [quotationLineItemSchema],
    additionalCharges: { type: Number, min: 0, default: 0 },
    discount: { type: Number, min: 0, default: 0 },
    finalAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    validUntil: { type: Date, default: null },
    notes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Draft', 'Sent', 'Accepted', 'Rejected', 'Superseded'],
      default: 'Draft',
      index: true,
    },
    paymentTermsSnapshot: {
      advanceType: { type: String, default: 'none' },
      advanceValue: { type: Number, default: 0 },
      agreedAdvanceAmount: { type: Number, default: null },
      remainingAmount: { type: Number, default: null },
      instructions: { type: String, default: '' },
      refundPolicy: { type: String, default: '' },
      cancellationPolicy: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

quotationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Quotation', quotationSchema);
