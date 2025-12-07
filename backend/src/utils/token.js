const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

if (!process.env.JWT_SECRET || JWT_SECRET === 'changeme') {
  console.warn('⚠️  WARNING: Using default or weak JWT_SECRET. Set a strong JWT_SECRET in .env file!');
}

function sign(user) {
  if (!user || !user._id) {
    throw new Error('Invalid user object for token signing');
  }
  return jwt.sign(
    { 
      id: user._id, 
      role: user.role,
      email: user.email,
      name: user.name,
      onboardingCompleted: user.onboardingCompleted || false
    },
    JWT_SECRET,
    { expiresIn: '24h' } // 24 hours expiration
  );
}

function verify(token) {
  if (!token) {
    throw new Error('Token is required');
  }
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    }
    throw error;
  }
}

module.exports = { sign, verify };
