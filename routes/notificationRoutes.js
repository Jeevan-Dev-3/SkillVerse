// routes/notificationRoutes.js
const r = require('express').Router();
const c = require('../controllers/notificationController');
const { isAuthenticated } = require('../middleware/authMiddleware');
r.get('/', isAuthenticated, c.getNotifications);
r.post('/:id/read', isAuthenticated, c.markRead);
module.exports = r;
