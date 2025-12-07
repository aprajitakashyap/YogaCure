require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const checkAdmin1 = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yogacure');
    console.log('✅ Connected to MongoDB');

    // Search for user with name "admin1"
    const userByName = await User.findOne({ name: /admin1/i });
    
    // Search for user with email containing "admin1"
    const userByEmail = await User.findOne({ email: /admin1/i });
    
    // Search for user with _id "admin1" (if it's an ObjectId string)
    let userById = null;
    if (mongoose.Types.ObjectId.isValid('admin1')) {
      userById = await User.findById('admin1');
    }

    console.log('\n🔍 Search Results:\n');

    if (userByName) {
      console.log('✅ Found user by NAME:');
      console.log('   ID:', userByName._id.toString());
      console.log('   Name:', userByName.name);
      console.log('   Email:', userByName.email);
      console.log('   Role:', userByName.role);
      console.log('   Verified:', userByName.isVerified);
      console.log('   Onboarding Completed:', userByName.onboardingCompleted);
    } else {
      console.log('❌ No user found with name "admin1"');
    }

    console.log('');

    if (userByEmail && (!userByName || userByEmail._id.toString() !== userByName._id.toString())) {
      console.log('✅ Found user by EMAIL:');
      console.log('   ID:', userByEmail._id.toString());
      console.log('   Name:', userByEmail.name);
      console.log('   Email:', userByEmail.email);
      console.log('   Role:', userByEmail.role);
      console.log('   Verified:', userByEmail.isVerified);
      console.log('   Onboarding Completed:', userByEmail.onboardingCompleted);
    } else if (!userByEmail) {
      console.log('❌ No user found with email containing "admin1"');
    }

    console.log('');

    if (userById) {
      console.log('✅ Found user by ID:');
      console.log('   ID:', userById._id.toString());
      console.log('   Name:', userById.name);
      console.log('   Email:', userById.email);
      console.log('   Role:', userById.role);
    } else {
      console.log('❌ No user found with ID "admin1"');
    }

    // Also search for all admin users
    console.log('\n📋 All ADMIN users in database:\n');
    const allAdmins = await User.find({ role: 'admin' });
    
    if (allAdmins.length > 0) {
      allAdmins.forEach((admin, index) => {
        console.log(`${index + 1}. ${admin.name} (${admin.email})`);
        console.log(`   ID: ${admin._id.toString()}`);
        console.log(`   Role: ${admin.role}`);
        console.log('');
      });
    } else {
      console.log('❌ No admin users found in database');
    }

    // Close connection
    await mongoose.connection.close();
    console.log('✅ Database connection closed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkAdmin1();
