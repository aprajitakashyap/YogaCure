const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Cache for yoga poses data
let yogaPosesCache = null;
let lastFetchTime = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Comprehensive yoga poses database (can be replaced with Kaggle dataset)
const DEFAULT_YOGA_POSES = [
  // Beginner Poses
  { name: "Mountain Pose (Tadasana)", difficulty: "beginner", type: "standing", benefits: ["Posture", "Balance", "Awareness"], instructions: "Stand tall with feet together, arms at sides. Focus on alignment and breathing.", duration: 2, sanskrit: "Tadasana", image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&h=400&fit=crop" },
  { name: "Child's Pose (Balasana)", difficulty: "beginner", type: "restorative", benefits: ["Relaxation", "Stress Relief", "Back Stretch"], instructions: "Kneel and sit back on heels, fold forward with arms extended.", duration: 3, sanskrit: "Balasana", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=400&fit=crop" },
  { name: "Cat-Cow Stretch", difficulty: "beginner", type: "stretch", benefits: ["Spine Flexibility", "Back Pain Relief"], instructions: "Move between arching and rounding your back on hands and knees.", duration: 3, sanskrit: "Marjaryasana-Bitilasana", image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=600&h=400&fit=crop" },
  { name: "Downward Dog (Adho Mukha Svanasana)", difficulty: "beginner", type: "inversion", benefits: ["Full Body Stretch", "Strength", "Energy"], instructions: "Form an inverted V with hands and feet on the ground.", duration: 3, sanskrit: "Adho Mukha Svanasana", image: "https://images.unsplash.com/photo-1603988363607-e1e4a66962c6?w=600&h=400&fit=crop" },
  { name: "Warrior I (Virabhadrasana I)", difficulty: "beginner", type: "standing", benefits: ["Leg Strength", "Balance", "Focus"], instructions: "Lunge forward with one leg, raise arms overhead.", duration: 2, sanskrit: "Virabhadrasana I", image: "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=600&h=400&fit=crop" },
  { name: "Warrior II (Virabhadrasana II)", difficulty: "beginner", type: "standing", benefits: ["Leg Strength", "Hip Opening", "Stamina"], instructions: "Lunge with arms extended horizontally, gaze over front hand.", duration: 3, sanskrit: "Virabhadrasana II", image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&h=400&fit=crop" },
  { name: "Tree Pose (Vrikshasana)", difficulty: "beginner", type: "balance", benefits: ["Balance", "Concentration", "Leg Strength"], instructions: "Balance on one leg, place other foot on inner thigh or calf.", duration: 2, sanskrit: "Vrikshasana", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=400&fit=crop" },
  { name: "Corpse Pose (Savasana)", difficulty: "beginner", type: "restorative", benefits: ["Relaxation", "Stress Relief", "Rest"], instructions: "Lie flat on back, arms at sides, palms up. Close eyes and relax completely.", duration: 5, sanskrit: "Savasana", image: "https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?w=600&h=400&fit=crop" },
  { name: "Easy Pose (Sukhasana)", difficulty: "beginner", type: "seated", benefits: ["Hip Opening", "Posture", "Meditation"], instructions: "Sit cross-legged with spine straight, hands on knees.", duration: 3, sanskrit: "Sukhasana", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=400&fit=crop" },
  { name: "Seated Forward Fold (Paschimottanasana)", difficulty: "beginner", type: "forward-fold", benefits: ["Hamstring Stretch", "Calming", "Spine Stretch"], instructions: "Sit with legs extended, fold forward from hips reaching toward toes.", duration: 3, sanskrit: "Paschimottanasana", image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=600&h=400&fit=crop" },

  // Intermediate Poses
  { name: "Triangle Pose (Trikonasana)", difficulty: "intermediate", type: "standing", benefits: ["Side Stretch", "Hip Opening", "Balance"], instructions: "Stand with legs wide, reach down to one side, other arm up.", duration: 3, sanskrit: "Trikonasana", image: "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=600&h=400&fit=crop" },
  { name: "Bridge Pose (Setu Bandhasana)", difficulty: "intermediate", type: "backbend", benefits: ["Back Strength", "Hip Opening", "Chest Opening"], instructions: "Lie on back, lift hips while keeping shoulders on ground.", duration: 3, sanskrit: "Setu Bandhasana", image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=600&h=400&fit=crop" },
  { name: "Cobra Pose (Bhujangasana)", difficulty: "intermediate", type: "backbend", benefits: ["Back Strength", "Spine Flexibility", "Chest Opening"], instructions: "Lie on stomach, press hands into floor, lift chest and head.", duration: 2, sanskrit: "Bhujangasana", image: "https://images.unsplash.com/photo-1603988363607-e1e4a66962c6?w=600&h=400&fit=crop" },
  { name: "Half Moon Pose (Ardha Chandrasana)", difficulty: "intermediate", type: "balance", benefits: ["Balance", "Core Strength", "Leg Strength"], instructions: "From triangle pose, lift back leg, balance on front leg and hand.", duration: 2, sanskrit: "Ardha Chandrasana", image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&h=400&fit=crop" },
  { name: "Extended Side Angle (Utthita Parsvakonasana)", difficulty: "intermediate", type: "standing", benefits: ["Side Stretch", "Leg Strength", "Hip Opening"], instructions: "Lunge with front leg, place hand on floor, extend other arm overhead.", duration: 3, sanskrit: "Utthita Parsvakonasana", image: "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=600&h=400&fit=crop" },
  { name: "Pigeon Pose (Eka Pada Rajakapotasana)", difficulty: "intermediate", type: "hip-opener", benefits: ["Hip Opening", "Hip Flexor Stretch", "Back Stretch"], instructions: "From downward dog, bring one leg forward, place knee behind wrist.", duration: 3, sanskrit: "Eka Pada Rajakapotasana", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=400&fit=crop" },
  { name: "Plank Pose (Phalakasana)", difficulty: "intermediate", type: "strength", benefits: ["Core Strength", "Arm Strength", "Full Body"], instructions: "Hold body straight like a plank, supported by hands and toes.", duration: 1, sanskrit: "Phalakasana", image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=600&h=400&fit=crop" },
  { name: "Side Plank (Vasisthasana)", difficulty: "intermediate", type: "strength", benefits: ["Core Strength", "Arm Strength", "Balance"], instructions: "From plank, rotate to one side, stack feet, lift top arm.", duration: 1, sanskrit: "Vasisthasana", image: "https://images.unsplash.com/photo-1603988363607-e1e4a66962c6?w=600&h=400&fit=crop" },

  // Advanced Poses
  { name: "Crow Pose (Bakasana)", difficulty: "advanced", type: "arm-balance", benefits: ["Arm Strength", "Core Strength", "Balance"], instructions: "Balance on hands with knees on upper arms.", duration: 2, sanskrit: "Bakasana", image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&h=400&fit=crop" },
  { name: "Headstand (Sirsasana)", difficulty: "advanced", type: "inversion", benefits: ["Strength", "Balance", "Circulation"], instructions: "Invert body, balance on head and forearms. Use wall for support initially.", duration: 3, sanskrit: "Sirsasana", image: "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=600&h=400&fit=crop" },
  { name: "Handstand (Adho Mukha Vrksasana)", difficulty: "advanced", type: "inversion", benefits: ["Arm Strength", "Core Strength", "Balance"], instructions: "Invert body, balance on hands. Use wall for support initially.", duration: 2, sanskrit: "Adho Mukha Vrksasana", image: "https://images.unsplash.com/photo-1603988363607-e1e4a66962c6?w=600&h=400&fit=crop" },
  { name: "Wheel Pose (Urdhva Dhanurasana)", difficulty: "advanced", type: "backbend", benefits: ["Back Flexibility", "Chest Opening", "Strength"], instructions: "Lie on back, place hands by ears, lift body into full backbend.", duration: 3, sanskrit: "Urdhva Dhanurasana", image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=600&h=400&fit=crop" },
  { name: "King Pigeon Pose (Raja Kapotasana)", difficulty: "advanced", type: "backbend", benefits: ["Hip Opening", "Back Flexibility", "Chest Opening"], instructions: "From pigeon pose, reach back and grab foot, lift into backbend.", duration: 3, sanskrit: "Raja Kapotasana", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=400&fit=crop" },
  { name: "Eight-Angle Pose (Astavakrasana)", difficulty: "advanced", type: "arm-balance", benefits: ["Arm Strength", "Core Strength", "Flexibility"], instructions: "Balance on hands with legs wrapped around one arm.", duration: 2, sanskrit: "Astavakrasana", image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&h=400&fit=crop" },
];

/**
 * Fetch yoga poses from Kaggle dataset or use default
 * This function can be extended to fetch from actual Kaggle API
 */
async function fetchYogaPosesFromKaggle() {
  try {
    // Check if we have cached data that's still valid
    if (yogaPosesCache && lastFetchTime && (Date.now() - lastFetchTime) < CACHE_DURATION) {
      return yogaPosesCache;
    }

    // Try to fetch from Kaggle dataset URL (if available)
    // Replace this URL with actual Kaggle dataset URL
    const KAGGLE_DATASET_URL = process.env.KAGGLE_YOGA_POSES_URL;

    if (KAGGLE_DATASET_URL) {
      try {
        const response = await axios.get(KAGGLE_DATASET_URL, {
          timeout: 10000,
          headers: {
            'Accept': 'application/json',
          }
        });

        // Transform Kaggle data to our format if needed
        const kaggleData = Array.isArray(response.data) ? response.data : response.data.poses || response.data.data || [];

        if (kaggleData.length > 0) {
          const transformedPoses = kaggleData.map(pose => ({
            name: pose.name || pose.pose_name || pose.english_name || 'Unknown Pose',
            difficulty: pose.difficulty || pose.level || 'beginner',
            type: pose.type || pose.category || 'standing',
            benefits: Array.isArray(pose.benefits) ? pose.benefits : (pose.benefits ? pose.benefits.split(',') : []),
            instructions: pose.instructions || pose.description || pose.how_to || '',
            duration: pose.duration || 3,
            sanskrit: pose.sanskrit || pose.sanskrit_name || ''
          }));

          yogaPosesCache = transformedPoses;
          lastFetchTime = Date.now();
          return transformedPoses;
        }
      } catch (error) {
        console.warn('Failed to fetch from Kaggle dataset, using default poses:', error.message);
      }
    }

    // Use default poses if Kaggle fetch fails or URL not configured
    yogaPosesCache = DEFAULT_YOGA_POSES;
    lastFetchTime = Date.now();
    return DEFAULT_YOGA_POSES;
  } catch (error) {
    console.error('Error fetching yoga poses:', error);
    // Return default poses as fallback
    return DEFAULT_YOGA_POSES;
  }
}

/**
 * Get all yoga poses
 */
async function getAllYogaPoses() {
  return await fetchYogaPosesFromKaggle();
}

/**
 * Get yoga poses by difficulty
 */
async function getYogaPosesByDifficulty(difficulty) {
  const poses = await fetchYogaPosesFromKaggle();
  return poses.filter(pose => pose.difficulty === difficulty);
}

/**
 * Get yoga poses by type
 */
async function getYogaPosesByType(type) {
  const poses = await fetchYogaPosesFromKaggle();
  return poses.filter(pose => pose.type === type);
}

/**
 * Search yoga poses
 */
async function searchYogaPoses(query) {
  const poses = await fetchYogaPosesFromKaggle();
  const lowerQuery = query.toLowerCase();

  return poses.filter(pose =>
    pose.name.toLowerCase().includes(lowerQuery) ||
    (pose.sanskrit && pose.sanskrit.toLowerCase().includes(lowerQuery)) ||
    pose.benefits.some(benefit => benefit.toLowerCase().includes(lowerQuery)) ||
    pose.type.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get yoga poses for routine generation based on criteria
 */
async function getYogaPosesForRoutine(criteria = {}) {
  const { difficulty, type, targetAreas, limit = 10 } = criteria;
  let poses = await fetchYogaPosesFromKaggle();

  // Filter by difficulty
  if (difficulty) {
    poses = poses.filter(pose => pose.difficulty === difficulty);
  }

  // Filter by type
  if (type) {
    poses = poses.filter(pose => pose.type === type);
  }

  // Filter by target areas (benefits)
  if (targetAreas && Array.isArray(targetAreas) && targetAreas.length > 0) {
    poses = poses.filter(pose =>
      targetAreas.some(area =>
        pose.benefits.some(benefit =>
          benefit.toLowerCase().includes(area.toLowerCase())
        )
      )
    );
  }

  // Shuffle and limit
  const shuffled = poses.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, limit);
}

module.exports = {
  getAllYogaPoses,
  getYogaPosesByDifficulty,
  getYogaPosesByType,
  searchYogaPoses,
  getYogaPosesForRoutine,
  fetchYogaPosesFromKaggle,
};

