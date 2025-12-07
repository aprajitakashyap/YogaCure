require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const checkAllAdmin1 = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yogacure');
    console.log('✅ Connected to MongoDB\n');

    // Search for ALL users with name "admin1" (any role)
    const usersByName = await User.find({ name: /admin1/i });
    
    // Search for ALL users with email containing "admin1" (any role)
    const usersByEmail = await User.find({ email: /admin1/i });

    console.log('🔍 ALL USERS WITH NAME "admin1":\n');
    
    if (usersByName.length > 0) {
      usersByName.forEach((user, index) => {
        console.log(`${index + 1}. User Details:`);
        console.log(`   ID: ${user._id.toString()}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Verified: ${user.isVerified || 'undefined'}`);
        console.log(`   Onboarding: ${user.onboardingCompleted}`);
        console.log('');
      });
    } else {
      console.log('❌ No users found with name "admin1"\n');
    }

    console.log('🔍 ALL USERS WITH EMAIL CONTAINING "admin1":\n');
    
    if (usersByEmail.length > 0) {
      usersByEmail.forEach((user, index) => {
        console.log(`${index + 1}. User Details:`);
        console.log(`   ID: ${user._id.toString()}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Verified: ${user.isVerified || 'undefined'}`);
        console.log(`   Onboarding: ${user.onboardingCompleted}`);
        console.log('');
      });
    } else {
      console.log('❌ No users found with email containing "admin1"\n');
    }

    // Summary by role
    console.log('📊 SUMMARY BY ROLE:\n');
    
    const allAdmin1Users = [...usersByName, ...usersByEmail].filter((user, index, self) => 
      index === self.findIndex((u) => u._id.toString() === user._id.toString())
    );

    const roleCount = {
      user: 0,
      admin: 0,
      trainer: 0
    };

    allAdmin1Users.forEach(user => {
      roleCount[user.role] = (roleCount[user.role] || 0) + 1;
    });

    console.log(`   Regular Users (role: "user"): ${roleCount.user}`);
    console.log(`   Admin Users (role: "admin"): ${roleCount.admin}`);
    console.log(`   Trainer Users (role: "trainer"): ${roleCount.trainer}`);
    console.log(`   Total: ${allAdmin1Users.length}`);

    // Close connection
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkAllAdmin1();
