// controllers/skillController.js — Skill Exchange System
const SkillRequest = require('../models/SkillRequest');
const notify       = require('../middleware/notifyHelper');

// Browse all open skill exchange requests
exports.listRequests = async (req, res) => {
  try {
    const { skill } = req.query;
    const filter = { status: 'open', requester: { $ne: req.session.user.id } };
    if (skill) filter.$or = [
      { skillOffered: { $regex: skill, $options: 'i' } },
      { skillWanted:  { $regex: skill, $options: 'i' } }
    ];
    const requests = await SkillRequest.find(filter)
      .populate('requester', 'fullName profilePicture headline university')
      .sort({ createdAt: -1 }).lean();

    // My own requests
    const myRequests = await SkillRequest.find({ requester: req.session.user.id })
      .populate('matchedWith', 'fullName profilePicture')
      .populate('responses.from', 'fullName profilePicture').sort({ createdAt: -1 }).lean();

    res.render('skills/exchange', { title: 'Skill Exchange', requests, myRequests, skill: skill||'' });
  } catch (err) { console.error(err); res.redirect('/feed'); }
};

// Create a skill exchange offer
exports.createRequest = async (req, res) => {
  const { skillOffered, skillWanted, description } = req.body;
  if (skillOffered?.trim() && skillWanted?.trim()) {
    await SkillRequest.create({
      requester: req.session.user.id,
      skillOffered: skillOffered.trim(),
      skillWanted:  skillWanted.trim(),
      description:  description?.trim()
    });
  }
  res.redirect('/skills/exchange');
};

// Respond to someone's skill request (offer yourself as match)
exports.respondToRequest = async (req, res) => {
  const { message } = req.body;
  const sr = await SkillRequest.findById(req.params.id);
  if (!sr || sr.status !== 'open') return res.redirect('/skills/exchange');
  const already = sr.responses.some(r => r.from?.toString() === req.session.user.id);
  if (!already) {
    sr.responses.push({ from: req.session.user.id, message: message?.trim() });
    await sr.save();
    await notify({ recipient: sr.requester, sender: req.session.user.id,
      type: 'skill_request_response',
      message: `${req.session.user.fullName} responded to your skill exchange for ${sr.skillWanted}.`,
      link: '/skills/exchange' });
  }
  res.redirect('/skills/exchange');
};

// Accept a response (complete the match)
exports.acceptResponse = async (req, res) => {
  const sr = await SkillRequest.findById(req.params.id);
  if (!sr || sr.requester.toString() !== req.session.user.id) return res.redirect('/skills/exchange');
  const resp = sr.responses.id(req.params.responseId);
  if (resp) {
    resp.status = 'accepted';
    sr.status      = 'matched';
    sr.matchedWith = resp.from;
    await sr.save();
    await notify({ recipient: resp.from, sender: req.session.user.id,
      type: 'skill_request_response',
      message: `${req.session.user.fullName} accepted your skill exchange offer! Start chatting.`,
      link: `/messages/${resp.from}` });
  }
  res.redirect('/skills/exchange');
};

// Delete own request
exports.deleteRequest = async (req, res) => {
  const sr = await SkillRequest.findById(req.params.id);
  if (sr && sr.requester.toString() === req.session.user.id) await SkillRequest.findByIdAndDelete(req.params.id);
  res.redirect('/skills/exchange');
};
