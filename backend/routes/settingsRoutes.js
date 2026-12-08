const express = require('express');
const { authenticateAdmin } = require('../middleware/auth');
const settingsController = require('../controllers/settingsController');

const router = express.Router();

router.get('/settings/public', settingsController.getPublicSettings);
router.put('/admin/settings', authenticateAdmin, settingsController.updateSettings);
router.get('/admin/dashboard', authenticateAdmin, settingsController.getAdminDashboardStats);
router.get('/admin/customers', authenticateAdmin, settingsController.listAdminCustomers);

module.exports = router;
