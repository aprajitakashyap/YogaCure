import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Activity,
  Target,
  TrendingUp,
} from "lucide-react";
import TrainerLayout from "@/components/TrainerLayout";
import { trainerAPI } from "@/services/api";
import { toast } from "sonner";

interface Stats {
  totalUsers: number;
  totalRoutines: number;
  totalProgress: number;
  usersWithOnboarding: number;
  activeRoutines: number;
  completionRate: string;
}

const TrainerDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await trainerAPI.getStats();
      setStats(data);
    } catch (error: any) {
      toast.error("Failed to load dashboard stats");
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

  return (
    <TrainerLayout>
      <div>
        <h1 className="text-3xl font-bold mb-6">Trainer Dashboard</h1>

        {/* Stats Cards */}
        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-slate-700">Total Clients</h3>
              </div>
              <p className="text-3xl font-bold text-blue-600">{stats.totalUsers}</p>
              <p className="text-sm text-slate-500 mt-1">
                {stats.usersWithOnboarding} completed onboarding
              </p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <div className="flex items-center gap-3 mb-2">
                <Target className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-slate-700">Total Routines</h3>
              </div>
              <p className="text-3xl font-bold text-green-600">{stats.totalRoutines}</p>
              <p className="text-sm text-slate-500 mt-1">
                {stats.activeRoutines} active routines
              </p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold text-slate-700">Progress Sessions</h3>
              </div>
              <p className="text-3xl font-bold text-purple-600">{stats.totalProgress}</p>
              <p className="text-sm text-slate-500 mt-1">Total logged sessions</p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="h-5 w-5 text-orange-600" />
                <h3 className="font-semibold text-slate-700">Completion Rate</h3>
              </div>
              <p className="text-3xl font-bold text-orange-600">{stats.completionRate}%</p>
              <p className="text-sm text-slate-500 mt-1">
                {stats.usersWithOnboarding} / {stats.totalUsers} clients
              </p>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/users")}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">View Clients</h3>
                <p className="text-sm text-slate-500">Manage your clients</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/routines")}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                <Target className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Manage Routines</h3>
                <p className="text-sm text-slate-500">Create and edit routines</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/progress")}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Track Progress</h3>
                <p className="text-sm text-slate-500">Monitor client progress</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </TrainerLayout>
  );
};

export default TrainerDashboard;

