// routes/authRoutes.js
const r = require('express').Router();
const c = require('../controllers/authController');
const { isGuest } = require('../middleware/authMiddleware');
r.get('/register', isGuest, c.getRegister);
r.post('/register', isGuest, c.postRegister);
r.get('/login', isGuest, c.getLogin);
r.post('/login', isGuest, c.postLogin);
r.get('/logout', c.logout);
module.exports = r;
