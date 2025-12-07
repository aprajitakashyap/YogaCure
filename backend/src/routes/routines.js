const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/routineController');
const { auth } = require('../middlewares/auth');
const { validateObjectId } = require('../middlewares/objectIdValidation');

// All routine routes require authentication
router.use(auth);

router.get('/', ctrl.getRoutines);
router.get('/recommendations', ctrl.getRecommendations);
router.get('/:id', validateObjectId('id'), ctrl.getRoutine);
router.post('/', ctrl.createRoutine);
router.put('/:id', validateObjectId('id'), ctrl.updateRoutine);
router.delete('/:id', validateObjectId('id'), ctrl.deleteRoutine);

module.exports = router;

