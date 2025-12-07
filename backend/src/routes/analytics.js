const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const { getProgressInsights } = require('../services/analyticsService');
const { calculateHealthScore } = require('../services/healthScoreService');

// All analytics routes require authentication
router.use(auth);

// Get progress insights
router.get('/progress-insights', async (req, res) => {
  try {
    const { days } = req.query;
    const daysNum = days ? parseInt(days) : 30;
    const insights = await getProgressInsights(req.user._id, daysNum);
    res.json(insights);
  } catch (error) {
    throw error;
  }
});

// Get health score
router.get('/health-score', async (req, res) => {
  try {
    const healthScore = await calculateHealthScore(req.user._id);
    res.json(healthScore);
  } catch (error) {
    throw error;
  }
});

module.exports = router;

