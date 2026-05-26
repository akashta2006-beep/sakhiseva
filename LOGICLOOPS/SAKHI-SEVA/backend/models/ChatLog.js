const mongoose = require('mongoose');

const ChatLogSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  role: { type: String, required: true, enum: ['user', 'assistant'] },
  message: { type: String, required: true },
  timestamp: { type: String, default: () => new Date().toISOString() }
});

module.exports = mongoose.model('ChatLog', ChatLogSchema);
