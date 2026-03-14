// routes/profileRoutes.js
const r      = require('express').Router();
const c      = require('../controllers/profileController');
const upload = require('../middleware/uploadMiddleware');
const { isAuthenticated } = require('../middleware/authMiddleware');

r.get('/search', isAuthenticated, c.searchUsers);
r.get('/:userId', isAuthenticated, c.getProfile);
r.get('/:userId/edit', isAuthenticated, c.getEdit);
r.post('/:userId/edit', isAuthenticated,
  upload.fields([{ name: 'profilePicture', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]),
  c.postEdit);
r.post('/skills/add', isAuthenticated, c.addSkill);
r.delete('/skills/:skillId', isAuthenticated, c.removeSkill);
r.post('/:userId/skills/:skillId/endorse', isAuthenticated, c.endorseSkill);
r.post('/achievements/add', isAuthenticated, c.addAchievement);
r.delete('/achievements/:achId', isAuthenticated, c.removeAchievement);
r.post('/experience/add', isAuthenticated, c.addExperience);
r.delete('/experience/:expId', isAuthenticated, c.removeExperience);
module.exports = r;
