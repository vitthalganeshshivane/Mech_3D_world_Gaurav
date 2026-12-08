const path = require('path');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_MODEL_EXTS = new Set(['.stl', '.step', '.stp']);

function uploadBufferToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
    stream.end(buffer);
  });
}

async function uploadImage(req, res, next) {
  try {
    if (!isCloudinaryConfigured()) {
      return sendError(
        res,
        'Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
        503
      );
    }

    if (!req.file) {
      return sendError(res, 'No image file provided.', 400);
    }

    const ext = path.extname(req.file.originalname || '').toLowerCase();
    if (!ALLOWED_IMAGE_EXTS.has(ext)) {
      return sendError(res, 'Unsupported image format. Allowed: JPG, JPEG, PNG, WEBP.', 400);
    }

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'mech3d-world/images',
      resource_type: 'image',
    });

    return sendSuccess(
      res,
      {
        url: result.secure_url,
        publicId: result.public_id,
        originalFilename: req.file.originalname,
        fileSize: req.file.size,
      },
      'Image uploaded successfully.',
      201
    );
  } catch (err) {
    next(err);
  }
}

async function uploadModel3D(req, res, next) {
  try {
    if (!isCloudinaryConfigured()) {
      return sendError(
        res,
        'Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
        503
      );
    }

    if (!req.file) {
      return sendError(res, 'No 3D model file provided.', 400);
    }

    const ext = path.extname(req.file.originalname || '').toLowerCase();
    if (!ALLOWED_MODEL_EXTS.has(ext)) {
      return sendError(res, 'Unsupported 3D model format. Allowed: .stl, .step, .stp', 400);
    }

    const format = ext.replace('.', '');
    const safeName = path.basename(req.file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'mech3d-world/models',
      resource_type: 'raw',
      public_id: `${safeName}_${Date.now()}${ext}`,
    });

    return sendSuccess(
      res,
      {
        originalFilename: req.file.originalname,
        format,
        fileSize: req.file.size,
        publicId: result.public_id,
        secureUrl: result.secure_url,
        previewUrl: format === 'stl' ? result.secure_url : '',
        previewNote:
          format === 'stl'
            ? 'STL ready for interactive browser preview.'
            : 'STEP/STP original file stored securely. Browser preview requires a separate GLB conversion step.',
        uploadedAt: new Date(),
      },
      '3D model uploaded successfully.',
      201
    );
  } catch (err) {
    next(err);
  }
}

async function deleteAsset(req, res, next) {
  try {
    if (!isCloudinaryConfigured()) {
      return sendError(res, 'Cloudinary is not configured.', 503);
    }

    const { publicId, resourceType = 'image' } = req.body;
    if (!publicId) {
      return sendError(res, 'publicId is required.', 400);
    }

    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType === 'raw' ? 'raw' : 'image',
    });

    return sendSuccess(res, null, 'Asset deleted from Cloudinary.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadImage,
  uploadModel3D,
  deleteAsset,
};
