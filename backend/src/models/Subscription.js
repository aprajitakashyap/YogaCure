const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  plan: {
    type: String,
    enum: ['free', 'premium'],
    default: 'free',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'cancelled', 'expired', 'pending'],
    default: 'pending', // Changed to pending by default for admin approval
    index: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
  },
  amount: {
    type: Number,
    default: 0
  },
  paymentMethod: {
    type: String,
    default: null
  },
  transactionId: {
    type: String,
    default: null
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  autoRenew: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hook - update timestamps and auto-calc endDate
SubscriptionSchema.pre('save', function (next) {
  this.updatedAt = Date.now();

  // Auto-calc endDate for paid plans: 1 month by default if not set
  if (this.plan !== 'free' && !this.endDate && this.startDate) {
    const end = new Date(this.startDate);
    end.setMonth(end.getMonth() + 1);
    this.endDate = end;
  }

  next();
});

// Instance method: isActive()
SubscriptionSchema.methods.isActive = function () {
  if (this.status !== 'active') return false;
  if (this.plan === 'free') return true; // free always considered active
  if (this.endDate && new Date() > this.endDate) return false;
  return true;
};

module.exports = mongoose.model('Subscription', SubscriptionSchema);
