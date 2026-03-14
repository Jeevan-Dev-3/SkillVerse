// controllers/connectionController.js
const User   = require('../models/User');
const notify = require('../middleware/notifyHelper');

exports.getConnections = async (req, res) => {
  const me = await User.findById(req.session.user.id)
    .populate('connections', 'fullName profilePicture headline university')
    .populate('connectionRequests.from', 'fullName profilePicture headline');
  const pending = me.connectionRequests.filter(r => r.status === 'pending');
  res.render('connections/index', { title: 'My Network', connections: me.connections, pendingRequests: pending });
};

exports.sendRequest = async (req, res) => {
  const { targetUserId } = req.params;
  const me = req.session.user.id;
  if (me === targetUserId) return res.redirect(`/profile/${targetUserId}`);
  const target = await User.findById(targetUserId);
  if (!target) return res.redirect('/feed');
  const alreadyConn    = target.connections.includes(me);
  const alreadySent    = target.connectionRequests.some(r => r.from?.toString() === me && r.status === 'pending');
  if (!alreadyConn && !alreadySent) {
    target.connectionRequests.push({ from: me });
    await target.save();
    await notify({ recipient: targetUserId, sender: me, type: 'connection_request',
      message: `${req.session.user.fullName} sent you a connection request.`,
      link: '/connections' });
  }
  res.redirect(`/profile/${targetUserId}`);
};

exports.acceptRequest = async (req, res) => {
  const me = await User.findById(req.session.user.id);
  const req_ = me.connectionRequests.id(req.params.requestId);
  if (!req_) return res.redirect('/connections');
  const senderId = req_.from;
  req_.status = 'accepted';
  if (!me.connections.includes(senderId)) me.connections.push(senderId);
  await me.save();
  await User.findByIdAndUpdate(senderId, { $addToSet: { connections: me._id } });
  await notify({ recipient: senderId, sender: me._id, type: 'connection_accepted',
    message: `${me.fullName} accepted your connection request.`, link: `/profile/${me._id}` });
  res.redirect('/connections');
};

exports.rejectRequest = async (req, res) => {
  const me = await User.findById(req.session.user.id);
  const req_ = me.connectionRequests.id(req.params.requestId);
  if (req_) { req_.status = 'rejected'; await me.save(); }
  res.redirect('/connections');
};
