const Material = require('../models/Material');
const Colour = require('../models/Colour');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { slugify } = require('../utils/referenceGenerator');

async function listMaterials(req, res, next) {
  try {
    const includeAll = req.query.includeAll === 'true' && req.authRole === 'admin';
    const filter = includeAll ? {} : { isActive: true, isArchived: false };
    const materials = await Material.find(filter).sort({ name: 1 });
    return sendSuccess(res, { materials });
  } catch (err) {
    next(err);
  }
}

async function createMaterial(req, res, next) {
  try {
    const { name, description, technicalDetails, isActive } = req.body;
    const slug = slugify(name);
    const material = await Material.create({
      name: name.trim(),
      slug,
      description: description || '',
      technicalDetails: technicalDetails || '',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    return sendSuccess(res, { material }, 'Material created.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateMaterial(req, res, next) {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return sendError(res, 'Material not found.', 404);
    const { name, description, technicalDetails, isActive, isArchived } = req.body;
    if (name !== undefined) {
      material.name = name.trim();
      material.slug = slugify(name);
    }
    if (description !== undefined) material.description = description;
    if (technicalDetails !== undefined) material.technicalDetails = technicalDetails;
    if (isActive !== undefined) material.isActive = Boolean(isActive);
    if (isArchived !== undefined) material.isArchived = Boolean(isArchived);
    await material.save();
    return sendSuccess(res, { material }, 'Material updated.');
  } catch (err) {
    next(err);
  }
}

async function deleteMaterial(req, res, next) {
  try {
    const count = await Product.countDocuments({ materials: req.params.id, isDeleted: false });
    if (count > 0) {
      return sendError(res, `Material is used by ${count} active product(s). Archive it instead.`, 409);
    }
    const deleted = await Material.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 'Material not found.', 404);
    return sendSuccess(res, null, 'Material deleted.');
  } catch (err) {
    next(err);
  }
}

async function listColours(req, res, next) {
  try {
    const includeAll = req.query.includeAll === 'true' && req.authRole === 'admin';
    const filter = includeAll ? {} : { isActive: true, isArchived: false };
    const colours = await Colour.find(filter).sort({ name: 1 });
    return sendSuccess(res, { colours });
  } catch (err) {
    next(err);
  }
}

async function createColour(req, res, next) {
  try {
    const { name, hexCode, description, isActive } = req.body;
    const slug = slugify(name);
    const colour = await Colour.create({
      name: name.trim(),
      slug,
      hexCode: hexCode || '',
      description: description || '',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    return sendSuccess(res, { colour }, 'Colour created.', 201);
  } catch (err) {
    next(err);
  }
}

async function updateColour(req, res, next) {
  try {
    const colour = await Colour.findById(req.params.id);
    if (!colour) return sendError(res, 'Colour not found.', 404);
    const { name, hexCode, description, isActive, isArchived } = req.body;
    if (name !== undefined) {
      colour.name = name.trim();
      colour.slug = slugify(name);
    }
    if (hexCode !== undefined) colour.hexCode = hexCode;
    if (description !== undefined) colour.description = description;
    if (isActive !== undefined) colour.isActive = Boolean(isActive);
    if (isArchived !== undefined) colour.isArchived = Boolean(isArchived);
    await colour.save();
    return sendSuccess(res, { colour }, 'Colour updated.');
  } catch (err) {
    next(err);
  }
}

async function deleteColour(req, res, next) {
  try {
    const count = await Product.countDocuments({ colours: req.params.id, isDeleted: false });
    if (count > 0) {
      return sendError(res, `Colour is used by ${count} active product(s). Archive it instead.`, 409);
    }
    const deleted = await Colour.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 'Colour not found.', 404);
    return sendSuccess(res, null, 'Colour deleted.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  listColours,
  createColour,
  updateColour,
  deleteColour,
};
