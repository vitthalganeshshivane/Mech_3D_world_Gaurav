const Notification = require('../models/Notification');
const PushSubscription = require('../models/PushSubscription');
const { webpush, isWebPushConfigured } = require('../config/webpush');

async function sendWebPushToSubscriptions(subscriptions, payload) {
  if (!isWebPushConfigured() || !subscriptions.length) {
    return;
  }

  const body = JSON.stringify(payload);
  await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          body
        );
      } catch (err) {
        if (err && (err.statusCode === 404 || err.statusCode === 410)) {
          await PushSubscription.updateOne({ _id: sub._id }, { isActive: false });
        } else {
          console.warn('[WebPush] Delivery error:', err.message);
        }
      }
    })
  );
}

async function notifyCustomer({
  customerId,
  title,
  message,
  type = 'general',
  relatedEnquiry = null,
  relatedQuotation = null,
  relatedReview = null,
  actionUrl = '/account/notifications',
}) {
  const notification = await Notification.create({
    recipientRole: 'customer',
    recipientUser: customerId,
    title,
    message,
    type,
    relatedEnquiry,
    relatedQuotation,
    relatedReview,
    actionUrl,
  });

  const subs = await PushSubscription.find({
    user: customerId,
    role: 'customer',
    isActive: true,
  });

  await sendWebPushToSubscriptions(subs, {
    title,
    body: message,
    url: actionUrl,
    type,
  });

  return notification;
}

async function notifyAdmin({
  title,
  message,
  type = 'general',
  relatedEnquiry = null,
  relatedQuotation = null,
  relatedReview = null,
  actionUrl = '/admin/notifications',
}) {
  const notification = await Notification.create({
    recipientRole: 'admin',
    recipientUser: null,
    title,
    message,
    type,
    relatedEnquiry,
    relatedQuotation,
    relatedReview,
    actionUrl,
  });

  const subs = await PushSubscription.find({
    role: 'admin',
    isActive: true,
  });

  await sendWebPushToSubscriptions(subs, {
    title,
    body: message,
    url: actionUrl,
    type,
  });

  return notification;
}

module.exports = {
  notifyCustomer,
  notifyAdmin,
};
