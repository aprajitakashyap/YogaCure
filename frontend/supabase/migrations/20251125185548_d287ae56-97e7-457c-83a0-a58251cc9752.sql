-- Create enum types for various fields
CREATE TYPE activity_level AS ENUM ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active');
CREATE TYPE blood_group AS ENUM ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown');
CREATE TYPE sex AS ENUM ('male', 'female', 'other', 'prefer_not_to_say');
CREATE TYPE smoking_habit AS ENUM ('never', 'former', 'occasionally', 'regularly');
CREATE TYPE alcohol_consumption AS ENUM ('never', 'occasionally', 'moderately', 'frequently');
CREATE TYPE skill_level AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE pain_type AS ENUM ('sharp', 'dull', 'burning', 'tingling', 'throbbing', 'shooting', 'stabbing');
CREATE TYPE pain_duration AS ENUM ('acute', 'subacute', 'chronic');
CREATE TYPE affected_side AS ENUM ('left', 'right', 'both', 'central');

-- Extend profiles table with basic information
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS age INTEGER;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS sex sex;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS height_cm DECIMAL(5,2);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS weight_kg DECIMAL(5,2);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS occupation TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;

-- Create lifestyle information table
CREATE TABLE IF NOT EXISTS user_lifestyle (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  activity_level activity_level,
  daily_sitting_hours INTEGER,
  daily_standing_hours INTEGER,
  average_sleep_hours DECIMAL(3,1),
  sleep_quality INTEGER CHECK (sleep_quality >= 1 AND sleep_quality <= 10),
  stress_level INTEGER CHECK (stress_level >= 1 AND stress_level <= 10),
  smoking_habit smoking_habit,
  alcohol_consumption alcohol_consumption,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create medical history table
CREATE TABLE IF NOT EXISTS user_medical (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  blood_group blood_group,
  chronic_illnesses TEXT[],
  other_conditions TEXT,
  past_surgeries TEXT,
  current_medications TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pain assessment table
CREATE TABLE IF NOT EXISTS user_pain (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  pain_areas TEXT[],
  pain_severity INTEGER CHECK (pain_severity >= 0 AND pain_severity <= 10),
  pain_types pain_type[],
  pain_triggers TEXT[],
  pain_duration pain_duration,
  affected_side affected_side,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create wellness goals table
CREATE TABLE IF NOT EXISTS user_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  wellness_goals TEXT[],
  session_length INTEGER,
  practice_days TEXT[],
  skill_level skill_level,
  available_equipment TEXT[],
  language_preference TEXT DEFAULT 'english',
  preferred_time_slot TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE user_lifestyle ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_medical ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_pain ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_goals ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_lifestyle
CREATE POLICY "Users can view their own lifestyle data"
  ON user_lifestyle FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own lifestyle data"
  ON user_lifestyle FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lifestyle data"
  ON user_lifestyle FOR UPDATE
  USING (auth.uid() = user_id);

-- Create RLS policies for user_medical
CREATE POLICY "Users can view their own medical data"
  ON user_medical FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own medical data"
  ON user_medical FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own medical data"
  ON user_medical FOR UPDATE
  USING (auth.uid() = user_id);

-- Create RLS policies for user_pain
CREATE POLICY "Users can view their own pain data"
  ON user_pain FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own pain data"
  ON user_pain FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pain data"
  ON user_pain FOR UPDATE
  USING (auth.uid() = user_id);

-- Create RLS policies for user_goals
CREATE POLICY "Users can view their own goals"
  ON user_goals FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own goals"
  ON user_goals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals"
  ON user_goals FOR UPDATE
  USING (auth.uid() = user_id);

-- Create updated_at trigger for all tables
CREATE TRIGGER update_user_lifestyle_updated_at
  BEFORE UPDATE ON user_lifestyle
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER update_user_medical_updated_at
  BEFORE UPDATE ON user_medical
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER update_user_pain_updated_at
  BEFORE UPDATE ON user_pain
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER update_user_goals_updated_at
  BEFORE UPDATE ON user_goals
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();