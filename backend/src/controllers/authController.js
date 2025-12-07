const User = require('../models/User');
const EmailWhitelist = require('../models/EmailWhitelist');
const { sign } = require('../utils/token');
const { sendPasswordResetEmail } = require('../services/emailService');
const crypto = require('crypto');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Create user
    const userRole = role || 'user';
    const emailLower = email.toLowerCase().trim();
    
    // Check if email domain is whitelisted
    const isWhitelisted = await EmailWhitelist.isWhitelisted(emailLower);
    
    // Auto-approve if:
    // 1. Admin or trainer role
    // 2. Email domain is whitelisted
    const shouldAutoApprove = userRole === 'admin' || userRole === 'trainer' || isWhitelisted;
    
    // Auto-complete onboarding for admins and trainers (they don't need it)
    const shouldAutoCompleteOnboarding = userRole === 'admin' || userRole === 'trainer';
    
    const user = new User({ 
      name: name.trim(), 
      email: emailLower, 
      password,
      role: userRole,
      isApproved: shouldAutoApprove,
      approvedAt: shouldAutoApprove ? new Date() : undefined,
      onboardingCompleted: shouldAutoCompleteOnboarding
    });
    await user.save();

    // Generate token
    const token = sign(user);

    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingCompleted: user.onboardingCompleted
      },
      token,
      message: 'Registration successful'
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors)[0].message });
    }
    throw error;
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user with password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = sign(user);

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingCompleted: user.onboardingCompleted
      },
      token
    });
  } catch (error) {
    throw error;
  }
};

// Request password reset
exports.requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Don't reveal if user exists for security
      return res.json({ message: 'If the email exists, a password reset link has been sent' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date();
    resetExpires.setHours(resetExpires.getHours() + 1); // 1 hour

    user.passwordResetToken = resetToken;
    user.passwordResetExpires = resetExpires;
    await user.save();

    await sendPasswordResetEmail(user.email, resetToken, user.name);

    res.json({ message: 'If the email exists, a password reset link has been sent' });
  } catch (error) {
    throw error;
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() }
    }).select('+password');

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    throw error;
  }
};
