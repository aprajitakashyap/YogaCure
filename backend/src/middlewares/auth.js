const { verify } = require('../utils/token');
const User = require('../models/User');
const Subscription = require('../models/Subscription');

async function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.split(' ')[1];
  try {
    const payload = verify(token);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ error: 'Invalid token' });
    
    // Check if user is approved (admins and trainers are auto-approved)
    if (user.role === 'user' && !user.isApproved) {
      return res.status(403).json({ 
        error: 'Account pending approval', 
        code: 'APPROVAL_PENDING',
        message: 'Your account is awaiting admin approval. Please contact support.'
      });
    }
    
    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function permit(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

// Admin-only middleware
function adminOnly(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}

// Premium subscription middleware
async function premiumOnly(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

  try {
    const subscription = await Subscription.findOne({ user: req.user._id }).sort({ createdAt: -1 });

    if (!subscription || subscription.plan === 'free' || !subscription.isActive()) {
      return res.status(402).json({
        error: 'Premium subscription required',
        code: 'PREMIUM_REQUIRED'
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ error: 'Failed to check subscription' });
  }
}

module.exports = { auth, permit, adminOnly, premiumOnly };
