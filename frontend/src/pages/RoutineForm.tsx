import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import { ArrowLeft, Plus, X, Heart, GripVertical, Lock } from "lucide-react";
import { routineAPI, subscriptionAPI, type Exercise } from "@/services/api";
import { toast } from "sonner";

const RoutineForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const isEdit = !!id;
  const location = window.history.state?.usr?.state;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("beginner");
  const [duration, setDuration] = useState<number | undefined>();
  const [targetAreas, setTargetAreas] = useState<string[]>([]);
  const [newTargetArea, setNewTargetArea] = useState("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);

  // PREMIUM FLAG
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    loadSubscription();

    if (isEdit && id) {
      loadRoutine();
    } else if (location?.prefill) {
      prefillGenerated(location.prefill);
    }
  }, [id, isEdit, location]);

  const loadSubscription = async () => {
    try {
      const res = await subscriptionAPI.checkAccess("premium_features");
      setIsPremium(res.plan === "premium");
    } catch {
      setIsPremium(false);
    }
  };

  const loadRoutine = async () => {
    try {
      setLoadingData(true);
      const data = await routineAPI.getRoutine(id!);

      setTitle(data.title);
      setDescription(data.description || "");
      setDifficulty(data.difficulty || "beginner");
      setDuration(data.duration || undefined);
      setTargetAreas(data.targetAreas || []);
      setExercises(data.exercises || []);
      setIsActive(data.isActive);
    } catch {
      toast.error("Failed to load routine");
      navigate("/routines");
    } finally {
      setLoadingData(false);
    }
  };

  const prefillGenerated = (prefill: any) => {
    setTitle(prefill.title || "");
    setDescription(prefill.description || "");
    setDifficulty(prefill.difficulty || "beginner");
    setDuration(prefill.duration);
    setTargetAreas(prefill.targetAreas || []);
    setExercises(prefill.exercises || []);
  };

  // ADD TARGET AREA
  const addTargetArea = () => {
    if (newTargetArea.trim() && !targetAreas.includes(newTargetArea.trim())) {
      setTargetAreas([...targetAreas, newTargetArea.trim()]);
      setNewTargetArea("");
    }
  };

  const removeTargetArea = (area: string) => {
    setTargetAreas(targetAreas.filter((a) => a !== area));
  };

  // ADD EXERCISE (WITH FREE TIER LIMIT)
  const addExercise = () => {
    if (!isPremium && exercises.length >= 5) {
      toast.error("Free users can add up to 5 exercises. Upgrade to add unlimited exercises.");
      return;
    }

    setExercises([
      ...exercises,
      {
        name: "",
        type: "yoga",
        duration: undefined,
        instructions: "",
        difficulty: "beginner",
      },
    ]);
  };

  // UPDATE EXERCISE FIELD
  const updateExercise = (index: number, field: keyof Exercise, value: any) => {
    const updated = [...exercises];
    updated[index] = { ...updated[index], [field]: value };
    setExercises(updated);
  };

  // DELETE EXERCISE
  const removeExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  // SUBMIT FORM
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    try {
      setLoading(true);

      const routineData = {
        title: title.trim(),
        description: description.trim() || undefined,
        difficulty,
        duration: duration ? Number(duration) : undefined,
        targetAreas: targetAreas.filter((a) => a.trim()),
        exercises: exercises.filter((e) => e.name.trim()),
        isActive,
      };

      if (isEdit) {
        await routineAPI.updateRoutine(id!, routineData);
        toast.success("Routine updated!");
      } else {
        await routineAPI.createRoutine(routineData);
        toast.success("Routine created!");
      }

      navigate("/routines");
    } catch (error: any) {
      toast.error(error.message || "Failed to save routine");
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <nav className="bg-background/80 backdrop-blur-lg border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">YogaCure</span>
          </div>
          <Button variant="ghost" onClick={() => navigate("/routines")}>
            Cancel
          </Button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/routines")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Routines
        </Button>

        <Card className="p-8">
          <h1 className="text-3xl font-bold mb-6">
            {isEdit ? "Edit Routine" : "Create New Routine"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* BASIC INFO */}
            <div className="space-y-4">
              <div>
                <Label>Title *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Morning Yoga Flow"
                />
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe your routine..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Difficulty</Label>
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

                <div>
                  <Label>Duration (min)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={duration || ""}
                    onChange={(e) =>
                      setDuration(e.target.value ? Number(e.target.value) : undefined)
                    }
                  />
                </div>
              </div>
            </div>

            {/* TARGET AREAS */}
            <div>
              <Label>Target Areas</Label>
              <div className="flex gap-2 mt-2 mb-2">
                <Input
                  value={newTargetArea}
                  onChange={(e) => setNewTargetArea(e.target.value)}
                  placeholder="Lower Back"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTargetArea())}
                />
                <Button type="button" onClick={addTargetArea}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {targetAreas.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {targetAreas.map((area) => (
                    <span
                      key={area}
                      className="flex items-center gap-2 bg-secondary px-3 py-1 rounded-full text-sm"
                    >
                      {area}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeTargetArea(area)}
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* EXERCISES */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <Label className="text-lg font-semibold">Exercises</Label>

                <div className="flex items-center gap-3">
                  {/* PREMIUM: Pose Library Button */}
                  {isPremium ? (
                    <Button variant="outline" size="sm">
                      Browse Poses
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" disabled>
                      <Lock className="h-4 w-4 mr-1" /> Pose Library
                    </Button>
                  )}

                  <Button type="button" variant="outline" size="sm" onClick={addExercise}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Exercise
                  </Button>
                </div>
              </div>

              {exercises.length > 0 ? (
                <div className="space-y-4">
                  {exercises.map((exercise, idx) => (
                    <Card key={idx} className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2">
                          {isPremium && <GripVertical className="h-5 w-5 text-muted-foreground" />}
                          <h4 className="font-medium">Exercise {idx + 1}</h4>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeExercise(idx)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Exercise fields */}
                      <div className="space-y-3">
                        <div>
                          <Label>Name *</Label>
                          <Input
                            value={exercise.name}
                            onChange={(e) =>
                              updateExercise(idx, "name", e.target.value)
                            }
                            placeholder="Sun Salutation"
                          />
                        </div>

                        <div className="grid md:grid-cols-2 gap-3">
                          <div>
                            <Label>Type</Label>
                            <Select
                              value={exercise.type}
                              onValueChange={(v) =>
                                updateExercise(idx, "type", v)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="yoga">Yoga</SelectItem>
                                <SelectItem value="stretch">Stretch</SelectItem>
                                <SelectItem value="exercise">Exercise</SelectItem>
                                <SelectItem value="meditation">Meditation</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label>Difficulty</Label>
                            <Select
                              value={exercise.difficulty || "beginner"}
                              onValueChange={(v) =>
                                updateExercise(idx, "difficulty", v)
                              }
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

                        <div>
                          <Label>Duration (min)</Label>
                          <Input
                            type="number"
                            min="1"
                            value={exercise.duration || ""}
                            onChange={(e) =>
                              updateExercise(
                                idx,
                                "duration",
                                e.target.value ? Number(e.target.value) : undefined
                              )
                            }
                            placeholder="Optional"
                          />
                        </div>

                        <div>
                          <Label>Instructions</Label>
                          <Textarea
                            value={exercise.instructions || ""}
                            onChange={(e) =>
                              updateExercise(idx, "instructions", e.target.value)
                            }
                            rows={2}
                            placeholder="How to perform this exercise..."
                          />
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No exercises added yet. Click "Add Exercise" to start.
                </p>
              )}
            </div>

            {/* ACTIVE STATUS */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                id="active"
              />
              <Label htmlFor="active" className="cursor-pointer">
                Active routine
              </Label>
            </div>

            {/* SUBMIT BUTTON */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => navigate("/routines")}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={loading} className="flex-1">
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update Routine"
                    : "Create Routine"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default RoutineForm;
