import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Sparkles, Loader2, Heart } from "lucide-react";
import { generateRoutine } from "@/services/routineGenerator";
import { routineAPI } from "@/services/api";
import { toast } from "sonner";

const GenerateRoutine = () => {
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);
  const [generatedRoutine, setGeneratedRoutine] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      const routine = await generateRoutine();
      setGeneratedRoutine(routine);
    } catch (error: any) {
      toast.error("Failed to generate routine");
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedRoutine) return;

    try {
      setSaving(true);
      await routineAPI.createRoutine({
        ...generatedRoutine,
        isActive: true,
      });
      toast.success("Routine saved successfully!");
      navigate("/routines");
    } catch (error: any) {
      toast.error("Failed to save routine");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = () => {
    if (!generatedRoutine) return;
    // Navigate to create form with pre-filled data
    navigate("/routines/new", { 
      state: { prefill: generatedRoutine },
      replace: false
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      {/* Navigation */}
      <nav className="bg-background/80 backdrop-blur-lg border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">YogaCure</span>
          </div>
          <Button variant="ghost" onClick={() => navigate("/dashboard")}>
            Dashboard
          </Button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <Card className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Generate Personalized Routine</h1>
            <p className="text-muted-foreground">
              AI-powered routine generation based on your health profile, pain areas, and wellness goals
            </p>
          </div>

          {!generatedRoutine ? (
            <div className="text-center py-12">
              <Button
                size="lg"
                onClick={handleGenerate}
                disabled={generating}
                className="gradient-primary shadow-glow"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Generate Routine
                  </>
                )}
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                This will create a personalized routine based on your onboarding data
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-l-4 border-primary pl-4">
                <h2 className="text-2xl font-bold mb-2">{generatedRoutine.title}</h2>
                <p className="text-muted-foreground">{generatedRoutine.description}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <Card className="p-4">
                  <p className="text-sm text-muted-foreground mb-1">Difficulty</p>
                  <Badge className="capitalize">{generatedRoutine.difficulty}</Badge>
                </Card>
                <Card className="p-4">
                  <p className="text-sm text-muted-foreground mb-1">Duration</p>
                  <p className="font-semibold">{generatedRoutine.duration} minutes</p>
                </Card>
                <Card className="p-4">
                  <p className="text-sm text-muted-foreground mb-1">Exercises</p>
                  <p className="font-semibold">{generatedRoutine.exercises.length} exercises</p>
                </Card>
              </div>

              {generatedRoutine.targetAreas && generatedRoutine.targetAreas.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Target Areas</p>
                  <div className="flex flex-wrap gap-2">
                    {generatedRoutine.targetAreas.map((area: string, idx: number) => (
                      <Badge key={idx} variant="secondary">{area}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {generatedRoutine.exercises && generatedRoutine.exercises.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-3">Exercises</p>
                  <div className="space-y-3">
                    {generatedRoutine.exercises.map((exercise: any, idx: number) => (
                      <Card key={idx} className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium">{exercise.name}</h4>
                          <div className="flex gap-2">
                            <Badge variant="outline" className="capitalize text-xs">
                              {exercise.type}
                            </Badge>
                            {exercise.duration && (
                              <Badge variant="outline" className="text-xs">
                                {exercise.duration} min
                              </Badge>
                            )}
                          </div>
                        </div>
                        {exercise.instructions && (
                          <p className="text-sm text-muted-foreground">
                            {exercise.instructions}
                          </p>
                        )}
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="flex-1"
                >
                  Generate Another
                </Button>
                <Button
                  variant="outline"
                  onClick={handleEdit}
                  className="flex-1"
                >
                  Edit Before Saving
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 gradient-primary shadow-glow"
                >
                  {saving ? "Saving..." : "Save Routine"}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default GenerateRoutine;

