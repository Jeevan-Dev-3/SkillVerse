// controllers/projectController.js
const Project = require('../models/Project');
const notify  = require('../middleware/notifyHelper');

exports.listProjects = async (req, res) => {
  const { skill, status } = req.query;
  const filter = {};
  if (skill)  filter.requiredSkills = { $regex: skill, $options: 'i' };
  if (status) filter.status = status;
  const projects = await Project.find(filter)
    .populate('createdBy', 'fullName profilePicture')
    .populate('teamMembers', 'fullName profilePicture')
    .sort({ createdAt: -1 }).lean();
  res.render('projects/list', { title: 'Projects', projects, skill: skill||'', status: status||'' });
};

exports.getCreateForm = (req, res) =>
  res.render('projects/create', { title: 'New Project', error: null });

exports.createProject = async (req, res) => {
  try {
    const { title, description, requiredSkills, teamSize, githubLink, demoLink } = req.body;
    const project = await Project.create({
      title, description,
      requiredSkills: requiredSkills?.split(',').map(s => s.trim()).filter(Boolean) || [],
      teamSize: parseInt(teamSize) || 4,
      githubLink, demoLink,
      createdBy: req.session.user.id,
      teamMembers: [req.session.user.id]
    });
    res.redirect(`/projects/${project._id}`);
  } catch {
    res.render('projects/create', { title: 'New Project', error: 'Failed to create project.' });
  }
};

exports.getProject = async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('createdBy', 'fullName profilePicture')
    .populate('teamMembers', 'fullName profilePicture headline')
    .populate('joinRequests.from', 'fullName profilePicture headline')
    .populate('mentor', 'fullName profilePicture').lean();
  if (!project) return res.status(404).render('error', { title: '404', message: 'Project not found.' });
  const isOwner    = project.createdBy._id.toString() === req.session.user.id;
  const isMember   = project.teamMembers.some(m => m._id.toString() === req.session.user.id);
  const hasPending = project.joinRequests.some(r => r.from?._id.toString() === req.session.user.id && r.status === 'pending');
  res.render('projects/details', { title: project.title, project, isOwner, isMember, hasPending });
};

exports.requestJoin = async (req, res) => {
  const { message } = req.body;
  const project = await Project.findById(req.params.id);
  if (!project) return res.redirect('/projects');
  const already = project.joinRequests.some(r => r.from?.toString() === req.session.user.id);
  if (!already && !project.teamMembers.includes(req.session.user.id)) {
    project.joinRequests.push({ from: req.session.user.id, message });
    await project.save();
    await notify({ recipient: project.createdBy, sender: req.session.user.id, type: 'project_join_request',
      message: `${req.session.user.fullName} wants to join your project: ${project.title}`,
      link: `/projects/${project._id}` });
  }
  res.redirect(`/projects/${req.params.id}`);
};

exports.acceptJoin = async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project || project.createdBy.toString() !== req.session.user.id) return res.redirect('/projects');
  const join = project.joinRequests.id(req.params.joinId);
  if (join) {
    join.status = 'accepted';
    if (!project.teamMembers.includes(join.from)) project.teamMembers.push(join.from);
    await project.save();
    await notify({ recipient: join.from, sender: req.session.user.id, type: 'project_accepted',
      message: `You've been accepted into project: ${project.title}`, link: `/projects/${project._id}` });
  }
  res.redirect(`/projects/${req.params.id}`);
};

exports.rejectJoin = async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project || project.createdBy.toString() !== req.session.user.id) return res.redirect('/projects');
  const join = project.joinRequests.id(req.params.joinId);
  if (join) { join.status = 'rejected'; await project.save(); }
  res.redirect(`/projects/${req.params.id}`);
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  const project = await Project.findById(req.params.id);
  if (project && project.createdBy.toString() === req.session.user.id) {
    project.status = status;
    await project.save();
  }
  res.redirect(`/projects/${req.params.id}`);
};
