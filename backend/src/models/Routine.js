const mongoose = require('mongoose');

const RoutineSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  category: {
    type: String,
    enum: ['Pain Relief', 'Stress Relief', 'Flexibility', 'Strength', 'Mobility', 'Posture', 'Sleep', 'General Wellness'],
    default: 'General Wellness'
  },
  purpose: { type: String, trim: true, default: '' },
  recommendedFor: [{ type: String, trim: true }],
  exercises: [{
    name: { type: String, required: true },
    type: { type: String, enum: ['yoga', 'exercise', 'stretch', 'meditation'] },
    duration: { type: Number }, // in minutes
    instructions: { type: String },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] }
  }],
  targetAreas: [{ type: String, trim: true }],
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  duration: { type: Number }, // total duration in minutes
  isActive: { type: Boolean, default: true },
  schedule: {
    days: [{ type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] }],
    time: { type: String }, // Format: "HH:MM" (24-hour format)
    enabled: { type: Boolean, default: false }
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Trainer/admin who created this routine
  createdByRole: { type: String, enum: ['trainer', 'admin'] }, // Track who created it
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

RoutineSchema.index({ user: 1 });
RoutineSchema.index({ isActive: 1 });

RoutineSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Routine', RoutineSchema);

