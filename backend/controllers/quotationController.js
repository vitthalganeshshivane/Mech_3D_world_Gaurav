const Quotation = require('../models/Quotation');
const { Enquiry } = require('../models/Enquiry');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { generateReference } = require('../utils/referenceGenerator');
const { notifyCustomer, notifyAdmin } = require('../services/notificationService');

async function createOrReviseQuotation(req, res, next) {
  try {
    const {
      enquiryId,
      lineItems = [],
      additionalCharges = 0,
      discount = 0,
      currency = 'INR',
      validUntil = null,
      notes = '',
      status = 'Sent',
      paymentTermsSnapshot = {},
    } = req.body;

    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) return sendError(res, 'Enquiry not found.', 404);
    if (!Array.isArray(lineItems) || lineItems.length === 0) {
      return sendError(res, 'At least one quotation line item is required.', 400);
    }

    // Recalculate totals strictly on the backend
    const computedLineItems = lineItems.map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
      return {
        description: String(item.description || '').trim(),
        quantity: qty,
        unitPrice,
        subtotal: qty * unitPrice,
        customizationDetails: item.customizationDetails || '',
      };
    });

    const itemsTotal = computedLineItems.reduce((sum, i) => sum + i.subtotal, 0);
    const charges = Math.max(0, Number(additionalCharges) || 0);
    const disc = Math.max(0, Number(discount) || 0);
    const finalAmount = Math.max(0, itemsTotal + charges - disc);

    const existingCount = await Quotation.countDocuments({ enquiry: enquiry._id });
    if (existingCount > 0) {
      await Quotation.updateMany(
        { enquiry: enquiry._id, status: { $in: ['Draft', 'Sent'] } },
        { status: 'Superseded' }
      );
    }

    const quotation = await Quotation.create({
      quotationNumber: generateReference('M3D-QT'),
      enquiry: enquiry._id,
      customer: enquiry.customer,
      version: existingCount + 1,
      lineItems: computedLineItems,
      additionalCharges: charges,
      discount: disc,
      finalAmount,
      currency,
      validUntil: validUntil ? new Date(validUntil) : null,
      notes,
      status,
      paymentTermsSnapshot,
    });

    if (status === 'Sent') {
      await notifyCustomer({
        customerId: enquiry.customer,
        title: `Quotation ${quotation.quotationNumber} Received`,
        message: `A quotation (${currency} ${finalAmount.toFixed(2)}) has been shared for enquiry ${enquiry.referenceNumber}.`,
        type: existingCount > 0 ? 'quotation_revised' : 'quotation_created',
        relatedEnquiry: enquiry._id,
        relatedQuotation: quotation._id,
        actionUrl: `/account/enquiries/${enquiry._id}`,
      });
    }

    return sendSuccess(res, { quotation }, 'Quotation saved.', 201);
  } catch (err) {
    next(err);
  }
}

async function listAdminQuotations(req, res, next) {
  try {
    const quotations = await Quotation.find({})
      .populate('enquiry', 'referenceNumber status enquiryType')
      .populate('customer', 'fullName email mobile')
      .sort({ createdAt: -1 })
      .limit(100);
    return sendSuccess(res, { quotations });
  } catch (err) {
    next(err);
  }
}

async function respondToQuotation(req, res, next) {
  try {
    const { decision } = req.body;
    if (!['Accepted', 'Rejected'].includes(decision)) {
      return sendError(res, 'Decision must be Accepted or Rejected.', 400);
    }

    const quotation = await Quotation.findOne({ _id: req.params.id, customer: req.user._id });
    if (!quotation) return sendError(res, 'Quotation not found.', 404);
    if (quotation.status !== 'Sent') {
      return sendError(res, 'Only active sent quotations can be responded to.', 400);
    }

    quotation.status = decision;
    await quotation.save();

    await notifyAdmin({
      title: `Quotation ${quotation.quotationNumber} ${decision}`,
      message: `${req.user.fullName} ${decision.toLowerCase()} quotation ${quotation.quotationNumber}.`,
      type: 'quotation_response',
      relatedEnquiry: quotation.enquiry,
      relatedQuotation: quotation._id,
      actionUrl: `/admin/enquiries/${quotation.enquiry}`,
    });

    return sendSuccess(res, { quotation }, `Quotation ${decision.toLowerCase()}.`);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrReviseQuotation,
  listAdminQuotations,
  respondToQuotation,
};
