const mongoose = require('mongoose');

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'global',
    },
    businessName: {
      type: String,
      default: 'Mech3D World',
      trim: true,
    },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    contactEmail: { type: String, trim: true, default: '' },
    contactMobile: { type: String, trim: true, default: '' },
    whatsappNumber: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    socialLinks: {
      instagram: { type: String, trim: true, default: '' },
      youtube: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      facebook: { type: String, trim: true, default: '' },
      x: { type: String, trim: true, default: '' },
    },
    heroTitle: { type: String, trim: true, default: '' },
    heroSubtitle: { type: String, trim: true, default: '' },
    promoBannerText: { type: String, trim: true, default: '' },
    footerText: { type: String, trim: true, default: '' },
    currency: { type: String, trim: true, default: 'INR' },
    machineConfig: {
      machineName: { type: String, trim: true, default: '' },
      printingTechnology: { type: String, trim: true, default: '' },
      buildPlateXMm: { type: Number, min: 1, default: 180 },
      buildPlateYMm: { type: Number, min: 1, default: 180 },
      maxZMm: { type: Number, min: 1, default: null },
      unit: { type: String, default: 'mm' },
    },
    policies: {
      privacyPolicy: { type: String, default: '' },
      termsAndConditions: { type: String, default: '' },
      defaultRefundPolicy: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
