import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, Heart } from "lucide-react";
import Navbar from "@/components/Navbar";
import { profileAPI } from "@/services/api";
import { toast } from "sonner";

const Profile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Profile state
  const [age, setAge] = useState<number | undefined>(undefined);
  const [gender, setGender] = useState<string>("");
  const [height_cm, setHeight_cm] = useState<number | undefined>(undefined);
  const [weight_kg, setWeight_kg] = useState<number | undefined>(undefined);
  const [occupation, setOccupation] = useState("");

  // Health data state
  const [activityLevel, setActivityLevel] = useState("");
  const [exerciseFrequency, setExerciseFrequency] = useState("");
  const [sleepHours, setSleepHours] = useState<number | undefined>(undefined);
  const [stressLevel, setStressLevel] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const [profileData, healthData] = await Promise.all([
        profileAPI.getProfile().catch(() => null),
        profileAPI.getHealthData().catch(() => null),
      ]);

      if (profileData) {
        setAge(profileData.age);
        setGender(profileData.gender || "");
        setHeight_cm(profileData.height_cm);
        setWeight_kg(profileData.weight_kg);
        setOccupation(profileData.occupation || "");
      }

      if (healthData?.lifestyle) {
        setActivityLevel(healthData.lifestyle.activityLevel || "");
        setExerciseFrequency(healthData.lifestyle.exerciseFrequency || "");
        setSleepHours(healthData.lifestyle.sleepHours);
        setStressLevel(healthData.lifestyle.stressLevel || "");
      }
    } catch (error: any) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      await profileAPI.updateProfile({
        age: age ? Number(age) : undefined,
        gender: gender || undefined,
        height_cm: height_cm ? Number(height_cm) : undefined,
        weight_kg: weight_kg ? Number(weight_kg) : undefined,
        occupation: occupation || undefined,
      });
      toast.success("Profile updated successfully");
    } catch (error: any) {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLifestyle = async () => {
    try {
      setSaving(true);
      await profileAPI.updateHealthData({
        lifestyle: {
          activityLevel: activityLevel || undefined,
          exerciseFrequency: exerciseFrequency || undefined,
          sleepHours: sleepHours ? Number(sleepHours) : undefined,
          stressLevel: stressLevel || undefined,
        },
      });
      toast.success("Lifestyle data updated successfully");
    } catch (error: any) {
      toast.error("Failed to update lifestyle data");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <Navbar showDashboard={true} showProfile={false} />
      <div className="container mx-auto px-6 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6 rounded-lg hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <Card className="bg-white border border-slate-200 shadow-sm">
          <div className="p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Heart className="h-6 w-6 text-white fill-white" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900">Edit Profile</h1>
            </div>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 bg-slate-100">
              <TabsTrigger value="basic" className="data-[state=active]:bg-white data-[state=active]:text-emerald-600">Basic Information</TabsTrigger>
              <TabsTrigger value="lifestyle" className="data-[state=active]:bg-white data-[state=active]:text-emerald-600">Lifestyle & Habits</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="age" className="text-slate-700 font-medium">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    min="1"
                    max="120"
                    value={age || ""}
                    onChange={(e) => setAge(e.target.value ? Number(e.target.value) : undefined)}
                    className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender" className="text-slate-700 font-medium">Gender</Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="height" className="text-slate-700 font-medium">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    min="50"
                    max="300"
                    value={height_cm || ""}
                    onChange={(e) =>
                      setHeight_cm(e.target.value ? Number(e.target.value) : undefined)
                    }
                    className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight" className="text-slate-700 font-medium">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    min="10"
                    max="500"
                    value={weight_kg || ""}
                    onChange={(e) =>
                      setWeight_kg(e.target.value ? Number(e.target.value) : undefined)
                    }
                    className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="occupation" className="text-slate-700 font-medium">Occupation</Label>
                <Input
                  id="occupation"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g., Software Developer"
                  className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <Button 
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20"
                onClick={handleSaveProfile} 
                disabled={saving}
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save Profile"}
              </Button>
            </TabsContent>

            <TabsContent value="lifestyle" className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="activityLevel" className="text-slate-700 font-medium">Activity Level</Label>
                <Select value={activityLevel} onValueChange={setActivityLevel}>
                  <SelectTrigger className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500">
                    <SelectValue placeholder="Select activity level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedentary">Sedentary</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="very-active">Very Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="exerciseFrequency" className="text-slate-700 font-medium">Exercise Frequency</Label>
                <Select value={exerciseFrequency} onValueChange={setExerciseFrequency}>
                  <SelectTrigger className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="rarely">Rarely</SelectItem>
                    <SelectItem value="1-2/week">1-2 times per week</SelectItem>
                    <SelectItem value="3-4/week">3-4 times per week</SelectItem>
                    <SelectItem value="5+/week">5+ times per week</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sleepHours" className="text-slate-700 font-medium">Sleep Hours (per night)</Label>
                <Input
                  id="sleepHours"
                  type="number"
                  min="0"
                  max="24"
                  value={sleepHours || ""}
                  onChange={(e) =>
                    setSleepHours(e.target.value ? Number(e.target.value) : undefined)
                  }
                  className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stressLevel" className="text-slate-700 font-medium">Stress Level</Label>
                <Select value={stressLevel} onValueChange={setStressLevel}>
                  <SelectTrigger className="border-slate-300 focus:border-emerald-500 focus:ring-emerald-500">
                    <SelectValue placeholder="Select stress level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="very-high">Very High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20"
                onClick={handleSaveLifestyle} 
                disabled={saving}
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save Lifestyle Data"}
              </Button>
            </TabsContent>
          </Tabs>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;

