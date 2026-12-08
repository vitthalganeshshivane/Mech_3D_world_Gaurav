const Product = require('../models/Product');
const Category = require('../models/Category');
const Subcategory = require('../models/Subcategory');
const Review = require('../models/Review');
const WebsiteSettings = require('../models/WebsiteSettings');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { slugify } = require('../utils/referenceGenerator');

async function checkMachineDimensionWarnings(dimensions) {
  const warnings = [];
  if (!dimensions) return warnings;

  const settings = await WebsiteSettings.findOne({ key: 'global' });
  const machine = settings?.machineConfig || { buildPlateXMm: 180, buildPlateYMm: 180, maxZMm: null };

  if (dimensions.lengthMm && machine.buildPlateXMm && dimensions.lengthMm > machine.buildPlateXMm) {
    warnings.push(
      `Length (${dimensions.lengthMm} mm) exceeds configured build plate X limit (${machine.buildPlateXMm} mm). Multi-part printing or splitting may be required.`
    );
  }
  if (dimensions.widthMm && machine.buildPlateYMm && dimensions.widthMm > machine.buildPlateYMm) {
    warnings.push(
      `Width (${dimensions.widthMm} mm) exceeds configured build plate Y limit (${machine.buildPlateYMm} mm). Multi-part printing or splitting may be required.`
    );
  }
  if (dimensions.heightMm) {
    if (machine.maxZMm && dimensions.heightMm > machine.maxZMm) {
      warnings.push(
        `Height (${dimensions.heightMm} mm) exceeds configured maximum Z limit (${machine.maxZMm} mm).`
      );
    } else if (!machine.maxZMm) {
      warnings.push(
        'Maximum Z-axis printer limit is not yet configured in Website Settings; verify height feasibility manually.'
      );
    }
  }
  return warnings;
}

async function listPublicProducts(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const filter = { status: 'published', isDeleted: false };

    if (req.query.search) {
      const q = req.query.search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { shortDescription: { $regex: q, $options: 'i' } },
        { sku: { $regex: q, $options: 'i' } },
        { tags: { $elemMatch: { $regex: q, $options: 'i' } } },
      ];
    }

    if (req.query.category) {
      const catParam = req.query.category.trim();
      if (/^[0-9a-fA-F]{24}$/.test(catParam)) {
        filter.category = catParam;
      } else {
        const cat = await Category.findOne({ slug: catParam.toLowerCase() });
        if (!cat) {
          return sendSuccess(res, {
            products: [],
            pagination: { page, limit, total: 0, totalPages: 1 },
          });
        }
        filter.category = cat._id;
      }
    }

    if (req.query.subcategory) {
      const subParam = req.query.subcategory.trim();
      if (/^[0-9a-fA-F]{24}$/.test(subParam)) {
        filter.subcategory = subParam;
      } else {
        const sub = await Subcategory.findOne({ slug: subParam.toLowerCase() });
        if (sub) filter.subcategory = sub._id;
      }
    }

    if (req.query.material) filter.materials = req.query.material;
    if (req.query.colour) filter.colours = req.query.colour;

    if (req.query.priceMin || req.query.priceMax) {
      filter.price = {};
      if (req.query.priceMin) filter.price.$gte = Number(req.query.priceMin);
      if (req.query.priceMax) filter.price.$lte = Number(req.query.priceMax);
    }

    if (req.query.maxLength) filter['dimensions.lengthMm'] = { $lte: Number(req.query.maxLength) };
    if (req.query.maxWidth) filter['dimensions.widthMm'] = { $lte: Number(req.query.maxWidth) };
    if (req.query.maxHeight) filter['dimensions.heightMm'] = { $lte: Number(req.query.maxHeight) };

    if (req.query.customizable === 'true') filter.isCustomizable = true;
    if (req.query.featured === 'true') filter.isFeatured = true;
    if (req.query.madeToOrder === 'true') filter.availability = 'made_to_order';
    if (req.query.availability) filter.availability = req.query.availability;

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 },
    };
    const sortOption = sortMap[req.query.sort] || sortMap.newest;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .populate('subcategory', 'name slug')
        .populate('materials', 'name slug')
        .populate('colours', 'name slug hexCode')
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getPublicProductBySlug(req, res, next) {
  try {
    const product = await Product.findOne({
      slug: req.params.slug.toLowerCase(),
      status: 'published',
      isDeleted: false,
    })
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('materials', 'name slug description technicalDetails')
      .populate('colours', 'name slug hexCode');

    if (!product) {
      return sendError(res, 'Product not found.', 404);
    }

    const [approvedReviews, relatedProducts] = await Promise.all([
      Review.find({ product: product._id, moderationStatus: 'Approved' })
        .populate('customer', 'fullName')
        .sort({ createdAt: -1 }),
      Product.find({
        _id: { $ne: product._id },
        category: product.category?._id,
        status: 'published',
        isDeleted: false,
      })
        .populate('category', 'name slug')
        .limit(4),
    ]);

    const reviewCount = approvedReviews.length;
    const averageRating =
      reviewCount > 0
        ? Number((approvedReviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(1))
        : null;

    return sendSuccess(res, {
      product,
      reviews: approvedReviews,
      reviewSummary: { reviewCount, averageRating },
      relatedProducts,
    });
  } catch (err) {
    next(err);
  }
}

async function listAdminProducts(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const filter = { isDeleted: false };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      const q = req.query.search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { sku: { $regex: q, $options: 'i' } },
      ];
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .populate('subcategory', 'name slug')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      products,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
}

async function getAdminProductById(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.id, isDeleted: false })
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .populate('materials', 'name slug')
      .populate('colours', 'name slug hexCode');

    if (!product) return sendError(res, 'Product not found.', 404);
    const machineWarnings = await checkMachineDimensionWarnings(product.dimensions);
    return sendSuccess(res, { product, machineWarnings });
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const data = req.body;
    const baseSlug = slugify(data.slug || data.name);
    if (!baseSlug) return sendError(res, 'Valid product name is required.', 400);

    const existingSlug = await Product.findOne({ slug: baseSlug });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    if (data.status === 'published' && (data.price === null || data.price === undefined || data.price === '')) {
      return sendError(res, 'A valid product price is required before publishing.', 400);
    }

    const product = await Product.create({
      ...data,
      slug: finalSlug,
      subcategory: data.subcategory || null,
    });

    const machineWarnings = await checkMachineDimensionWarnings(product.dimensions);
    return sendSuccess(res, { product, machineWarnings }, 'Product created.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.id, isDeleted: false });
    if (!product) return sendError(res, 'Product not found.', 404);

    const data = req.body;
    const targetStatus = data.status !== undefined ? data.status : product.status;
    const targetPrice = data.price !== undefined ? data.price : product.price;

    if (targetStatus === 'published' && (targetPrice === null || targetPrice === undefined || targetPrice === '')) {
      return sendError(res, 'A valid product price is required before publishing.', 400);
    }

    const allowedFields = [
      'name', 'sku', 'shortDescription', 'fullDescription', 'category', 'subcategory', 'tags',
      'status', 'availability', 'isFeatured', 'isCustomizable', 'productionType',
      'price', 'salePrice', 'currency', 'showPrice', 'dimensions', 'weightGrams',
      'estimatedPrintTime', 'materials', 'colours', 'layerHeight', 'infillPercentage',
      'printOrientationNotes', 'numberOfParts', 'assemblyRequired', 'mainImage',
      'gallery', 'model3d', 'paymentTerms',
    ];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        product[field] = data[field];
      }
    }
    if (data.slug) {
      product.slug = slugify(data.slug);
    }
    if (product.subcategory === '') {
      product.subcategory = null;
    }

    await product.save();
    const machineWarnings = await checkMachineDimensionWarnings(product.dimensions);
    return sendSuccess(res, { product, machineWarnings }, 'Product updated.');
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.id, isDeleted: false });
    if (!product) return sendError(res, 'Product not found.', 404);

    // Soft-delete preserves historical enquiry/quotation references
    product.isDeleted = true;
    product.deletedAt = new Date();
    product.status = 'archived';
    product.availability = 'archived';
    await product.save();

    return sendSuccess(res, null, 'Product archived and removed from active catalogue.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPublicProducts,
  getPublicProductBySlug,
  listAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
