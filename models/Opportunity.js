// models/Opportunity.js
const mongoose = require('mongoose');

const OpportunitySchema = new mongoose.Schema({
  postedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type:        { type: String, enum: ['internship','research','hackathon','scholarship','project','other'], default: 'other' },
  deadline:    { type: Date },
  link:        { type: String },  // external application link
  applicants:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Opportunity', OpportunitySchema);
