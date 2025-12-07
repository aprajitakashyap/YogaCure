const Subscription = require('../models/Subscription');
const User = require('../models/User');
const { sendSubscriptionEmail } = require('../services/emailService'); // optional; will try/catch
const mongoose = require('mongoose');

// Simple plans map (free + premium)
const PLANS = {
  free: { id: 'free', name: 'Free', amount: 0, features: ['Basic routines', 'Basic progress tracking'] },
  premium: { id: 'premium', name: 'Premium', amount: 299, features: ['Unlimited routines', 'Advanced analytics', 'AI recommendations'] }
};

// Helper: get latest subscription for user
async function getLatestSubscription(userId) {
  return Subscription.findOne({ user: userId }).sort({ createdAt: -1 });
}

// GET /api/subscriptions
exports.getSubscription = async (req, res) => {
  try {
    const userId = req.user._id;
    let subscription = await getLatestSubscription(userId);

    // If none exists, create a default free subscription
    if (!subscription) {
      subscription = new Subscription({
        user: userId,
        plan: 'free',
        status: 'active',
        amount: 0
      });
      await subscription.save();
    }

    const planInfo = PLANS[subscription.plan] || PLANS.free;
    res.json({
      subscription,
      plan: planInfo,
      isPremium: subscription.isActive() && subscription.plan === 'premium'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/subscriptions/activate
exports.activateSubscription = async (req, res) => {
  try {
    const { plan, paymentMethod, transactionId } = req.body;
    if (!plan || !['free', 'premium', 'pro'].includes(plan)) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    // Cancel previous subscriptions
    await Subscription.updateMany(
      { user: req.user._id, status: { $in: ['active', 'pending'] } },
      { status: 'cancelled' }
    );

    const now = new Date();
    const endDate = plan === 'free' ? null : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Free plan: auto-activate
    // Premium plan: requires admin approval
    const status = plan === 'free' ? 'active' : 'pending';
    const paymentStatus = plan === 'free' ? 'completed' : 'pending';

    const newSub = new Subscription({
      user: req.user._id,
      plan,
      status,
      paymentStatus,
      startDate: now,
      endDate,
      amount: plan === 'free' ? 0 : (plan === 'premium' ? 299 : 599),
      paymentMethod: paymentMethod || 'demo',
      transactionId: transactionId || null,
      autoRenew: true
    });

    await newSub.save();

    const message = plan === 'free' 
      ? 'Free plan activated' 
      : 'Subscription request sent for admin approval';

    res.json({ message, subscription: newSub });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/subscriptions/cancel
exports.cancelSubscription = async (req, res) => {
  try {
    const userId = req.user._id;
    const subscription = await getLatestSubscription(userId);

    if (!subscription) {
      return res.status(404).json({ error: 'No subscription found' });
    }

    if (!subscription.isActive()) {
      return res.json({ message: 'Subscription already inactive', subscription });
    }

    subscription.status = 'cancelled';
    await subscription.save();

    res.json({ message: 'Subscription cancelled', subscription });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/subscriptions/plans
exports.getPlans = async (req, res) => {
  try {
    const plans = Object.keys(PLANS).map((k) => ({ id: PLANS[k].id, ...PLANS[k] }));
    res.json({ plans });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/subscriptions/check-access
exports.checkAccess = async (req, res) => {
  try {
    const userId = req.user._id;
    let subscription = await getLatestSubscription(userId);

    if (!subscription) {
      // create free subscription automatically
      subscription = new Subscription({
        user: userId,
        plan: 'free',
        status: 'active',
        amount: 0
      });
      await subscription.save();
    }

    const isPremium = subscription.isActive() && subscription.plan === 'premium';
    res.json({
      hasAccess: isPremium,
      plan: subscription.plan,
      subscription: {
        plan: subscription.plan,
        status: subscription.status,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        amount: subscription.amount
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
