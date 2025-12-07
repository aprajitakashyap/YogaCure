const Profile = require('../models/Profile');
const HealthData = require('../models/HealthData');
const User = require('../models/User');
const { isInRange, sanitizeString } = require('../utils/validation');

// Get or create user profile
exports.getProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });
    
    if (!profile) {
      profile = new Profile({ user: req.user._id });
      await profile.save();
    }

    res.json(profile);
  } catch (error) {
    if (error.name === 'MongoServerError' && error.code === 11000) {
      // Handle duplicate key error (race condition)
      profile = await Profile.findOne({ user: req.user._id });
      return res.json(profile);
    }
    throw error;
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { age, gender, height_cm, weight_kg, occupation } = req.body;

    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      profile = new Profile({ user: req.user._id });
    }

    // Validate and update age
    if (age !== undefined && age !== null) {
      const ageNum = Number(age);
      if (isNaN(ageNum) || !isInRange(ageNum, 1, 120)) {
        return res.status(400).json({ error: 'Age must be a number between 1 and 120' });
      }
      profile.age = ageNum;
    }

    // Validate and update gender
    if (gender !== undefined && gender !== null) {
      const validGender = ['male', 'female', 'other', 'prefer-not-to-say'];
      if (!validGender.includes(gender)) {
        return res.status(400).json({ error: `Gender must be one of: ${validGender.join(', ')}` });
      }
      profile.gender = gender;
    }

    // Validate and update height_cm
    if (height_cm !== undefined && height_cm !== null) {
      const heightNum = Number(height_cm);
      if (isNaN(heightNum) || !isInRange(heightNum, 50, 300)) {
        return res.status(400).json({ error: 'Height must be a number between 50 and 300 cm' });
      }
      profile.height_cm = heightNum;
    }

    // Validate and update weight_kg
    if (weight_kg !== undefined && weight_kg !== null) {
      const weightNum = Number(weight_kg);
      if (isNaN(weightNum) || !isInRange(weightNum, 10, 500)) {
        return res.status(400).json({ error: 'Weight must be a number between 10 and 500 kg' });
      }
      profile.weight_kg = weightNum;
    }

    // Validate and update occupation
    if (occupation !== undefined) {
      if (occupation !== null && typeof occupation !== 'string') {
        return res.status(400).json({ error: 'Occupation must be a string or null' });
      }
      profile.occupation = occupation ? sanitizeString(occupation) : undefined;
    }

    await profile.save();
    res.json(profile);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors)[0].message });
    }
    if (error.name === 'MongoServerError' && error.code === 11000) {
      // Handle duplicate key error (race condition)
      const profile = await Profile.findOne({ user: req.user._id });
      return res.json(profile);
    }
    throw error;
  }
};

// Get health data
exports.getHealthData = async (req, res) => {
  try {
    let healthData = await HealthData.findOne({ user: req.user._id });

    if (!healthData) {
      healthData = new HealthData({ user: req.user._id });
      await healthData.save();
    }

    res.json(healthData);
  } catch (error) {
    if (error.name === 'MongoServerError' && error.code === 11000) {
      // Handle duplicate key error (race condition)
      healthData = await HealthData.findOne({ user: req.user._id });
      return res.json(healthData);
    }
    throw error;
  }
};

// Update health data
exports.updateHealthData = async (req, res) => {
  try {
    const { lifestyle, medical, pain, goals } = req.body;

    let healthData = await HealthData.findOne({ user: req.user._id });

    if (!healthData) {
      healthData = new HealthData({ user: req.user._id });
    }

    // Validate and update lifestyle
    if (lifestyle) {
      if (typeof lifestyle !== 'object' || Array.isArray(lifestyle)) {
        return res.status(400).json({ error: 'Lifestyle must be an object' });
      }

      const validActivityLevels = ['sedentary', 'light', 'moderate', 'active', 'very-active'];
      if (lifestyle.activityLevel && !validActivityLevels.includes(lifestyle.activityLevel)) {
        return res.status(400).json({ error: `Activity level must be one of: ${validActivityLevels.join(', ')}` });
      }

      const validFrequencies = ['never', 'rarely', '1-2/week', '3-4/week', '5+/week'];
      if (lifestyle.exerciseFrequency && !validFrequencies.includes(lifestyle.exerciseFrequency)) {
        return res.status(400).json({ error: `Exercise frequency must be one of: ${validFrequencies.join(', ')}` });
      }

      if (lifestyle.sleepHours !== undefined && lifestyle.sleepHours !== null) {
        const sleepNum = Number(lifestyle.sleepHours);
        if (isNaN(sleepNum) || !isInRange(sleepNum, 0, 24)) {
          return res.status(400).json({ error: 'Sleep hours must be a number between 0 and 24' });
        }
        lifestyle.sleepHours = sleepNum;
      }

      const validStressLevels = ['low', 'moderate', 'high', 'very-high'];
      if (lifestyle.stressLevel && !validStressLevels.includes(lifestyle.stressLevel)) {
        return res.status(400).json({ error: `Stress level must be one of: ${validStressLevels.join(', ')}` });
      }

      healthData.lifestyle = { ...healthData.lifestyle, ...lifestyle };
    }

    // Validate and update medical
    if (medical) {
      if (typeof medical !== 'object' || Array.isArray(medical)) {
        return res.status(400).json({ error: 'Medical must be an object' });
      }

      const arrayFields = ['conditions', 'medications', 'surgeries', 'injuries'];
      for (const field of arrayFields) {
        if (medical[field] !== undefined) {
          if (!Array.isArray(medical[field])) {
            return res.status(400).json({ error: `${field} must be an array` });
          }
          medical[field] = medical[field].map(item => sanitizeString(String(item)));
        }
      }

      healthData.medical = { ...healthData.medical, ...medical };
    }

    // Validate and update pain
    if (pain) {
      if (typeof pain !== 'object' || Array.isArray(pain)) {
        return res.status(400).json({ error: 'Pain must be an object' });
      }

      if (pain.areas !== undefined) {
        if (!Array.isArray(pain.areas)) {
          return res.status(400).json({ error: 'Pain areas must be an array' });
        }
        pain.areas = pain.areas.map(area => sanitizeString(String(area)));
      }

      const validIntensities = ['none', 'mild', 'moderate', 'severe'];
      if (pain.intensity && !validIntensities.includes(pain.intensity)) {
        return res.status(400).json({ error: `Pain intensity must be one of: ${validIntensities.join(', ')}` });
      }

      const validFrequencies = ['never', 'occasional', 'frequent', 'constant'];
      if (pain.frequency && !validFrequencies.includes(pain.frequency)) {
        return res.status(400).json({ error: `Pain frequency must be one of: ${validFrequencies.join(', ')}` });
      }

      healthData.pain = { ...healthData.pain, ...pain };
    }

    // Validate and update goals
    if (goals) {
      if (typeof goals !== 'object' || Array.isArray(goals)) {
        return res.status(400).json({ error: 'Goals must be an object' });
      }

      const arrayFields = ['primary', 'secondary', 'preferences'];
      for (const field of arrayFields) {
        if (goals[field] !== undefined) {
          if (!Array.isArray(goals[field])) {
            return res.status(400).json({ error: `${field} must be an array` });
          }
          goals[field] = goals[field].map(item => sanitizeString(String(item)));
        }
      }

      healthData.goals = { ...healthData.goals, ...goals };
    }

    await healthData.save();
    res.json(healthData);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors)[0].message });
    }
    if (error.name === 'MongoServerError' && error.code === 11000) {
      // Handle duplicate key error (race condition)
      const healthData = await HealthData.findOne({ user: req.user._id });
      return res.json(healthData);
    }
    throw error;
  }
};

// Complete onboarding
exports.completeOnboarding = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.onboardingCompleted = true;
    await user.save();

    // Generate new token with updated onboarding status
    const { sign } = require('../utils/token');
    const token = sign(user);

    res.json({ 
      message: 'Onboarding completed successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingCompleted: user.onboardingCompleted
      },
      token // Return new token with updated status
    });
  } catch (error) {
    throw error;
  }
};

