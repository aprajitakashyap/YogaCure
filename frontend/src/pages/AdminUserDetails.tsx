import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, User, Calendar, Target, Activity } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { adminAPI } from "@/services/api";
import { toast } from "sonner";
import { format } from "date-fns";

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
}

const AdminUserDetails = () => {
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
      const data = await adminAPI.getUserDetails(id);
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
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!userDetails) {
    return (
      <AdminLayout>
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">User not found</p>
          <Button onClick={() => navigate("/dashboard")}>Back to Admin Dashboard</Button>
        </Card>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <h1 className="text-4xl font-bold mb-8">User Details</h1>

        {/* User Info */}
        <Card className="p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <User className="h-6 w-6 text-primary" />
              <div>
                <h2 className="text-2xl font-semibold">{userDetails.user.name}</h2>
                <p className="text-muted-foreground">{userDetails.user.email}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge variant={userDetails.user.role === "admin" ? "default" : "secondary"}>
                {userDetails.user.role}
              </Badge>
              <Badge variant={userDetails.user.onboardingCompleted ? "default" : "outline"}>
                {userDetails.user.onboardingCompleted ? "Onboarded" : "Pending"}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              Joined {format(new Date(userDetails.user.createdAt), "MMMM d, yyyy")}
            </span>
          </div>
        </Card>

        {/* Profile Info */}
        {userDetails.profile && (
          <Card className="p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4">Profile Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {userDetails.profile.age && (
                <div>
                  <p className="text-sm text-muted-foreground">Age</p>
                  <p className="font-medium">{userDetails.profile.age} years</p>
                </div>
              )}
              {userDetails.profile.gender && (
                <div>
                  <p className="text-sm text-muted-foreground">Gender</p>
                  <p className="font-medium capitalize">{userDetails.profile.gender}</p>
                </div>
              )}
              {userDetails.profile.height_cm && (
                <div>
                  <p className="text-sm text-muted-foreground">Height</p>
                  <p className="font-medium">{userDetails.profile.height_cm} cm</p>
                </div>
              )}
              {userDetails.profile.weight_kg && (
                <div>
                  <p className="text-sm text-muted-foreground">Weight</p>
                  <p className="font-medium">{userDetails.profile.weight_kg} kg</p>
                </div>
              )}
              {userDetails.profile.occupation && (
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground">Occupation</p>
                  <p className="font-medium">{userDetails.profile.occupation}</p>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Health Data */}
        {userDetails.healthData && (
          <Card className="p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4">Health Data</h3>
            {userDetails.healthData.lifestyle && (
              <div className="mb-4">
                <h4 className="font-medium mb-2">Lifestyle</h4>
                <pre className="text-sm bg-muted p-3 rounded overflow-auto">
                  {JSON.stringify(userDetails.healthData.lifestyle, null, 2)}
                </pre>
              </div>
            )}
            {userDetails.healthData.medical && (
              <div className="mb-4">
                <h4 className="font-medium mb-2">Medical</h4>
                <pre className="text-sm bg-muted p-3 rounded overflow-auto">
                  {JSON.stringify(userDetails.healthData.medical, null, 2)}
                </pre>
              </div>
            )}
            {userDetails.healthData.pain && (
              <div className="mb-4">
                <h4 className="font-medium mb-2">Pain</h4>
                <pre className="text-sm bg-muted p-3 rounded overflow-auto">
                  {JSON.stringify(userDetails.healthData.pain, null, 2)}
                </pre>
              </div>
            )}
            {userDetails.healthData.goals && (
              <div>
                <h4 className="font-medium mb-2">Goals</h4>
                <pre className="text-sm bg-muted p-3 rounded overflow-auto">
                  {JSON.stringify(userDetails.healthData.goals, null, 2)}
                </pre>
              </div>
            )}
          </Card>
        )}

        {/* Activity Stats */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Target className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Routines</h3>
            </div>
            <p className="text-3xl font-bold">{userDetails.routines}</p>
            <p className="text-sm text-muted-foreground mt-1">Total routines created</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Progress Entries</h3>
            </div>
            <p className="text-3xl font-bold">{userDetails.progress}</p>
            <p className="text-sm text-muted-foreground mt-1">Total progress logged</p>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminUserDetails;

