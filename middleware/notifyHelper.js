// middleware/notifyHelper.js
// Reusable helper to create notifications
const Notification = require('../models/Notification');

async function notify({ recipient, sender, type, message, link }) {
  try {
    if (recipient.toString() === sender?.toString()) return; // don't notify self
    await Notification.create({ recipient, sender, type, message, link });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
}

module.exports = notify;
