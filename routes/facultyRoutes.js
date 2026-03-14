// routes/facultyRoutes.js
const r = require('express').Router();
const c = require('../controllers/facultyController');
const { isAuthenticated, isFaculty } = require('../middleware/authMiddleware');
r.get('/dashboard', isAuthenticated, isFaculty, c.getDashboard);
r.post('/opportunity', isAuthenticated, isFaculty, c.postOpportunity);
r.get('/opportunities', isAuthenticated, c.getOpportunities);
r.post('/opportunities/:id/apply', isAuthenticated, c.applyOpportunity);
r.post('/mentor/:studentId', isAuthenticated, isFaculty, c.mentorStudent);
r.post('/mentor-project/:projectId', isAuthenticated, isFaculty, c.mentorProject);
module.exports = r;
