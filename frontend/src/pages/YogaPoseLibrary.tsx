import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/BackButton";
import { Search, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { yogaPosesAPI } from "@/services/api";
import { toast } from "sonner";

interface YogaPose {
  name: string;
  difficulty: string;
  type: string;
  benefits: string[];
  instructions: string;
  duration: number;
  sanskrit?: string;
}

const YogaPoseLibrary = () => {
  const [poses, setPoses] = useState<YogaPose[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const navigate = useNavigate();

  useEffect(() => {
    loadPoses();
  }, [difficultyFilter, typeFilter]);

  const loadPoses = async () => {
    try {
      setLoading(true);
      let response;

      if (searchQuery.trim()) {
        response = await yogaPosesAPI.searchPoses(searchQuery);
      } else {
        const params: any = { limit };
        if (difficultyFilter !== "all") params.difficulty = difficultyFilter;
        if (typeFilter !== "all") params.type = typeFilter;
        response = await yogaPosesAPI.getAllPoses(params);
      }

      // Handle different response structures
      const posesData = response.poses || response.data || [];
      setPoses(posesData);
      
      if (posesData.length === 0 && !searchQuery && difficultyFilter === "all" && typeFilter === "all") {
        toast.error("No yoga poses available. Please check backend configuration.");
      }
    } catch (error: any) {
      console.error("Error loading yoga poses:", error);
      toast.error(error.message || "Failed to load yoga poses");
      setPoses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadPoses();
  };

  const extractId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url?.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const difficultyColors = {
    beginner: "bg-green-100 text-green-800 border-green-300",
    intermediate: "bg-yellow-100 text-yellow-800 border-yellow-300",
    advanced: "bg-red-100 text-red-800 border-red-300",
  };

  const typeColors: Record<string, string> = {
    standing: "bg-blue-100 text-blue-800",
    restorative: "bg-purple-100 text-purple-800",
    stretch: "bg-pink-100 text-pink-800",
    inversion: "bg-orange-100 text-orange-800",
    balance: "bg-indigo-100 text-indigo-800",
    backbend: "bg-teal-100 text-teal-800",
    "hip-opener": "bg-rose-100 text-rose-800",
    "arm-balance": "bg-amber-100 text-amber-800",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <BackButton />

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Yoga Pose Library
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our comprehensive collection of yoga poses. Filter by difficulty, type, or search for specific poses.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search poses or benefits..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
            </div>

            {/* Difficulty Filter */}
            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Difficulties</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>

            {/* Type Filter */}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="standing">Standing</SelectItem>
                <SelectItem value="restorative">Restorative</SelectItem>
                <SelectItem value="stretch">Stretch</SelectItem>
                <SelectItem value="inversion">Inversion</SelectItem>
                <SelectItem value="balance">Balance</SelectItem>
                <SelectItem value="backbend">Backbend</SelectItem>
                <SelectItem value="hip-opener">Hip Opener</SelectItem>
                <SelectItem value="arm-balance">Arm Balance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Active Filters Display */}
          {(difficultyFilter !== "all" || typeFilter !== "all" || searchQuery) && (
            <div className="mt-4 flex flex-wrap gap-2 items-center">
              <span className="text-sm text-gray-600">Active filters:</span>
              {difficultyFilter !== "all" && (
                <Badge variant="outline" className={difficultyColors[difficultyFilter as keyof typeof difficultyColors]}>
                  {difficultyFilter}
                </Badge>
              )}
              {typeFilter !== "all" && (
                <Badge variant="outline" className={typeColors[typeFilter] || "bg-gray-100 text-gray-800"}>
                  {typeFilter}
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="outline" className="bg-gray-100 text-gray-800">
                  Search: {searchQuery}
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setDifficultyFilter("all");
                  setTypeFilter("all");
                  loadPoses();
                }}
                className="ml-auto"
              >
                Clear All
              </Button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing <span className="font-semibold">{poses.length}</span> pose{poses.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Pose Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-gray-600">Loading yoga poses...</span>
          </div>
        ) : poses.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-gray-500 text-lg">No poses found matching your filters.</p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setDifficultyFilter("all");
                setTypeFilter("all");
              }}
              className="mt-4"
            >
              Clear Filters
            </Button>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {poses.map((pose: any, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow duration-300 border-2 hover:border-green-300">
                <div className="space-y-4">
                  {/* Pose Image */}
                  <div className="aspect-video w-full overflow-hidden rounded-md mb-4 bg-gradient-to-br from-green-100 to-blue-100">
                    <img
                      src={pose.thumbnailUrl || pose.image || "https://placehold.co/600x400?text=Yoga+Pose"}
                      alt={pose.name}
                      className="h-full w-full object-cover transition-transform hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://placehold.co/600x400?text=Yoga+Pose";
                      }}
                    />
                  </div>

                  {/* Pose Name */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{pose.name}</h3>
                    {pose.sanskrit && (
                      <p className="text-sm text-gray-500 italic mt-1">{pose.sanskrit}</p>
                    )}
                  </div>

                  {/* Video */}
                  {pose.videoUrl ? (
                    <div className="aspect-video w-full rounded-md overflow-hidden mt-2">
                      <iframe
                        src={`https://www.youtube.com/embed/${extractId(pose.videoUrl)}`}
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground bg-slate-100 p-2 rounded text-center">
                      Upgrade to watch video
                    </p>
                  )}

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2">
                    <Badge className={difficultyColors[pose.difficulty as keyof typeof difficultyColors]}>
                      {pose.difficulty}
                    </Badge>
                    <Badge variant="outline" className={typeColors[pose.type] || "bg-gray-100 text-gray-800"}>
                      {pose.type}
                    </Badge>
                    <Badge variant="outline" className="bg-gray-100 text-gray-800">
                      {pose.duration} min
                    </Badge>
                  </div>

                  {/* Benefits */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-2">Benefits:</p>
                    <div className="flex flex-wrap gap-1">
                      {pose.benefits?.map((benefit: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {benefit}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Instructions */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">How to do it:</p>
                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{pose.instructions}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Note: Pagination removed as we're showing all filtered poses */}
      </div>
    </div>
  );
};

export default YogaPoseLibrary;
