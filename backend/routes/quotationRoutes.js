const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateCustomer, authenticateAdmin } = require('../middleware/auth');
const quotationController = require('../controllers/quotationController');

const router = express.Router();

router.get('/admin/quotations', authenticateAdmin, quotationController.listAdminQuotations);
router.post(
  '/quotations',
  authenticateAdmin,
  [body('enquiryId').notEmpty().withMessage('Enquiry ID is required.')],
  validateRequest,
  quotationController.createOrReviseQuotation
);
router.put(
  '/quotations/:id/respond',
  authenticateCustomer,
  [body('decision').isIn(['Accepted', 'Rejected']).withMessage('Decision must be Accepted or Rejected.')],
  validateRequest,
  quotationController.respondToQuotation
);

module.exports = router;
