const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  routine: { type: mongoose.Schema.Types.ObjectId, ref: 'Routine' },
  date: { type: Date, required: true, default: Date.now },
  completed: { type: Boolean, default: false },
  painLevel: { type: Number, min: 0, max: 10 },
  notes: { type: String, trim: true },
  duration: { type: Number }, // actual duration in minutes
  exercisesCompleted: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

ProgressSchema.index({ user: 1, date: -1 });
ProgressSchema.index({ routine: 1 });

module.exports = mongoose.model('Progress', ProgressSchema);

