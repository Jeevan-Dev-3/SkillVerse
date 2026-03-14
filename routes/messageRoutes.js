// routes/messageRoutes.js
const r = require('express').Router();
const c = require('../controllers/messageController');
const { isAuthenticated } = require('../middleware/authMiddleware');
r.get('/', isAuthenticated, c.getInbox);
r.get('/:userId', isAuthenticated, c.getConversation);
r.post('/:userId/send', isAuthenticated, c.sendMessage);
module.exports = r;
