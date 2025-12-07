const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const {
  getAllYogaPoses,
  getYogaPosesByDifficulty,
  getYogaPosesByType,
  searchYogaPoses,
  getYogaPosesForRoutine,
} = require('../services/yogaPoseService');

const { getPoses } = require('../controllers/yogaPoseController');

// Get all yoga poses (public endpoint)
router.get('/', getPoses);

// Get yoga poses for routine generation (requires auth)
router.get('/for-routine', auth, async (req, res) => {
  try {
    const { difficulty, type, targetAreas, limit } = req.query;

    const criteria = {
      difficulty: difficulty || undefined,
      type: type || undefined,
      targetAreas: targetAreas ? (Array.isArray(targetAreas) ? targetAreas : [targetAreas]) : undefined,
      limit: limit ? parseInt(limit, 10) : 10
    };

    const poses = await getYogaPosesForRoutine(criteria);

    res.json({
      success: true,
      count: poses.length,
      poses
    });
  } catch (error) {
    console.error('Error fetching yoga poses for routine:', error);
    res.status(500).json({ error: 'Failed to fetch yoga poses for routine' });
  }
});

// Search yoga poses
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const poses = await searchYogaPoses(q);

    res.json({
      success: true,
      count: poses.length,
      query: q,
      poses
    });
  } catch (error) {
    console.error('Error searching yoga poses:', error);
    res.status(500).json({ error: 'Failed to search yoga poses' });
  }
});

// Get poses by difficulty
router.get('/difficulty/:difficulty', async (req, res) => {
  try {
    const { difficulty } = req.params;
    const validDifficulties = ['beginner', 'intermediate', 'advanced'];

    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({ error: 'Invalid difficulty level' });
    }

    const poses = await getYogaPosesByDifficulty(difficulty);

    res.json({
      success: true,
      count: poses.length,
      difficulty,
      poses
    });
  } catch (error) {
    console.error('Error fetching yoga poses by difficulty:', error);
    res.status(500).json({ error: 'Failed to fetch yoga poses' });
  }
});

// Get poses by type
router.get('/type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const poses = await getYogaPosesByType(type);

    res.json({
      success: true,
      count: poses.length,
      type,
      poses
    });
  } catch (error) {
    console.error('Error fetching yoga poses by type:', error);
    res.status(500).json({ error: 'Failed to fetch yoga poses' });
  }
});

module.exports = router;

