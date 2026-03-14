// models/Post.js
const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  author:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, trim: true, maxlength: 3000 },
  image:   { type: String },          // optional image with post
  tags:    [{ type: String }],        // e.g. ['python', 'ml']
  likes:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    author:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text:      { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);
