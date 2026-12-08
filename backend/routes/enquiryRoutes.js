const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateCustomer, authenticateAdmin } = require('../middleware/auth');
const enquiryController = require('../controllers/enquiryController');

const router = express.Router();

// Customer enquiry endpoints
router.post(
  '/enquiries/individual',
  authenticateCustomer,
  [body('productId').notEmpty().withMessage('Product ID is required.')],
  validateRequest,
  enquiryController.submitIndividualEnquiry
);
router.post('/enquiries/cart', authenticateCustomer, enquiryController.submitCartEnquiry);
router.post(
  '/enquiries/custom',
  authenticateCustomer,
  [
    body('projectName').trim().notEmpty().withMessage('Project or part name is required.'),
    body('description').trim().notEmpty().withMessage('Description of required object is required.'),
  ],
  validateRequest,
  enquiryController.submitCustomEnquiry
);
router.get('/enquiries/my', authenticateCustomer, enquiryController.listMyEnquiries);
router.get('/enquiries/my/:id', authenticateCustomer, enquiryController.getMyEnquiryDetail);

// Admin enquiry endpoints
router.get('/admin/enquiries', authenticateAdmin, enquiryController.listAdminEnquiries);
router.get('/admin/enquiries/:id', authenticateAdmin, enquiryController.getAdminEnquiryDetail);
router.put(
  '/admin/enquiries/:id/status',
  authenticateAdmin,
  [body('status').notEmpty().withMessage('Status is required.')],
  validateRequest,
  enquiryController.updateEnquiryStatus
);
router.put('/admin/enquiries/:id/payment-terms', authenticateAdmin, enquiryController.updateEnquiryPaymentTerms);

module.exports = router;
