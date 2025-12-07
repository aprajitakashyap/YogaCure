const Routine = require('../models/Routine');
const Profile = require('../models/Profile');
const HealthData = require('../models/HealthData');
const Progress = require('../models/Progress');

// Enhanced routine recommendation service with AI-powered personalization
const getRoutineRecommendations = async (userId) => {
  try {
    const [profile, healthData, userProgress] = await Promise.all([
      Profile.findOne({ user: userId }),
      HealthData.findOne({ user: userId }),
      Progress.find({ user: userId }).sort({ date: -1 }).limit(30),
    ]);

    console.log('🔍 Recommendation Service - User ID:', userId);
    console.log('📋 Health Data found:', !!healthData);
    if (healthData) {
      console.log('  - Pain areas:', healthData.pain?.areas);
      console.log('  - Goals:', healthData.goals?.primary);
      console.log('  - Stress level:', healthData.lifestyle?.stressLevel);
    }

    // Generate personalized routines based on user data
    const personalizedRoutines = generatePersonalizedRoutines(profile, healthData, userProgress);
    console.log('✨ Generated personalized routines:', personalizedRoutines.length);
    personalizedRoutines.forEach((r, i) => {
      console.log(`  ${i + 1}. ${r.title} - ${r.exercises?.length || 0} exercises`);
    });

    // Fetch existing routines and merge
    const existingRoutines = await Routine.find({ isActive: true }).limit(10);
    console.log('📚 Existing routines from DB:', existingRoutines.length);

    // Score and sort all routines
    const scoredRoutines = scoreRoutines([...personalizedRoutines, ...existingRoutines], profile, healthData, userProgress);
    console.log('🎯 Top recommendation:', scoredRoutines[0]?.title, '- Exercises:', scoredRoutines[0]?.exercises?.length || 0);

    // Return top 6 unique recommendations
    return scoredRoutines.slice(0, 6);
  } catch (error) {
    console.error('Error getting routine recommendations:', error);
    return [];
  }
};

// Generate personalized routine recommendations
const generatePersonalizedRoutines = (profile, healthData, userProgress) => {
  const routines = [];

  if (!healthData) return routines;

  // 1. Pain Relief Routines
  if (healthData.pain?.areas && healthData.pain.areas.length > 0) {
    healthData.pain.areas.forEach((area, index) => {
      if (index < 2) { // Limit to 2 pain-focused routines
        routines.push(createPainReliefRoutine(area, healthData.pain.intensity));
      }
    });
  }

  // 2. Stress Relief Routine
  if (healthData.lifestyle?.stressLevel && ['high', 'very-high'].includes(healthData.lifestyle.stressLevel)) {
    routines.push(createStressReliefRoutine(healthData.lifestyle.stressLevel));
  }

  // 3. Sleep Improvement Routine
  if (healthData.lifestyle?.sleepHours && healthData.lifestyle.sleepHours < 6) {
    routines.push(createSleepRoutine(healthData.lifestyle.sleepHours));
  }

  // 4. Goal-Based Routines
  if (healthData.goals?.primary && healthData.goals.primary.length > 0) {
    healthData.goals.primary.slice(0, 2).forEach(goal => {
      routines.push(createGoalBasedRoutine(goal, healthData.lifestyle?.activityLevel));
    });
  }

  // 5. Activity Level Routine
  if (healthData.lifestyle?.activityLevel === 'sedentary') {
    routines.push(createMobilityRoutine());
  }

  return routines;
};

// Create pain relief routine
const createPainReliefRoutine = (painArea, intensity) => {
  const areaMap = {
    'lower back': { title: 'Lower Back Pain Relief Flow', target: 'lower back' },
    'back': { title: 'Back Pain Relief Sequence', target: 'back' },
    'neck': { title: 'Neck Tension Release', target: 'neck' },
    'shoulder': { title: 'Shoulder Pain Relief Routine', target: 'shoulders' },
    'hip': { title: 'Hip Mobility & Pain Relief', target: 'hips' },
    'knee': { title: 'Knee Strengthening Routine', target: 'knees' },
  };

  const areaKey = Object.keys(areaMap).find(key => painArea.toLowerCase().includes(key)) || 'back';
  const areaData = areaMap[areaKey];

  const duration = intensity === 'severe' ? 20 : 15;
  const difficulty = intensity === 'severe' ? 'beginner' : 'intermediate';

  return {
    title: areaData.title,
    category: 'Pain Relief',
    purpose: `Reduces ${painArea} tension and improves flexibility`,
    recommendedFor: [painArea, `${intensity} pain`],
    difficulty,
    duration,
    targetAreas: [areaData.target],
    description: `Gentle movements designed to alleviate ${painArea} discomfort`,
    exercises: generatePainReliefExercises(areaData.target),
    isActive: true,
  };
};

// Create stress relief routine
const createStressReliefRoutine = (stressLevel) => {
  return {
    title: 'Stress-Free Evening Relaxation',
    category: 'Stress Relief',
    purpose: 'Calms the mind and releases physical tension',
    recommendedFor: [`${stressLevel} stress`, 'anxiety relief'],
    difficulty: 'beginner',
    duration: 15,
    targetAreas: ['full body'],
    description: 'Breathing exercises and gentle stretches to reduce stress',
    exercises: generateStressReliefExercises(),
    isActive: true,
  };
};

// Create sleep improvement routine
const createSleepRoutine = (sleepHours) => {
  return {
    title: 'Better Sleep Bedtime Routine',
    category: 'Sleep',
    purpose: 'Prepares body and mind for restful sleep',
    recommendedFor: ['poor sleep quality', `${sleepHours}h sleep`],
    difficulty: 'beginner',
    duration: 10,
    targetAreas: ['full body'],
    description: 'Calming poses to help you fall asleep faster',
    exercises: generateSleepExercises(),
    isActive: true,
  };
};

// Create goal-based routine
const createGoalBasedRoutine = (goal, activityLevel) => {
  const goalMap = {
    'flexibility': {
      title: 'Full Body Flexibility Flow',
      category: 'Flexibility',
      purpose: 'Improves range of motion and flexibility',
      exercises: generateFlexibilityExercises(),
    },
    'strength': {
      title: 'Core Strength Builder',
      category: 'Strength',
      purpose: 'Builds core strength and stability',
      exercises: generateStrengthExercises(),
    },
    'posture': {
      title: 'Posture Correction Flow',
      category: 'Posture',
      purpose: 'Improves posture and spinal alignment',
      exercises: generatePostureExercises(),
    },
    'stress': {
      title: 'Stress Relief Yoga',
      category: 'Stress Relief',
      purpose: 'Reduces stress and promotes relaxation',
      exercises: generateStressReliefExercises(),
    },
  };

  const goalKey = Object.keys(goalMap).find(key => goal.toLowerCase().includes(key)) || 'flexibility';
  const routineData = goalMap[goalKey];

  const difficulty = activityLevel === 'sedentary' ? 'beginner' :
    activityLevel === 'moderate' ? 'intermediate' : 'advanced';

  return {
    title: routineData.title,
    category: routineData.category,
    purpose: routineData.purpose,
    recommendedFor: [goal],
    difficulty,
    duration: 20,
    targetAreas: ['full body'],
    description: `Focused routine to help you achieve your ${goal} goal`,
    exercises: routineData.exercises,
    isActive: true,
  };
};

// Create mobility routine
const createMobilityRoutine = () => {
  return {
    title: 'Daily Mobility Routine',
    category: 'Mobility',
    purpose: 'Improves joint mobility and reduces stiffness',
    recommendedFor: ['sedentary lifestyle', 'desk work'],
    difficulty: 'beginner',
    duration: 15,
    targetAreas: ['full body'],
    description: 'Essential movements for people with sedentary lifestyles',
    exercises: generateMobilityExercises(),
    isActive: true,
  };
};

// Score routines based on relevance
const scoreRoutines = (routines, profile, healthData, userProgress) => {
  return routines.map(routine => {
    let score = 0;
    const reasons = [];

    // Pain area matching (highest priority)
    if (healthData?.pain?.areas && routine.recommendedFor) {
      const painMatches = healthData.pain.areas.filter(area =>
        routine.recommendedFor.some(rec => rec.toLowerCase().includes(area.toLowerCase()))
      );
      if (painMatches.length > 0) {
        score += 100;
        reasons.push(`Matched because you have ${painMatches.join(', ')}`);
      }
    }

    // Goals matching
    if (healthData?.goals?.primary && routine.recommendedFor) {
      const goalMatches = healthData.goals.primary.filter(goal =>
        routine.recommendedFor.some(rec => rec.toLowerCase().includes(goal.toLowerCase()))
      );
      if (goalMatches.length > 0) {
        score += 50;
        reasons.push(`Aligns with your goal: ${goalMatches[0]}`);
      }
    }

    // Stress level matching
    if (healthData?.lifestyle?.stressLevel && routine.category === 'Stress Relief') {
      score += 40;
      reasons.push(`Your stress level is ${healthData.lifestyle.stressLevel}`);
    }

    // Sleep matching
    if (healthData?.lifestyle?.sleepHours && healthData.lifestyle.sleepHours < 6 && routine.category === 'Sleep') {
      score += 40;
      reasons.push(`You sleep ${healthData.lifestyle.sleepHours} hours per night`);
    }

    // Activity level matching
    if (healthData?.lifestyle?.activityLevel) {
      const activityLevel = healthData.lifestyle.activityLevel;
      if (
        (activityLevel === 'sedentary' && routine.difficulty === 'beginner') ||
        (activityLevel === 'moderate' && routine.difficulty === 'intermediate') ||
        (['active', 'very-active'].includes(activityLevel) && routine.difficulty === 'advanced')
      ) {
        score += 20;
        reasons.push('Matches your activity level');
      }
    }

    // Default reason if none found
    if (reasons.length === 0) {
      reasons.push('Recommended for general wellness');
    }

    return {
      ...routine,
      recommendationScore: score,
      reasons,
    };
  }).sort((a, b) => b.recommendationScore - a.recommendationScore);
};

// Exercise generators (simplified - return basic structure)
const generatePainReliefExercises = (target) => [
  { name: 'Gentle Stretch', type: 'stretch', duration: 5, difficulty: 'beginner', instructions: `Gentle ${target} stretch` },
  { name: 'Mobility Flow', type: 'yoga', duration: 5, difficulty: 'beginner', instructions: `${target} mobility` },
  { name: 'Relaxation Pose', type: 'yoga', duration: 5, difficulty: 'beginner', instructions: 'Final relaxation' },
];

const generateStressReliefExercises = () => [
  { name: 'Deep Breathing', type: 'meditation', duration: 5, difficulty: 'beginner', instructions: 'Breathe deeply' },
  { name: 'Child\'s Pose', type: 'yoga', duration: 5, difficulty: 'beginner', instructions: 'Rest and relax' },
  { name: 'Gentle Twist', type: 'yoga', duration: 5, difficulty: 'beginner', instructions: 'Release tension' },
];

const generateSleepExercises = () => [
  { name: 'Legs Up the Wall', type: 'yoga', duration: 5, difficulty: 'beginner', instructions: 'Calming inversion' },
  { name: 'Supine Twist', type: 'yoga', duration: 3, difficulty: 'beginner', instructions: 'Gentle twist' },
  { name: 'Savasana', type: 'meditation', duration: 2, difficulty: 'beginner', instructions: 'Final relaxation' },
];

const generateFlexibilityExercises = () => [
  { name: 'Forward Fold', type: 'stretch', duration: 5, difficulty: 'beginner', instructions: 'Hamstring stretch' },
  { name: 'Hip Opener', type: 'yoga', duration: 5, difficulty: 'beginner', instructions: 'Open hips' },
  { name: 'Shoulder Stretch', type: 'stretch', duration: 5, difficulty: 'beginner', instructions: 'Shoulder mobility' },
];

const generateStrengthExercises = () => [
  { name: 'Plank', type: 'exercise', duration: 3, difficulty: 'intermediate', instructions: 'Core strength' },
  { name: 'Boat Pose', type: 'yoga', duration: 3, difficulty: 'intermediate', instructions: 'Ab strength' },
  { name: 'Bridge', type: 'exercise', duration: 3, difficulty: 'intermediate', instructions: 'Glute strength' },
];

const generatePostureExercises = () => [
  { name: 'Cat-Cow', type: 'yoga', duration: 5, difficulty: 'beginner', instructions: 'Spinal mobility' },
  { name: 'Mountain Pose', type: 'yoga', duration: 3, difficulty: 'beginner', instructions: 'Alignment' },
  { name: 'Chest Opener', type: 'stretch', duration: 5, difficulty: 'beginner', instructions: 'Open chest' },
];

const generateMobilityExercises = () => [
  { name: 'Neck Rolls', type: 'stretch', duration: 3, difficulty: 'beginner', instructions: 'Neck mobility' },
  { name: 'Shoulder Circles', type: 'stretch', duration: 3, difficulty: 'beginner', instructions: 'Shoulder mobility' },
  { name: 'Hip Circles', type: 'stretch', duration: 3, difficulty: 'beginner', instructions: 'Hip mobility' },
];

module.exports = {
  getRoutineRecommendations,
};
