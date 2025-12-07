import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { BackButton } from "@/components/BackButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Calendar, TrendingUp, Activity, Heart, Plus, Edit, Trash2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { progressAPI, routineAPI, Progress as ProgressType, ProgressStats } from "@/services/api";
import { toast } from "sonner";
import { format, subDays, parseISO } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area
} from "recharts";

const Progress = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<ProgressType[]>([]);
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [daysFilter, setDaysFilter] = useState(30);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [entryToEdit, setEntryToEdit] = useState<ProgressType | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);
  const [routines, setRoutines] = useState<Array<{ _id: string; title: string }>>([]);

  // Edit form state
  const [editDate, setEditDate] = useState("");
  const [editCompleted, setEditCompleted] = useState(true);
  const [editPainLevel, setEditPainLevel] = useState<number | undefined>(undefined);
  const [editNotes, setEditNotes] = useState("");
  const [editDuration, setEditDuration] = useState<number | undefined>(undefined);
  const [editExercisesCompleted, setEditExercisesCompleted] = useState<number | undefined>(undefined);
  const [editRoutineId, setEditRoutineId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProgress();
    loadRoutines();
  }, [daysFilter]);

  const loadRoutines = async () => {
    try {
      const data = await routineAPI.getRoutines(true);
      setRoutines(data || []);
    } catch (error) {
      console.error("Failed to load routines");
    }
  };

  const loadProgress = async () => {
    try {
      setLoading(true);
      const startDate = format(subDays(new Date(), daysFilter), 'yyyy-MM-dd');
      const [progressData, statsData] = await Promise.all([
        progressAPI.getProgress(undefined, startDate),
        progressAPI.getStats(startDate),
      ]);

      // Sort progress by date ascending for charts
      const safeProgress = Array.isArray(progressData) ? progressData : [];
      const sortedProgress = [...safeProgress].sort((a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      setProgress(sortedProgress);
      setStats(statsData);
    } catch (error: any) {
      toast.error("Failed to load progress");
      console.error(error);
      setProgress([]);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const openEditDialog = (entry: ProgressType) => {
    setEntryToEdit(entry);
    setEditDate(entry.date.split('T')[0]);
    setEditCompleted(entry.completed);
    setEditPainLevel(entry.painLevel);
    setEditNotes(entry.notes || "");
    setEditDuration(entry.duration);
    setEditExercisesCompleted(entry.exercisesCompleted);

    const routineId = typeof entry.routine === 'object' && entry.routine !== null
      ? entry.routine._id
      : (entry.routine as string);
    setEditRoutineId(routineId || "");

    setEditDialogOpen(true);
  };

  const handleEdit = async () => {
    if (!entryToEdit) return;

    try {
      setSaving(true);
      await progressAPI.updateProgress(entryToEdit._id, {
        date: editDate,
        completed: editCompleted,
        painLevel: editPainLevel !== undefined ? Number(editPainLevel) : undefined,
        notes: editNotes.trim() || undefined,
        duration: editDuration ? Number(editDuration) : undefined,
        exercisesCompleted: editExercisesCompleted ? Number(editExercisesCompleted) : undefined,
      });
      toast.success("Progress updated successfully");
      setEditDialogOpen(false);
      setEntryToEdit(null);
      loadProgress();
    } catch (error: any) {
      toast.error(error.message || "Failed to update progress");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!entryToDelete) return;

    try {
      await progressAPI.deleteProgress(entryToDelete);
      toast.success("Progress entry deleted successfully");
      setDeleteDialogOpen(false);
      setEntryToDelete(null);
      loadProgress();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete progress");
    }
  };

  // Prepare chart data
  const chartData = progress.map(entry => ({
    date: format(parseISO(entry.date), 'MMM d'),
    painLevel: entry.painLevel || 0,
    duration: entry.duration || 0,
    completed: entry.completed ? 1 : 0
  }));

  // Destructure stats with defaults
  const {
    totalSessions = 0,
    totalDuration = 0,
    avgPain = null,
    routinesCompleted = 0,
  } = stats || {};

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen wellness-pattern">
      <Navbar showDashboard={true} />
      <div className="container mx-auto px-4 py-12">
        <BackButton />
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-5xl font-bold mb-3 text-white">Progress Tracking</h1>
            <p className="text-lg text-muted-foreground">
              Monitor your wellness journey and track improvements
            </p>
          </div>
          <Button className="btn-wellness" onClick={() => navigate("/progress/new")}>
            <Plus className="h-4 w-4 mr-2" />
            Log Progress
          </Button>
        </div>

        {/* Filter */}
        <Card className="p-4 mb-8 bg-white/50 backdrop-blur-sm">
          <div className="flex gap-2">
            {[7, 30, 90].map((days) => (
              <Button
                key={days}
                variant={daysFilter === days ? "default" : "outline"}
                onClick={() => setDaysFilter(days)}
                className={daysFilter === days ? "bg-primary text-primary-foreground" : ""}
              >
                Last {days} days
              </Button>
            ))}
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-10">
          <Card className="card-wellness p-6">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Total Sessions</h3>
            </div>
            <p className="text-3xl font-bold">{totalSessions}</p>
          </Card>

          <Card className="card-wellness p-6">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Total Duration</h3>
            </div>
            <p className="text-3xl font-bold">{Math.round(totalDuration / 60)}h</p>
            <p className="text-sm text-muted-foreground">
              {totalDuration % 60} minutes
            </p>
          </Card>

          <Card className="card-wellness p-6">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Avg Pain Level</h3>
            </div>
            <p className="text-3xl font-bold">
              {avgPain !== null ? avgPain.toFixed(1) : 'N/A'}
            </p>
            {avgPain !== null && (
              <p className="text-sm text-muted-foreground">Out of 10</p>
            )}
          </Card>

          <Card className="card-wellness p-6">
            <div className="flex items-center gap-3 mb-2">
              <Heart className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Routines Completed</h3>
            </div>
            <p className="text-3xl font-bold">{routinesCompleted}</p>
          </Card>
        </div>

        {/* Charts Section */}
        {progress.length > 0 && (
          <div className="grid lg:grid-cols-2 gap-8 mb-10">
            {/* Pain Trend Chart */}
            <Card className="p-6 card-wellness">
              <h3 className="text-lg font-semibold mb-6">Pain Level Trend</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="date" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} domain={[0, 10]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="painLevel"
                      stroke="#ef4444"
                      strokeWidth={3}
                      dot={{ fill: '#ef4444', strokeWidth: 2 }}
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Duration Chart */}
            <Card className="p-6 card-wellness">
              <h3 className="text-lg font-semibold mb-6">Duration (Minutes)</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="date" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="duration"
                      stroke="#10b981"
                      fill="#d1fae5"
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        )}

        {/* Progress Entries List */}
        <h2 className="text-2xl font-bold mb-6">Recent Activity</h2>
        {progress.length > 0 ? (
          <div className="space-y-4">
            {[...progress].reverse().map((entry) => (
              <Card key={entry._id} className="card-wellness p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">
                        {/* Handle populated routine object or string ID */}
                        {typeof entry.routine === 'object' && entry.routine?.title
                          ? entry.routine.title
                          : "General Session"}
                      </h3>
                      <Badge variant={entry.completed ? "default" : "secondary"}>
                        {entry.completed ? "Completed" : "Incomplete"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(entry.date), "MMMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(entry)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEntryToDelete(entry._id);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {entry.duration && (
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Duration</p>
                      <p className="font-semibold text-slate-900">{entry.duration} minutes</p>
                    </div>
                  )}
                  {entry.painLevel !== undefined && (
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Pain Level</p>
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-full rounded-full bg-slate-200 overflow-hidden flex-1 max-w-[100px]`}>
                          <div
                            className={`h-full ${entry.painLevel > 7 ? 'bg-red-500' : entry.painLevel > 4 ? 'bg-yellow-500' : 'bg-green-500'}`}
                            style={{ width: `${(entry.painLevel / 10) * 100}%` }}
                          />
                        </div>
                        <span className="font-semibold text-slate-900">{entry.painLevel}/10</span>
                      </div>
                    </div>
                  )}
                  {entry.exercisesCompleted !== undefined && (
                    <div className="bg-slate-50 p-3 rounded-lg">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Exercises</p>
                      <p className="font-semibold text-slate-900">{entry.exercisesCompleted} completed</p>
                    </div>
                  )}
                </div>

                {entry.notes && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Notes</p>
                    <p className="text-sm text-slate-700">{entry.notes}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center bg-white/50 backdrop-blur-sm">
            <Activity className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-xl font-semibold mb-2">No Progress Logged Yet</h3>
            <p className="text-muted-foreground mb-6">
              Start tracking your wellness journey by logging your first session
            </p>
            <Button onClick={() => navigate("/progress/new")} className="btn-wellness">
              <Plus className="h-4 w-4 mr-2" />
              Log Your First Session
            </Button>
          </Card>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Progress Entry</DialogTitle>
            <DialogDescription>
              Update the details of this progress entry
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-date">Date</Label>
              <Input
                id="edit-date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="edit-completed"
                checked={editCompleted}
                onCheckedChange={(checked) => setEditCompleted(checked === true)}
              />
              <Label htmlFor="edit-completed" className="cursor-pointer">
                Completed
              </Label>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-duration">Duration (minutes)</Label>
                <Input
                  id="edit-duration"
                  type="number"
                  min="0"
                  value={editDuration || ""}
                  onChange={(e) =>
                    setEditDuration(e.target.value ? Number(e.target.value) : undefined)
                  }
                />
              </div>
              <div>
                <Label htmlFor="edit-pain">Pain Level (0-10)</Label>
                <Input
                  id="edit-pain"
                  type="number"
                  min="0"
                  max="10"
                  value={editPainLevel !== undefined ? editPainLevel : ""}
                  onChange={(e) =>
                    setEditPainLevel(e.target.value ? Number(e.target.value) : undefined)
                  }
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-exercises">Exercises Completed</Label>
              <Input
                id="edit-exercises"
                type="number"
                min="0"
                value={editExercisesCompleted !== undefined ? editExercisesCompleted : ""}
                onChange={(e) =>
                  setEditExercisesCompleted(e.target.value ? Number(e.target.value) : undefined)
                }
              />
            </div>
            <div>
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEdit} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Progress Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this progress entry? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Progress;

