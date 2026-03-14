// models/SkillRequest.js — Skill Exchange / Swap System
const mongoose = require('mongoose');

const SkillRequestSchema = new mongoose.Schema({
  requester:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillOffered: { type: String, required: true, trim: true },  // What I can teach
  skillWanted:  { type: String, required: true, trim: true },  // What I want to learn
  description:  { type: String, trim: true },
  status:       { type: String, enum: ['open','matched','closed'], default: 'open' },
  matchedWith:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // who accepted
  responses: [{
    from:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message:   { type: String },
    status:    { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('SkillRequest', SkillRequestSchema);
