// models/Notification.js
const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: [
      'connection_request', 'connection_accepted',
      'post_like', 'post_comment',
      'skill_endorsed',
      'project_invite', 'project_join_request', 'project_accepted',
      'skill_request_response',
      'opportunity_posted',
      'mention'
    ],
    required: true
  },
  message:  { type: String, required: true },
  link:     { type: String },   // URL to navigate to
  read:     { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);
