import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  Target,
  TrendingUp,
  Activity,
  BarChart3,
  Calendar,
} from "lucide-react";
import TrainerLayout from "@/components/TrainerLayout";
import { trainerAPI } from "@/services/api";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AnalyticsData {
  userGrowth: Array<{
    _id: { year: number; month: number; day: number };
    count: number;
  }>;
  routineStats: Array<{
    _id: string;
    totalRoutines: number;
    totalProgress: number;
    completedProgress: number;
  }>;
  progressTrends: Array<{
    _id: { year: number; month: number; day: number };
    total: number;
    completed: number;
    avgPainLevel: number | null;
  }>;
  popularRoutines: Array<{
    _id: string;
    title: string;
    difficulty: string;
    progressCount: number;
  }>;
  engagementMetrics: Array<{
    userName: string;
    userEmail: string;
    totalSessions: number;
    completedSessions: number;
    totalDuration: number;
    completionRate: number;
  }>;
  overallStats: {
    totalUsers: number;
    totalRoutines: number;
    totalProgress: number;
    activeUsers: number;
    period: number;
  };
}

const TrainerAnalytics = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadAnalytics();
  }, [days]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await trainerAPI.getAnalytics(days);
      setAnalytics(data);
    } catch (error: any) {
      console.error("Analytics error:", error);
      toast.error(error.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <TrainerLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-500">Loading analytics...</div>
        </div>
      </TrainerLayout>
    );
  }

  if (!analytics) {
    return (
      <TrainerLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-500">No analytics data available</div>
        </div>
      </TrainerLayout>
    );
  }

  const formatDate = (dateObj: { year: number; month: number; day: number }) => {
    return `${dateObj.month}/${dateObj.day}/${dateObj.year}`;
  };

  const getCompletionRate = (completed: number, total: number) => {
    if (total === 0) return 0;
    return ((completed / total) * 100).toFixed(1);
  };

  return (
    <TrainerLayout>
      <div className="space-y-6 w-full">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Analytics Dashboard</h1>
            <p className="text-slate-600 mt-1">
              Insights into your clients' progress and routine performance
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={days.toString()} onValueChange={(value) => setDays(parseInt(value))}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={loadAnalytics} variant="outline">
              Refresh
            </Button>
          </div>
        </div>

        {/* Overall Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Clients</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {analytics.overallStats.totalUsers}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">My Routines</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {analytics.overallStats.totalRoutines}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                <Target className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Progress</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {analytics.overallStats.totalProgress}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                <Activity className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Active Clients</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {analytics.overallStats.activeUsers}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Last {analytics.overallStats.period} days
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Routine Stats by Difficulty */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-5 w-5 text-slate-700" />
              <h2 className="text-xl font-semibold text-slate-900">
                My Routines by Difficulty
              </h2>
            </div>
            {analytics.routineStats.length > 0 ? (
              <div className="space-y-4">
                {analytics.routineStats.map((stat) => (
                  <div key={stat._id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-700 capitalize">
                        {stat._id}
                      </span>
                      <span className="text-sm text-slate-600">
                        {stat.totalRoutines} routines
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${stat.totalProgress > 0 ? (stat.completedProgress / stat.totalProgress) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {stat.completedProgress} / {stat.totalProgress} completed
                      </span>
                      <span>
                        {getCompletionRate(stat.completedProgress, stat.totalProgress)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-center py-8">No routine stats available</p>
            )}
          </Card>

          {/* Popular Routines */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-5 w-5 text-slate-700" />
              <h2 className="text-xl font-semibold text-slate-900">
                Most Popular Routines
              </h2>
            </div>
            {analytics.popularRoutines.length > 0 ? (
              <div className="space-y-3">
                {analytics.popularRoutines.slice(0, 10).map((routine, index) => (
                  <div
                    key={routine._id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-600">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{routine.title}</p>
                        <p className="text-xs text-slate-500 capitalize">
                          {routine.difficulty}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900">
                        {routine.progressCount}
                      </p>
                      <p className="text-xs text-slate-500">sessions</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-center py-8">No popular routines available</p>
            )}
          </Card>
        </div>

        {/* Client Growth Chart */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-slate-700" />
            <h2 className="text-xl font-semibold text-slate-900">Client Growth</h2>
          </div>
          {analytics.userGrowth.length > 0 ? (
            <div className="space-y-2">
              <div className="grid grid-cols-5 gap-2 text-xs text-slate-600 mb-2">
                <div>Date</div>
                <div className="text-right">New Clients</div>
                <div className="text-right">Cumulative</div>
                <div className="text-right">Growth %</div>
                <div className="text-right">Trend</div>
              </div>
              {analytics.userGrowth.map((growth, index) => {
                const cumulative = analytics.userGrowth
                  .slice(0, index + 1)
                  .reduce((sum, g) => sum + g.count, 0);
                const prevCumulative = index > 0
                  ? analytics.userGrowth
                      .slice(0, index)
                      .reduce((sum, g) => sum + g.count, 0)
                  : 0;
                const growthPercent = prevCumulative > 0
                  ? ((growth.count / prevCumulative) * 100).toFixed(1)
                  : "0.0";

                return (
                  <div
                    key={`${growth._id.year}-${growth._id.month}-${growth._id.day}`}
                    className="grid grid-cols-5 gap-2 p-2 hover:bg-slate-50 rounded"
                  >
                    <div className="text-sm">{formatDate(growth._id)}</div>
                    <div className="text-right text-sm font-medium">
                      {growth.count}
                    </div>
                    <div className="text-right text-sm">{cumulative}</div>
                    <div className="text-right text-sm">{growthPercent}%</div>
                    <div className="text-right">
                      {growth.count > 0 ? (
                        <span className="text-green-600 text-sm">↑</span>
                      ) : (
                        <span className="text-slate-400 text-sm">-</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-8">No client growth data available</p>
          )}
        </Card>

        {/* Client Engagement Metrics */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-5 w-5 text-slate-700" />
            <h2 className="text-xl font-semibold text-slate-900">Top Engaged Clients</h2>
          </div>
          {analytics.engagementMetrics.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                      Client
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                      Sessions
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                      Completed
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                      Duration (min)
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                      Completion Rate
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.engagementMetrics.map((metric, index) => (
                    <tr
                      key={index}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-slate-900">
                            {metric.userName}
                          </p>
                          <p className="text-xs text-slate-500">{metric.userEmail}</p>
                        </div>
                      </td>
                      <td className="text-right py-3 px-4 text-sm">
                        {metric.totalSessions}
                      </td>
                      <td className="text-right py-3 px-4 text-sm">
                        {metric.completedSessions}
                      </td>
                      <td className="text-right py-3 px-4 text-sm">
                        {metric.totalDuration}
                      </td>
                      <td className="text-right py-3 px-4">
                        <span className="font-semibold text-slate-900">
                          {metric.completionRate.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-slate-500 text-center py-8">
              No engagement metrics available
            </p>
          )}
        </Card>

        {/* Progress Trends */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-5 w-5 text-slate-700" />
            <h2 className="text-xl font-semibold text-slate-900">Client Progress Trends</h2>
          </div>
          {analytics.progressTrends.length > 0 ? (
            <div className="space-y-2">
              <div className="grid grid-cols-5 gap-2 text-xs text-slate-600 mb-2">
                <div>Date</div>
                <div className="text-right">Total</div>
                <div className="text-right">Completed</div>
                <div className="text-right">Avg Pain</div>
                <div className="text-right">Rate</div>
              </div>
              {analytics.progressTrends.map((trend) => (
                <div
                  key={`${trend._id.year}-${trend._id.month}-${trend._id.day}`}
                  className="grid grid-cols-5 gap-2 p-2 hover:bg-slate-50 rounded"
                >
                  <div className="text-sm">{formatDate(trend._id)}</div>
                  <div className="text-right text-sm">{trend.total}</div>
                  <div className="text-right text-sm font-medium">
                    {trend.completed}
                  </div>
                  <div className="text-right text-sm">
                    {trend.avgPainLevel !== null
                      ? trend.avgPainLevel.toFixed(1)
                      : "N/A"}
                  </div>
                  <div className="text-right text-sm">
                    {getCompletionRate(trend.completed, trend.total)}%
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-8">
              No progress trends available
            </p>
          )}
        </Card>
      </div>
    </TrainerLayout>
  );
};

export default TrainerAnalytics;

