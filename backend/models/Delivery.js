const mongoose = require('mongoose');

const DELIVERY_STATUSES = [
  'Not Dispatched',
  'Ready for Dispatch',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
  'Delivery Issue',
];

const deliverySchema = new mongoose.Schema(
  {
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      required: true,
      unique: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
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
    recipientName: { type: String, trim: true, default: '' },
    deliveryMethod: { type: String, trim: true, default: '' },
    courierName: { type: String, trim: true, default: '' },
    trackingReference: { type: String, trim: true, default: '' },
    dispatchDate: { type: Date, default: null },
    expectedDeliveryDate: { type: Date, default: null },
    deliveryNotes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: DELIVERY_STATUSES,
      default: 'Not Dispatched',
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = {
  Delivery: mongoose.model('Delivery', deliverySchema),
  DELIVERY_STATUSES,
};
