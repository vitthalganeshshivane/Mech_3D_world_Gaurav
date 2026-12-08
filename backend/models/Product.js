const mongoose = require('mongoose');

const imageSubSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required.'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters.'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
      default: '',
    },
    shortDescription: {
      type: String,
      trim: true,
      default: '',
    },
    fullDescription: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required.'],
      index: true,
    },
    subcategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subcategory',
      default: null,
      index: true,
    },
    tags: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    availability: {
      type: String,
      enum: ['available_for_enquiry', 'made_to_order', 'temporarily_unavailable', 'archived'],
      default: 'available_for_enquiry',
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isCustomizable: {
      type: Boolean,
      default: false,
      index: true,
    },
    productionType: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      min: [0, 'Price cannot be negative.'],
      default: null,
    },
    salePrice: {
      type: Number,
      min: [0, 'Sale price cannot be negative.'],
      default: null,
    },
    currency: {
      type: String,
      default: 'INR',
      trim: true,
    },
    showPrice: {
      type: Boolean,
      default: true,
    },
    dimensions: {
      lengthMm: { type: Number, min: 0, default: null },
      widthMm: { type: Number, min: 0, default: null },
      heightMm: { type: Number, min: 0, default: null },
    },
    weightGrams: {
      type: Number,
      min: 0,
      default: null,
    },
    estimatedPrintTime: {
      type: String,
      trim: true,
      default: '',
    },
    materials: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Material',
      },
    ],
    colours: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Colour',
      },
    ],
    layerHeight: { type: String, trim: true, default: '' },
    infillPercentage: { type: Number, min: 0, max: 100, default: null },
    printOrientationNotes: { type: String, trim: true, default: '' },
    numberOfParts: { type: Number, min: 1, default: null },
    assemblyRequired: { type: Boolean, default: false },
    mainImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      alt: { type: String, default: '' },
    },
    gallery: [imageSubSchema],
    model3d: {
      available: { type: Boolean, default: false },
      originalFilename: { type: String, default: '' },
      format: { type: String, enum: ['', 'stl', 'step', 'stp'], default: '' },
      fileSize: { type: Number, default: 0 },
      publicId: { type: String, default: '' },
      secureUrl: { type: String, default: '' },
      previewUrl: { type: String, default: '' },
      previewPublicId: { type: String, default: '' },
      uploadedAt: { type: Date, default: null },
    },
    paymentTerms: {
      advanceType: {
        type: String,
        enum: ['none', 'percentage', 'fixed'],
        default: 'none',
      },
      advanceValue: { type: Number, min: 0, default: 0 },
      remainingNote: { type: String, trim: true, default: '' },
      instructions: { type: String, trim: true, default: '' },
      refundPolicy: { type: String, trim: true, default: '' },
      cancellationPolicy: { type: String, trim: true, default: '' },
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

productSchema.index({
  name: 'text',
  shortDescription: 'text',
  fullDescription: 'text',
  sku: 'text',
  tags: 'text',
});
productSchema.index({ status: 1, isDeleted: 1, createdAt: -1 });
productSchema.index({ price: 1 });

module.exports = mongoose.model('Product', productSchema);
