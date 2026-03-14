// controllers/messageController.js
const Message = require('../models/Message');
const User    = require('../models/User');

exports.getInbox = async (req, res) => {
  try {
    const uid = req.session.user.id;
    const msgs = await Message.find({ $or: [{ sender: uid }, { receiver: uid }] })
      .populate('sender receiver', 'fullName profilePicture')
      .sort({ createdAt: -1 }).lean();

    const map = {};
    msgs.forEach(m => {
      const other  = m.sender._id.toString() === uid ? m.receiver : m.sender;
      const key    = other._id.toString();
      if (!map[key]) map[key] = { user: other, lastMessage: m, unread: 0 };
      if (!m.read && m.receiver._id.toString() === uid) map[key].unread++;
    });

    res.render('messages/inbox', { title: 'Messages', conversations: Object.values(map) });
  } catch { res.render('messages/inbox', { title: 'Messages', conversations: [] }); }
};

exports.getConversation = async (req, res) => {
  try {
    const uid = req.session.user.id, other = req.params.userId;
    const msgs = await Message.find({
      $or: [{ sender: uid, receiver: other }, { sender: other, receiver: uid }]
    }).populate('sender', 'fullName profilePicture').sort({ createdAt: 1 }).lean();
    await Message.updateMany({ sender: other, receiver: uid, read: false }, { read: true });
    const otherUser = await User.findById(other).lean();
    if (!otherUser) return res.redirect('/messages');
    res.render('messages/conversation', { title: `Chat with ${otherUser.fullName}`, messages: msgs, otherUser });
  } catch { res.redirect('/messages'); }
};

exports.sendMessage = async (req, res) => {
  const { text } = req.body, otherId = req.params.userId;
  if (text?.trim()) await Message.create({ sender: req.session.user.id, receiver: otherId, text: text.trim() });
  res.redirect(`/messages/${otherId}`);
};
