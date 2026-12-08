const { Enquiry, ENQUIRY_STATUSES } = require('../models/Enquiry');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Address = require('../models/Address');
const Material = require('../models/Material');
const Colour = require('../models/Colour');
const Quotation = require('../models/Quotation');
const { ProductionJob } = require('../models/ProductionJob');
const { Delivery } = require('../models/Delivery');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { generateReference } = require('../utils/referenceGenerator');
const { notifyAdmin, notifyCustomer } = require('../services/notificationService');

function buildProductSnapshot(product) {
  const effectivePrice =
    product.salePrice !== null && product.salePrice !== undefined
      ? product.salePrice
      : product.price || 0;
  return {
    name: product.name,
    slug: product.slug,
    sku: product.sku || '',
    price: product.price || 0,
    salePrice: product.salePrice,
    effectivePrice,
    currency: product.currency || 'INR',
    mainImageUrl: product.mainImage?.url || '',
    paymentTerms: product.paymentTerms || {},
  };
}

async function resolveAddressSnapshot(customerId, addressId, inlineAddress) {
  if (addressId) {
    const addr = await Address.findOne({ _id: addressId, customer: customerId });
    if (!addr) throw Object.assign(new Error('Selected delivery address not found.'), { statusCode: 404, isOperational: true });
    return {
      title: addr.title,
      recipientName: addr.recipientName,
      mobile: addr.mobile,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      landmark: addr.landmark,
    };
  }
  return inlineAddress || {};
}

async function submitIndividualEnquiry(req, res, next) {
  try {
    const {
      productId,
      quantity = 1,
      preferredMaterialId,
      preferredColourId,
      customizationNotes = '',
      customerNotes = '',
      addressId,
      deliveryAddress,
    } = req.body;

    const product = await Product.findOne({ _id: productId, status: 'published', isDeleted: false });
    if (!product) return sendError(res, 'Product not found or unavailable.', 404);
    if (product.availability === 'temporarily_unavailable' || product.availability === 'archived') {
      return sendError(res, 'This product is currently unavailable for enquiry.', 400);
    }

    const [mat, col, addressSnapshot] = await Promise.all([
      preferredMaterialId ? Material.findById(preferredMaterialId) : null,
      preferredColourId ? Colour.findById(preferredColourId) : null,
      resolveAddressSnapshot(req.user._id, addressId, deliveryAddress),
    ]);

    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const snapshot = buildProductSnapshot(product);
    const estimatedTotal = snapshot.effectivePrice * qty;

    const enquiry = await Enquiry.create({
      referenceNumber: generateReference('M3D-ENQ'),
      customer: req.user._id,
      enquiryType: 'individual',
      items: [
        {
          product: product._id,
          productSnapshot: snapshot,
          quantity: qty,
          preferredMaterialName: mat ? mat.name : '',
          preferredColourName: col ? col.name : '',
          customizationNotes,
        },
      ],
      estimatedTotal,
      currency: snapshot.currency,
      deliveryAddressSnapshot: addressSnapshot,
      customerNotes,
      status: 'New Enquiry',
      statusHistory: [{ previousStatus: '', newStatus: 'New Enquiry', note: 'Enquiry submitted by customer.' }],
    });

    await notifyAdmin({
      title: `New Individual Enquiry (${enquiry.referenceNumber})`,
      message: `${req.user.fullName} submitted an enquiry for ${product.name} (Qty: ${qty}).`,
      type: 'enquiry_created',
      relatedEnquiry: enquiry._id,
      actionUrl: `/admin/enquiries/${enquiry._id}`,
    });

    return sendSuccess(res, { enquiry }, 'Enquiry submitted successfully.', 201);
  } catch (err) {
    next(err);
  }
}

async function submitCartEnquiry(req, res, next) {
  try {
    const { customerNotes = '', addressId, deliveryAddress } = req.body;
    const cart = await Cart.findOne({ customer: req.user._id })
      .populate('items.product')
      .populate('items.preferredMaterial', 'name')
      .populate('items.preferredColour', 'name');

    if (!cart || cart.items.length === 0) {
      return sendError(res, 'Your enquiry cart is empty.', 400);
    }

    const enquiryItems = [];
    let estimatedTotal = 0;

    for (const item of cart.items) {
      const product = item.product;
      if (!product || product.isDeleted || product.status !== 'published') {
        return sendError(
          res,
          'One or more products in your cart are no longer available. Please review your cart before submitting.',
          400
        );
      }
      if (product.availability === 'temporarily_unavailable' || product.availability === 'archived') {
        return sendError(res, `Product "${product.name}" is temporarily unavailable.`, 400);
      }
      const snapshot = buildProductSnapshot(product);
      estimatedTotal += snapshot.effectivePrice * item.quantity;
      enquiryItems.push({
        product: product._id,
        productSnapshot: snapshot,
        quantity: item.quantity,
        preferredMaterialName: item.preferredMaterial?.name || '',
        preferredColourName: item.preferredColour?.name || '',
        customizationNotes: item.notes || '',
      });
    }

    const addressSnapshot = await resolveAddressSnapshot(req.user._id, addressId, deliveryAddress);

    const enquiry = await Enquiry.create({
      referenceNumber: generateReference('M3D-ENQ'),
      customer: req.user._id,
      enquiryType: 'cart',
      items: enquiryItems,
      estimatedTotal,
      currency: enquiryItems[0]?.productSnapshot?.currency || 'INR',
      deliveryAddressSnapshot: addressSnapshot,
      customerNotes,
      status: 'New Enquiry',
      statusHistory: [{ previousStatus: '', newStatus: 'New Enquiry', note: 'Cart enquiry submitted by customer.' }],
    });

    cart.items = [];
    await cart.save();

    await notifyAdmin({
      title: `New Cart Enquiry (${enquiry.referenceNumber})`,
      message: `${req.user.fullName} submitted a cart enquiry with ${enquiryItems.length} item(s).`,
      type: 'enquiry_created',
      relatedEnquiry: enquiry._id,
      actionUrl: `/admin/enquiries/${enquiry._id}`,
    });

    return sendSuccess(res, { enquiry }, 'Cart enquiry submitted successfully.', 201);
  } catch (err) {
    next(err);
  }
}

async function submitCustomEnquiry(req, res, next) {
  try {
    const {
      projectName,
      description,
      intendedUse = '',
      lengthMm = null,
      widthMm = null,
      heightMm = null,
      preferredMaterial = '',
      preferredColour = '',
      quantity = 1,
      additionalRequirements = '',
      customerNotes = '',
      addressId,
      deliveryAddress,
    } = req.body;

    const addressSnapshot = await resolveAddressSnapshot(req.user._id, addressId, deliveryAddress);

    const enquiry = await Enquiry.create({
      referenceNumber: generateReference('M3D-CUST'),
      customer: req.user._id,
      enquiryType: 'custom',
      items: [],
      estimatedTotal: null, // Custom pricing is determined after admin review
      customDetails: {
        projectName: projectName.trim(),
        description: description.trim(),
        intendedUse,
        lengthMm: lengthMm ? Number(lengthMm) : null,
        widthMm: widthMm ? Number(widthMm) : null,
        heightMm: heightMm ? Number(heightMm) : null,
        preferredMaterial,
        preferredColour,
        quantity: Math.max(1, parseInt(quantity, 10) || 1),
        additionalRequirements,
      },
      deliveryAddressSnapshot: addressSnapshot,
      customerNotes,
      status: 'New Enquiry',
      statusHistory: [{ previousStatus: '', newStatus: 'New Enquiry', note: 'Custom 3D printing enquiry submitted.' }],
    });

    await notifyAdmin({
      title: `New Custom 3D Enquiry (${enquiry.referenceNumber})`,
      message: `${req.user.fullName} submitted a custom printing request: ${projectName}.`,
      type: 'enquiry_created',
      relatedEnquiry: enquiry._id,
      actionUrl: `/admin/enquiries/${enquiry._id}`,
    });

    return sendSuccess(res, { enquiry }, 'Custom 3D printing enquiry submitted.', 201);
  } catch (err) {
    next(err);
  }
}

async function listMyEnquiries(req, res, next) {
  try {
    const enquiries = await Enquiry.find({ customer: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, { enquiries });
  } catch (err) {
    next(err);
  }
}

async function getMyEnquiryDetail(req, res, next) {
  try {
    const enquiry = await Enquiry.findOne({ _id: req.params.id, customer: req.user._id });
    if (!enquiry) return sendError(res, 'Enquiry not found.', 404);

    const [quotations, productionJobs, delivery] = await Promise.all([
      Quotation.find({ enquiry: enquiry._id, status: { $ne: 'Draft' } }).sort({ version: -1 }),
      ProductionJob.find({ enquiry: enquiry._id }).sort({ createdAt: -1 }),
      Delivery.findOne({ enquiry: enquiry._id }),
    ]);

    return sendSuccess(res, { enquiry, quotations, productionJobs, delivery });
  } catch (err) {
    next(err);
  }
}

async function listAdminEnquiries(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const filter = {};

    if (req.query.status) filter.status = req.query.status;
    if (req.query.enquiryType) filter.enquiryType = req.query.enquiryType;
    if (req.query.customerId) filter.customer = req.query.customerId;
    if (req.query.reference) {
      filter.referenceNumber = { $regex: req.query.reference.trim(), $options: 'i' };
    }
    if (req.query.dateFrom || req.query.dateTo) {
      filter.createdAt = {};
      if (req.query.dateFrom) filter.createdAt.$gte = new Date(req.query.dateFrom);
      if (req.query.dateTo) filter.createdAt.$lte = new Date(req.query.dateTo);
    }

    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('customer', 'fullName email mobile')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Enquiry.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      enquiries,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
}

async function getAdminEnquiryDetail(req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('customer', 'fullName email mobile')
      .populate('statusHistory.changedByAdmin', 'fullName email');
    if (!enquiry) return sendError(res, 'Enquiry not found.', 404);

    const [quotations, productionJobs, delivery] = await Promise.all([
      Quotation.find({ enquiry: enquiry._id }).sort({ version: -1 }),
      ProductionJob.find({ enquiry: enquiry._id }).sort({ createdAt: -1 }),
      Delivery.findOne({ enquiry: enquiry._id }),
    ]);

    return sendSuccess(res, { enquiry, quotations, productionJobs, delivery });
  } catch (err) {
    next(err);
  }
}

async function updateEnquiryStatus(req, res, next) {
  try {
    const { status, note = '', adminNotes } = req.body;
    if (!ENQUIRY_STATUSES.includes(status)) {
      return sendError(res, 'Invalid enquiry status.', 400);
    }

    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return sendError(res, 'Enquiry not found.', 404);

    const previousStatus = enquiry.status;
    enquiry.status = status;
    if (adminNotes !== undefined) enquiry.adminNotes = adminNotes;
    enquiry.statusHistory.push({
      previousStatus,
      newStatus: status,
      changedByAdmin: req.admin._id,
      note,
      changedAt: new Date(),
    });

    await enquiry.save();

    await notifyCustomer({
      customerId: enquiry.customer,
      title: `Enquiry ${enquiry.referenceNumber} Updated`,
      message: `Your enquiry status changed from "${previousStatus}" to "${status}".${note ? ` Note: ${note}` : ''}`,
      type: 'enquiry_status_updated',
      relatedEnquiry: enquiry._id,
      actionUrl: `/account/enquiries/${enquiry._id}`,
    });

    return sendSuccess(res, { enquiry }, 'Enquiry status updated.');
  } catch (err) {
    next(err);
  }
}

async function updateEnquiryPaymentTerms(req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return sendError(res, 'Enquiry not found.', 404);

    enquiry.paymentTermsOverride = {
      ...enquiry.paymentTermsOverride?.toObject?.(),
      ...req.body,
      isOverridden: true,
    };
    await enquiry.save();

    return sendSuccess(res, { enquiry }, 'Enquiry payment terms updated.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  submitIndividualEnquiry,
  submitCartEnquiry,
  submitCustomEnquiry,
  listMyEnquiries,
  getMyEnquiryDetail,
  listAdminEnquiries,
  getAdminEnquiryDetail,
  updateEnquiryStatus,
  updateEnquiryPaymentTerms,
};
