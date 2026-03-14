// controllers/profileController.js
const User   = require('../models/User');
const notify = require('../middleware/notifyHelper');

// View profile
exports.getProfile = async (req, res) => {
  try {
    const profileUser = await User.findById(req.params.userId)
      .populate('connections', 'fullName profilePicture headline')
      .lean();
    if (!profileUser) return res.status(404).render('error', { title: '404', message: 'User not found.' });

    const me = await User.findById(req.session.user.id);
    const isOwnProfile    = me._id.toString() === req.params.userId;
    const isConnected     = me.connections.includes(profileUser._id);
    const hasPending      = profileUser.connectionRequests?.some(r => r.from?.toString() === me._id.toString() && r.status === 'pending');
    const mutualCount     = profileUser.connections.filter(c => me.connections.some(mc => mc.toString() === c._id?.toString())).length;

    res.render('profile/view', { title: profileUser.fullName, profileUser, isOwnProfile, isConnected, hasPendingRequest: !!hasPending, mutualCount });
  } catch (err) { console.error(err); res.redirect('/feed'); }
};

// Edit form
exports.getEdit = async (req, res) => {
  const user = await User.findById(req.session.user.id).lean();
  res.render('profile/edit', { title: 'Edit Profile', user, error: null });
};

// Save edit
exports.postEdit = async (req, res) => {
  try {
    const { fullName, headline, bio, location, university, github, linkedin, portfolio, interests } = req.body;
    const update = { fullName, headline, bio, location, university, socialLinks: { github, linkedin, portfolio } };
    if (interests) update.interests = interests.split(',').map(s => s.trim()).filter(Boolean);
    if (req.files?.profilePicture) update.profilePicture = '/uploads/' + req.files.profilePicture[0].filename;
    if (req.files?.coverImage)     update.coverImage     = '/uploads/' + req.files.coverImage[0].filename;

    const updated = await User.findByIdAndUpdate(req.session.user.id, update, { new: true });
    req.session.user.fullName = updated.fullName;
    req.session.user.profilePicture = updated.profilePicture;
    res.redirect(`/profile/${req.session.user.id}`);
  } catch (err) {
    const user = await User.findById(req.session.user.id).lean();
    res.render('profile/edit', { title: 'Edit Profile', user, error: 'Update failed.' });
  }
};

// Skills
exports.addSkill = async (req, res) => {
  const { skillName, level } = req.body;
  if (skillName?.trim())
    await User.findByIdAndUpdate(req.session.user.id, { $push: { skills: { name: skillName.trim(), level: level || 'intermediate' } } });
  res.redirect(`/profile/${req.session.user.id}`);
};
exports.removeSkill = async (req, res) => {
  await User.findByIdAndUpdate(req.session.user.id, { $pull: { skills: { _id: req.params.skillId } } });
  res.redirect(`/profile/${req.session.user.id}`);
};
exports.endorseSkill = async (req, res) => {
  const { userId, skillId } = req.params;
  const endorserId = req.session.user.id;
  if (userId === endorserId) return res.redirect(`/profile/${userId}`);
  const target = await User.findById(userId);
  const skill  = target.skills.id(skillId);
  if (skill && !skill.endorsements.some(e => e.endorsedBy?.toString() === endorserId)) {
    skill.endorsements.push({ endorsedBy: endorserId });
    await target.save();
    await notify({ recipient: userId, sender: endorserId, type: 'skill_endorsed',
      message: `${req.session.user.fullName} endorsed your skill: ${skill.name}`,
      link: `/profile/${userId}` });
  }
  res.redirect(`/profile/${userId}`);
};

// Achievements
exports.addAchievement = async (req, res) => {
  const { type, title, organization, date, description } = req.body;
  await User.findByIdAndUpdate(req.session.user.id, { $push: { achievements: { type, title, organization, date, description } } });
  res.redirect(`/profile/${req.session.user.id}`);
};
exports.removeAchievement = async (req, res) => {
  await User.findByIdAndUpdate(req.session.user.id, { $pull: { achievements: { _id: req.params.achId } } });
  res.redirect(`/profile/${req.session.user.id}`);
};

// Experience
exports.addExperience = async (req, res) => {
  const { company, role, startDate, endDate, current, description } = req.body;
  await User.findByIdAndUpdate(req.session.user.id, {
    $push: { experience: { company, role, startDate: startDate||null, endDate: current?null:(endDate||null), current: !!current, description } }
  });
  res.redirect(`/profile/${req.session.user.id}`);
};
exports.removeExperience = async (req, res) => {
  await User.findByIdAndUpdate(req.session.user.id, { $pull: { experience: { _id: req.params.expId } } });
  res.redirect(`/profile/${req.session.user.id}`);
};

// Search users by skill or name
exports.searchUsers = async (req, res) => {
  try {
    const q = req.query.q || '';
    const users = q ? await User.find({
      $or: [
        { fullName: { $regex: q, $options: 'i' } },
        { 'skills.name': { $regex: q, $options: 'i' } },
        { university: { $regex: q, $options: 'i' } }
      ]
    }).select('fullName profilePicture headline university skills').limit(20).lean() : [];
    res.render('profile/search', { title: 'Search', users, q });
  } catch { res.render('profile/search', { title: 'Search', users: [], q: '' }); }
};
