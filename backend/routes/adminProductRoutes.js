const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateAdmin } = require('../middleware/auth');
const productController = require('../controllers/productController');

const router = express.Router();

router.use(authenticateAdmin);

router.get('/', productController.listAdminProducts);
router.get('/:id', productController.getAdminProductById);
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Product name is required.'),
    body('category').notEmpty().withMessage('Category is required.'),
  ],
  validateRequest,
  productController.createProduct
);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;
