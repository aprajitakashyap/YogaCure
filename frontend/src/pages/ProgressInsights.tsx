import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, TrendingUp, TrendingDown, Minus, Activity, Target, Award } from "lucide-react";
import Navbar from "@/components/Navbar";
import { analyticsAPI } from "@/services/api";
import { toast } from "sonner";

interface Insights {
  streak: number;
  painTrend: string;
  completionRate: number;
  durationTrend: string;
  exercisesTrend: string;
  achievements: Array<{ type: string; value?: number; message: string }>;
  weeklyProgress: Array<{
    week: string;
    sessions: number;
    totalDuration: number;
    avgPainLevel: number;
  }>;
  predictions: Array<{ type: string; message: string }>;
  totalSessions: number;
  avgPainLevel: number | null;
  totalDuration: number;
}

interface HealthScore {
  overallScore: number;
  healthLevel: string;
  breakdown: {
    activity: { score: number; max: number; percentage: number };
    consistency: { score: number; max: number; percentage: number };
    painManagement: { score: number; max: number; percentage: number };
    progress: { score: number; max: number; percentage: number };
  };
  recommendations: string[];
}

const ProgressInsights = () => {
  const navigate = useNavigate();
  const [insights, setInsights] = useState<Insights | null>(null);
  const [healthScore, setHealthScore] = useState<HealthScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadInsights();
  }, [days]);

  const loadInsights = async () => {
    try {
      setLoading(true);
      const [insightsData, healthScoreData] = await Promise.all([
        analyticsAPI.getProgressInsights(days),
        analyticsAPI.getHealthScore(),
      ]);
      setInsights(insightsData);
      setHealthScore(healthScoreData);
    } catch (error: any) {
      toast.error("Failed to load insights");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
      case 'increasing':
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'declining':
      case 'decreasing':
        return <TrendingDown className="h-5 w-5 text-red-500" />;
      default:
        return <Minus className="h-5 w-5 text-gray-500" />;
    }
  };

  const getHealthLevelColor = (level: string) => {
    switch (level) {
      case 'excellent':
        return 'text-green-500';
      case 'good':
        return 'text-blue-500';
      case 'fair':
        return 'text-yellow-500';
      case 'needs-improvement':
        return 'text-orange-500';
      default:
        return 'text-gray-500';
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
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-5xl font-bold mb-3 text-gradient-wellness">Progress Insights</h1>
            <p className="text-lg text-muted-foreground">
              Advanced analytics and predictions for your wellness journey
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={days === 7 ? "default" : "outline"}
              onClick={() => setDays(7)}
            >
              7 Days
            </Button>
            <Button
              variant={days === 30 ? "default" : "outline"}
              onClick={() => setDays(30)}
            >
              30 Days
            </Button>
            <Button
              variant={days === 90 ? "default" : "outline"}
              onClick={() => setDays(90)}
            >
              90 Days
            </Button>
          </div>
        </div>

        {healthScore && (
          <Card className="card-wellness mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Health Score</h2>
              <Badge className={`text-2xl px-4 py-2 ${getHealthLevelColor(healthScore.healthLevel)}`}>
                {healthScore.overallScore}/100
              </Badge>
            </div>
            <p className="text-muted-foreground mb-4 capitalize">
              Level: {healthScore.healthLevel.replace('-', ' ')}
            </p>
            <div className="grid md:grid-cols-4 gap-4 mb-4">
              {Object.entries(healthScore.breakdown).map(([key, value]) => (
                <div key={key} className="text-center">
                  <p className="text-sm text-muted-foreground capitalize mb-1">{key}</p>
                  <p className="text-2xl font-bold">{Math.round(value.percentage)}%</p>
                </div>
              ))}
            </div>
            {healthScore.recommendations.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h3 className="font-semibold mb-2">Recommendations:</h3>
                <ul className="list-disc list-inside space-y-1">
                  {healthScore.recommendations.map((rec, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground">{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        )}

        {insights && (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <Card className="card-wellness">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Streak</h3>
                </div>
                <p className="text-3xl font-bold">{insights.streak} days</p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  {getTrendIcon(insights.painTrend)}
                  <h3 className="font-semibold">Pain Trend</h3>
                </div>
                <p className="text-2xl font-bold capitalize">{insights.painTrend}</p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Target className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Completion</h3>
                </div>
                <p className="text-3xl font-bold">{Math.round(insights.completionRate)}%</p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  {getTrendIcon(insights.durationTrend)}
                  <h3 className="font-semibold">Duration</h3>
                </div>
                <p className="text-2xl font-bold capitalize">{insights.durationTrend}</p>
              </Card>
            </div>

            {insights.achievements.length > 0 && (
              <Card className="card-wellness mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Award className="h-6 w-6 text-primary" />
                  Achievements
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {insights.achievements.map((achievement, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-muted rounded">
                      <Award className="h-5 w-5 text-primary" />
                      <span className="font-medium">{achievement.message}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {insights.predictions.length > 0 && (
              <Card className="card-wellness mb-10">
                <h2 className="text-2xl font-bold mb-4">Predictions</h2>
                <div className="space-y-2">
                  {insights.predictions.map((prediction, idx) => (
                    <div key={idx} className="p-3 bg-muted rounded">
                      <p className="font-medium">{prediction.message}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {insights.weeklyProgress.length > 0 && (
              <Card className="card-wellness">
                <h2 className="text-2xl font-bold mb-4">Weekly Progress</h2>
                <div className="space-y-4">
                  {insights.weeklyProgress.map((week, idx) => (
                    <div key={idx} className="p-4 border rounded">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">Week of {new Date(week.week).toLocaleDateString()}</h3>
                        <Badge>{week.sessions} sessions</Badge>
                      </div>
                      <div className="grid md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Total Duration</p>
                          <p className="font-medium">{Math.round(week.totalDuration / 60)}h {week.totalDuration % 60}m</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Avg Pain Level</p>
                          <p className="font-medium">{week.avgPainLevel.toFixed(1)}/10</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProgressInsights;

