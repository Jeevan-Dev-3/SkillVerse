// models/User.js
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  fullName:       { type: String, required: true, trim: true },
  email:          { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:       { type: String, required: true, minlength: 6 },
  role:           { type: String, enum: ['student', 'faculty'], default: 'student' },
  profilePicture: { type: String, default: '/images/default-avatar.png' },
  coverImage:     { type: String, default: '/images/default-cover.jpg' },
  headline:       { type: String, default: 'University Student' },
  bio:            { type: String },
  location:       { type: String },
  university:     { type: String },
  interests:      [{ type: String }],

  // Skills with endorsements
  skills: [{
    name:         { type: String, required: true },
    level:        { type: String, enum: ['beginner','intermediate','advanced'], default: 'intermediate' },
    endorsements: [{ endorsedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } }]
  }],

  // Experience & achievements (same as v1)
  experience: [{
    company: String, role: String,
    startDate: Date, endDate: Date, current: Boolean, description: String
  }],
  achievements: [{
    type: { type: String, enum: ['certification','award','hackathon','internship'] },
    title: String, organization: String, date: Date, description: String
  }],

  // Social links
  socialLinks: { github: String, linkedin: String, portfolio: String },

  // Networking
  connections:        [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  connectionRequests: [{
    from:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
  }],

  // Faculty only
  mentoring: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  // Unread notification count cache
  unreadNotifications: { type: Number, default: 0 }

}, { timestamps: true });

// Hash password before save
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function(plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', UserSchema);
