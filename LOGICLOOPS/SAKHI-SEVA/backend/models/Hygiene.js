const mongoose = require('mongoose');

const HygieneSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  schoolName: { type: String, default: 'Unknown Location' },
  village: { type: String, required: true, index: true },
  district: { type: String, default: 'Unknown District' },
  category: { type: String, default: 'unsafe_sanitation' },
  waterAvailable: { type: Boolean, default: null },
  padsAvailable: { type: Boolean, default: null },
  toiletClean: { type: Boolean, default: null },
  urgency: { type: String, default: 'medium' },
  description: { type: String, default: '' },
  anonymous: { type: Boolean, default: false },
  status: { type: String, default: 'pending' },
  notifiedContacts: { type: [String], default: [] },
  timestamp: { type: String, default: () => new Date().toISOString() },
  resolvedAt: { type: String, default: null }
});

module.exports = mongoose.model('Hygiene', HygieneSchema);
