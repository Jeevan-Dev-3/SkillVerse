// routes/feedRoutes.js
const r = require('express').Router();
const c = require('../controllers/feedController');
const { isAuthenticated } = require('../middleware/authMiddleware');
r.get('/', isAuthenticated, c.getFeed);
r.post('/post', isAuthenticated, c.createPost);
r.post('/:postId/like', isAuthenticated, c.toggleLike);
r.post('/:postId/comment', isAuthenticated, c.addComment);
r.delete('/:postId', isAuthenticated, c.deletePost);
module.exports = r;
