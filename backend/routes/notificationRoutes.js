const express = require('express');
const { authenticateAny } = require('../middleware/auth');
const notificationController = require('../controllers/notificationController');

const router = express.Router();

router.get('/notifications', authenticateAny, notificationController.listNotifications);
router.put('/notifications/read-all', authenticateAny, notificationController.markAllAsRead);
router.put('/notifications/:id/read', authenticateAny, notificationController.markAsRead);
router.delete('/notifications/:id', authenticateAny, notificationController.deleteNotification);

router.get('/push/vapid-public-key', notificationController.getVapidPublicKey);
router.post('/push/subscribe', authenticateAny, notificationController.subscribePush);
router.post('/push/unsubscribe', authenticateAny, notificationController.unsubscribePush);

module.exports = router;
