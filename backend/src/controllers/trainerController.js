const User = require('../models/User');
const Profile = require('../models/Profile');
const HealthData = require('../models/HealthData');
const Routine = require('../models/Routine');
const Progress = require('../models/Progress');
const { isValidObjectId, isPositive } = require('../utils/validation');

// Maximum pagination limits
const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 20;

// Get trainer dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalRoutines,
      totalProgress,
      usersWithOnboarding,
      activeRoutines
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Routine.countDocuments(),
      Progress.countDocuments({ completed: true }),
      User.countDocuments({ role: 'user', onboardingCompleted: true }),
      Routine.countDocuments({ isActive: true })
    ]);

    res.json({
      totalUsers,
      totalRoutines,
      totalProgress,
      usersWithOnboarding,
      activeRoutines,
      completionRate: totalUsers > 0 ? (usersWithOnboarding / totalUsers * 100).toFixed(1) : 0
    });
  } catch (error) {
    throw error;
  }
};

// Get all users (trainers can view all users)
exports.getUsers = async (req, res) => {
  try {
    const pageNum = parseInt(req.query.page);
    const limitNum = parseInt(req.query.limit);
    
    const page = (!isNaN(pageNum) && isPositive(pageNum)) ? pageNum : 1;
    const limit = (!isNaN(limitNum) && isPositive(limitNum)) 
      ? Math.min(limitNum, MAX_PAGE_SIZE) 
      : DEFAULT_PAGE_SIZE;
    
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments({ role: 'user' })
    ]);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    throw error;
  }
};

// Get user details (trainers can view user profiles)
exports.getUserDetails = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user || user.role !== 'user') {
      return res.status(404).json({ error: 'User not found' });
    }

    const [profile, healthData, routines, progress] = await Promise.all([
      Profile.findOne({ user: user._id }),
      HealthData.findOne({ user: user._id }),
      Routine.find({ user: user._id }),
      Progress.find({ user: user._id }).sort({ date: -1 }).limit(10)
    ]);

    res.json({
      user,
      profile,
      healthData,
      routines: routines.length,
      progress: progress.length,
      recentRoutines: routines.slice(0, 5),
      recentProgress: progress
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    throw error;
  }
};

// Get all routines (trainers can view all user routines)
exports.getAllRoutines = async (req, res) => {
  try {
    const pageNum = parseInt(req.query.page);
    const limitNum = parseInt(req.query.limit);
    
    const page = (!isNaN(pageNum) && isPositive(pageNum)) ? pageNum : 1;
    const limit = (!isNaN(limitNum) && isPositive(limitNum)) 
      ? Math.min(limitNum, MAX_PAGE_SIZE) 
      : DEFAULT_PAGE_SIZE;
    
    const skip = (page - 1) * limit;

    const [routines, total] = await Promise.all([
      Routine.find().populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Routine.countDocuments()
    ]);

    res.json({
      routines,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    throw error;
  }
};

// Create routine for a user (trainers can create routines for users)
exports.createRoutineForUser = async (req, res) => {
  try {
    const { userId, title, description, exercises, targetAreas, difficulty, duration, isActive } = req.body;

    if (!userId || !title) {
      return res.status(400).json({ error: 'User ID and title are required' });
    }

    if (!isValidObjectId(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(userId);
    if (!user || user.role !== 'user') {
      return res.status(404).json({ error: 'User not found' });
    }

    const routine = new Routine({
      user: userId,
      title,
      description,
      exercises: exercises || [],
      targetAreas: targetAreas || [],
      difficulty: difficulty || 'beginner',
      duration,
      isActive: isActive !== undefined ? isActive : true,
      createdBy: req.user._id, // Track that trainer created this
      createdByRole: 'trainer'
    });

    await routine.save();
    await routine.populate('user', 'name email');

    res.status(201).json(routine);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors)[0].message });
    }
    throw error;
  }
};

// Update routine (trainers can update any user's routine)
exports.updateRoutine = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid routine ID' });
    }

    const routine = await Routine.findById(req.params.id);
    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }

    const { title, description, exercises, targetAreas, difficulty, duration, isActive } = req.body;

    if (title !== undefined) routine.title = title;
    if (description !== undefined) routine.description = description;
    if (exercises !== undefined) routine.exercises = exercises;
    if (targetAreas !== undefined) routine.targetAreas = targetAreas;
    if (difficulty !== undefined) routine.difficulty = difficulty;
    if (duration !== undefined) routine.duration = duration;
    if (isActive !== undefined) routine.isActive = isActive;

    await routine.save();
    await routine.populate('user', 'name email');

    res.json(routine);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors)[0].message });
    }
    throw error;
  }
};

// Get user progress (trainers can view user progress)
exports.getUserProgress = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(req.params.userId);
    if (!user || user.role !== 'user') {
      return res.status(404).json({ error: 'User not found' });
    }

    const { startDate, endDate } = req.query;
    const query = { user: req.params.userId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const progress = await Progress.find(query)
      .populate('routine', 'title')
      .sort({ date: -1 })
      .limit(50);

    res.json(progress);
  } catch (error) {
    throw error;
  }
};

// Get user progress stats
exports.getUserProgressStats = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(req.params.userId);
    if (!user || user.role !== 'user') {
      return res.status(404).json({ error: 'User not found' });
    }

    const { startDate, endDate } = req.query;
    const query = { user: req.params.userId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const [totalSessions, completedSessions, totalDuration, progressEntries] = await Promise.all([
      Progress.countDocuments(query),
      Progress.countDocuments({ ...query, completed: true }),
      Progress.aggregate([
        { $match: query },
        { $group: { _id: null, total: { $sum: '$duration' } } }
      ]),
      Progress.find(query).sort({ date: -1 }).limit(10)
    ]);

    const avgPainLevel = progressEntries.length > 0
      ? progressEntries
          .filter(p => p.painLevel !== undefined)
          .reduce((sum, p) => sum + p.painLevel, 0) / progressEntries.filter(p => p.painLevel !== undefined).length
      : null;

    res.json({
      totalSessions,
      completedSessions,
      totalDuration: totalDuration[0]?.total || 0,
      avgPainLevel,
      completionRate: totalSessions > 0 ? ((completedSessions / totalSessions) * 100).toFixed(1) : 0
    });
  } catch (error) {
    throw error;
  }
};

// Get analytics data for trainer
exports.getAnalytics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const daysNum = parseInt(days);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysNum);

    // User growth (only regular users)
    const userGrowth = await User.aggregate([
      {
        $match: {
          role: 'user',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // Routine completion rates (for routines created by trainer)
    const routineStats = await Routine.aggregate([
      {
        $match: {
          createdByRole: 'trainer',
          createdBy: req.user._id
        }
      },
      {
        $lookup: {
          from: 'progresses',
          localField: '_id',
          foreignField: 'routine',
          as: 'progress'
        }
      },
      {
        $project: {
          title: 1,
          difficulty: 1,
          isActive: 1,
          totalProgress: { $size: '$progress' },
          completedProgress: {
            $size: {
              $filter: {
                input: '$progress',
                as: 'p',
                cond: { $eq: ['$$p.completed', true] }
              }
            }
          }
        }
      },
      {
        $group: {
          _id: '$difficulty',
          totalRoutines: { $sum: 1 },
          totalProgress: { $sum: '$totalProgress' },
          completedProgress: { $sum: '$completedProgress' }
        }
      }
    ]);

    // Progress trends for users
    const progressTrends = await Progress.aggregate([
      {
        $match: {
          date: { $gte: startDate }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $match: {
          'userInfo.role': 'user'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            day: { $dayOfMonth: '$date' }
          },
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: ['$completed', 1, 0] }
          },
          avgPainLevel: {
            $avg: {
              $cond: [{ $ne: ['$painLevel', null] }, '$painLevel', null]
            }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // Most popular routines created by this trainer
    const popularRoutines = await Routine.aggregate([
      {
        $match: {
          createdByRole: 'trainer',
          createdBy: req.user._id
        }
      },
      {
        $lookup: {
          from: 'progresses',
          localField: '_id',
          foreignField: 'routine',
          as: 'progress'
        }
      },
      {
        $project: {
          title: 1,
          difficulty: 1,
          progressCount: { $size: '$progress' }
        }
      },
      {
        $sort: { progressCount: -1 }
      },
      {
        $limit: 10
      }
    ]);

    // Client engagement metrics
    const engagementMetrics = await Progress.aggregate([
      {
        $match: {
          date: { $gte: startDate }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $match: {
          'userInfo.role': 'user'
        }
      },
      {
        $group: {
          _id: '$user',
          totalSessions: { $sum: 1 },
          completedSessions: {
            $sum: { $cond: ['$completed', 1, 0] }
          },
          totalDuration: { $sum: { $ifNull: ['$duration', 0] } }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $project: {
          userName: '$userInfo.name',
          userEmail: '$userInfo.email',
          totalSessions: 1,
          completedSessions: 1,
          totalDuration: 1,
          completionRate: {
            $cond: [
              { $gt: ['$totalSessions', 0] },
              {
                $multiply: [
                  { $divide: ['$completedSessions', '$totalSessions'] },
                  100
                ]
              },
              0
            ]
          }
        }
      },
      {
        $sort: { totalSessions: -1 }
      },
      {
        $limit: 10
      }
    ]);

    // Overall statistics
    const [totalUsers, totalRoutines, totalProgress, activeUsers] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Routine.countDocuments({ createdByRole: 'trainer', createdBy: req.user._id }),
      Progress.countDocuments(),
      Progress.distinct('user', { date: { $gte: startDate } })
    ]);

    res.json({
      userGrowth,
      routineStats,
      progressTrends,
      popularRoutines,
      engagementMetrics,
      overallStats: {
        totalUsers,
        totalRoutines,
        totalProgress,
        activeUsers: activeUsers.length,
        period: daysNum
      }
    });
  } catch (error) {
    throw error;
  }
};



// Delete a routine (trainer can delete any routine)
exports.deleteRoutine = async (req, res) => {
  try {
    const routine = await Routine.findById(req.params.id);

    if (!routine) {
      return res.status(404).json({ error: 'Routine not found' });
    }

    await Routine.findByIdAndDelete(req.params.id);
    
    // Also delete associated progress entries
    await Progress.deleteMany({ routine: req.params.id });

    res.json({ 
      message: 'Routine and associated progress deleted successfully',
      deletedRoutineId: req.params.id
    });
  } catch (error) {
    throw error;
  }
};

// Cleanup orphaned routines (routines from deleted users)
exports.cleanupOrphanedRoutines = async (req, res) => {
  try {
    // Find all routines
    const allRoutines = await Routine.find().populate('user');
    
    // Find routines where user doesn't exist or user is deleted
    const orphanedRoutineIds = [];
    
    for (const routine of allRoutines) {
      if (!routine.user) {
        orphanedRoutineIds.push(routine._id);
      }
    }

    // Delete orphaned routines
    const deleteResult = await Routine.deleteMany({ 
      _id: { $in: orphanedRoutineIds } 
    });

    // Also delete associated progress entries
    await Progress.deleteMany({ 
      routine: { $in: orphanedRoutineIds } 
    });

    res.json({ 
      message: `Cleaned up ${deleteResult.deletedCount} orphaned routines`,
      deletedCount: deleteResult.deletedCount,
      orphanedRoutineIds
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    throw error;
  }
};
