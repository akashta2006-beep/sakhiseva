const mongoose = require('mongoose');

const SosSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  userName: { type: String, default: 'Anonymous User' },
  village: { type: String, default: 'Unknown Village' },
  phone: { type: String, default: '' },
  emergencyContacts: { type: [String], default: [] },
  message: { type: String, default: '' },
  status: { type: String, default: 'triggered' },
  timestamp: { type: String, default: () => new Date().toISOString() }
});

module.exports = mongoose.model('Sos', SosSchema);
