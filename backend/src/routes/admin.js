const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { auth, permit } = require('../middlewares/auth');
const { validateObjectId } = require('../middlewares/objectIdValidation');

// All admin routes require authentication and admin role
router.use(auth);
router.use(permit('admin'));

router.get('/stats', ctrl.getDashboardStats);
router.get('/users', ctrl.getUsers);
router.get('/users/:id', validateObjectId('id'), ctrl.getUserDetails);
router.post('/users/:id/approve', validateObjectId('id'), ctrl.approveUser);
router.post('/users/:id/revoke-approval', validateObjectId('id'), ctrl.revokeUserApproval);
router.get('/routines', ctrl.getAllRoutines);
router.get('/analytics', ctrl.getAnalytics);
router.delete('/users/:id', validateObjectId('id'), ctrl.deleteUser);

// Email whitelist management
router.get('/whitelist', ctrl.getEmailWhitelist);
router.post('/whitelist', ctrl.addToWhitelist);
router.delete('/whitelist/:id', validateObjectId('id'), ctrl.removeFromWhitelist);
router.patch('/whitelist/:id/toggle', validateObjectId('id'), ctrl.toggleWhitelistStatus);

// Subscription management
router.get('/subscriptions', ctrl.getAllSubscriptions);
router.post('/subscriptions/:id/approve', validateObjectId('id'), ctrl.approveSubscription);
router.post('/subscriptions/:id/reject', validateObjectId('id'), ctrl.rejectSubscription);
router.post('/subscriptions/:id/cancel', validateObjectId('id'), ctrl.cancelSubscription);

module.exports = router;

