const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Collection = require('../models/Collection');
const Address = require('../models/Address');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// --- CART ---
async function getCart(req, res, next) {
  try {
    let cart = await Cart.findOne({ customer: req.user._id })
      .populate({
        path: 'items.product',
        select: 'name slug price salePrice currency mainImage status availability isDeleted paymentTerms',
      })
      .populate('items.preferredMaterial', 'name')
      .populate('items.preferredColour', 'name hexCode');

    if (!cart) {
      cart = await Cart.create({ customer: req.user._id, items: [] });
    }

    const warnings = [];
    const validItems = [];

    for (const item of cart.items) {
      const prod = item.product;
      if (!prod || prod.isDeleted || prod.status !== 'published') {
        warnings.push('One or more unavailable products were flagged in your cart.');
        continue;
      }
      const effectivePrice =
        prod.salePrice !== null && prod.salePrice !== undefined ? prod.salePrice : prod.price || 0;
      validItems.push({
        _id: item._id,
        product: prod,
        quantity: item.quantity,
        preferredMaterial: item.preferredMaterial,
        preferredColour: item.preferredColour,
        notes: item.notes,
        unitPrice: effectivePrice,
        subtotal: effectivePrice * item.quantity,
      });
    }

    const estimatedTotal = validItems.reduce((sum, i) => sum + i.subtotal, 0);

    return sendSuccess(res, {
      cart: {
        _id: cart._id,
        items: validItems,
        estimatedTotal,
        warnings,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function addCartItem(req, res, next) {
  try {
    const { productId, quantity = 1, preferredMaterial = null, preferredColour = null, notes = '' } = req.body;
    const product = await Product.findOne({ _id: productId, status: 'published', isDeleted: false });
    if (!product) {
      return sendError(res, 'Product not found or unavailable.', 404);
    }
    if (product.availability === 'temporarily_unavailable' || product.availability === 'archived') {
      return sendError(res, 'This product is currently unavailable for enquiry.', 400);
    }

    let cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      cart = new Cart({ customer: req.user._id, items: [] });
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const existing = cart.items.find(
      (i) =>
        String(i.product) === String(productId) &&
        String(i.preferredMaterial || '') === String(preferredMaterial || '') &&
        String(i.preferredColour || '') === String(preferredColour || '')
    );

    if (existing) {
      existing.quantity += qty;
      if (notes) existing.notes = notes;
    } else {
      cart.items.push({
        product: productId,
        quantity: qty,
        preferredMaterial: preferredMaterial || null,
        preferredColour: preferredColour || null,
        notes,
      });
    }

    await cart.save();
    return getCart(req, res, next);
  } catch (err) {
    next(err);
  }
}

async function updateCartItem(req, res, next) {
  try {
    const { quantity, notes, preferredMaterial, preferredColour } = req.body;
    const cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) return sendError(res, 'Cart not found.', 404);

    const item = cart.items.id(req.params.itemId);
    if (!item) return sendError(res, 'Cart item not found.', 404);

    if (quantity !== undefined) {
      const qty = parseInt(quantity, 10);
      if (isNaN(qty) || qty < 1) return sendError(res, 'Quantity must be at least 1.', 400);
      item.quantity = qty;
    }
    if (notes !== undefined) item.notes = notes;
    if (preferredMaterial !== undefined) item.preferredMaterial = preferredMaterial || null;
    if (preferredColour !== undefined) item.preferredColour = preferredColour || null;

    await cart.save();
    return getCart(req, res, next);
  } catch (err) {
    next(err);
  }
}

async function removeCartItem(req, res, next) {
  try {
    const cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) return sendError(res, 'Cart not found.', 404);
    cart.items.pull({ _id: req.params.itemId });
    await cart.save();
    return getCart(req, res, next);
  } catch (err) {
    next(err);
  }
}

async function clearCart(req, res, next) {
  try {
    await Cart.findOneAndUpdate({ customer: req.user._id }, { items: [] }, { upsert: true });
    return sendSuccess(res, { items: [], estimatedTotal: 0 }, 'Cart cleared.');
  } catch (err) {
    next(err);
  }
}

// --- WISHLIST ---
async function getWishlist(req, res, next) {
  try {
    let wishlist = await Wishlist.findOne({ customer: req.user._id }).populate({
      path: 'products',
      match: { isDeleted: false, status: 'published' },
      populate: { path: 'category', select: 'name slug' },
    });
    if (!wishlist) {
      wishlist = await Wishlist.create({ customer: req.user._id, products: [] });
    }
    return sendSuccess(res, { products: wishlist.products });
  } catch (err) {
    next(err);
  }
}

async function addToWishlist(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.productId, isDeleted: false, status: 'published' });
    if (!product) return sendError(res, 'Product not found.', 404);

    const wishlist = await Wishlist.findOneAndUpdate(
      { customer: req.user._id },
      { $addToSet: { products: product._id } },
      { new: true, upsert: true }
    ).populate({
      path: 'products',
      match: { isDeleted: false, status: 'published' },
      populate: { path: 'category', select: 'name slug' },
    });

    return sendSuccess(res, { products: wishlist.products }, 'Added to wishlist.');
  } catch (err) {
    next(err);
  }
}

async function removeFromWishlist(req, res, next) {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { customer: req.user._id },
      { $pull: { products: req.params.productId } },
      { new: true }
    ).populate({
      path: 'products',
      match: { isDeleted: false, status: 'published' },
      populate: { path: 'category', select: 'name slug' },
    });
    return sendSuccess(res, { products: wishlist ? wishlist.products : [] }, 'Removed from wishlist.');
  } catch (err) {
    next(err);
  }
}

// --- COLLECTIONS ---
async function listCollections(req, res, next) {
  try {
    const collections = await Collection.find({ customer: req.user._id })
      .populate({
        path: 'products',
        match: { isDeleted: false, status: 'published' },
        select: 'name slug price salePrice currency mainImage availability',
      })
      .sort({ createdAt: -1 });
    return sendSuccess(res, { collections });
  } catch (err) {
    next(err);
  }
}

async function createCollection(req, res, next) {
  try {
    const { name, description = '' } = req.body;
    const collection = await Collection.create({
      customer: req.user._id,
      name: name.trim(),
      description: description.trim(),
      products: [],
    });
    return sendSuccess(res, { collection }, 'Collection created.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateCollection(req, res, next) {
  try {
    const collection = await Collection.findOne({ _id: req.params.id, customer: req.user._id });
    if (!collection) return sendError(res, 'Collection not found.', 404);
    if (req.body.name !== undefined) collection.name = req.body.name.trim();
    if (req.body.description !== undefined) collection.description = req.body.description.trim();
    await collection.save();
    return sendSuccess(res, { collection }, 'Collection updated.');
  } catch (err) {
    next(err);
  }
}

async function deleteCollection(req, res, next) {
  try {
    const deleted = await Collection.findOneAndDelete({ _id: req.params.id, customer: req.user._id });
    if (!deleted) return sendError(res, 'Collection not found.', 404);
    return sendSuccess(res, null, 'Collection deleted.');
  } catch (err) {
    next(err);
  }
}

async function addProductToCollection(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.productId, isDeleted: false, status: 'published' });
    if (!product) return sendError(res, 'Product not found.', 404);

    const collection = await Collection.findOneAndUpdate(
      { _id: req.params.id, customer: req.user._id },
      { $addToSet: { products: product._id } },
      { new: true }
    ).populate('products', 'name slug price salePrice currency mainImage');

    if (!collection) return sendError(res, 'Collection not found.', 404);
    return sendSuccess(res, { collection }, 'Product added to collection.');
  } catch (err) {
    next(err);
  }
}

async function removeProductFromCollection(req, res, next) {
  try {
    const collection = await Collection.findOneAndUpdate(
      { _id: req.params.id, customer: req.user._id },
      { $pull: { products: req.params.productId } },
      { new: true }
    ).populate('products', 'name slug price salePrice currency mainImage');

    if (!collection) return sendError(res, 'Collection not found.', 404);
    return sendSuccess(res, { collection }, 'Product removed from collection.');
  } catch (err) {
    next(err);
  }
}

// --- ADDRESSES ---
async function listAddresses(req, res, next) {
  try {
    const addresses = await Address.find({ customer: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
    return sendSuccess(res, { addresses });
  } catch (err) {
    next(err);
  }
}

async function createAddress(req, res, next) {
  try {
    if (req.body.isDefault) {
      await Address.updateMany({ customer: req.user._id }, { isDefault: false });
    }
    const address = await Address.create({ ...req.body, customer: req.user._id });
    return sendSuccess(res, { address }, 'Address saved.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateAddress(req, res, next) {
  try {
    const address = await Address.findOne({ _id: req.params.id, customer: req.user._id });
    if (!address) return sendError(res, 'Address not found.', 404);

    if (req.body.isDefault) {
      await Address.updateMany({ customer: req.user._id, _id: { $ne: address._id } }, { isDefault: false });
    }

    const fields = [
      'title', 'recipientName', 'mobile', 'addressLine1', 'addressLine2',
      'city', 'state', 'postalCode', 'country', 'landmark', 'isDefault',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) address[f] = req.body[f];
    }
    await address.save();
    return sendSuccess(res, { address }, 'Address updated.');
  } catch (err) {
    next(err);
  }
}

async function deleteAddress(req, res, next) {
  try {
    const deleted = await Address.findOneAndDelete({ _id: req.params.id, customer: req.user._id });
    if (!deleted) return sendError(res, 'Address not found.', 404);
    return sendSuccess(res, null, 'Address deleted.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCart, addCartItem, updateCartItem, removeCartItem, clearCart,
  getWishlist, addToWishlist, removeFromWishlist,
  listCollections, createCollection, updateCollection, deleteCollection,
  addProductToCollection, removeProductFromCollection,
  listAddresses, createAddress, updateAddress, deleteAddress,
};
