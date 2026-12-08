const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Collection name is required.'],
      trim: true,
      maxlength: [80, 'Collection name cannot exceed 80 characters.'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Collection', collectionSchema);
