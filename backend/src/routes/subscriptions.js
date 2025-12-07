const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/subscriptionController');
const { auth } = require('../middlewares/auth'); // existing auth middleware

// All subscription routes require authentication
router.use(auth);

router.get('/', ctrl.getSubscription);
router.get('/plans', ctrl.getPlans);
router.get('/check-access', ctrl.checkAccess);
router.post('/activate', ctrl.activateSubscription);
router.post('/cancel', ctrl.cancelSubscription);

module.exports = router;
