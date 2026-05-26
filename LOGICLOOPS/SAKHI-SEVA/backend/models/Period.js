const mongoose = require('mongoose');

const PeriodSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  mood: { type: String, default: '😊' },
  pain: { type: Number, default: 0 },
  symptoms: { type: [String], default: [] },
  notes: { type: String, default: '' },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

module.exports = mongoose.model('Period', PeriodSchema);
