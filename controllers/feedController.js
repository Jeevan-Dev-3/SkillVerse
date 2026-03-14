// controllers/feedController.js
const Post   = require('../models/Post');
const User   = require('../models/User');
const notify = require('../middleware/notifyHelper');

exports.getFeed = async (req, res) => {
  try {
    const me   = await User.findById(req.session.user.id);
    const ids  = [me._id, ...me.connections];
    const posts = await Post.find({ author: { $in: ids } })
      .populate('author', 'fullName profilePicture headline')
      .populate('comments.author', 'fullName profilePicture')
      .sort({ createdAt: -1 }).limit(50).lean();

    const enriched = posts.map(p => ({
      ...p, isLiked: p.likes.some(l => l.toString() === req.session.user.id), likeCount: p.likes.length
    }));

    const suggestions = await User.find({ _id: { $nin: [...me.connections, me._id] } })
      .select('fullName profilePicture headline university').limit(5).lean();

    res.render('feed/index', { title: 'Feed – SkillVerse', posts: enriched, suggestions });
  } catch (err) { console.error(err); res.render('feed/index', { title: 'Feed', posts: [], suggestions: [] }); }
};

exports.createPost = async (req, res) => {
  const { content, tags } = req.body;
  if (content?.trim()) {
    await Post.create({
      author: req.session.user.id,
      content: content.trim(),
      tags: tags ? tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean) : []
    });
  }
  res.redirect('/feed');
};

exports.toggleLike = async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post) return res.redirect('/feed');
  const uid   = req.session.user.id;
  const liked = post.likes.some(l => l.toString() === uid);
  liked ? post.likes.pull(uid) : post.likes.push(uid);
  await post.save();
  if (!liked && post.author.toString() !== uid) {
    await notify({ recipient: post.author, sender: uid, type: 'post_like',
      message: `${req.session.user.fullName} liked your post.`, link: '/feed' });
  }
  res.redirect('/feed');
};

exports.addComment = async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.redirect('/feed');
  const post = await Post.findByIdAndUpdate(req.params.postId,
    { $push: { comments: { author: req.session.user.id, text: text.trim() } } },
    { new: true });
  if (post && post.author.toString() !== req.session.user.id) {
    await notify({ recipient: post.author, sender: req.session.user.id, type: 'post_comment',
      message: `${req.session.user.fullName} commented on your post.`, link: '/feed' });
  }
  res.redirect('/feed');
};

exports.deletePost = async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (post && post.author.toString() === req.session.user.id) await Post.findByIdAndDelete(req.params.postId);
  res.redirect('/feed');
};
