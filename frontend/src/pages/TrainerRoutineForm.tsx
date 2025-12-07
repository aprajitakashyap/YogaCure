import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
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
import { ArrowLeft, Plus, X } from "lucide-react";
import TrainerLayout from "@/components/TrainerLayout";
import { trainerAPI } from "@/services/api";
import { toast } from "sonner";

interface Exercise {
  name: string;
  type: string;
  duration?: number;
  instructions?: string;
  difficulty?: string;
}

const TrainerRoutineForm = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const userIdFromQuery = searchParams.get('userId');

  const [userId, setUserId] = useState(userIdFromQuery || "");
  const [users, setUsers] = useState<Array<{ _id: string; name: string; email: string }>>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("beginner");
  const [duration, setDuration] = useState<number | undefined>(undefined);
  const [targetAreas, setTargetAreas] = useState<string[]>([]);
  const [newTargetArea, setNewTargetArea] = useState("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);

  useEffect(() => {
    loadUsers();
    if (isEdit && id) {
      loadRoutine();
    }
  }, [id, isEdit]);

  const loadUsers = async () => {
    try {
      const data = await trainerAPI.getUsers(1, 100);
      setUsers(data.users || []);
    } catch (error) {
      console.error("Failed to load users");
    }
  };

  const loadRoutine = async () => {
    if (!id) return;

    try {
      setLoadingData(true);
      const data = await trainerAPI.getAllRoutines(1, 1000);
      const routine = data.routines.find((r: any) => r._id === id);
      if (routine) {
        setTitle(routine.title);
        setDescription(routine.description || "");
        setDifficulty(routine.difficulty || "beginner");
        setDuration(routine.duration);
        setTargetAreas(routine.targetAreas || []);
        setExercises(routine.exercises || []);
        setIsActive(routine.isActive);
        setUserId(routine.user._id);
      }
    } catch (error: any) {
      toast.error("Failed to load routine");
      navigate("/routines");
    } finally {
      setLoadingData(false);
    }
  };

  const addTargetArea = () => {
    if (newTargetArea.trim() && !targetAreas.includes(newTargetArea.trim())) {
      setTargetAreas([...targetAreas, newTargetArea.trim()]);
      setNewTargetArea("");
    }
  };

  const removeTargetArea = (area: string) => {
    setTargetAreas(targetAreas.filter((a) => a !== area));
  };

  const addExercise = () => {
    setExercises([
      ...exercises,
      { name: "", type: "yoga", duration: undefined, instructions: "", difficulty: "beginner" },
    ]);
  };

  const updateExercise = (index: number, field: keyof Exercise, value: any) => {
    const updated = [...exercises];
    updated[index] = { ...updated[index], [field]: value };
    setExercises(updated);
  };

  const removeExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (isEdit) {
      if (!id) return;
      try {
        setLoading(true);
        await trainerAPI.updateRoutine(id, {
          title,
          description: description || undefined,
          exercises: exercises.length > 0 ? exercises : undefined,
          targetAreas: targetAreas.length > 0 ? targetAreas : undefined,
          difficulty,
          duration,
          isActive,
        });
        toast.success("Routine updated successfully!");
        navigate("/routines");
      } catch (error: any) {
        toast.error(error.message || "Failed to update routine");
      } finally {
        setLoading(false);
      }
    } else {
      if (!userId) {
        toast.error("Please select a client");
        return;
      }
      try {
        setLoading(true);
        await trainerAPI.createRoutineForUser({
          userId,
          title,
          description: description || undefined,
          exercises: exercises.length > 0 ? exercises : undefined,
          targetAreas: targetAreas.length > 0 ? targetAreas : undefined,
          difficulty,
          duration,
          isActive,
        });
        toast.success("Routine created successfully!");
        navigate("/routines");
      } catch (error: any) {
        toast.error(error.message || "Failed to create routine");
      } finally {
        setLoading(false);
      }
    }
  };

  if (loadingData) {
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
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => navigate("/routines")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Routines
          </Button>
        </div>
        <h1 className="text-3xl font-bold mb-6">
          {isEdit ? "Edit Routine" : "Create Routine for Client"}
        </h1>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isEdit && (
              <div className="space-y-2">
                <Label htmlFor="userId">Select Client *</Label>
                <Select value={userId} onValueChange={setUserId} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a client" />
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
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Morning Yoga Flow"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the routine..."
                rows={3}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  value={duration || ""}
                  onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="e.g., 30"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Target Areas</Label>
              <div className="flex gap-2">
                <Input
                  value={newTargetArea}
                  onChange={(e) => setNewTargetArea(e.target.value)}
                  placeholder="e.g., back, legs"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTargetArea();
                    }
                  }}
                />
                <Button type="button" onClick={addTargetArea}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {targetAreas.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {targetAreas.map((area) => (
                    <Badge key={area} variant="secondary" className="flex items-center gap-1">
                      {area}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeTargetArea(area)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Exercises</Label>
                <Button type="button" variant="outline" size="sm" onClick={addExercise}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Exercise
                </Button>
              </div>
              {exercises.map((exercise, index) => (
                <Card key={index} className="p-4">
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <Label>Exercise Name *</Label>
                      <Input
                        value={exercise.name}
                        onChange={(e) => updateExercise(index, "name", e.target.value)}
                        placeholder="e.g., Downward Dog"
                        required
                      />
                    </div>
                    <div>
                      <Label>Type</Label>
                      <Select
                        value={exercise.type}
                        onValueChange={(value) => updateExercise(index, "type", value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yoga">Yoga</SelectItem>
                          <SelectItem value="exercise">Exercise</SelectItem>
                          <SelectItem value="stretch">Stretch</SelectItem>
                          <SelectItem value="meditation">Meditation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <Label>Duration (minutes)</Label>
                      <Input
                        type="number"
                        min="1"
                        value={exercise.duration || ""}
                        onChange={(e) =>
                          updateExercise(index, "duration", e.target.value ? Number(e.target.value) : undefined)
                        }
                        placeholder="e.g., 5"
                      />
                    </div>
                    <div>
                      <Label>Difficulty</Label>
                      <Select
                        value={exercise.difficulty || "beginner"}
                        onValueChange={(value) => updateExercise(index, "difficulty", value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="mb-4">
                    <Label>Instructions</Label>
                    <Textarea
                      value={exercise.instructions || ""}
                      onChange={(e) => updateExercise(index, "instructions", e.target.value)}
                      placeholder="Exercise instructions..."
                      rows={2}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeExercise(index)}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Remove
                  </Button>
                </Card>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                Active (routine will be visible to client)
              </Label>
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/routines")}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                disabled={loading}
              >
                {loading ? "Saving..." : isEdit ? "Update Routine" : "Create Routine"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </TrainerLayout>
  );
};

export default TrainerRoutineForm;

