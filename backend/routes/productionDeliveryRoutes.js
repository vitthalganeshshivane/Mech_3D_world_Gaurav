const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateAdmin } = require('../middleware/auth');
const pdController = require('../controllers/productionDeliveryController');

const router = express.Router();
router.use(authenticateAdmin);

router.get('/production', pdController.listProductionJobs);
router.post(
  '/production',
  [
    body('enquiryId').notEmpty().withMessage('Enquiry ID is required.'),
    body('itemsSummary').trim().notEmpty().withMessage('Items summary is required.'),
  ],
  validateRequest,
  pdController.createProductionJob
);
router.put('/production/:id', pdController.updateProductionJob);

router.get('/deliveries', pdController.listDeliveries);
router.post(
  '/deliveries',
  [body('enquiryId').notEmpty().withMessage('Enquiry ID is required.')],
  validateRequest,
  pdController.upsertDelivery
);
router.put('/deliveries', pdController.upsertDelivery);

module.exports = router;
