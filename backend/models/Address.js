const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: [true, 'Address title is required.'], trim: true },
    recipientName: { type: String, required: [true, 'Recipient name is required.'], trim: true },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required.'],
      trim: true,
      match: [/^\+?[0-9]{7,15}$/, 'Please provide a valid mobile number.'],
    },
    addressLine1: { type: String, required: [true, 'Address line 1 is required.'], trim: true },
    addressLine2: { type: String, trim: true, default: '' },
    city: { type: String, required: [true, 'City is required.'], trim: true },
    state: { type: String, required: [true, 'State is required.'], trim: true },
    postalCode: { type: String, required: [true, 'Postal code is required.'], trim: true },
    country: { type: String, required: [true, 'Country is required.'], trim: true, default: 'India' },
    landmark: { type: String, trim: true, default: '' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Address', addressSchema);
