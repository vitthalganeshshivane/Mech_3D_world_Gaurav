const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateAdmin } = require('../middleware/auth');
const mcController = require('../controllers/materialColourController');

const router = express.Router();

function optionalAdmin(req, res, next) {
  if (req.headers.authorization && req.query.includeAll === 'true') {
    return authenticateAdmin(req, res, next);
  }
  next();
}

router.get('/materials', optionalAdmin, mcController.listMaterials);
router.post(
  '/materials',
  authenticateAdmin,
  [body('name').trim().notEmpty().withMessage('Material name is required.')],
  validateRequest,
  mcController.createMaterial
);
router.put('/materials/:id', authenticateAdmin, mcController.updateMaterial);
router.delete('/materials/:id', authenticateAdmin, mcController.deleteMaterial);

router.get('/colours', optionalAdmin, mcController.listColours);
router.post(
  '/colours',
  authenticateAdmin,
  [body('name').trim().notEmpty().withMessage('Colour name is required.')],
  validateRequest,
  mcController.createColour
);
router.put('/colours/:id', authenticateAdmin, mcController.updateColour);
router.delete('/colours/:id', authenticateAdmin, mcController.deleteColour);

module.exports = router;
