const { ProductionJob, PRODUCTION_STATUSES } = require('../models/ProductionJob');
const { Delivery, DELIVERY_STATUSES } = require('../models/Delivery');
const { Enquiry } = require('../models/Enquiry');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { generateReference } = require('../utils/referenceGenerator');
const { notifyCustomer } = require('../services/notificationService');

// --- PRODUCTION ---
async function listProductionJobs(req, res, next) {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const jobs = await ProductionJob.find(filter)
      .populate('enquiry', 'referenceNumber status')
      .populate('customer', 'fullName email mobile')
      .sort({ createdAt: -1 });
    return sendSuccess(res, { jobs });
  } catch (err) {
    next(err);
  }
}

async function createProductionJob(req, res, next) {
  try {
    const { enquiryId, itemsSummary, material, colour, printingNotes, estimatedCompletionDate, status, adminNotes } =
      req.body;
    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) return sendError(res, 'Enquiry not found.', 404);

    const job = await ProductionJob.create({
      jobReference: generateReference('M3D-PRD'),
      enquiry: enquiry._id,
      customer: enquiry.customer,
      itemsSummary,
      material: material || '',
      colour: colour || '',
      printingNotes: printingNotes || '',
      estimatedCompletionDate: estimatedCompletionDate ? new Date(estimatedCompletionDate) : null,
      status: PRODUCTION_STATUSES.includes(status) ? status : 'Not Started',
      adminNotes: adminNotes || '',
    });

    await notifyCustomer({
      customerId: enquiry.customer,
      title: `Production Job ${job.jobReference} Created`,
      message: `Production tracking started for enquiry ${enquiry.referenceNumber} (Status: ${job.status}).`,
      type: 'production_updated',
      relatedEnquiry: enquiry._id,
      actionUrl: `/account/enquiries/${enquiry._id}`,
    });

    return sendSuccess(res, { job }, 'Production job created.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateProductionJob(req, res, next) {
  try {
    const job = await ProductionJob.findById(req.params.id).populate('enquiry', 'referenceNumber');
    if (!job) return sendError(res, 'Production job not found.', 404);

    const prevStatus = job.status;
    const fields = [
      'itemsSummary', 'material', 'colour', 'printingNotes',
      'estimatedCompletionDate', 'status', 'adminNotes',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        job[f] = f === 'estimatedCompletionDate' && req.body[f] ? new Date(req.body[f]) : req.body[f];
      }
    }
    await job.save();

    if (req.body.status && req.body.status !== prevStatus) {
      await notifyCustomer({
        customerId: job.customer,
        title: `Production Update (${job.jobReference})`,
        message: `Production status updated from "${prevStatus}" to "${job.status}".`,
        type: 'production_updated',
        relatedEnquiry: job.enquiry?._id || job.enquiry,
        actionUrl: `/account/enquiries/${job.enquiry?._id || job.enquiry}`,
      });
    }

    return sendSuccess(res, { job }, 'Production job updated.');
  } catch (err) {
    next(err);
  }
}

// --- DELIVERIES ---
async function listDeliveries(req, res, next) {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const deliveries = await Delivery.find(filter)
      .populate('enquiry', 'referenceNumber status')
      .populate('customer', 'fullName email mobile')
      .sort({ updatedAt: -1 });
    return sendSuccess(res, { deliveries });
  } catch (err) {
    next(err);
  }
}

async function upsertDelivery(req, res, next) {
  try {
    const {
      enquiryId,
      recipientName,
      deliveryMethod,
      courierName,
      trackingReference,
      dispatchDate,
      expectedDeliveryDate,
      deliveryNotes,
      status,
    } = req.body;

    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) return sendError(res, 'Enquiry not found.', 404);

    let delivery = await Delivery.findOne({ enquiry: enquiry._id });
    const prevStatus = delivery ? delivery.status : null;

    if (!delivery) {
      delivery = new Delivery({
        enquiry: enquiry._id,
        customer: enquiry.customer,
        deliveryAddressSnapshot: enquiry.deliveryAddressSnapshot || {},
      });
    }

    if (recipientName !== undefined) delivery.recipientName = recipientName;
    if (deliveryMethod !== undefined) delivery.deliveryMethod = deliveryMethod;
    if (courierName !== undefined) delivery.courierName = courierName;
    if (trackingReference !== undefined) delivery.trackingReference = trackingReference;
    if (dispatchDate !== undefined) delivery.dispatchDate = dispatchDate ? new Date(dispatchDate) : null;
    if (expectedDeliveryDate !== undefined) {
      delivery.expectedDeliveryDate = expectedDeliveryDate ? new Date(expectedDeliveryDate) : null;
    }
    if (deliveryNotes !== undefined) delivery.deliveryNotes = deliveryNotes;
    if (status && DELIVERY_STATUSES.includes(status)) delivery.status = status;

    await delivery.save();

    if (delivery.status !== prevStatus) {
      await notifyCustomer({
        customerId: enquiry.customer,
        title: `Delivery Update (${enquiry.referenceNumber})`,
        message: `Delivery status is now "${delivery.status}".`,
        type: 'delivery_updated',
        relatedEnquiry: enquiry._id,
        actionUrl: `/account/enquiries/${enquiry._id}`,
      });
    }

    return sendSuccess(res, { delivery }, 'Delivery information saved.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listProductionJobs,
  createProductionJob,
  updateProductionJob,
  listDeliveries,
  upsertDelivery,
};
