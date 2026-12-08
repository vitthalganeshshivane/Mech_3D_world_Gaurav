const express = require('express');
const multer = require('multer');
const { authenticateAdmin } = require('../middleware/auth');
const uploadController = require('../controllers/uploadController');

const router = express.Router();

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

const modelUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

router.post('/image', authenticateAdmin, imageUpload.single('file'), uploadController.uploadImage);
router.post('/model', authenticateAdmin, modelUpload.single('file'), uploadController.uploadModel3D);
router.delete('/asset', authenticateAdmin, uploadController.deleteAsset);

module.exports = router;
