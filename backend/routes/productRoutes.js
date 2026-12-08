const express = require('express');
const productController = require('../controllers/productController');

const router = express.Router();

router.get('/', productController.listPublicProducts);
router.get('/:slug', productController.getPublicProductBySlug);

module.exports = router;
