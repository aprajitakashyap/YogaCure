const Routine = require('../models/Routine');
const { isValidObjectId, isPositive, sanitizeString } = require('../utils/validation');
const { getRoutineRecommendations } = require('../services/routineRecommendationService');

// CHECK USER SUBSCRIPTION BEFORE CREATING ROUTINE
const Subscription = require('../models/Subscription');

async function checkRoutineLimit(userId) {
  const sub = await Subscription.findOne({ user: userId }).sort({ createdAt: -1 });

  // fallback to free plan
  const plan = sub?.plan || "free";

  // free users → only 3 routines allowed
  if (plan === "free") {
    const count = await Routine.countDocuments({ user: userId });

    if (count >= 3) {
      return {
        allowed: false,
        message: "Free users can create a maximum of 3 routines.",
        code: "LIMIT_REACHED"
      };
    }
  }

  return { allowed: true };
}



// Get routine recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const recommendations = await getRoutineRecommendations(req.user._id);
    res.json(recommendations);
  } catch (error) {
    throw error;
  }
};

// Get all routines for user
exports.getRoutines = async (req, res) => {
  try {
    const { isActive } = req.query;
    const query = { user: req.user._id };

    if (isActive !== undefined) {
      if (isActive !== 'true' && isActive !== 'false') {
        return res.status(400).json({ error: 'isActive must be "true" or "false"' });
      }
      query.isActive = isActive === 'true';
    }

    const routines = await Routine.find(query).sort({ createdAt: -1 });
    res.json(routines);
  } catch (error) {
    throw error;
  }
};

// Get single routine
exports.getRoutine = async (req, res) => {
  try {
    // Validate ObjectId
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid routine ID' });
    }

    const routine = await Routine.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }

    res.json(routine);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    throw error;
  }
};

// Create routine
exports.createRoutine = async (req, res) => {
  try {
    // 1️⃣ CHECK SUBSCRIPTION LIMIT
    const limit = await checkRoutineLimit(req.user._id);

    if (!limit.allowed) {
      return res.status(403).json({
        error: limit.message,
        code: limit.code
      });
    }

    // 2️⃣ Existing logic continues...
    const { title, description, exercises, targetAreas, difficulty, duration, schedule, category, purpose, recommendedFor } = req.body;

    // Validate required fields
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
    }

    // Validate difficulty enum
    const validDifficulties = ['beginner', 'intermediate', 'advanced'];
    if (difficulty && !validDifficulties.includes(difficulty)) {
      return res.status(400).json({ error: `Difficulty must be one of: ${validDifficulties.join(', ')}` });
    }

    // Validate duration if provided
    if (duration !== undefined && duration !== null) {
      const durationNum = Number(duration);
      if (isNaN(durationNum) || !isPositive(durationNum)) {
        return res.status(400).json({ error: 'Duration must be a positive number' });
      }
    }

    // Validate exercises array structure if provided
    if (exercises !== undefined) {
      if (!Array.isArray(exercises)) {
        return res.status(400).json({ error: 'Exercises must be an array' });
      }

      for (const exercise of exercises) {
        if (!exercise.name || typeof exercise.name !== 'string' || !exercise.name.trim()) {
          return res.status(400).json({ error: 'Each exercise must have a non-empty name' });
        }

        if (exercise.type && !['yoga', 'exercise', 'stretch', 'meditation'].includes(exercise.type)) {
          return res.status(400).json({ error: 'Exercise type must be one of: yoga, exercise, stretch, meditation' });
        }

        if (exercise.difficulty && !validDifficulties.includes(exercise.difficulty)) {
          return res.status(400).json({ error: `Exercise difficulty must be one of: ${validDifficulties.join(', ')}` });
        }

        if (exercise.duration !== undefined) {
          const exDuration = Number(exercise.duration);
          if (isNaN(exDuration) || !isPositive(exDuration)) {
            return res.status(400).json({ error: 'Exercise duration must be a positive number' });
          }
        }
      }
    }

    // Validate targetAreas if provided
    if (targetAreas !== undefined && !Array.isArray(targetAreas)) {
      return res.status(400).json({ error: 'Target areas must be an array' });
    }

    // Validate schedule if provided
    if (schedule !== undefined) {
      if (schedule.days && !Array.isArray(schedule.days)) {
        return res.status(400).json({ error: 'Schedule days must be an array' });
      }
      if (schedule.time && typeof schedule.time !== 'string') {
        return res.status(400).json({ error: 'Schedule time must be a string in HH:MM format' });
      }
    }

    const routine = new Routine({
      user: req.user._id,
      title: sanitizeString(title),
      description: description ? sanitizeString(description) : undefined,
      category: category || 'General Wellness',
      purpose: purpose ? sanitizeString(purpose) : '',
      recommendedFor: recommendedFor || [],
      exercises: exercises || [],
      targetAreas: targetAreas ? targetAreas.map(area => sanitizeString(area)) : [],
      difficulty: difficulty || 'beginner',
      duration: duration ? Number(duration) : undefined,
      schedule: schedule || { enabled: false }
    });

    await routine.save();
    res.status(201).json(routine);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors)[0].message });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    throw error;
  }
};

// Update routine
exports.updateRoutine = async (req, res) => {
  try {
    // Validate ObjectId
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid routine ID' });
    }

    const routine = await Routine.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }

    const { title, description, exercises, targetAreas, difficulty, duration, isActive, schedule } = req.body;

    // Validate and update title
    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ error: 'Title must be a non-empty string' });
      }
      routine.title = sanitizeString(title);
    }

    // Validate and update description
    if (description !== undefined) {
      if (description !== null && (typeof description !== 'string')) {
        return res.status(400).json({ error: 'Description must be a string or null' });
      }
      routine.description = description ? sanitizeString(description) : undefined;
    }

    // Validate and update exercises
    if (exercises !== undefined) {
      if (!Array.isArray(exercises)) {
        return res.status(400).json({ error: 'Exercises must be an array' });
      }
      // Validate exercise structure (same as create)
      for (const exercise of exercises) {
        if (!exercise.name || typeof exercise.name !== 'string' || !exercise.name.trim()) {
          return res.status(400).json({ error: 'Each exercise must have a non-empty name' });
        }
      }
      routine.exercises = exercises;
    }

    // Validate and update targetAreas
    if (targetAreas !== undefined) {
      if (!Array.isArray(targetAreas)) {
        return res.status(400).json({ error: 'Target areas must be an array' });
      }
      routine.targetAreas = targetAreas.map(area => sanitizeString(area));
    }

    // Validate and update difficulty
    if (difficulty !== undefined) {
      const validDifficulties = ['beginner', 'intermediate', 'advanced'];
      if (!validDifficulties.includes(difficulty)) {
        return res.status(400).json({ error: `Difficulty must be one of: ${validDifficulties.join(', ')}` });
      }
      routine.difficulty = difficulty;
    }

    // Validate and update duration
    if (duration !== undefined && duration !== null) {
      const durationNum = Number(duration);
      if (isNaN(durationNum) || !isPositive(durationNum)) {
        return res.status(400).json({ error: 'Duration must be a positive number' });
      }
      routine.duration = durationNum;
    }

    // Validate and update isActive
    if (isActive !== undefined) {
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({ error: 'isActive must be a boolean' });
      }
      routine.isActive = isActive;
    }

    // Validate and update schedule
    if (schedule !== undefined) {
      if (schedule.days && !Array.isArray(schedule.days)) {
        return res.status(400).json({ error: 'Schedule days must be an array' });
      }
      if (schedule.time && typeof schedule.time !== 'string') {
        return res.status(400).json({ error: 'Schedule time must be a string in HH:MM format' });
      }
      routine.schedule = schedule;
    }

    await routine.save();
    res.json(routine);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors)[0].message });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    throw error;
  }
};

// Delete routine
exports.deleteRoutine = async (req, res) => {
  try {
    // Validate ObjectId
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid routine ID' });
    }

    const routine = await Routine.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }

    await Routine.findByIdAndDelete(req.params.id);
    res.json({ message: 'Routine deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    throw error;
  }
};
