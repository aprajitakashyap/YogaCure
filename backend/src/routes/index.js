const express = require('express');
const router = express.Router();
const { apiLimiter } = require('../middlewares/rateLimiter');

// Apply rate limiting to all routes
router.use(apiLimiter);

router.use('/auth', require('./auth'));
router.use('/profiles', require('./profiles'));
router.use('/routines', require('./routines'));
router.use('/progress', require('./progress'));
router.use('/admin', require('./admin'));
router.use('/trainer', require('./trainer'));
router.use('/users', require('./users'));
router.use('/subscriptions', require('./subscriptions'));
router.use('/analytics', require('./analytics'));
router.use('/yoga-poses', require('./yogaPoses'));

// Legacy routes removed


module.exports = router;
