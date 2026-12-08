const webpush = require('web-push');

let pushConfigured = false;

function configureWebPush() {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;

  if (!publicKey || !privateKey || !subject) {
    console.warn(
      '[WebPush] VAPID keys or subject not configured. Browser push notifications are disabled until VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT are set.'
    );
    pushConfigured = false;
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  pushConfigured = true;
  return true;
}

function isWebPushConfigured() {
  return pushConfigured;
}

module.exports = {
  webpush,
  configureWebPush,
  isWebPushConfigured,
};
