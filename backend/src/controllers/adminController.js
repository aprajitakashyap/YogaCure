const User = require('../models/User');
const Profile = require('../models/Profile');
const HealthData = require('../models/HealthData');
const Routine = require('../models/Routine');
const Progress = require('../models/Progress');
const { isValidObjectId, isPositive } = require('../utils/validation');

// Maximum pagination limits
const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 20;

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalRoutines,
      totalProgress,
      usersWithOnboarding,
      activeRoutines
    ] = await Promise.all([
      User.countDocuments(),
      Routine.countDocuments(),
      Progress.countDocuments({ completed: true }),
      User.countDocuments({ onboardingCompleted: true }),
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

// Get all users with pagination
exports.getUsers = async (req, res) => {
  try {
    // Validate and parse pagination parameters
    const pageNum = parseInt(req.query.page);
    const limitNum = parseInt(req.query.limit);
    
    const page = (!isNaN(pageNum) && isPositive(pageNum)) ? pageNum : 1;
    const limit = (!isNaN(limitNum) && isPositive(limitNum)) 
      ? Math.min(limitNum, MAX_PAGE_SIZE) 
      : DEFAULT_PAGE_SIZE;
    
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments()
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

// Get user details
exports.getUserDetails = async (req, res) => {
  try {
    // Validate ObjectId
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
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
      progress: progress.length
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    throw error;
  }
};

// Get all routines
exports.getAllRoutines = async (req, res) => {
  try {
    // Validate and parse pagination parameters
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

// Delete user (admin only)
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Validate ObjectId
    if (!isValidObjectId(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    
    // Don't allow deleting yourself
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete user and all related data
    await Promise.all([
      User.findByIdAndDelete(userId),
      Profile.findOneAndDelete({ user: userId }),
      HealthData.findOneAndDelete({ user: userId }),
      Routine.deleteMany({ user: userId }),
      Progress.deleteMany({ user: userId })
    ]);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    throw error;
  }
};

// Get analytics data
exports.getAnalytics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const daysNum = parseInt(days);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysNum);

    // User growth over time
    const userGrowth = await User.aggregate([
      {
        $match: {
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

    // Routine completion rates
    const routineStats = await Routine.aggregate([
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

    // Progress trends
    const progressTrends = await Progress.aggregate([
      {
        $match: {
          date: { $gte: startDate }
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

    // Most popular routines
    const popularRoutines = await Routine.aggregate([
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

    // User engagement metrics
    const engagementMetrics = await Progress.aggregate([
      {
        $match: {
          date: { $gte: startDate }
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
      User.countDocuments(),
      Routine.countDocuments(),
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



// Approve user (allow access to portal)
exports.approveUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.isApproved) {
      return res.status(400).json({ error: 'User is already approved' });
    }

    user.isApproved = true;
    user.approvedBy = req.user._id;
    user.approvedAt = new Date();
    await user.save();

    res.json({ 
      message: `User ${user.name} approved successfully`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isApproved: user.isApproved,
        approvedAt: user.approvedAt
      }
    });
  } catch (error) {
    throw error;
  }
};

// Reject/Revoke user approval
exports.revokeUserApproval = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.isApproved = false;
    user.approvedBy = undefined;
    user.approvedAt = undefined;
    await user.save();

    res.json({ 
      message: `User ${user.name} approval revoked`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isApproved: user.isApproved
      }
    });
  } catch (error) {
    throw error;
  }
};


// ============================================
// EMAIL WHITELIST MANAGEMENT
// ============================================

const EmailWhitelist = require('../models/EmailWhitelist');

// Get all whitelisted domains
exports.getEmailWhitelist = async (req, res) => {
  try {
    const whitelist = await EmailWhitelist.find()
      .populate('addedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({ whitelist });
  } catch (error) {
    throw error;
  }
};

// Add domain to whitelist
exports.addToWhitelist = async (req, res) => {
  try {
    const { domain, description } = req.body;

    if (!domain || typeof domain !== 'string') {
      return res.status(400).json({ error: 'Domain is required' });
    }

    // Validate domain format (basic check)
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(domain.trim())) {
      return res.status(400).json({ error: 'Invalid domain format' });
    }

    // Check if already exists
    const existing = await EmailWhitelist.findOne({ 
      domain: domain.toLowerCase().trim() 
    });

    if (existing) {
      return res.status(400).json({ error: 'Domain already whitelisted' });
    }

    const whitelist = new EmailWhitelist({
      domain: domain.toLowerCase().trim(),
      description: description?.trim(),
      addedBy: req.user._id,
      isActive: true
    });

    await whitelist.save();

    res.status(201).json({ 
      message: `Domain ${domain} added to whitelist`,
      whitelist 
    });
  } catch (error) {
    throw error;
  }
};

// Remove domain from whitelist
exports.removeFromWhitelist = async (req, res) => {
  try {
    const whitelist = await EmailWhitelist.findById(req.params.id);

    if (!whitelist) {
      return res.status(404).json({ error: 'Whitelist entry not found' });
    }

    await EmailWhitelist.findByIdAndDelete(req.params.id);

    res.json({ 
      message: `Domain ${whitelist.domain} removed from whitelist` 
    });
  } catch (error) {
    throw error;
  }
};

// Toggle whitelist entry active status
exports.toggleWhitelistStatus = async (req, res) => {
  try {
    const whitelist = await EmailWhitelist.findById(req.params.id);

    if (!whitelist) {
      return res.status(404).json({ error: 'Whitelist entry not found' });
    }

    whitelist.isActive = !whitelist.isActive;
    await whitelist.save();

    res.json({ 
      message: `Domain ${whitelist.domain} ${whitelist.isActive ? 'activated' : 'deactivated'}`,
      whitelist 
    });
  } catch (error) {
    throw error;
  }
};


// ============================================
// SUBSCRIPTION MANAGEMENT
// ============================================

const Subscription = require('../models/Subscription');

// Get all subscriptions
exports.getAllSubscriptions = async (req, res) => {
  try {
    const { status, plan } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (plan) query.plan = plan;

    const subscriptions = await Subscription.find(query)
      .populate('user', 'name email role')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ subscriptions });
  } catch (error) {
    throw error;
  }
};

// Approve subscription (activate)
exports.approveSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id)
      .populate('user', 'name email');

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    if (subscription.status === 'active') {
      return res.status(400).json({ error: 'Subscription is already active' });
    }

    subscription.status = 'active';
    subscription.paymentStatus = 'completed';
    subscription.approvedBy = req.user._id;
    subscription.approvedAt = new Date();
    subscription.startDate = new Date();
    
    // Set end date (1 month from now)
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);
    subscription.endDate = endDate;

    await subscription.save();

    res.json({ 
      message: `Subscription approved for ${subscription.user.name}`,
      subscription 
    });
  } catch (error) {
    throw error;
  }
};

// Reject subscription
exports.rejectSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id)
      .populate('user', 'name email');

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    subscription.status = 'cancelled';
    subscription.paymentStatus = 'failed';
    await subscription.save();

    res.json({ 
      message: `Subscription rejected for ${subscription.user.name}`,
      subscription 
    });
  } catch (error) {
    throw error;
  }
};

// Cancel subscription (admin can cancel any subscription)
exports.cancelSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id)
      .populate('user', 'name email');

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    subscription.status = 'cancelled';
    await subscription.save();

    res.json({ 
      message: `Subscription cancelled for ${subscription.user.name}`,
      subscription 
    });
  } catch (error) {
    throw error;
  }
};

// Cancel subscription (admin action)
exports.cancelSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id)
      .populate('user', 'name email');

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    subscription.status = 'cancelled';
    subscription.endDate = new Date(); // End immediately
    await subscription.save();

    res.json({ 
      message: 'Subscription cancelled',
      subscription 
    });
  } catch (error) {
    throw error;
  }
};
