// models/Project.js
const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  title:          { type: String, required: true, trim: true },
  description:    { type: String, required: true },
  requiredSkills: [{ type: String }],
  teamSize:       { type: Number, default: 4 },
  status:         { type: String, enum: ['open','in-progress','completed'], default: 'open' },

  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  // Join requests
  joinRequests: [{
    from:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
    message: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],

  // Faculty mentor
  mentor:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  githubLink:  { type: String },
  demoLink:    { type: String }

}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
