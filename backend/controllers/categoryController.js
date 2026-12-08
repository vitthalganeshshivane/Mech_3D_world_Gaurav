const Category = require('../models/Category');
const Subcategory = require('../models/Subcategory');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { slugify } = require('../utils/referenceGenerator');

async function listCategories(req, res, next) {
  try {
    const includeAll = req.query.includeAll === 'true' && req.authRole === 'admin';
    const filter = includeAll ? {} : { isActive: true, isArchived: false };
    const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });
    return sendSuccess(res, { categories });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, description, image, displayOrder, isActive } = req.body;
    const slug = slugify(req.body.slug || name);
    if (!slug) return sendError(res, 'Invalid category name/slug.', 400);

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description || '',
      image: image || { url: '', publicId: '' },
      displayOrder: Number(displayOrder) || 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    return sendSuccess(res, { category }, 'Category created.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return sendError(res, 'Category not found.', 404);

    const { name, description, image, displayOrder, isActive, isArchived } = req.body;
    if (name !== undefined) {
      category.name = name.trim();
      category.slug = slugify(req.body.slug || name);
    }
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (displayOrder !== undefined) category.displayOrder = Number(displayOrder) || 0;
    if (isActive !== undefined) category.isActive = Boolean(isActive);
    if (isArchived !== undefined) category.isArchived = Boolean(isArchived);

    await category.save();
    return sendSuccess(res, { category }, 'Category updated.');
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return sendError(res, 'Category not found.', 404);

    const activeProductsCount = await Product.countDocuments({
      category: category._id,
      isDeleted: false,
    });

    if (activeProductsCount > 0) {
      return sendError(
        res,
        `Cannot delete category while ${activeProductsCount} active product(s) reference it. Reassign or archive those products first, or archive the category.`,
        409
      );
    }

    await Subcategory.deleteMany({ category: category._id });
    await Category.deleteOne({ _id: category._id });
    return sendSuccess(res, null, 'Category deleted.');
  } catch (err) {
    next(err);
  }
}

async function listSubcategories(req, res, next) {
  try {
    const includeAll = req.query.includeAll === 'true' && req.authRole === 'admin';
    const filter = includeAll ? {} : { isActive: true, isArchived: false };
    if (req.query.categoryId) {
      filter.category = req.query.categoryId;
    }
    const subcategories = await Subcategory.find(filter)
      .populate('category', 'name slug')
      .sort({ displayOrder: 1, name: 1 });
    return sendSuccess(res, { subcategories });
  } catch (err) {
    next(err);
  }
}

async function createSubcategory(req, res, next) {
  try {
    const { name, category, description, displayOrder, isActive } = req.body;
    const parent = await Category.findById(category);
    if (!parent) return sendError(res, 'Parent category not found.', 404);

    const slug = slugify(req.body.slug || name);
    if (!slug) return sendError(res, 'Invalid subcategory name/slug.', 400);

    const subcategory = await Subcategory.create({
      name: name.trim(),
      slug,
      category: parent._id,
      description: description || '',
      displayOrder: Number(displayOrder) || 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    return sendSuccess(res, { subcategory }, 'Subcategory created.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateSubcategory(req, res, next) {
  try {
    const subcategory = await Subcategory.findById(req.params.id);
    if (!subcategory) return sendError(res, 'Subcategory not found.', 404);

    const { name, category, description, displayOrder, isActive, isArchived } = req.body;
    if (name !== undefined) {
      subcategory.name = name.trim();
      subcategory.slug = slugify(req.body.slug || name);
    }
    if (category !== undefined) {
      const parent = await Category.findById(category);
      if (!parent) return sendError(res, 'Parent category not found.', 404);
      subcategory.category = parent._id;
    }
    if (description !== undefined) subcategory.description = description;
    if (displayOrder !== undefined) subcategory.displayOrder = Number(displayOrder) || 0;
    if (isActive !== undefined) subcategory.isActive = Boolean(isActive);
    if (isArchived !== undefined) subcategory.isArchived = Boolean(isArchived);

    await subcategory.save();
    return sendSuccess(res, { subcategory }, 'Subcategory updated.');
  } catch (err) {
    next(err);
  }
}

async function deleteSubcategory(req, res, next) {
  try {
    const subcategory = await Subcategory.findById(req.params.id);
    if (!subcategory) return sendError(res, 'Subcategory not found.', 404);

    const activeProductsCount = await Product.countDocuments({
      subcategory: subcategory._id,
      isDeleted: false,
    });

    if (activeProductsCount > 0) {
      return sendError(
        res,
        `Cannot delete subcategory while ${activeProductsCount} active product(s) reference it.`,
        409
      );
    }

    await Subcategory.deleteOne({ _id: subcategory._id });
    return sendSuccess(res, null, 'Subcategory deleted.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listSubcategories,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
};
