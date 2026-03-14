// middleware/authMiddleware.js
const Notification = require('../models/Notification');

// Block unauthenticated users
const isAuthenticated = async (req, res, next) => {
  if (!req.session?.user) {
    req.session.returnTo = req.originalUrl;
    return res.redirect('/login');
  }
  // Attach live unread notification count to every response
  try {
    const count = await Notification.countDocuments({ recipient: req.session.user.id, read: false });
    res.locals.unreadNotifications = count;
  } catch { res.locals.unreadNotifications = 0; }
  next();
};

// Faculty only
const isFaculty = (req, res, next) => {
  if (req.session?.user?.role === 'faculty') return next();
  res.status(403).render('error', { title: 'Access Denied', message: 'Faculty only area.' });
};

// Redirect already logged-in users away from auth pages
const isGuest = (req, res, next) => {
  if (req.session?.user) return res.redirect('/feed');
  next();
};

module.exports = { isAuthenticated, isFaculty, isGuest };
