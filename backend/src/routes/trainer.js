const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/trainerController');
const { auth, permit } = require('../middlewares/auth');
const { validateObjectId } = require('../middlewares/objectIdValidation');

// All trainer routes require authentication and trainer role
router.use(auth);
router.use(permit('trainer', 'admin')); // Admins can also access trainer routes

router.get('/stats', ctrl.getDashboardStats);
router.get('/users', ctrl.getUsers);
router.get('/users/:id', validateObjectId('id'), ctrl.getUserDetails);
router.get('/routines', ctrl.getAllRoutines);
router.post('/routines', ctrl.createRoutineForUser);
router.put('/routines/:id', validateObjectId('id'), ctrl.updateRoutine);
router.delete('/routines/:id', validateObjectId('id'), ctrl.deleteRoutine);
router.post('/routines/cleanup', ctrl.cleanupOrphanedRoutines);
router.get('/users/:userId/progress', validateObjectId('userId'), ctrl.getUserProgress);
router.get('/users/:userId/progress/stats', validateObjectId('userId'), ctrl.getUserProgressStats);
router.get('/analytics', ctrl.getAnalytics);

module.exports = router;

