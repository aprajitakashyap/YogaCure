const mongoose = require('mongoose');

const EmailWhitelistSchema = new mongoose.Schema({
  domain: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    // e.g., "company.com", "university.edu"
  },
  description: {
    type: String,
    trim: true,
    // e.g., "Company employees", "University students"
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster lookups
EmailWhitelistSchema.index({ domain: 1, isActive: 1 });

// Static method to check if email domain is whitelisted
EmailWhitelistSchema.statics.isWhitelisted = async function(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return false;
  
  const whitelist = await this.findOne({ 
    domain, 
    isActive: true 
  });
  
  return !!whitelist;
};

module.exports = mongoose.model('EmailWhitelist', EmailWhitelistSchema);
