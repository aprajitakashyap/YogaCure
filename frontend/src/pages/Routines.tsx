import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BackButton } from "@/components/BackButton";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Calendar,
  TrendingUp,
  Filter,
  Heart
} from "lucide-react";
import { routineAPI, recommendationsAPI, Routine } from "@/services/api";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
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

const Routines = () => {
  const navigate = useNavigate();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [filteredRoutines, setFilteredRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState<boolean | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [routineToDelete, setRoutineToDelete] = useState<string | null>(null);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState<Routine[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  useEffect(() => {
    loadRoutines();
  }, []);

  useEffect(() => {
    filterRoutines();
  }, [routines, searchQuery, filterActive]);

  const loadRoutines = async () => {
    try {
      setLoading(true);
      const data = await routineAPI.getRoutines();
      setRoutines(data || []);
    } catch (error: any) {
      toast.error("Failed to load routines");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filterRoutines = () => {
    let filtered = [...routines];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Active filter
    if (filterActive !== null) {
      filtered = filtered.filter((r) => r.isActive === filterActive);
    }

    setFilteredRoutines(filtered);
  };

  const handleDelete = async () => {
    if (!routineToDelete) return;

    try {
      await routineAPI.deleteRoutine(routineToDelete);
      toast.success("Routine deleted successfully");
      setRoutines(routines.filter((r) => r._id !== routineToDelete));
      setDeleteDialogOpen(false);
      setRoutineToDelete(null);
    } catch (error: any) {
      toast.error("Failed to delete routine");
    }
  };

  const openDeleteDialog = (id: string) => {
    setRoutineToDelete(id);
    setDeleteDialogOpen(true);
  };

  const loadRecommendations = async () => {
    try {
      setLoadingRecommendations(true);
      const data = await recommendationsAPI.getRecommendations();
      setRecommendations(data || []);
      setShowRecommendations(true);
    } catch (error: any) {
      toast.error("Failed to load recommendations");
      console.error(error);
    } finally {
      setLoadingRecommendations(false);
    }
  };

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
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-5xl font-bold mb-3 text-white">My Routines</h1>
            <p className="text-lg text-muted-foreground">
              Manage your personalized yoga and exercise routines
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadRecommendations} disabled={loadingRecommendations}>
              {loadingRecommendations ? "Loading..." : "Get Recommendations"}
            </Button>
            <Button className="btn-wellness" onClick={() => navigate("/routines/new")}>
              <Plus className="h-4 w-4 mr-2" />
              Create Routine
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search routines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterActive === null ? "default" : "outline"}
                onClick={() => setFilterActive(null)}
              >
                All
              </Button>
              <Button
                variant={filterActive === true ? "default" : "outline"}
                onClick={() => setFilterActive(true)}
              >
                <Filter className="h-4 w-4 mr-2" />
                Active
              </Button>
              <Button
                variant={filterActive === false ? "default" : "outline"}
                onClick={() => setFilterActive(false)}
              >
                Inactive
              </Button>
            </div>
          </div>
        </Card>

        {/* Recommendations Section */}
        {showRecommendations && recommendations.length > 0 && (
          <Card className="p-6 mb-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Recommended Routines</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowRecommendations(false)}>
                Hide
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations
                .filter(routine => routine && routine.title) // Filter out empty/invalid routines
                .map((routine, index) => (
                  <Card
                    key={index}
                    className="p-5 hover:shadow-lg transition-shadow cursor-pointer border-emerald-100 flex flex-col h-full"
                    onClick={() => navigate(`/recommended/${index}`, { state: { routine } })}
                  >
                    <div className="mb-3">
                      <h3 className="font-semibold text-lg mb-2">{routine.title}</h3>
                      {routine.category && (
                        <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
                          {routine.category}
                        </Badge>
                      )}
                    </div>

                    {routine.purpose && (
                      <p className="text-xs text-emerald-700 mb-2 font-medium">
                        {routine.purpose}
                      </p>
                    )}

                    {routine.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {routine.description}
                      </p>
                    )}

                    {routine.recommendedFor && routine.recommendedFor.length > 0 && (
                      <div className="mb-3 flex flex-wrap gap-1">
                        {routine.recommendedFor.slice(0, 2).map((reason, idx) => (
                          <Badge key={idx} variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-100">
                            {reason}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-auto pt-3 border-t">
                      {routine.difficulty && (
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          <span className="capitalize">{routine.difficulty}</span>
                        </div>
                      )}
                      {routine.duration && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{routine.duration} min</span>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
            </div>
          </Card>
        )}

        {/* Routines Grid */}
        {filteredRoutines.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRoutines.map((routine) => (
              <Card key={routine._id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{routine.title}</h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      {routine.category && (
                        <Badge className="bg-purple-100 text-purple-700 border-purple-200">
                          {routine.category}
                        </Badge>
                      )}
                      <Badge variant={routine.isActive ? "default" : "secondary"}>
                        {routine.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                </div>

                {routine.purpose && (
                  <p className="text-sm text-emerald-700 mb-3 font-medium">
                    {routine.purpose}
                  </p>
                )}

                {routine.description && (
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {routine.description}
                  </p>
                )}

                {routine.recommendedFor && routine.recommendedFor.length > 0 && (
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs font-semibold text-blue-900 mb-1">Recommended because:</p>
                    <div className="flex flex-wrap gap-1">
                      {routine.recommendedFor.map((reason, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs bg-white">
                          {reason}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  {routine.difficulty && (
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-4 w-4" />
                      <span className="capitalize">{routine.difficulty}</span>
                    </div>
                  )}
                  {routine.duration && (
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{routine.duration} min</span>
                    </div>
                  )}
                </div>

                {routine.targetAreas && routine.targetAreas.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1">
                    {routine.targetAreas.map((area, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {area}
                      </Badge>
                    ))}
                  </div>
                )}

                {routine.exercises && routine.exercises.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-muted-foreground mb-1">
                      {routine.exercises.length} exercise{routine.exercises.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}

                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/routines/${routine._id}`)}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/routines/${routine._id}/edit`)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openDeleteDialog(routine._id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">
              {searchQuery || filterActive !== null
                ? "No routines match your filters"
                : "No routines yet. Create your first routine to get started!"}
            </p>
            {!searchQuery && filterActive === null && (
              <Button onClick={() => navigate("/routines/new")}>
                <Plus className="h-4 w-4 mr-2" />
                Create Routine
              </Button>
            )}
          </Card>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Routine</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this routine? This action cannot be undone.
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

export default Routines;

