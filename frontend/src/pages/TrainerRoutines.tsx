import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Target,
  Search,
  Edit,
  Plus,
  User,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import TrainerLayout from "@/components/TrainerLayout";
import { trainerAPI } from "@/services/api";
import { toast } from "sonner";
import { format } from "date-fns";

interface Routine {
  _id: string;
  title: string;
  description?: string;
  difficulty: string;
  duration?: number;
  isActive: boolean;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

const TrainerRoutines = () => {
  const navigate = useNavigate();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [filteredRoutines, setFilteredRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadRoutines();
  }, [page]);

  useEffect(() => {
    filterRoutines();
  }, [routines, searchQuery]);

  const loadRoutines = async () => {
    try {
      setLoading(true);
      const data = await trainerAPI.getAllRoutines(page, 20);
      setRoutines(data.routines || []);
    } catch (error: any) {
      toast.error("Failed to load routines");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filterRoutines = () => {
    let filtered = [...routines];
    if (searchQuery) {
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.user.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredRoutines(filtered);
  };

  const handleDelete = async (routineId: string, routineTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${routineTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await trainerAPI.deleteRoutine(routineId);
      toast.success("Routine deleted successfully");
      loadRoutines(); // Reload the list
    } catch (error: any) {
      toast.error(error.message || "Failed to delete routine");
    }
  };

  const handleCleanup = async () => {
    if (!confirm("This will remove all routines from deleted users. Continue?")) {
      return;
    }

    try {
      const result = await trainerAPI.cleanupOrphanedRoutines();
      toast.success(`Cleaned up ${result.deletedCount || 0} orphaned routines`);
      loadRoutines(); // Reload the list
    } catch (error: any) {
      toast.error(error.message || "Failed to cleanup routines");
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
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">All Routines</h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="border-orange-300 text-orange-700 hover:bg-orange-50"
              onClick={handleCleanup}
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Cleanup Orphaned
            </Button>
            <Button
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              onClick={() => navigate("/routines/new")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Routine
            </Button>
          </div>
        </div>

        <Card className="p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search routines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </Card>

        {filteredRoutines.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRoutines.map((routine) => (
              <Card key={routine._id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-lg flex-1">{routine.title}</h3>
                  <Badge variant={routine.isActive ? "default" : "secondary"}>
                    {routine.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                {routine.description && (
                  <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                    {routine.description}
                  </p>
                )}

                <div className="flex items-center gap-2 mb-4 text-sm text-slate-500">
                  <User className="h-4 w-4" />
                  <span>{routine.user.name}</span>
                </div>

                <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                  {routine.difficulty && (
                    <Badge variant="outline" className="capitalize">
                      {routine.difficulty}
                    </Badge>
                  )}
                  {routine.duration && (
                    <span>{routine.duration} min</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/routines/${routine._id}/edit`)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/users/${routine.user._id}`)}
                  >
                    <User className="h-4 w-4 mr-1" />
                    Client
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:bg-red-50 hover:border-red-300"
                    onClick={() => handleDelete(routine._id, routine.title)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Target className="h-16 w-16 mx-auto mb-4 text-slate-400" />
            <h3 className="text-xl font-semibold mb-2">No Routines Found</h3>
            <p className="text-slate-500 mb-6">No routines match your search criteria.</p>
            <Button
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              onClick={() => navigate("/routines/new")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create First Routine
            </Button>
          </Card>
        )}
      </div>
    </TrainerLayout>
  );
};

export default TrainerRoutines;

