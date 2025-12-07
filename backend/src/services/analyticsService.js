const Progress = require('../models/Progress');
const Routine = require('../models/Routine');

// Get progress insights
const getProgressInsights = async (userId, days = 30) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [progressEntries, routines] = await Promise.all([
      Progress.find({
        user: userId,
        date: { $gte: startDate },
      }).sort({ date: -1 }),
      Routine.find({ user: userId }),
    ]);

    // Calculate streak
    const streak = calculateStreak(progressEntries);

    // Calculate pain trend
    const painTrend = calculatePainTrend(progressEntries);

    // Calculate completion rate
    const completionRate = calculateCompletionRate(progressEntries);

    // Calculate duration trend
    const durationTrend = calculateDurationTrend(progressEntries);

    // Calculate exercises trend
    const exercisesTrend = calculateExercisesTrend(progressEntries);

    // Get achievements
    const achievements = detectAchievements(progressEntries, routines);

    // Calculate weekly progress
    const weeklyProgress = calculateWeeklyProgress(progressEntries);

    // Predictions
    const predictions = generatePredictions(progressEntries, routines);

    return {
      streak,
      painTrend,
      completionRate,
      durationTrend,
      exercisesTrend,
      achievements,
      weeklyProgress,
      predictions,
      totalSessions: progressEntries.length,
      avgPainLevel: calculateAveragePain(progressEntries),
      totalDuration: progressEntries.reduce((sum, p) => sum + (p.duration || 0), 0),
    };
  } catch (error) {
    console.error('Error getting progress insights:', error);
    return null;
  }
};

// Calculate streak
const calculateStreak = (progressEntries) => {
  if (progressEntries.length === 0) return 0;

  const completedEntries = progressEntries
    .filter(p => p.completed)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (completedEntries.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < completedEntries.length; i++) {
    const entryDate = new Date(completedEntries[i].date);
    entryDate.setHours(0, 0, 0, 0);

    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - streak);

    if (entryDate.getTime() === expectedDate.getTime()) {
      streak++;
    } else if (entryDate.getTime() < expectedDate.getTime()) {
      break;
    }
  }

  return streak;
};

// Calculate pain trend
const calculatePainTrend = (progressEntries) => {
  const entriesWithPain = progressEntries.filter(p => p.painLevel !== undefined);
  if (entriesWithPain.length < 2) return 'stable';

  const recent = entriesWithPain.slice(0, Math.ceil(entriesWithPain.length / 2));
  const older = entriesWithPain.slice(Math.ceil(entriesWithPain.length / 2));

  const recentAvg = recent.reduce((sum, p) => sum + p.painLevel, 0) / recent.length;
  const olderAvg = older.reduce((sum, p) => sum + p.painLevel, 0) / older.length;

  const difference = recentAvg - olderAvg;

  if (difference < -0.5) return 'improving';
  if (difference > 0.5) return 'declining';
  return 'stable';
};

// Calculate completion rate
const calculateCompletionRate = (progressEntries) => {
  if (progressEntries.length === 0) return 0;
  const completed = progressEntries.filter(p => p.completed).length;
  return (completed / progressEntries.length) * 100;
};

// Calculate duration trend
const calculateDurationTrend = (progressEntries) => {
  const entriesWithDuration = progressEntries.filter(p => p.duration);
  if (entriesWithDuration.length < 2) return 'stable';

  const recent = entriesWithDuration.slice(0, Math.ceil(entriesWithDuration.length / 2));
  const older = entriesWithDuration.slice(Math.ceil(entriesWithDuration.length / 2));

  const recentAvg = recent.reduce((sum, p) => sum + p.duration, 0) / recent.length;
  const olderAvg = older.reduce((sum, p) => sum + p.duration, 0) / older.length;

  const difference = recentAvg - olderAvg;

  if (difference > 5) return 'increasing';
  if (difference < -5) return 'decreasing';
  return 'stable';
};

// Calculate exercises trend
const calculateExercisesTrend = (progressEntries) => {
  const entriesWithExercises = progressEntries.filter(p => p.exercisesCompleted);
  if (entriesWithExercises.length < 2) return 'stable';

  const recent = entriesWithExercises.slice(0, Math.ceil(entriesWithExercises.length / 2));
  const older = entriesWithExercises.slice(Math.ceil(entriesWithExercises.length / 2));

  const recentAvg = recent.reduce((sum, p) => sum + p.exercisesCompleted, 0) / recent.length;
  const olderAvg = older.reduce((sum, p) => sum + p.exercisesCompleted, 0) / older.length;

  const difference = recentAvg - olderAvg;

  if (difference > 1) return 'increasing';
  if (difference < -1) return 'decreasing';
  return 'stable';
};

// Detect achievements
const detectAchievements = (progressEntries, routines) => {
  const achievements = [];

  // Streak achievements
  const streak = calculateStreak(progressEntries);
  if (streak >= 7) achievements.push({ type: 'streak', value: streak, message: `${streak}-day streak!` });
  if (streak >= 30) achievements.push({ type: 'streak', value: streak, message: '30-day streak champion!' });

  // Completion achievements
  const completed = progressEntries.filter(p => p.completed).length;
  if (completed >= 10) achievements.push({ type: 'completion', value: completed, message: '10 sessions completed!' });
  if (completed >= 50) achievements.push({ type: 'completion', value: completed, message: '50 sessions milestone!' });
  if (completed >= 100) achievements.push({ type: 'completion', value: completed, message: '100 sessions champion!' });

  // Pain improvement
  const painTrend = calculatePainTrend(progressEntries);
  if (painTrend === 'improving') {
    achievements.push({ type: 'improvement', message: 'Pain levels improving!' });
  }

  // Routine completion
  if (routines.length >= 5) {
    achievements.push({ type: 'routines', value: routines.length, message: 'Created 5+ routines!' });
  }

  return achievements;
};

// Calculate weekly progress
const calculateWeeklyProgress = (progressEntries) => {
  const weeks = {};
  
  progressEntries.forEach(entry => {
    const date = new Date(entry.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!weeks[weekKey]) {
      weeks[weekKey] = {
        week: weekKey,
        sessions: 0,
        totalDuration: 0,
        avgPainLevel: 0,
        painLevels: [],
      };
    }
    
    weeks[weekKey].sessions++;
    if (entry.duration) weeks[weekKey].totalDuration += entry.duration;
    if (entry.painLevel !== undefined) weeks[weekKey].painLevels.push(entry.painLevel);
  });

  // Calculate averages
  Object.keys(weeks).forEach(weekKey => {
    const week = weeks[weekKey];
    if (week.painLevels.length > 0) {
      week.avgPainLevel = week.painLevels.reduce((sum, p) => sum + p, 0) / week.painLevels.length;
    }
    delete week.painLevels;
  });

  return Object.values(weeks).sort((a, b) => new Date(b.week) - new Date(a.week));
};

// Generate predictions
const generatePredictions = (progressEntries, routines) => {
  const predictions = [];

  // Predict next pain level
  const recentPain = progressEntries
    .filter(p => p.painLevel !== undefined)
    .slice(0, 7)
    .map(p => p.painLevel);

  if (recentPain.length >= 3) {
    const avgPain = recentPain.reduce((sum, p) => sum + p, 0) / recentPain.length;
    const trend = calculatePainTrend(progressEntries);
    
    if (trend === 'improving') {
      predictions.push({
        type: 'pain',
        message: `Based on your progress, pain levels should continue improving. Expected: ${Math.max(0, Math.round(avgPain - 0.5))}/10`,
      });
    }
  }

  // Predict completion rate
  const completionRate = calculateCompletionRate(progressEntries);
  if (completionRate > 80) {
    predictions.push({
      type: 'completion',
      message: 'Excellent completion rate! You\'re on track to maintain this consistency.',
    });
  }

  // Predict routine success
  if (routines.length > 0) {
    const activeRoutines = routines.filter(r => r.isActive);
    if (activeRoutines.length > 0) {
      predictions.push({
        type: 'routine',
        message: `With ${activeRoutines.length} active routine(s), you're set up for success!`,
      });
    }
  }

  return predictions;
};

// Calculate average pain
const calculateAveragePain = (progressEntries) => {
  const entriesWithPain = progressEntries.filter(p => p.painLevel !== undefined);
  if (entriesWithPain.length === 0) return null;
  return entriesWithPain.reduce((sum, p) => sum + p.painLevel, 0) / entriesWithPain.length;
};

module.exports = {
  getProgressInsights,
};

