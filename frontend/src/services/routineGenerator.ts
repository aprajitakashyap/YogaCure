import { profileAPI, yogaPosesAPI, recommendationsAPI } from "./api";

interface HealthData {
  lifestyle?: {
    activityLevel?: string;
    exerciseFrequency?: string;
    sleepHours?: number;
    stressLevel?: string;
  };
  pain?: {
    areas?: string[];
    intensity?: string;
    frequency?: string;
  };
  goals?: {
    primary?: string[];
    secondary?: string[];
    preferences?: string[];
  };
}

interface GeneratedRoutine {
  title: string;
  description: string;
  category?: string;
  purpose?: string;
  recommendedFor?: string[];
  difficulty: string;
  duration: number;
  targetAreas: string[];
  exercises: Array<{
    name: string;
    type: string;
    duration?: number;
    instructions?: string;
    difficulty?: string;
  }>;
}

// Helper function to fetch yoga poses from API
async function getYogaPosesByDifficulty(difficulty: string) {
  try {
    const response = await yogaPosesAPI.getPosesByDifficulty(difficulty);
    return (response.poses || []).map((pose: any) => ({
      name: pose.name,
      type: "yoga",
      duration: pose.duration || 3,
      instructions: pose.instructions || "",
      difficulty: pose.difficulty || difficulty,
    }));
  } catch (error) {
    console.error(`Error fetching ${difficulty} poses:`, error);
    return [];
  }
}

// Stretches for pain areas
const PAIN_RELIEF_STRETCHES: Record<string, any[]> = {
  "lower back": [
    { name: "Knee-to-Chest Stretch", type: "stretch", duration: 3, instructions: "Lie on back, pull one knee to chest, hold.", difficulty: "beginner" },
    { name: "Pelvic Tilt", type: "stretch", duration: 2, instructions: "Lie on back, flatten lower back against floor.", difficulty: "beginner" },
    { name: "Seated Forward Fold", type: "stretch", duration: 3, instructions: "Sit with legs extended, fold forward from hips.", difficulty: "beginner" },
  ],
  "neck": [
    { name: "Neck Rolls", type: "stretch", duration: 2, instructions: "Slowly roll head in circular motion.", difficulty: "beginner" },
    { name: "Chin Tucks", type: "stretch", duration: 2, instructions: "Pull chin back to create double chin.", difficulty: "beginner" },
  ],
  "shoulders": [
    { name: "Shoulder Rolls", type: "stretch", duration: 2, instructions: "Roll shoulders forward and backward.", difficulty: "beginner" },
    { name: "Cross-Body Stretch", type: "stretch", duration: 3, instructions: "Pull one arm across body with other arm.", difficulty: "beginner" },
  ],
  "knees": [
    { name: "Quad Stretch", type: "stretch", duration: 3, instructions: "Stand, pull heel toward glutes.", difficulty: "beginner" },
    { name: "Hamstring Stretch", type: "stretch", duration: 3, instructions: "Sit, extend one leg, reach toward toes.", difficulty: "beginner" },
  ],
  "hips": [
    { name: "Hip Flexor Stretch", type: "stretch", duration: 3, instructions: "Lunge position, push hips forward.", difficulty: "beginner" },
    { name: "Pigeon Pose", type: "yoga", duration: 4, instructions: "One leg bent in front, other extended behind.", difficulty: "intermediate" },
  ],
};

// Meditation exercises
const MEDITATION_EXERCISES = [
  { name: "Breathing Meditation", type: "meditation", duration: 5, instructions: "Focus on breath, count inhales and exhales.", difficulty: "beginner" },
  { name: "Body Scan", type: "meditation", duration: 10, instructions: "Slowly scan attention through each body part.", difficulty: "beginner" },
  { name: "Mindful Walking", type: "meditation", duration: 5, instructions: "Walk slowly, focus on each step and breath.", difficulty: "beginner" },
];

export const generateRoutine = async (): Promise<GeneratedRoutine> => {
  try {
    // Try to get personalized recommendations from the backend first
    console.log('🔄 Fetching recommendations from backend...');
    const recommendations = await recommendationsAPI.getRecommendations();
    console.log('📦 Recommendations received:', recommendations);

    if (recommendations && recommendations.length > 0) {
      // Use the top recommendation
      const topRec = recommendations[0];
      console.log('✅ Using top recommendation:', topRec);
      console.log('📝 Exercises count:', topRec.exercises?.length || 0);
      
      // Check if the recommendation has exercises
      if (topRec.exercises && topRec.exercises.length > 0) {
        return {
          title: topRec.title,
          description: topRec.description || `A personalized ${topRec.category || 'wellness'} routine designed for you.`,
          category: topRec.category,
          purpose: topRec.purpose,
          recommendedFor: topRec.recommendedFor,
          difficulty: topRec.difficulty || 'beginner',
          duration: topRec.duration || 15,
          targetAreas: topRec.targetAreas || ['full body'],
          exercises: topRec.exercises,
        };
      } else {
        console.log('⚠️ Backend recommendation has 0 exercises, using fallback generation...');
      }
    } else {
      console.log('⚠️ No recommendations from backend, using fallback generation...');
    }

    // Fallback to client-side generation if no recommendations available
    console.log('🔄 Fetching health data for fallback generation...');
    const healthData = await profileAPI.getHealthData() as HealthData;
    console.log('📊 Health data:', healthData);

    // Determine difficulty based on activity level
    let difficulty = "beginner";
    if (healthData.lifestyle?.activityLevel === "active" || healthData.lifestyle?.activityLevel === "very-active") {
      difficulty = "intermediate";
    }
    if (healthData.lifestyle?.exerciseFrequency === "5+/week") {
      difficulty = "advanced";
    }

    // Get pain areas
    const painAreas = healthData.pain?.areas || [];
    const hasPain = healthData.pain?.intensity && healthData.pain.intensity !== "none";

    // Get goals
    const primaryGoals = healthData.goals?.primary || [];
    const preferences = healthData.goals?.preferences || [];

    // Determine target areas first
    const targetAreas: string[] = [];
    if (painAreas.length > 0) {
      targetAreas.push(...painAreas);
    }
    if (primaryGoals.includes("flexibility") || primaryGoals.includes("Flexibility")) {
      if (!targetAreas.includes("flexibility")) targetAreas.push("flexibility");
    }
    if (primaryGoals.includes("strength") || primaryGoals.includes("Strength")) {
      if (!targetAreas.includes("strength")) targetAreas.push("strength");
    }
    if (targetAreas.length === 0) {
      targetAreas.push("full body");
    }

    // Build exercises based on goals and pain
    const exercises: any[] = [];
    console.log('🏗️ Building exercises...');
    console.log('  - Has pain:', hasPain);
    console.log('  - Pain areas:', painAreas);
    console.log('  - Preferences:', preferences);

    // Add pain relief exercises
    if (hasPain && painAreas.length > 0) {
      painAreas.forEach((area) => {
        const areaLower = area.toLowerCase();
        const stretches = PAIN_RELIEF_STRETCHES[areaLower] || [];
        console.log(`  - Adding ${stretches.length} pain relief exercises for ${area}`);
        exercises.push(...stretches.slice(0, 2));
      });
    }

    // Add exercises based on preferences
    if (preferences.includes("yoga") || preferences.includes("Yoga")) {
      try {
        // Get yoga poses from API based on difficulty and target areas
        const targetAreasForPoses = targetAreas.length > 0 ? targetAreas : undefined;
        const posesResponse = await yogaPosesAPI.getPosesForRoutine({
          difficulty,
          targetAreas: targetAreasForPoses,
          limit: 6
        });

        const apiPoses = (posesResponse.poses || []).map((pose: any) => ({
          name: pose.name,
          type: "yoga",
          duration: pose.duration || 3,
          instructions: pose.instructions || "",
          difficulty: pose.difficulty || difficulty,
        }));

        if (apiPoses.length > 0) {
          exercises.push(...apiPoses.slice(0, 4));
        } else {
          // Fallback: get poses by difficulty only
          const poses = await getYogaPosesByDifficulty(difficulty);
          exercises.push(...poses.slice(0, 4));
        }
      } catch (error) {
        console.error("Error fetching yoga poses for routine:", error);
        // Fallback to difficulty-based fetch
        const poses = await getYogaPosesByDifficulty(difficulty);
        exercises.push(...poses.slice(0, 4));
      }
    }

    if (preferences.includes("meditation") || preferences.includes("Meditation")) {
      exercises.push(MEDITATION_EXERCISES[0]);
    }

    // Add general yoga if no specific preferences
    if (exercises.length === 0) {
      try {
        const posesResponse = await yogaPosesAPI.getPosesForRoutine({
          difficulty: "beginner",
          limit: 5
        });
        const apiPoses = (posesResponse.poses || []).map((pose: any) => ({
          name: pose.name,
          type: "yoga",
          duration: pose.duration || 3,
          instructions: pose.instructions || "",
          difficulty: pose.difficulty || "beginner",
        }));
        exercises.push(...apiPoses);
      } catch (error) {
        console.error("Error fetching default yoga poses:", error);
        // Fallback poses
        const poses = await getYogaPosesByDifficulty("beginner");
        exercises.push(...poses.slice(0, 5));
      }
    }

    // Calculate total duration
    const duration = exercises.reduce((sum, ex) => sum + (ex.duration || 5), 0);
    console.log('✅ Total exercises generated:', exercises.length);
    console.log('⏱️ Total duration:', duration, 'minutes');

    // Generate title based on goals
    let title = "Personalized Wellness Routine";
    let category = "General Wellness";
    let purpose = "A routine designed for your general well-being.";

    if (hasPain && painAreas.length > 0) {
      title = `${painAreas[0]} Relief Routine`;
      category = "Pain Relief";
      purpose = `Focuses on relieving tension in your ${painAreas[0]}.`;
    } else if (primaryGoals.length > 0) {
      title = `${primaryGoals[0]} Focus Routine`;
      category = "Goal Focused";
      purpose = `Designed to help you achieve your ${primaryGoals[0]} goal.`;
    } else if (preferences.includes("yoga") || preferences.includes("Yoga")) {
      title = "Personalized Yoga Flow";
      category = "Yoga";
      purpose = "A yoga flow tailored to your preferences.";
    }

    const finalRoutine = {
      title,
      description: purpose,
      category,
      purpose,
      recommendedFor: targetAreas,
      difficulty,
      duration,
      targetAreas: targetAreas.slice(0, 5), // Limit to 5
      exercises: exercises.slice(0, 8), // Limit to 8 exercises
    };
    
    console.log('🎉 Final routine generated:', finalRoutine);
    console.log('📊 Final exercise count:', finalRoutine.exercises.length);
    
    return finalRoutine;
  } catch (error) {
    console.error("❌ Error generating routine:", error);
    // Ultimate fallback
    return {
      title: "Beginner Wellness Routine",
      description: "A gentle routine to get you started on your wellness journey.",
      category: "General Wellness",
      purpose: "A gentle start to your wellness journey.",
      recommendedFor: ["beginners"],
      difficulty: "beginner",
      duration: 20,
      targetAreas: ["full body"],
      exercises: [
        { name: "Mountain Pose", type: "yoga", duration: 2, instructions: "Stand tall with feet together, arms at sides.", difficulty: "beginner" },
        { name: "Child's Pose", type: "yoga", duration: 3, instructions: "Kneel and sit back on heels, fold forward.", difficulty: "beginner" },
        { name: "Downward Dog", type: "yoga", duration: 3, instructions: "Form an inverted V with hands and feet on the ground.", difficulty: "beginner" },
      ],
    };
  }
};

