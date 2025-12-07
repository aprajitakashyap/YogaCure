require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const migrateUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yogacure');
    console.log('✅ Connected to MongoDB\n');

    // Auto-approve all admins and trainers
    const adminTrainerResult = await User.updateMany(
      { 
        role: { $in: ['admin', 'trainer'] },
        isApproved: { $ne: true }
      },
      { 
        $set: { 
          isApproved: true,
          approvedAt: new Date()
        }
      }
    );

    console.log(`✅ Auto-approved ${adminTrainerResult.modifiedCount} admin/trainer accounts\n`);

    // Get all regular users
    const regularUsers = await User.find({ role: 'user' });
    
    console.log(`📋 Found ${regularUsers.length} regular user accounts:\n`);
    
    regularUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email})`);
      console.log(`   Approved: ${user.isApproved ? '✓ Yes' : '✗ No'}`);
      console.log(`   Onboarding: ${user.onboardingCompleted ? 'Completed' : 'Pending'}`);
      console.log('');
    });

    // Option to approve all existing users
    console.log('\n⚠️  MIGRATION OPTIONS:');
    console.log('1. Keep existing users unapproved (they need admin approval)');
    console.log('2. Auto-approve all existing users (recommended for migration)\n');

    // For migration, auto-approve all existing users
    const userResult = await User.updateMany(
      { 
        role: 'user',
        isApproved: { $ne: true }
      },
      { 
        $set: { 
          isApproved: true,
          approvedAt: new Date()
        }
      }
    );

    console.log(`✅ Auto-approved ${userResult.modifiedCount} existing user accounts`);
    console.log('\n📝 NOTE: New users registering after this will require admin approval.\n');

    await mongoose.connection.close();
    console.log('✅ Migration complete!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

migrateUsers();
