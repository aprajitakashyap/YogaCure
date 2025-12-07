require('dotenv').config();
const mongoose = require('mongoose');
const YogaPose = require('./src/models/YogaPose');

const yogaPoses = [
  // Beginner Poses
  { name: "Mountain Pose", difficulty: "beginner", type: "standing", description: "Stand tall with feet together, arms at sides. Focus on alignment and breathing.", instructions: ["Stand with feet together", "Arms at sides", "Focus on breathing", "Hold for 2-3 minutes"], thumbnailUrl: "https://placehold.co/600x400?text=Mountain+Pose" },
  { name: "Child's Pose", difficulty: "beginner", type: "restorative", description: "Kneel and sit back on heels, fold forward with arms extended.", instructions: ["Kneel on mat", "Sit back on heels", "Fold forward", "Extend arms"], thumbnailUrl: "https://placehold.co/600x400?text=Child's+Pose" },
  { name: "Cat-Cow Stretch", difficulty: "beginner", type: "stretch", description: "Move between arching and rounding your back on hands and knees.", instructions: ["Start on hands and knees", "Arch back (cow)", "Round back (cat)", "Repeat 5-10 times"], thumbnailUrl: "https://placehold.co/600x400?text=Cat-Cow" },
  { name: "Downward Dog", difficulty: "beginner", type: "inversion", description: "Form an inverted V with hands and feet on the ground.", instructions: ["Start on hands and knees", "Lift hips up", "Straighten legs", "Press heels down"], thumbnailUrl: "https://placehold.co/600x400?text=Downward+Dog" },
  { name: "Warrior I", difficulty: "beginner", type: "standing", description: "Lunge forward with one leg, raise arms overhead.", instructions: ["Step one foot forward", "Bend front knee", "Raise arms overhead", "Hold for 30 seconds"], thumbnailUrl: "https://placehold.co/600x400?text=Warrior+I" },
  { name: "Warrior II", difficulty: "beginner", type: "standing", description: "Lunge with arms extended horizontally, gaze over front hand.", instructions: ["Step feet wide apart", "Turn front foot out", "Bend front knee", "Extend arms horizontally"], thumbnailUrl: "https://placehold.co/600x400?text=Warrior+II" },
  { name: "Tree Pose", difficulty: "beginner", type: "balance", description: "Balance on one leg, place other foot on inner thigh or calf.", instructions: ["Stand on one leg", "Place other foot on inner thigh", "Bring hands to prayer", "Hold for 30 seconds"], thumbnailUrl: "https://placehold.co/600x400?text=Tree+Pose" },
  { name: "Corpse Pose", difficulty: "beginner", type: "restorative", description: "Lie flat on back, arms at sides, palms up. Close eyes and relax completely.", instructions: ["Lie flat on back", "Arms at sides, palms up", "Close eyes", "Relax completely"], thumbnailUrl: "https://placehold.co/600x400?text=Corpse+Pose" },

  // Intermediate Poses
  { name: "Triangle Pose", difficulty: "intermediate", type: "standing", description: "Stand with legs wide, reach down to one side, other arm up.", instructions: ["Stand with legs wide", "Reach down to one side", "Extend other arm up", "Hold for 30 seconds"], thumbnailUrl: "https://placehold.co/600x400?text=Triangle+Pose" },
  { name: "Bridge Pose", difficulty: "intermediate", type: "backbend", description: "Lie on back, lift hips while keeping shoulders on ground.", instructions: ["Lie on back", "Bend knees, feet flat", "Lift hips up", "Hold for 30 seconds"], thumbnailUrl: "https://placehold.co/600x400?text=Bridge+Pose" },
  { name: "Cobra Pose", difficulty: "intermediate", type: "backbend", description: "Lie on stomach, press hands into floor, lift chest and head.", instructions: ["Lie on stomach", "Place hands under shoulders", "Press up, lift chest", "Hold for 15-30 seconds"], thumbnailUrl: "https://placehold.co/600x400?text=Cobra+Pose" },
  { name: "Pigeon Pose", difficulty: "intermediate", type: "hip-opener", description: "From downward dog, bring one leg forward, place knee behind wrist.", instructions: ["Start in downward dog", "Bring one leg forward", "Place knee behind wrist", "Lower hips down"], thumbnailUrl: "https://placehold.co/600x400?text=Pigeon+Pose" },
  { name: "Plank Pose", difficulty: "intermediate", type: "strength", description: "Hold body straight like a plank, supported by hands and toes.", instructions: ["Start on hands and knees", "Step feet back", "Keep body straight", "Hold for 30-60 seconds"], thumbnailUrl: "https://placehold.co/600x400?text=Plank+Pose" },

  // Advanced Poses
  { name: "Crow Pose", difficulty: "advanced", type: "arm-balance", description: "Balance on hands with knees on upper arms.", instructions: ["Squat down", "Place hands on floor", "Lean forward", "Lift feet off ground"], thumbnailUrl: "https://placehold.co/600x400?text=Crow+Pose" },
  { name: "Headstand", difficulty: "advanced", type: "inversion", description: "Invert body, balance on head and forearms. Use wall for support initially.", instructions: ["Kneel on mat", "Place forearms down", "Lift legs up", "Balance on head"], thumbnailUrl: "https://placehold.co/600x400?text=Headstand" },
  { name: "Wheel Pose", difficulty: "advanced", type: "backbend", description: "Lie on back, place hands by ears, lift body into full backbend.", instructions: ["Lie on back", "Bend knees, place hands by ears", "Press up into backbend", "Hold for 15-30 seconds"], thumbnailUrl: "https://placehold.co/600x400?text=Wheel+Pose" },
];

async function seedYogaPoses() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yogacure');
    console.log('Connected to MongoDB');

    // Check if poses already exist
    const count = await YogaPose.countDocuments();
    if (count > 0) {
      console.log(`Database already has ${count} yoga poses. Skipping seed.`);
      console.log('To re-seed, delete existing poses first.');
      process.exit(0);
    }

    // Insert poses
    await YogaPose.insertMany(yogaPoses);
    console.log(`✅ Successfully seeded ${yogaPoses.length} yoga poses!`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding yoga poses:', error);
    process.exit(1);
  }
}

seedYogaPoses();
