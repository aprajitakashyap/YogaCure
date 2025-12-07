const Progress = require('../models/Progress');
const Routine = require('../models/Routine');
const Profile = require('../models/Profile');
const HealthData = require('../models/HealthData');

// Calculate overall health score (0-100)
const calculateHealthScore = async (userId) => {
  try {
    const [profile, healthData, progressEntries, routines] = await Promise.all([
      Profile.findOne({ user: userId }),
      HealthData.findOne({ user: userId }),
      Progress.find({ user: userId }).sort({ date: -1 }).limit(30),
      Routine.find({ user: userId, isActive: true }),
    ]);

    let totalScore = 0;
    let maxScore = 0;
    const breakdown = {};

    // 1. Activity Score (0-25 points)
    const activityScore = calculateActivityScore(progressEntries, routines);
    totalScore += activityScore;
    maxScore += 25;
    breakdown.activity = {
      score: activityScore,
      max: 25,
      percentage: (activityScore / 25) * 100,
    };

    // 2. Consistency Score (0-25 points)
    const consistencyScore = calculateConsistencyScore(progressEntries);
    totalScore += consistencyScore;
    maxScore += 25;
    breakdown.consistency = {
      score: consistencyScore,
      max: 25,
      percentage: (consistencyScore / 25) * 100,
    };

    // 3. Pain Management Score (0-25 points)
    const painScore = calculatePainManagementScore(progressEntries);
    totalScore += painScore;
    maxScore += 25;
    breakdown.painManagement = {
      score: painScore,
      max: 25,
      percentage: (painScore / 25) * 100,
    };

    // 4. Progress Score (0-25 points)
    const progressScore = calculateProgressScore(progressEntries, routines);
    totalScore += progressScore;
    maxScore += 25;
    breakdown.progress = {
      score: progressScore,
      max: 25,
      percentage: (progressScore / 25) * 100,
    };

    const overallScore = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

    // Determine health level
    let healthLevel = 'beginner';
    if (overallScore >= 80) healthLevel = 'excellent';
    else if (overallScore >= 60) healthLevel = 'good';
    else if (overallScore >= 40) healthLevel = 'fair';
    else if (overallScore >= 20) healthLevel = 'needs-improvement';

    return {
      overallScore: Math.round(overallScore),
      healthLevel,
      breakdown,
      recommendations: generateHealthRecommendations(breakdown, overallScore),
    };
  } catch (error) {
    console.error('Error calculating health score:', error);
    return null;
  }
};

// Calculate activity score
const calculateActivityScore = (progressEntries, routines) => {
  let score = 0;

  // Active routines (0-10 points)
  const activeRoutines = routines.filter(r => r.isActive).length;
  score += Math.min(activeRoutines * 2, 10);

  // Recent activity (0-10 points)
  const recentEntries = progressEntries.filter(p => {
    const entryDate = new Date(p.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return entryDate >= weekAgo;
  }).length;
  score += Math.min(recentEntries * 2, 10);

  // Duration consistency (0-5 points)
  const entriesWithDuration = progressEntries.filter(p => p.duration);
  if (entriesWithDuration.length > 0) {
    const avgDuration = entriesWithDuration.reduce((sum, p) => sum + p.duration, 0) / entriesWithDuration.length;
    if (avgDuration >= 30) score += 5;
    else if (avgDuration >= 20) score += 3;
    else if (avgDuration >= 10) score += 2;
  }

  return Math.min(score, 25);
};

// Calculate consistency score
const calculateConsistencyScore = (progressEntries) => {
  if (progressEntries.length === 0) return 0;

  let score = 0;

  // Completion rate (0-15 points)
  const completed = progressEntries.filter(p => p.completed).length;
  const completionRate = (completed / progressEntries.length) * 100;
  score += (completionRate / 100) * 15;

  // Streak (0-10 points)
  const streak = calculateStreak(progressEntries);
  score += Math.min(streak, 10);

  return Math.min(score, 25);
};

// Calculate pain management score
const calculatePainManagementScore = (progressEntries) => {
  const entriesWithPain = progressEntries.filter(p => p.painLevel !== undefined);
  if (entriesWithPain.length === 0) return 12.5; // Neutral score if no pain data

  let score = 0;

  // Average pain level (0-15 points)
  const avgPain = entriesWithPain.reduce((sum, p) => sum + p.painLevel, 0) / entriesWithPain.length;
  // Lower pain = higher score
  score += (10 - avgPain) * 1.5;
  score = Math.max(0, Math.min(score, 15));

  // Pain trend (0-10 points)
  const recent = entriesWithPain.slice(0, Math.ceil(entriesWithPain.length / 2));
  const older = entriesWithPain.slice(Math.ceil(entriesWithPain.length / 2));

  if (recent.length > 0 && older.length > 0) {
    const recentAvg = recent.reduce((sum, p) => sum + p.painLevel, 0) / recent.length;
    const olderAvg = older.reduce((sum, p) => sum + p.painLevel, 0) / older.length;

    if (recentAvg < olderAvg) {
      score += 10; // Improving
    } else if (recentAvg === olderAvg) {
      score += 5; // Stable
    }
  }

  return Math.min(score, 25);
};

// Calculate progress score
const calculateProgressScore = (progressEntries, routines) => {
  let score = 0;

  // Total sessions (0-10 points)
  const totalSessions = progressEntries.filter(p => p.completed).length;
  score += Math.min(totalSessions / 5, 10);

  // Routine variety (0-8 points)
  const uniqueRoutines = new Set(progressEntries.filter(p => p.routine).map(p => p.routine.toString())).size;
  score += Math.min(uniqueRoutines * 2, 8);

  // Exercise completion (0-7 points)
  const entriesWithExercises = progressEntries.filter(p => p.exercisesCompleted);
  if (entriesWithExercises.length > 0) {
    const avgExercises = entriesWithExercises.reduce((sum, p) => sum + p.exercisesCompleted, 0) / entriesWithExercises.length;
    score += Math.min(avgExercises / 2, 7);
  }

  return Math.min(score, 25);
};

// Calculate streak (helper function)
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

// Generate health recommendations
const generateHealthRecommendations = (breakdown, overallScore) => {
  const recommendations = [];

  if (breakdown.activity.percentage < 60) {
    recommendations.push('Increase your activity by adding more routines or logging more progress sessions.');
  }

  if (breakdown.consistency.percentage < 60) {
    recommendations.push('Improve consistency by setting reminders and sticking to a routine schedule.');
  }

  if (breakdown.painManagement.percentage < 60) {
    recommendations.push('Focus on pain management by tracking pain levels and adjusting routines accordingly.');
  }

  if (breakdown.progress.percentage < 60) {
    recommendations.push('Track more progress sessions to see better improvement over time.');
  }

  if (overallScore < 50) {
    recommendations.push('Consider consulting with a healthcare professional for personalized guidance.');
  }

  return recommendations.length > 0 ? recommendations : ['Keep up the great work! You\'re doing well.'];
};

module.exports = {
  calculateHealthScore,
};

