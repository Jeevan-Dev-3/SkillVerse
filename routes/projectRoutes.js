// routes/projectRoutes.js
const r = require('express').Router();
const c = require('../controllers/projectController');
const { isAuthenticated } = require('../middleware/authMiddleware');
r.get('/', isAuthenticated, c.listProjects);
r.get('/new', isAuthenticated, c.getCreateForm);
r.post('/new', isAuthenticated, c.createProject);
r.get('/:id', isAuthenticated, c.getProject);
r.post('/:id/join', isAuthenticated, c.requestJoin);
r.post('/:id/join/:joinId/accept', isAuthenticated, c.acceptJoin);
r.post('/:id/join/:joinId/reject', isAuthenticated, c.rejectJoin);
r.post('/:id/status', isAuthenticated, c.updateStatus);
module.exports = r;
