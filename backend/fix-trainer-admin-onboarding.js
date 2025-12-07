require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const fixOnboarding = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yogacure');
    console.log('✅ Connected to MongoDB\n');

    // Update all admins and trainers to have onboarding completed
    const result = await User.updateMany(
      { 
        role: { $in: ['admin', 'trainer'] },
        onboardingCompleted: { $ne: true }
      },
      { 
        $set: { 
          onboardingCompleted: true
        }
      }
    );

    console.log(`✅ Updated ${result.modifiedCount} admin/trainer accounts`);
    console.log('   Set onboardingCompleted = true\n');

    // Show all admins and trainers
    const adminTrainers = await User.find({ 
      role: { $in: ['admin', 'trainer'] } 
    });

    console.log('📋 All Admin/Trainer Accounts:\n');
    adminTrainers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email})`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Onboarding: ${user.onboardingCompleted ? '✓ Completed' : '✗ Pending'}`);
      console.log(`   Approved: ${user.isApproved ? '✓ Yes' : '✗ No'}`);
      console.log('');
    });

    await mongoose.connection.close();
    console.log('✅ Fix complete!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

fixOnboarding();
