const WebsiteSettings = require('../models/WebsiteSettings');
const Product = require('../models/Product');
const User = require('../models/User');
const { Enquiry } = require('../models/Enquiry');
const Review = require('../models/Review');
const { sendSuccess } = require('../utils/apiResponse');

async function getOrCreateSettings() {
  let settings = await WebsiteSettings.findOne({ key: 'global' });
  if (!settings) {
    settings = await WebsiteSettings.create({
      key: 'global',
      businessName: 'Mech3D World',
      currency: 'INR',
      machineConfig: { buildPlateXMm: 180, buildPlateYMm: 180, maxZMm: null, unit: 'mm' },
    });
  }
  return settings;
}

async function getPublicSettings(req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    return sendSuccess(res, { settings });
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const updatableFields = [
      'businessName',
      'logo',
      'contactEmail',
      'contactMobile',
      'whatsappNumber',
      'address',
      'socialLinks',
      'heroTitle',
      'heroSubtitle',
      'promoBannerText',
      'footerText',
      'currency',
      'machineConfig',
      'policies',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    }

    await settings.save();
    return sendSuccess(res, { settings }, 'Website settings updated.');
  } catch (err) {
    next(err);
  }
}

async function getAdminDashboardStats(req, res, next) {
  try {
    const [
      totalProducts,
      activeProducts,
      draftProducts,
      totalCustomers,
      totalEnquiries,
      newEnquiries,
      underDiscussionEnquiries,
      quotationsSent,
      acceptedEnquiries,
      inProductionEnquiries,
      completedEnquiries,
      pendingReviews,
      recentEnquiries,
    ] = await Promise.all([
      Product.countDocuments({ isDeleted: false }),
      Product.countDocuments({ isDeleted: false, status: 'published' }),
      Product.countDocuments({ isDeleted: false, status: 'draft' }),
      User.countDocuments({}),
      Enquiry.countDocuments({}),
      Enquiry.countDocuments({ status: 'New Enquiry' }),
      Enquiry.countDocuments({ status: 'Under Discussion' }),
      Enquiry.countDocuments({ status: 'Quotation Sent' }),
      Enquiry.countDocuments({ status: 'Accepted' }),
      Enquiry.countDocuments({ status: 'In Production' }),
      Enquiry.countDocuments({ status: 'Completed' }),
      Review.countDocuments({ moderationStatus: 'Pending Approval' }),
      Enquiry.find({})
        .populate('customer', 'fullName email mobile')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    return sendSuccess(res, {
      stats: {
        totalProducts,
        activeProducts,
        draftProducts,
        totalCustomers,
        totalEnquiries,
        newEnquiries,
        underDiscussionEnquiries,
        quotationsSent,
        acceptedEnquiries,
        inProductionEnquiries,
        completedEnquiries,
        pendingReviews,
      },
      recentEnquiries,
    });
  } catch (err) {
    next(err);
  }
}

async function listAdminCustomers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const search = (req.query.search || '').trim();

    const filter = {};
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
      ];
    }

    const [customers, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const customerIds = customers.map((c) => c._id);
    const enquiryCounts = await Enquiry.aggregate([
      { $match: { customer: { $in: customerIds } } },
      { $group: { _id: '$customer', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(enquiryCounts.map((e) => [String(e._id), e.count]));
    const enriched = customers.map((c) => ({
      ...c,
      enquiryCount: countMap.get(String(c._id)) || 0,
    }));

    return sendSuccess(res, {
      customers: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPublicSettings,
  updateSettings,
  getAdminDashboardStats,
  listAdminCustomers,
};
