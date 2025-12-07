import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Activity, Search, Eye } from "lucide-react";
import TrainerLayout from "@/components/TrainerLayout";
import { trainerAPI } from "@/services/api";
import { toast } from "sonner";
import { format } from "date-fns";

interface ProgressEntry {
  _id: string;
  routine?: {
    _id: string;
    title: string;
  };
  date: string;
  completed: boolean;
  painLevel?: number;
  notes?: string;
  duration?: number;
  exercisesCompleted?: number;
  user?: {
    _id: string;
    name: string;
    email: string;
  };
}

const TrainerProgress = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<Array<{ _id: string; name: string; email: string }>>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (selectedUserId) {
      loadProgress();
    }
  }, [selectedUserId]);

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const data = await trainerAPI.getUsers(1, 100);
      setUsers(data.users || []);
    } catch (error: any) {
      toast.error("Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadProgress = async () => {
    if (!selectedUserId) return;

    try {
      setLoading(true);
      const [progressData, statsData] = await Promise.all([
        trainerAPI.getUserProgress(selectedUserId),
        trainerAPI.getUserProgressStats(selectedUserId),
      ]);
      setProgress(progressData || []);
      setStats(statsData);
    } catch (error: any) {
      toast.error("Failed to load progress");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const selectedUser = users.find((u) => u._id === selectedUserId);

  return (
    <TrainerLayout>
      <div>
        <h1 className="text-3xl font-bold mb-6">Progress Tracking</h1>

        <Card className="p-6 mb-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Select Client</label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a client to view progress" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {selectedUserId && selectedUser && (
          <>
            {stats && (
              <div className="grid md:grid-cols-4 gap-6 mb-6">
                <Card className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Activity className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold">Total Sessions</h3>
                  </div>
                  <p className="text-3xl font-bold">{stats.totalSessions}</p>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Activity className="h-5 w-5 text-green-600" />
                    <h3 className="font-semibold">Completed</h3>
                  </div>
                  <p className="text-3xl font-bold">{stats.completedSessions}</p>
                  <p className="text-sm text-slate-500 mt-1">
                    {stats.completionRate}% completion rate
                  </p>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Activity className="h-5 w-5 text-purple-600" />
                    <h3 className="font-semibold">Total Duration</h3>
                  </div>
                  <p className="text-3xl font-bold">
                    {Math.round((stats.totalDuration || 0) / 60)}h
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    {stats.totalDuration || 0} minutes
                  </p>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Activity className="h-5 w-5 text-orange-600" />
                    <h3 className="font-semibold">Avg Pain Level</h3>
                  </div>
                  <p className="text-3xl font-bold">
                    {stats.avgPainLevel ? stats.avgPainLevel.toFixed(1) : "N/A"}
                  </p>
                  {stats.avgPainLevel && (
                    <p className="text-sm text-slate-500 mt-1">out of 10</p>
                  )}
                </Card>
              </div>
            )}

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Progress Entries for {selectedUser.name}</h2>
                <Button
                  variant="outline"
                  onClick={() => navigate(`/trainer/users/${selectedUserId}`)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Client Details
                </Button>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
              ) : progress.length > 0 ? (
                <div className="space-y-4">
                  {progress.map((entry) => (
                    <Card key={entry._id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold">
                              {entry.routine?.title || "General Session"}
                            </h3>
                            <Badge variant={entry.completed ? "default" : "secondary"}>
                              {entry.completed ? "Completed" : "Incomplete"}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-500 mb-2">
                            {format(new Date(entry.date), "MMM dd, yyyy 'at' h:mm a")}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            {entry.duration && (
                              <span>Duration: {entry.duration} min</span>
                            )}
                            {entry.painLevel !== undefined && (
                              <span>Pain Level: {entry.painLevel}/10</span>
                            )}
                            {entry.exercisesCompleted !== undefined && (
                              <span>Exercises: {entry.exercisesCompleted}</span>
                            )}
                          </div>
                          {entry.notes && (
                            <p className="text-sm text-slate-600 mt-2 p-2 bg-slate-50 rounded">
                              {entry.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Activity className="h-16 w-16 mx-auto mb-4 text-slate-400" />
                  <p className="text-slate-500">No progress entries found for this client</p>
                </div>
              )}
            </Card>
          </>
        )}

        {!selectedUserId && (
          <Card className="p-12 text-center">
            <Activity className="h-16 w-16 mx-auto mb-4 text-slate-400" />
            <h3 className="text-xl font-semibold mb-2">Select a Client</h3>
            <p className="text-slate-500">Choose a client from the dropdown above to view their progress</p>
          </Card>
        )}
      </div>
    </TrainerLayout>
  );
};

export default TrainerProgress;

