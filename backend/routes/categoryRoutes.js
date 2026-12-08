const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateAdmin } = require('../middleware/auth');
const categoryController = require('../controllers/categoryController');

const router = express.Router();

// Optional admin check on GET so admin can pass ?includeAll=true
function optionalAdmin(req, res, next) {
  if (req.headers.authorization && req.query.includeAll === 'true') {
    return authenticateAdmin(req, res, next);
  }
  next();
}

router.get('/categories', optionalAdmin, categoryController.listCategories);
router.post(
  '/categories',
  authenticateAdmin,
  [body('name').trim().notEmpty().withMessage('Category name is required.')],
  validateRequest,
  categoryController.createCategory
);
router.put('/categories/:id', authenticateAdmin, categoryController.updateCategory);
router.delete('/categories/:id', authenticateAdmin, categoryController.deleteCategory);

router.get('/subcategories', optionalAdmin, categoryController.listSubcategories);
router.post(
  '/subcategories',
  authenticateAdmin,
  [
    body('name').trim().notEmpty().withMessage('Subcategory name is required.'),
    body('category').notEmpty().withMessage('Parent category ID is required.'),
  ],
  validateRequest,
  categoryController.createSubcategory
);
router.put('/subcategories/:id', authenticateAdmin, categoryController.updateSubcategory);
router.delete('/subcategories/:id', authenticateAdmin, categoryController.deleteSubcategory);

module.exports = router;
