const mongoose = require('mongoose');

const NutritionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  userName: { type: String, default: 'Anonymous User' },
  userAge: { type: Number, required: true },
  village: { type: String, default: 'Unknown Village' },
  district: { type: String, default: 'Unknown District' },
  meals: { type: [String], default: [] },
  waterIntake: { type: Number, default: 0 },
  junkFoodFrequency: { type: String, default: 'rarely' },
  ironRichFoods: { type: Boolean, default: false },
  symptoms: { type: [String], default: [] },
  healthConditions: { type: [String], default: [] },
  aiPrediction: { type: mongoose.Schema.Types.Mixed, default: null },
  timestamp: { type: String, default: () => new Date().toISOString() }
});

module.exports = mongoose.model('Nutrition', NutritionSchema);
