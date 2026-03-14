// ==========================================
// app.js — SkillVerse Entry Point
// ==========================================

require('dotenv').config();

const express        = require('express');
const mongoose       = require('mongoose');
const session        = require('express-session');
const MongoStore     = require('connect-mongo');
const expressLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');
const xssClean       = require('xss-clean');
const path           = require('path');

const app = express();

// ── Database ───────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅  MongoDB connected'))
  .catch(err => { console.error('❌  MongoDB error:', err); process.exit(1); });

// ── View Engine ────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// ── Core Middleware ────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(xssClean());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ── Sessions ───────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'skillverse_secret',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI, ttl: 14 * 24 * 60 * 60 }),
  cookie: {
    maxAge: 14 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  }
}));

// ── Global Locals ──────────────────────────
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

// ── Routes ─────────────────────────────────
app.use('/',             require('./routes/authRoutes'));
app.use('/profile',      require('./routes/profileRoutes'));
app.use('/feed',         require('./routes/feedRoutes'));
app.use('/connections',  require('./routes/connectionRoutes'));
app.use('/messages',     require('./routes/messageRoutes'));
app.use('/projects',     require('./routes/projectRoutes'));
app.use('/skills',       require('./routes/skillRoutes'));
app.use('/faculty',      require('./routes/facultyRoutes'));
app.use('/notifications',require('./routes/notificationRoutes'));

app.get('/', (req, res) => res.redirect(req.session.user ? '/feed' : '/login'));

// ── 404 ────────────────────────────────────
app.use((req, res) => res.status(404).render('error', { title: '404', message: 'Page not found.' }));

// ── Error Handler ──────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { title: 'Server Error', message: 'Something went wrong.' });
});

// ── Start ──────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀  SkillVerse running → http://localhost:${PORT}`));
