require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

async function makeAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yogacure');
    console.log('Connected to MongoDB\n');

    // Get email from command line argument
    const email = process.argv[2];

    if (!email) {
      console.log('Usage: node make-admin.js <email>');
      console.log('Example: node make-admin.js admin@example.com\n');
      
      // Show available users
      const users = await User.find().select('name email role');
      if (users.length > 0) {
        console.log('Available users:');
        users.forEach((user, index) => {
          console.log(`${index + 1}. ${user.email} (${user.role})`);
        });
      }
      process.exit(1);
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      console.log(`❌ User with email "${email}" not found.`);
      process.exit(1);
    }

    if (user.role === 'admin') {
      console.log(`✅ User "${email}" is already an admin.`);
      process.exit(0);
    }

    // Update user role to admin
    user.role = 'admin';
    await user.save();

    console.log(`✅ Successfully updated "${email}" to admin role!`);
    console.log(`\nUser details:`);
    console.log(`- Name: ${user.name}`);
    console.log(`- Email: ${user.email}`);
    console.log(`- Role: ${user.role}`);
    console.log(`\nYou can now login to the admin portal at http://localhost:5174/login`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

makeAdmin();
