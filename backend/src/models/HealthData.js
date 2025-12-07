const mongoose = require('mongoose');

const HealthDataSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  lifestyle: {
    activityLevel: { type: String, enum: ['sedentary', 'light', 'moderate', 'active', 'very-active'] },
    exerciseFrequency: { type: String, enum: ['never', 'rarely', '1-2/week', '3-4/week', '5+/week'] },
    sleepHours: { type: Number, min: 0, max: 24 },
    stressLevel: { type: String, enum: ['low', 'moderate', 'high', 'very-high'] }
  },
  medical: {
    conditions: [{ type: String, trim: true }],
    medications: [{ type: String, trim: true }],
    surgeries: [{ type: String, trim: true }],
    injuries: [{ type: String, trim: true }]
  },
  pain: {
    areas: [{ type: String, trim: true }],
    intensity: { type: String, enum: ['none', 'mild', 'moderate', 'severe'] },
    frequency: { type: String, enum: ['never', 'occasional', 'frequent', 'constant'] }
  },
  goals: {
    primary: [{ type: String, trim: true }],
    secondary: [{ type: String, trim: true }],
    preferences: [{ type: String, trim: true }]
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

HealthDataSchema.index({ user: 1 });

HealthDataSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('HealthData', HealthDataSchema);

