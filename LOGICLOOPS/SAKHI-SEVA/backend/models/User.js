const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, default: '' },
  school: { type: String, default: '' },
  village: { type: String, default: '' },
  post: { type: String, default: '' },
  taluk: { type: String, default: '' },
  district: { type: String, default: '' },
  state: { type: String, default: '' },
  landmark: { type: String, default: '' },
  pinCode: { type: String, default: '' },
  age: { type: Number, required: true },
  category: { type: String, required: true },
  role: { type: String, default: 'student' },
  emergencyContactName: { type: String, default: '' },
  emergencyContactNumber: { type: String, default: '' },
  relationship: { type: String, default: '' },
  ngoHelpline: { type: String, default: '+91 9876543210' },
  womenSafetyHelpline: { type: String, default: '181' },
  ambulanceNumber: { type: String, default: '108' },
  healthConditions: { type: [String], default: [] },
  symptoms: { type: [String], default: [] },
  createdAt: { type: String, default: () => new Date().toISOString() },
  updatedAt: { type: String, default: () => new Date().toISOString() }
});

module.exports = mongoose.model('User', UserSchema);
