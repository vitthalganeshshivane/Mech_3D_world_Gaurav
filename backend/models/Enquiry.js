const mongoose = require('mongoose');

const ENQUIRY_STATUSES = [
  'New Enquiry',
  'Under Discussion',
  'Quotation Sent',
  'Accepted',
  'Rejected',
  'Cancelled',
  'In Production',
  'Ready for Delivery',
  'Completed',
];

const enquiryItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productSnapshot: {
      name: { type: String, default: '' },
      slug: { type: String, default: '' },
      sku: { type: String, default: '' },
      price: { type: Number, default: 0 },
      salePrice: { type: Number, default: null },
      effectivePrice: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      mainImageUrl: { type: String, default: '' },
      paymentTerms: {
        advanceType: { type: String, default: 'none' },
        advanceValue: { type: Number, default: 0 },
        remainingNote: { type: String, default: '' },
        instructions: { type: String, default: '' },
        refundPolicy: { type: String, default: '' },
        cancellationPolicy: { type: String, default: '' },
      },
    },
    quantity: { type: Number, required: true, min: 1 },
    preferredMaterialName: { type: String, default: '' },
    preferredColourName: { type: String, default: '' },
    customizationNotes: { type: String, default: '' },
  },
  { _id: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    previousStatus: { type: String, default: '' },
    newStatus: { type: String, required: true },
    changedByAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    note: { type: String, default: '' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const enquirySchema = new mongoose.Schema(
  {
    referenceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    enquiryType: {
      type: String,
      enum: ['individual', 'cart', 'custom'],
      required: true,
      index: true,
    },
    items: [enquiryItemSchema],
    estimatedTotal: {
      type: Number,
      default: null,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    customDetails: {
      projectName: { type: String, default: '' },
      description: { type: String, default: '' },
      intendedUse: { type: String, default: '' },
      lengthMm: { type: Number, default: null },
      widthMm: { type: Number, default: null },
      heightMm: { type: Number, default: null },
      preferredMaterial: { type: String, default: '' },
      preferredColour: { type: String, default: '' },
      quantity: { type: Number, default: 1 },
      additionalRequirements: { type: String, default: '' },
    },
    deliveryAddressSnapshot: {
      title: { type: String, default: '' },
      recipientName: { type: String, default: '' },
      mobile: { type: String, default: '' },
      addressLine1: { type: String, default: '' },
      addressLine2: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      postalCode: { type: String, default: '' },
      country: { type: String, default: '' },
      landmark: { type: String, default: '' },
    },
    customerNotes: { type: String, trim: true, default: '' },
    adminNotes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: 'New Enquiry',
      index: true,
    },
    statusHistory: [statusHistorySchema],
    paymentTermsOverride: {
      isOverridden: { type: Boolean, default: false },
      advanceType: { type: String, enum: ['none', 'percentage', 'fixed'], default: 'none' },
      advanceValue: { type: Number, min: 0, default: 0 },
      agreedAdvanceAmount: { type: Number, min: 0, default: null },
      remainingAmount: { type: Number, min: 0, default: null },
      instructions: { type: String, default: '' },
      refundPolicy: { type: String, default: '' },
      cancellationPolicy: { type: String, default: '' },
      paymentRecordedStatus: {
        type: String,
        enum: ['unpaid', 'advance_recorded', 'fully_recorded'],
        default: 'unpaid',
      },
      recordedAmount: { type: Number, min: 0, default: 0 },
      recordedNote: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ customer: 1, createdAt: -1 });

module.exports = {
  Enquiry: mongoose.model('Enquiry', enquirySchema),
  ENQUIRY_STATUSES,
};
