const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  type: { type: String, default: 'general' },
  title: { type: String, required: true },
  title_hi: { type: String, default: '' },
  title_kn: { type: String, default: '' },
  message: { type: String, default: '' },
  timestamp: { type: String, default: () => new Date().toISOString() },
  read: { type: Boolean, default: false }
});

module.exports = mongoose.model('Notification', NotificationSchema);
