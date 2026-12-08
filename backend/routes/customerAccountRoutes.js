const express = require('express');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate');
const { authenticateCustomer } = require('../middleware/auth');
const cwController = require('../controllers/cartWishlistController');

const router = express.Router();
router.use(authenticateCustomer);

// Cart
router.get('/cart', cwController.getCart);
router.post(
  '/cart/items',
  [body('productId').notEmpty().withMessage('Product ID is required.')],
  validateRequest,
  cwController.addCartItem
);
router.put('/cart/items/:itemId', cwController.updateCartItem);
router.delete('/cart/items/:itemId', cwController.removeCartItem);
router.delete('/cart', cwController.clearCart);

// Wishlist
router.get('/wishlist', cwController.getWishlist);
router.post('/wishlist/:productId', cwController.addToWishlist);
router.delete('/wishlist/:productId', cwController.removeFromWishlist);

// Collections
router.get('/collections', cwController.listCollections);
router.post(
  '/collections',
  [body('name').trim().notEmpty().withMessage('Collection name is required.')],
  validateRequest,
  cwController.createCollection
);
router.put('/collections/:id', cwController.updateCollection);
router.delete('/collections/:id', cwController.deleteCollection);
router.post('/collections/:id/products/:productId', cwController.addProductToCollection);
router.delete('/collections/:id/products/:productId', cwController.removeProductFromCollection);

// Addresses
router.get('/addresses', cwController.listAddresses);
router.post(
  '/addresses',
  [
    body('title').trim().notEmpty().withMessage('Address title is required.'),
    body('recipientName').trim().notEmpty().withMessage('Recipient name is required.'),
    body('mobile').trim().matches(/^\+?[0-9]{7,15}$/).withMessage('Valid mobile number is required.'),
    body('addressLine1').trim().notEmpty().withMessage('Address line 1 is required.'),
    body('city').trim().notEmpty().withMessage('City is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('postalCode').trim().notEmpty().withMessage('Postal code is required.'),
  ],
  validateRequest,
  cwController.createAddress
);
router.put('/addresses/:id', cwController.updateAddress);
router.delete('/addresses/:id', cwController.deleteAddress);

module.exports = router;
