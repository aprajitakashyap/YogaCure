import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, User, Calendar, Target, Activity, Plus } from "lucide-react";
import TrainerLayout from "@/components/TrainerLayout";
import { trainerAPI } from "@/services/api";
import { toast } from "sonner";
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface UserDetails {
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
    onboardingCompleted: boolean;
    createdAt: string;
  };
  profile?: {
    age?: number;
    gender?: string;
    height_cm?: number;
    weight_kg?: number;
    occupation?: string;
  };
  healthData?: {
    lifestyle?: any;
    medical?: any;
    pain?: any;
    goals?: any;
  };
  routines: number;
  progress: number;
  recentRoutines?: any[];
  recentProgress?: any[];
}

const TrainerUserDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadUserDetails();
    }
  }, [id]);

  const loadUserDetails = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const data = await trainerAPI.getUserDetails(id);
      setUserDetails(data);
    } catch (error: any) {
      toast.error("Failed to load user details");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <TrainerLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </TrainerLayout>
    );
  }

  if (!userDetails) {
    return (
      <TrainerLayout>
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">User not found</p>
          <Button onClick={() => navigate("/users")}>Back to Clients</Button>
        </Card>
      </TrainerLayout>
    );
  }

  return (
    <TrainerLayout>
      <div>
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => navigate("/users")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Clients
          </Button>
        </div>
        <h1 className="text-3xl font-bold mb-6">Client Details</h1>

        <div className="grid md:grid-cols-4 gap-6 mb-6">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <User className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold">Client Info</h3>
            </div>
            <p className="text-2xl font-bold">{userDetails.user.name}</p>
            <p className="text-sm text-slate-500">{userDetails.user.email}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Target className="h-5 w-5 text-green-600" />
              <h3 className="font-semibold">Routines</h3>
            </div>
            <p className="text-3xl font-bold">{userDetails.routines}</p>
            <p className="text-sm text-slate-500">Total routines</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="h-5 w-5 text-purple-600" />
              <h3 className="font-semibold">Progress</h3>
            </div>
            <p className="text-3xl font-bold">{userDetails.progress}</p>
            <p className="text-sm text-slate-500">Total sessions</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="h-5 w-5 text-orange-600" />
              <h3 className="font-semibold">Joined</h3>
            </div>
            <p className="text-lg font-bold">
              {format(new Date(userDetails.user.createdAt), "MMM dd, yyyy")}
            </p>
            <Badge variant={userDetails.user.onboardingCompleted ? "default" : "outline"} className="mt-2">
              {userDetails.user.onboardingCompleted ? "Onboarded" : "Pending"}
            </Badge>
          </Card>
        </div>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="routines">Routines</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Basic Information</h2>
              {userDetails.profile ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {userDetails.profile.age && (
                    <div>
                      <p className="text-sm text-slate-500">Age</p>
                      <p className="font-semibold">{userDetails.profile.age} years</p>
                    </div>
                  )}
                  {userDetails.profile.gender && (
                    <div>
                      <p className="text-sm text-slate-500">Gender</p>
                      <p className="font-semibold capitalize">{userDetails.profile.gender}</p>
                    </div>
                  )}
                  {userDetails.profile.height_cm && (
                    <div>
                      <p className="text-sm text-slate-500">Height</p>
                      <p className="font-semibold">{userDetails.profile.height_cm} cm</p>
                    </div>
                  )}
                  {userDetails.profile.weight_kg && (
                    <div>
                      <p className="text-sm text-slate-500">Weight</p>
                      <p className="font-semibold">{userDetails.profile.weight_kg} kg</p>
                    </div>
                  )}
                  {userDetails.profile.occupation && (
                    <div>
                      <p className="text-sm text-slate-500">Occupation</p>
                      <p className="font-semibold">{userDetails.profile.occupation}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-slate-500">No profile information available</p>
              )}
            </Card>

            {userDetails.healthData && (
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Health Data</h2>
                {userDetails.healthData.goals?.primary && userDetails.healthData.goals.primary.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-slate-500 mb-2">Goals</p>
                    <div className="flex flex-wrap gap-2">
                      {userDetails.healthData.goals.primary.map((goal: string, idx: number) => (
                        <Badge key={idx}>{goal}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {userDetails.healthData.lifestyle?.activityLevel && (
                  <div>
                    <p className="text-sm text-slate-500">Activity Level</p>
                    <p className="font-semibold capitalize">{userDetails.healthData.lifestyle.activityLevel}</p>
                  </div>
                )}
              </Card>
            )}
          </TabsContent>

          <TabsContent value="routines" className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Routines</h2>
              <Button
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                onClick={() => navigate(`/trainer/routines/new?userId=${id}`)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Routine
              </Button>
            </div>
            {userDetails.recentRoutines && userDetails.recentRoutines.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {userDetails.recentRoutines.map((routine: any) => (
                  <Card key={routine._id} className="p-4">
                    <h3 className="font-semibold mb-2">{routine.title}</h3>
                    {routine.description && (
                      <p className="text-sm text-slate-500 mb-2">{routine.description}</p>
                    )}
                    <div className="flex items-center gap-2">
                      {routine.difficulty && (
                        <Badge variant="outline" className="capitalize">{routine.difficulty}</Badge>
                      )}
                      {routine.duration && (
                        <span className="text-sm text-slate-500">{routine.duration} min</span>
                      )}
                      <Badge variant={routine.isActive ? "default" : "secondary"}>
                        {routine.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-slate-500">No routines found for this client</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="progress" className="space-y-4">
            <h2 className="text-xl font-bold">Recent Progress</h2>
            {userDetails.recentProgress && userDetails.recentProgress.length > 0 ? (
              <div className="space-y-4">
                {userDetails.recentProgress.map((progress: any) => (
                  <Card key={progress._id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">
                          {progress.routine?.title || "General Session"}
                        </p>
                        <p className="text-sm text-slate-500">
                          {format(new Date(progress.date), "MMM dd, yyyy")}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        {progress.completed && (
                          <Badge variant="default">Completed</Badge>
                        )}
                        {progress.duration && (
                          <span className="text-sm text-slate-500">{progress.duration} min</span>
                        )}
                        {progress.painLevel !== undefined && (
                          <span className="text-sm text-slate-500">Pain: {progress.painLevel}/10</span>
                        )}
                      </div>
                    </div>
                    {progress.notes && (
                      <p className="text-sm text-slate-600 mt-2">{progress.notes}</p>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-slate-500">No progress entries found for this client</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </TrainerLayout>
  );
};

export default TrainerUserDetails;

