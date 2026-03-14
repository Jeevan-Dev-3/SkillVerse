// controllers/notificationController.js
const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  const notifications = await Notification.find({ recipient: req.session.user.id })
    .populate('sender', 'fullName profilePicture')
    .sort({ createdAt: -1 }).limit(50).lean();
  // Mark all as read
  await Notification.updateMany({ recipient: req.session.user.id, read: false }, { read: true });
  res.render('notifications/index', { title: 'Notifications', notifications });
};

exports.markRead = async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.redirect(req.headers.referer || '/notifications');
};
