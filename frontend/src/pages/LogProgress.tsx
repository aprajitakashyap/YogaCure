import { useState, useEffect } from "react";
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
import { ArrowLeft, Save, Heart } from "lucide-react";
import { progressAPI, routineAPI } from "@/services/api";
import { toast } from "sonner";

interface Routine {
  _id: string;
  title: string;
}

const LogProgress = () => {
  const navigate = useNavigate();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(false);

  const [routineId, setRoutineId] = useState("none");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [completed, setCompleted] = useState(true);
  const [painLevel, setPainLevel] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState("");
  const [duration, setDuration] = useState<number | undefined>(undefined);
  const [exercisesCompleted, setExercisesCompleted] = useState<number | undefined>(undefined);

  useEffect(() => {
    loadRoutines();
  }, []);

  const loadRoutines = async () => {
    try {
      const data = await routineAPI.getRoutines(true);
      setRoutines(data || []);
    } catch (error) {
      console.error("Failed to load routines");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      await progressAPI.createProgress({
        routine: routineId === "none" ? undefined : routineId,
        date,
        completed,
        painLevel: painLevel !== undefined ? Number(painLevel) : undefined,
        notes: notes.trim() || undefined,
        duration: duration ? Number(duration) : undefined,
        exercisesCompleted: exercisesCompleted ? Number(exercisesCompleted) : undefined,
      });
      toast.success("Progress logged successfully!");
      navigate("/progress");
    } catch (error: any) {
      toast.error(error.message || "Failed to log progress");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <nav className="bg-background/80 backdrop-blur-lg border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">YogaCure</span>
          </div>
          <Button variant="ghost" onClick={() => navigate("/progress")}>
            Cancel
          </Button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/progress")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Progress
        </Button>

        <Card className="p-8">
          <h1 className="text-3xl font-bold mb-6">Log Progress</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="routine">Routine (Optional)</Label>
              <Select value={routineId} onValueChange={setRoutineId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a routine (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (General Session)</SelectItem>
                  {routines.map((routine) => (
                    <SelectItem key={routine._id} value={routine._id}>
                      {routine.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground mt-1">
                Select a routine or leave as "None" for a general session
              </p>
            </div>

            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="completed">Completion Status</Label>
              <Select 
                value={completed ? "true" : "false"} 
                onValueChange={(value) => setCompleted(value === "true")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">✓ Completed</SelectItem>
                  <SelectItem value="false">✗ Not Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                max="300"
                placeholder="e.g., 30"
                value={duration || ""}
                onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : undefined)}
              />
              <p className="text-sm text-muted-foreground mt-1">
                How long did you exercise? (in minutes)
              </p>
            </div>

            <div>
              <Label htmlFor="painLevel">Pain Level (1-10)</Label>
              <div className="space-y-2">
                <Input
                  id="painLevel"
                  type="number"
                  min="0"
                  max="10"
                  placeholder="Rate your pain level (0 = no pain, 10 = severe)"
                  value={painLevel !== undefined ? painLevel : ""}
                  onChange={(e) => setPainLevel(e.target.value ? Number(e.target.value) : undefined)}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0 - No Pain</span>
                  <span>5 - Moderate</span>
                  <span>10 - Severe</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Rate your pain level during or after the session
              </p>
            </div>

            <div>
              <Label htmlFor="exercisesCompleted">Exercises Completed (Optional)</Label>
              <Input
                id="exercisesCompleted"
                type="number"
                min="0"
                placeholder="e.g., 5"
                value={exercisesCompleted || ""}
                onChange={(e) => setExercisesCompleted(e.target.value ? Number(e.target.value) : undefined)}
              />
              <p className="text-sm text-muted-foreground mt-1">
                How many exercises did you complete?
              </p>
            </div>

            <div>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="How did you feel? Any observations or achievements?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Add any notes about your session
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/progress")}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                {loading ? "Saving..." : "Log Progress"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default LogProgress;
