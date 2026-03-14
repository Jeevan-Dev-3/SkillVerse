// controllers/facultyController.js
const User        = require('../models/User');
const Opportunity = require('../models/Opportunity');
const Project     = require('../models/Project');
const notify      = require('../middleware/notifyHelper');

exports.getDashboard = async (req, res) => {
  const students     = await User.find({ role: 'student' }).select('fullName profilePicture headline university').lean();
  const opportunities = await Opportunity.find({ postedBy: req.session.user.id }).sort({ createdAt: -1 }).lean();
  const faculty      = await User.findById(req.session.user.id).populate('mentoring', 'fullName profilePicture headline').lean();
  const projects     = await Project.find({ mentor: req.session.user.id }).populate('createdBy teamMembers', 'fullName').lean();
  res.render('faculty/dashboard', { title: 'Faculty Dashboard', students, opportunities, mentoring: faculty.mentoring, projects });
};

exports.postOpportunity = async (req, res) => {
  const { title, description, type, deadline, link } = req.body;
  if (title && description) {
    const opp = await Opportunity.create({ postedBy: req.session.user.id, title, description, type, deadline: deadline||null, link });
    // Notify all students
    const students = await User.find({ role: 'student' }, '_id');
    for (const s of students) {
      await notify({ recipient: s._id, sender: req.session.user.id, type: 'opportunity_posted',
        message: `New ${type}: ${title}`, link: '/faculty/opportunities' });
    }
  }
  res.redirect('/faculty/dashboard');
};

exports.getOpportunities = async (req, res) => {
  const { type } = req.query;
  const filter   = type ? { type } : {};
  const opportunities = await Opportunity.find(filter)
    .populate('postedBy', 'fullName profilePicture university')
    .populate('applicants', '_id').sort({ createdAt: -1 }).lean();
  const enriched = opportunities.map(o => ({
    ...o, hasApplied: o.applicants.some(a => a._id.toString() === req.session.user.id)
  }));
  res.render('faculty/opportunities', { title: 'Opportunities', opportunities: enriched, type: type||'' });
};

exports.applyOpportunity = async (req, res) => {
  await Opportunity.findByIdAndUpdate(req.params.id, { $addToSet: { applicants: req.session.user.id } });
  res.redirect('/faculty/opportunities');
};

exports.mentorStudent = async (req, res) => {
  await User.findByIdAndUpdate(req.session.user.id, { $addToSet: { mentoring: req.params.studentId } });
  res.redirect('/faculty/dashboard');
};

exports.mentorProject = async (req, res) => {
  await Project.findByIdAndUpdate(req.params.projectId, { mentor: req.session.user.id });
  await notify({ recipient: req.params.projectId, sender: req.session.user.id, type: 'project_invite',
    message: `${req.session.user.fullName} is now mentoring this project.`, link: `/projects/${req.params.projectId}` });
  res.redirect('/faculty/dashboard');
};
