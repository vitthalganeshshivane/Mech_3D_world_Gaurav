const Notification = require('../models/Notification');
const PushSubscription = require('../models/PushSubscription');
const { isWebPushConfigured } = require('../config/webpush');
const { sendSuccess, sendError } = require('../utils/apiResponse');

async function listNotifications(req, res, next) {
  try {
    const filter =
      req.authRole === 'admin'
        ? { recipientRole: 'admin' }
        : { recipientRole: 'customer', recipientUser: req.user._id };

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(50),
      Notification.countDocuments({ ...filter, isRead: false }),
    ]);

    return sendSuccess(res, { notifications, unreadCount });
  } catch (err) {
    next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const filter =
      req.authRole === 'admin'
        ? { _id: req.params.id, recipientRole: 'admin' }
        : { _id: req.params.id, recipientRole: 'customer', recipientUser: req.user._id };

    const notification = await Notification.findOneAndUpdate(
      filter,
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    if (!notification) return sendError(res, 'Notification not found.', 404);
    return sendSuccess(res, { notification });
  } catch (err) {
    next(err);
  }
}

async function markAllAsRead(req, res, next) {
  try {
    const filter =
      req.authRole === 'admin'
        ? { recipientRole: 'admin', isRead: false }
        : { recipientRole: 'customer', recipientUser: req.user._id, isRead: false };

    await Notification.updateMany(filter, { isRead: true, readAt: new Date() });
    return sendSuccess(res, null, 'All notifications marked as read.');
  } catch (err) {
    next(err);
  }
}

async function deleteNotification(req, res, next) {
  try {
    const filter =
      req.authRole === 'admin'
        ? { _id: req.params.id, recipientRole: 'admin' }
        : { _id: req.params.id, recipientRole: 'customer', recipientUser: req.user._id };

    const deleted = await Notification.findOneAndDelete(filter);
    if (!deleted) return sendError(res, 'Notification not found.', 404);
    return sendSuccess(res, null, 'Notification dismissed.');
  } catch (err) {
    next(err);
  }
}

async function getVapidPublicKey(_req, res) {
  return sendSuccess(res, {
    configured: isWebPushConfigured(),
    publicKey: isWebPushConfigured() ? process.env.VAPID_PUBLIC_KEY : null,
  });
}

async function subscribePush(req, res, next) {
  try {
    if (!isWebPushConfigured()) {
      return sendError(res, 'Browser push notifications are not configured on the server.', 503);
    }

    const { subscription } = req.body;
    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return sendError(res, 'Invalid push subscription payload.', 400);
    }

    const update = {
      role: req.authRole,
      user: req.authRole === 'customer' ? req.user._id : null,
      admin: req.authRole === 'admin' ? req.admin._id : null,
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
      },
      userAgent: req.headers['user-agent'] || '',
      isActive: true,
    };

    await PushSubscription.findOneAndUpdate({ endpoint: subscription.endpoint }, update, {
      upsert: true,
      new: true,
    });

    return sendSuccess(res, null, 'Push notifications enabled.', 201);
  } catch (err) {
    next(err);
  }
}

async function unsubscribePush(req, res, next) {
  try {
    const { endpoint } = req.body;
    if (!endpoint) return sendError(res, 'Endpoint is required.', 400);
    await PushSubscription.findOneAndUpdate({ endpoint }, { isActive: false });
    return sendSuccess(res, null, 'Push subscription disabled.');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getVapidPublicKey,
  subscribePush,
  unsubscribePush,
};
