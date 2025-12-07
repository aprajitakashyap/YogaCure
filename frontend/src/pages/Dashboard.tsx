import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Activity,
  Heart,
  Target,
  Plus,
  Calendar,
  TrendingUp,
  Settings,
  LogOut,
  Users,
  Shield
} from "lucide-react";
import { useBackendAuth } from "@/hooks/useBackendAuth";
import { profileAPI, routineAPI, subscriptionAPI } from "@/services/api";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import DailyQuote from "@/components/DailyQuote";

interface Profile {
  age?: number;
  gender?: string;
  height_cm?: number;
  weight_kg?: number;
  occupation?: string;
}

interface HealthData {
  lifestyle?: {
    activityLevel?: string;
    exerciseFrequency?: string;
    sleepHours?: number;
    stressLevel?: string;
  };
  pain?: {
    areas?: string[];
    intensity?: string;
    frequency?: string;
  };
  goals?: {
    primary?: string[];
    secondary?: string[];
  };
}

interface Routine {
  _id: string;
  title: string;
  description?: string;
  category?: string;
  purpose?: string;
  recommendedFor?: string[];
  difficulty: string;
  duration?: number;
  isActive: boolean;
  targetAreas?: string[];
  exercises?: any[];
}

const Dashboard = () => {
  const { user, signOut } = useBackendAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [healthData, setHealthData] = useState<HealthData | null>(null);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [profileData, healthDataRes, routinesData, subscriptionData] = await Promise.all([
        profileAPI.getProfile().catch(() => null),
        profileAPI.getHealthData().catch(() => null),
        routineAPI.getRoutines(true).catch(() => []),
        subscriptionAPI.getSubscription().catch(() => null)
      ]);

      setProfile(profileData);
      setHealthData(healthDataRes);
      setRoutines(routinesData || []);
      setSubscription(subscriptionData?.subscription || null);
    } catch (error: any) {
      toast.error("Failed to load dashboard data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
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
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => navigate("/dashboard")}
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 transition-transform group-hover:scale-105">
              <Heart className="h-6 w-6 text-white fill-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              YogaCure
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={() => navigate("/routines")}
              className="rounded-lg hover:bg-slate-100"
            >
              My Routines
            </Button>

            <Button
              variant="ghost"
              onClick={() => navigate("/profile")}
              className="rounded-lg hover:bg-slate-100"
            >
              <Settings className="h-4 w-4 mr-2" />
              Profile
            </Button>
            {user?.role !== 'trainer' && user?.role !== 'admin' && (
              <Button
                variant="ghost"
                onClick={() => navigate("/subscription")}
                className="rounded-lg hover:bg-slate-100"
              >
                <Shield className="h-4 w-4 mr-2" />
                Subscription
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="rounded-lg hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-3">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3">
                Welcome back, <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">{user?.name?.split(' ')[0] || 'User'}</span>! 👋
              </h1>
              <p className="text-lg text-slate-600 max-w-2xl">
                Here's your wellness overview and personalized routines. Take a deep breath and continue your journey. 🧘
              </p>
            </div>
            {user?.role !== 'trainer' && user?.role !== 'admin' && (
              subscription && subscription.plan !== 'free' && subscription.status === 'active' ? (
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 text-sm self-start md:self-center">
                  <Shield className="h-4 w-4 mr-2" />
                  Premium Member
                </Badge>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => navigate("/subscription")}
                  className="border-purple-300 text-purple-700 hover:bg-purple-50 self-start md:self-center"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Upgrade to Premium
                </Button>
              )
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Profile Summary Card */}
          <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Profile</h3>
                  <p className="text-sm text-slate-500">Basic Information</p>
                </div>
              </div>
              <div className="space-y-3 mb-6">
                {profile?.age && (
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Age</span>
                    <span className="font-semibold text-slate-900">{profile.age} years</span>
                  </div>
                )}
                {profile?.gender && (
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Gender</span>
                    <span className="font-semibold text-slate-900 capitalize">{profile.gender}</span>
                  </div>
                )}
                {profile?.height_cm && (
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Height</span>
                    <span className="font-semibold text-slate-900">{profile.height_cm} cm</span>
                  </div>
                )}
                {profile?.weight_kg && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-slate-600">Weight</span>
                    <span className="font-semibold text-slate-900">{profile.weight_kg} kg</span>
                  </div>
                )}
                {!profile && (
                  <p className="text-sm text-slate-500 text-center py-4">Complete your profile</p>
                )}
              </div>
              <Button
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20"
                onClick={() => navigate("/profile")}
              >
                Edit Profile
              </Button>
            </div>
          </Card>

          {/* Health Overview Card */}
          <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Health Status</h3>
                  <p className="text-sm text-slate-500">Current Status</p>
                </div>
              </div>
              <div className="space-y-3 mb-6">
                {healthData?.lifestyle?.activityLevel && (
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Activity</span>
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 capitalize">
                      {healthData.lifestyle.activityLevel}
                    </Badge>
                  </div>
                )}
                {healthData?.pain?.intensity && healthData.pain.intensity !== 'none' && (
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-600">Pain Level</span>
                    <Badge className={healthData.pain.intensity === 'severe' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-amber-100 text-amber-700 border-amber-200'}>
                      {healthData.pain.intensity}
                    </Badge>
                  </div>
                )}
                {healthData?.lifestyle?.stressLevel && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-slate-600">Stress</span>
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200 capitalize">
                      {healthData.lifestyle.stressLevel}
                    </Badge>
                  </div>
                )}
                {!healthData && (
                  <p className="text-sm text-slate-500 text-center py-4">Complete onboarding</p>
                )}
              </div>
              <Button
                className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white shadow-lg shadow-orange-500/20"
                onClick={() => navigate("/health")}
              >
                Edit Health Data
              </Button>
            </div>
          </Card>

          {/* Goals Card */}
          <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
                    <Target className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Goals</h3>
                    <p className="text-sm text-slate-500">Your Objectives</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/health")}
                  className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              </div>
              <div className="space-y-3">
                {healthData?.goals?.primary && healthData.goals.primary.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {healthData.goals.primary.map((goal, idx) => (
                        <Badge key={idx} className="bg-purple-100 text-purple-700 border-purple-200">{goal}</Badge>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-slate-500 mb-3">No goals set yet</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate("/health")}
                      className="text-purple-600 border-purple-200 hover:bg-purple-50"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Goals
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Daily Quote Section */}
        <div className="mb-8">
          <DailyQuote />
        </div>

        {/* Routines Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">My Routines</h2>
              <p className="text-slate-600">
                Your personalized yoga and exercise routines
              </p>
            </div>
            <Button
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20"
              onClick={() => navigate("/routines/new")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Routine
            </Button>
          </div>

          {routines.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {routines.slice(0, 6).map((routine) => (
                <Card
                  key={routine._id}
                  className="bg-white border border-slate-200 shadow-sm hover:shadow-lg hover:border-emerald-300 cursor-pointer transition-all group"
                  onClick={() => navigate(`/routines/${routine._id}`)}
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-lg text-slate-900 group-hover:text-emerald-600 transition-colors">{routine.title}</h3>
                      <Badge className={routine.isActive ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}>
                        {routine.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    {routine.category && (
                      <Badge className="bg-purple-100 text-purple-700 border-purple-200 mb-2">
                        {routine.category}
                      </Badge>
                    )}
                    {routine.purpose && (
                      <p className="text-sm text-emerald-700 mb-3 font-medium">
                        {routine.purpose}
                      </p>
                    )}
                    {routine.description && (
                      <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                        {routine.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-3">
                      {routine.difficulty && (
                        <div className="flex items-center gap-1.5">
                          <TrendingUp className="h-4 w-4" />
                          <span className="capitalize font-medium">{routine.difficulty}</span>
                        </div>
                      )}
                      {routine.duration && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          <span className="font-medium">{routine.duration} min</span>
                        </div>
                      )}
                    </div>
                    {routine.targetAreas && routine.targetAreas.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {routine.targetAreas.slice(0, 3).map((area, idx) => (
                          <Badge key={idx} className="bg-slate-100 text-slate-700 border-slate-200 text-xs">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="bg-white border border-slate-200 shadow-sm">
              <div className="p-12 text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                  <Target className="h-10 w-10 text-emerald-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No Routines Yet</h3>
                <p className="text-slate-600 mb-6 max-w-md mx-auto">
                  Create your first personalized routine to get started on your wellness journey
                </p>
                <Button
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20"
                  onClick={() => navigate("/routines/new")}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Routine
                </Button>
              </div>
            </Card>
          )}

          {routines.length > 6 && (
            <div className="mt-6 text-center">
              <Button
                variant="outline"
                className="border-slate-300 hover:bg-slate-50"
                onClick={() => navigate("/routines")}
              >
                View All Routines ({routines.length})
              </Button>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <Card className="bg-white border border-slate-200 shadow-sm">
          <div className="p-6">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Quick Actions</h3>
            <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-3">
              <Button
                variant="outline"
                className="h-auto py-5 flex flex-col items-center gap-2 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all rounded-lg"
                onClick={() => navigate("/routines/generate")}
              >
                <Target className="h-6 w-6 text-emerald-600" />
                <span className="font-medium text-sm">Generate Routine</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-5 flex flex-col items-center gap-2 border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-all rounded-lg"
                onClick={() => navigate("/profile")}
              >
                <Settings className="h-6 w-6 text-blue-600" />
                <span className="font-medium text-sm">Edit Profile</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-5 flex flex-col items-center gap-2 border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-all rounded-lg"
                onClick={() => navigate("/progress")}
              >
                <TrendingUp className="h-6 w-6 text-purple-600" />
                <span className="font-medium text-sm">View Progress</span>
              </Button>

              {user?.role !== 'trainer' && user?.role !== 'admin' && (
                <Button
                  variant="outline"
                  className="h-auto py-5 flex flex-col items-center gap-2 border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-all rounded-lg"
                  onClick={() => navigate("/subscription")}
                >
                  <Shield className="h-6 w-6 text-purple-600" />
                  <span className="font-medium text-sm">Subscription</span>
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

