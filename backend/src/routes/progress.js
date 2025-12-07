const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/progressController');
const { auth } = require('../middlewares/auth');
const { validateObjectId } = require('../middlewares/objectIdValidation');

// All progress routes require authentication
router.use(auth);

router.get('/', ctrl.getProgress);
router.get('/stats', ctrl.getStats);
router.post('/', ctrl.createProgress);
router.put('/:id', validateObjectId('id'), ctrl.updateProgress);
router.delete('/:id', validateObjectId('id'), ctrl.deleteProgress);

module.exports = router;

