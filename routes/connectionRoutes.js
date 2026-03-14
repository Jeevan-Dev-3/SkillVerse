// routes/connectionRoutes.js
const r = require('express').Router();
const c = require('../controllers/connectionController');
const { isAuthenticated } = require('../middleware/authMiddleware');
r.get('/', isAuthenticated, c.getConnections);
r.post('/request/:targetUserId', isAuthenticated, c.sendRequest);
r.post('/accept/:requestId', isAuthenticated, c.acceptRequest);
r.post('/reject/:requestId', isAuthenticated, c.rejectRequest);
module.exports = r;
