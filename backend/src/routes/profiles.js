const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/profileController');
const { auth } = require('../middlewares/auth');

// All profile routes require authentication
router.use(auth);

router.get('/', ctrl.getProfile);
router.put('/', ctrl.updateProfile);
router.get('/health', ctrl.getHealthData);
router.put('/health', ctrl.updateHealthData);
router.post('/complete-onboarding', ctrl.completeOnboarding);

module.exports = router;

