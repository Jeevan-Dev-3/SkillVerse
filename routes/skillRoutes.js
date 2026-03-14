// routes/skillRoutes.js
const r = require('express').Router();
const c = require('../controllers/skillController');
const { isAuthenticated } = require('../middleware/authMiddleware');
r.get('/exchange', isAuthenticated, c.listRequests);
r.post('/exchange/create', isAuthenticated, c.createRequest);
r.post('/exchange/:id/respond', isAuthenticated, c.respondToRequest);
r.post('/exchange/:id/accept/:responseId', isAuthenticated, c.acceptResponse);
r.delete('/exchange/:id', isAuthenticated, c.deleteRequest);
module.exports = r;
