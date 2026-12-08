const mongoose = require('mongoose');

const PRODUCTION_STATUSES = [
  'Not Started',
  'Preparing',
  'Printing',
  'Post Processing',
  'Quality Check',
  'Completed',
];

const productionJobSchema = new mongoose.Schema(
  {
    jobReference: {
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
    itemsSummary: { type: String, required: true, trim: true },
    material: { type: String, trim: true, default: '' },
    colour: { type: String, trim: true, default: '' },
    printingNotes: { type: String, trim: true, default: '' },
    estimatedCompletionDate: { type: Date, default: null },
    status: {
      type: String,
      enum: PRODUCTION_STATUSES,
      default: 'Not Started',
      index: true,
    },
    adminNotes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = {
  ProductionJob: mongoose.model('ProductionJob', productionJobSchema),
  PRODUCTION_STATUSES,
};
