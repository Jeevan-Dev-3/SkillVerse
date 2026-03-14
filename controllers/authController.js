// controllers/authController.js
const User = require('../models/User');

exports.getRegister = (req, res) =>
  res.render('auth/register', { title: 'Join SkillVerse', error: null });

exports.postRegister = async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword, role, university } = req.body;
    const errs = [];
    if (!fullName || !email || !password) errs.push('All fields are required.');
    if (password !== confirmPassword)     errs.push('Passwords do not match.');
    if (password && password.length < 6) errs.push('Password must be ≥ 6 characters.');
    if (errs.length) return res.render('auth/register', { title: 'Join SkillVerse', error: errs.join(' ') });

    if (await User.findOne({ email: email.toLowerCase() }))
      return res.render('auth/register', { title: 'Join SkillVerse', error: 'Email already registered.' });

    const user = await User.create({ fullName, email, password, role: role || 'student', university });
    req.session.user = { id: user._id, fullName: user.fullName, email: user.email, role: user.role, profilePicture: user.profilePicture };
    res.redirect('/feed');
  } catch (err) {
    const msg = err.name === 'ValidationError'
      ? Object.values(err.errors).map(e => e.message).join('. ')
      : 'Registration failed.';
    res.render('auth/register', { title: 'Join SkillVerse', error: msg });
  }
};

exports.getLogin = (req, res) =>
  res.render('auth/login', { title: 'Sign In – SkillVerse', error: null });

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.render('auth/login', { title: 'Sign In', error: 'Email and password required.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password)))
      return res.render('auth/login', { title: 'Sign In', error: 'Invalid email or password.' });

    req.session.user = { id: user._id, fullName: user.fullName, email: user.email, role: user.role, profilePicture: user.profilePicture };
    const ret = req.session.returnTo || '/feed';
    delete req.session.returnTo;
    res.redirect(ret);
  } catch {
    res.render('auth/login', { title: 'Sign In', error: 'Login failed. Try again.' });
  }
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect('/login'));
