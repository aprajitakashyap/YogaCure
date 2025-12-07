const Progress = require('../models/Progress');
const Routine = require('../models/Routine');
const { isValidObjectId, isValidDate, isInRange, isPositive, sanitizeString } = require('../utils/validation');

// Get all progress entries for user
exports.getProgress = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = { user: req.user._id };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const progress = await Progress.find(filter)
      .populate("routine", "title duration")
      .sort({ date: -1 });

    return res.status(200).json(progress ?? []);
  } catch (err) {
    console.error("GET PROGRESS ERROR:", err);
    res.status(500).json({ error: "Failed to fetch progress" });
  }
};

// Get progress statistics
exports.getStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const match = { user: req.user._id };

    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }

    const stats = await Progress.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          totalDuration: { $sum: "$duration" },
          avgPain: { $avg: "$painLevel" },
          routinesCompleted: {
            $sum: { $cond: [{ $eq: ["$completed", true] }, 1, 0] }
          }
        }
      }
    ]);

    const defaultStats = {
      totalSessions: 0,
      totalDuration: 0,
      avgPain: null,
      routinesCompleted: 0
    };

    return res.status(200).json(stats[0] || defaultStats);
  } catch (err) {
    console.error("GET STATS ERROR:", err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};

// Create progress entry
exports.createProgress = async (req, res) => {
  try {
    const { routine, date, completed, painLevel, notes, duration, exercisesCompleted } = req.body;

    // Validate routine ObjectId if provided
    if (routine) {
      if (!isValidObjectId(routine)) {
        return res.status(400).json({ error: 'Invalid routine ID' });
      }

      // Verify routine belongs to user
      const routineDoc = await Routine.findOne({ _id: routine, user: req.user._id });
      if (!routineDoc) {
        return res.status(404).json({ error: 'Routine not found' });
      }
    }

    // Validate date if provided
    let progressDate = new Date();
    if (date) {
      if (!isValidDate(date)) {
        return res.status(400).json({ error: 'Invalid date format' });
      }
      progressDate = new Date(date);

      // Optional: Prevent future dates
      if (progressDate > new Date()) {
        return res.status(400).json({ error: 'Date cannot be in the future' });
      }
    }

    // Validate painLevel range (0-10)
    let validatedPainLevel = undefined;
    if (painLevel !== undefined && painLevel !== null) {
      const painNum = Number(painLevel);
      if (isNaN(painNum) || !isInRange(painNum, 0, 10)) {
        return res.status(400).json({ error: 'Pain level must be a number between 0 and 10' });
      }
      validatedPainLevel = painNum;
    }

    // Validate duration if provided
    let validatedDuration = undefined;
    if (duration !== undefined && duration !== null) {
      const durationNum = Number(duration);
      if (isNaN(durationNum) || !isPositive(durationNum)) {
        return res.status(400).json({ error: 'Duration must be a positive number' });
      }
      validatedDuration = durationNum;
    }

    // Validate exercisesCompleted
    let validatedExercisesCompleted = 0;
    if (exercisesCompleted !== undefined && exercisesCompleted !== null) {
      const exNum = Number(exercisesCompleted);
      if (isNaN(exNum) || exNum < 0) {
        return res.status(400).json({ error: 'Exercises completed must be a non-negative number' });
      }
      validatedExercisesCompleted = Math.floor(exNum); // Ensure integer
    }

    // Validate completed is boolean
    if (completed !== undefined && typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'Completed must be a boolean' });
    }

    const progress = new Progress({
      user: req.user._id,
      routine: routine || undefined,
      date: progressDate,
      completed: completed !== undefined ? completed : false,
      painLevel: validatedPainLevel,
      notes: notes ? sanitizeString(notes) : undefined,
      duration: validatedDuration,
      exercisesCompleted: validatedExercisesCompleted,
    });

    await progress.save();
    await progress.populate('routine', 'title');
    res.status(201).json(progress);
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

// Update progress entry
exports.updateProgress = async (req, res) => {
  try {
    // Validate ObjectId
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid progress entry ID' });
    }

    const progress = await Progress.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!progress) {
      return res.status(404).json({ error: 'Progress entry not found' });
    }

    const { date, completed, painLevel, notes, duration, exercisesCompleted } = req.body;

    // Validate and update date
    if (date !== undefined) {
      if (!isValidDate(date)) {
        return res.status(400).json({ error: 'Invalid date format' });
      }
      const progressDate = new Date(date);
      if (progressDate > new Date()) {
        return res.status(400).json({ error: 'Date cannot be in the future' });
      }
      progress.date = progressDate;
    }

    // Validate and update completed
    if (completed !== undefined) {
      if (typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'Completed must be a boolean' });
      }
      progress.completed = completed;
    }

    // Validate and update painLevel
    if (painLevel !== undefined && painLevel !== null) {
      const painNum = Number(painLevel);
      if (isNaN(painNum) || !isInRange(painNum, 0, 10)) {
        return res.status(400).json({ error: 'Pain level must be a number between 0 and 10' });
      }
      progress.painLevel = painNum;
    } else if (painLevel === null) {
      progress.painLevel = undefined;
    }

    // Validate and update notes
    if (notes !== undefined) {
      if (notes !== null && typeof notes !== 'string') {
        return res.status(400).json({ error: 'Notes must be a string or null' });
      }
      progress.notes = notes ? sanitizeString(notes) : undefined;
    }

    // Validate and update duration
    if (duration !== undefined && duration !== null) {
      const durationNum = Number(duration);
      if (isNaN(durationNum) || !isPositive(durationNum)) {
        return res.status(400).json({ error: 'Duration must be a positive number' });
      }
      progress.duration = durationNum;
    } else if (duration === null) {
      progress.duration = undefined;
    }

    // Validate and update exercisesCompleted
    if (exercisesCompleted !== undefined && exercisesCompleted !== null) {
      const exNum = Number(exercisesCompleted);
      if (isNaN(exNum) || exNum < 0) {
        return res.status(400).json({ error: 'Exercises completed must be a non-negative number' });
      }
      progress.exercisesCompleted = Math.floor(exNum);
    }

    await progress.save();
    await progress.populate('routine', 'title');
    res.json(progress);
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

// Delete progress entry
exports.deleteProgress = async (req, res) => {
  try {
    // Validate ObjectId
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid progress entry ID' });
    }

    const progress = await Progress.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!progress) {
      return res.status(404).json({ error: 'Progress entry not found' });
    }

    await Progress.findByIdAndDelete(req.params.id);
    res.json({ message: 'Progress entry deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    throw error;
  }
};

