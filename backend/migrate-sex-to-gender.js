require('dotenv').config();
const mongoose = require('mongoose');

const migrateGenderField = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/yogacure');
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    const profilesCollection = db.collection('profiles');

    // Check if any profiles have the old 'sex' field or 'Gender' field
    const profilesWithSex = await profilesCollection.countDocuments({ sex: { $exists: true } });
    const profilesWithCapitalGender = await profilesCollection.countDocuments({ Gender: { $exists: true } });
    
    console.log(`📊 Found ${profilesWithSex} profiles with 'sex' field`);
    console.log(`📊 Found ${profilesWithCapitalGender} profiles with 'Gender' field\n`);

    let migratedCount = 0;

    // Migrate 'sex' to 'gender'
    if (profilesWithSex > 0) {
      const result1 = await profilesCollection.updateMany(
        { sex: { $exists: true } },
        [
          {
            $set: {
              gender: "$sex"
            }
          },
          {
            $unset: "sex"
          }
        ]
      );
      migratedCount += result1.modifiedCount;
      console.log(`✅ Migrated ${result1.modifiedCount} profiles from 'sex' to 'gender'`);
    }

    // Migrate 'Gender' (capital G) to 'gender' (lowercase)
    if (profilesWithCapitalGender > 0) {
      const result2 = await profilesCollection.updateMany(
        { Gender: { $exists: true } },
        [
          {
            $set: {
              gender: "$Gender"
            }
          },
          {
            $unset: "Gender"
          }
        ]
      );
      migratedCount += result2.modifiedCount;
      console.log(`✅ Migrated ${result2.modifiedCount} profiles from 'Gender' to 'gender'`);
    }

    // Show sample of migrated profiles
    const sampleProfiles = await profilesCollection.find({ gender: { $exists: true } })
      .limit(5)
      .toArray();

    if (sampleProfiles.length > 0) {
      console.log('\n📋 Sample migrated profiles:');
      sampleProfiles.forEach((profile, index) => {
        console.log(`${index + 1}. User ID: ${profile.user}`);
        console.log(`   Gender: ${profile.gender}`);
        console.log(`   Age: ${profile.age || 'N/A'}`);
        console.log('');
      });
    }

    console.log(`\n✅ Migration complete! Total profiles migrated: ${migratedCount}`);

    await mongoose.connection.close();
    console.log('✅ Database connection closed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

migrateGenderField();
