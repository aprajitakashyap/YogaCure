const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/authController');
const { handleValidationErrors } = require('../middlewares/validation');
const { authLimiter } = require('../middlewares/rateLimiter');

// Register route with validation
router.post('/register', 
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['admin', 'trainer', 'user']).withMessage('Role must be admin, trainer, or user')
  ],
  handleValidationErrors,
  ctrl.register
);

// Login route with validation
router.post('/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  handleValidationErrors,
  ctrl.login
);

// Request password reset
router.post('/forgot-password',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required')
  ],
  handleValidationErrors,
  ctrl.requestPasswordReset
);

// Reset password
router.post('/reset-password',
  authLimiter,
  [
    body('token').notEmpty().withMessage('Token is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  handleValidationErrors,
  ctrl.resetPassword
);

module.exports = router;
