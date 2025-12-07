import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, Calendar, TrendingUp, Target, Heart } from "lucide-react";
import { routineAPI } from "@/services/api";
import { toast } from "sonner";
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
import { jsPDF } from "jspdf";

interface Routine {
  _id: string;
  title: string;
  description?: string;
  difficulty: string;
  duration?: number;
  isActive: boolean;
  targetAreas?: string[];
  exercises?: Array<{
    name: string;
    type: string;
    duration?: number;
    instructions?: string;
    difficulty?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

const RoutineDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (id) {
      loadRoutine();
    }
  }, [id]);

  const loadRoutine = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const data = await routineAPI.getRoutine(id);
      setRoutine(data as Routine);
    } catch (error: any) {
      toast.error("Failed to load routine");
      navigate("/routines");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      await routineAPI.deleteRoutine(id);
      toast.success("Routine deleted successfully");
      navigate("/routines");
    } catch (error: any) {
      toast.error("Failed to delete routine");
    }
  };

  const handleDownloadPDF = () => {
    if (!routine) return;

    const doc = new jsPDF();

    // Title
    doc.setFontSize(22);
    doc.text(routine.title, 20, 20);

    // Description
    doc.setFontSize(12);
    if (routine.description) {
      doc.text(routine.description, 20, 30);
    }

    // Details
    doc.setFontSize(10);
    doc.text(`Difficulty: ${routine.difficulty}`, 20, 45);
    doc.text(`Duration: ${routine.duration || 0} minutes`, 20, 50);

    // Exercises
    doc.setFontSize(16);
    doc.text("Exercises", 20, 65);

    let y = 75;
    routine.exercises?.forEach((ex, i) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`${i + 1}. ${ex.name}`, 20, y);

      y += 7;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      if (ex.duration) doc.text(`Duration: ${ex.duration} min`, 25, y);
      if (ex.instructions) {
        y += 5;
        const splitText = doc.splitTextToSize(ex.instructions, 170);
        doc.text(splitText, 25, y);
        y += (splitText.length * 5);
      }

      y += 10;
    });

    doc.save(`${routine.title.replace(/\s+/g, "_")}.pdf`);
    toast.success("PDF downloaded successfully");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!routine) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Routine not found</p>
          <Button onClick={() => navigate("/routines")}>Back to Routines</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      {/* Navigation */}
      <nav className="bg-background/80 backdrop-blur-lg border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">YogaCure</span>
          </div>
          <Button variant="ghost" onClick={() => navigate("/routines")}>
            Back to Routines
          </Button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <Button
              variant="ghost"
              onClick={() => navigate("/routines")}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-3 mb-4">
              <h1 className="text-4xl font-bold">{routine.title}</h1>
              <Badge variant={routine.isActive ? "default" : "secondary"}>
                {routine.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            {routine.description && (
              <p className="text-lg text-muted-foreground">{routine.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/routines/${id}/edit`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {/* Routine Info */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Routine Details</h3>
            <div className="space-y-3">
              {routine.difficulty && (
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Difficulty:</span>
                  <Badge className="capitalize">{routine.difficulty}</Badge>
                </div>
              )}
              {routine.duration && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Duration:</span>
                  <span className="font-medium">{routine.duration} minutes</span>
                </div>
              )}
              {routine.exercises && (
                <div>
                  <span className="text-sm text-muted-foreground">Exercises:</span>
                  <span className="font-medium ml-2">{routine.exercises.length}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Target Areas */}
          {routine.targetAreas && routine.targetAreas.length > 0 && (
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Target Areas
              </h3>
              <div className="flex flex-wrap gap-2">
                {routine.targetAreas.map((area, idx) => (
                  <Badge key={idx} variant="secondary">{area}</Badge>
                ))}
              </div>
            </Card>
          )}

          {/* Actions */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Actions</h3>
            <div className="space-y-2">
              <Button className="w-full" variant="outline" onClick={handleDownloadPDF}>
                Download PDF
              </Button>
              <Button className="w-full" variant="outline">
                Start Routine
              </Button>
              <Button
                className="w-full"
                variant="outline"
                onClick={() => navigate(`/routines/${id}/edit`)}
              >
                Edit Routine
              </Button>
            </div>
          </Card>
        </div>

        {/* Exercises List */}
        {routine.exercises && routine.exercises.length > 0 && (
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Exercises</h3>
            <div className="space-y-4">
              {routine.exercises.map((exercise, idx) => (
                <div key={idx} className="border-l-4 border-primary pl-4 py-2">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{exercise.name}</h4>
                    <div className="flex gap-2">
                      {exercise.type && (
                        <Badge variant="outline" className="capitalize">
                          {exercise.type}
                        </Badge>
                      )}
                      {exercise.difficulty && (
                        <Badge variant="outline" className="capitalize">
                          {exercise.difficulty}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {exercise.duration && (
                    <p className="text-sm text-muted-foreground mb-1">
                      Duration: {exercise.duration} minutes
                    </p>
                  )}
                  {exercise.instructions && (
                    <p className="text-sm text-muted-foreground">
                      {exercise.instructions}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Routine</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{routine.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default RoutineDetail;

