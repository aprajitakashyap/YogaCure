import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Routines from "./pages/Routines";
import RoutineDetail from "./pages/RoutineDetail";
import RoutineForm from "./pages/RoutineForm";
import GenerateRoutine from "./pages/GenerateRoutine";
import RecommendedRoutineDetail from "./pages/RecommendedRoutineDetail";
import Profile from "./pages/Profile";
import Progress from "./pages/Progress";
import LogProgress from "./pages/LogProgress";
import Subscription from "./pages/Subscription";
import ProgressInsights from "./pages/ProgressInsights";
import YogaPoseLibrary from "./pages/YogaPoseLibrary";
import ResetPassword from "./pages/ResetPassword";
import HealthDataEdit from "./pages/HealthDataEdit";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/health"
            element={
              <ProtectedRoute>
                <HealthDataEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <Onboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireOnboarding>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/routines"
            element={
              <ProtectedRoute requireOnboarding>
                <Routines />
              </ProtectedRoute>
            }
          />
          <Route
            path="/routines/new"
            element={
              <ProtectedRoute requireOnboarding>
                <RoutineForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/routines/:id"
            element={
              <ProtectedRoute requireOnboarding>
                <RoutineDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/routines/:id/edit"
            element={
              <ProtectedRoute requireOnboarding>
                <RoutineForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/routines/generate"
            element={
              <ProtectedRoute requireOnboarding>
                <GenerateRoutine />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recommended/:id"
            element={
              <ProtectedRoute requireOnboarding>
                <RecommendedRoutineDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute requireOnboarding>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/progress"
            element={
              <ProtectedRoute requireOnboarding>
                <Progress />
              </ProtectedRoute>
            }
          />
          <Route
            path="/progress/new"
            element={
              <ProtectedRoute requireOnboarding>
                <LogProgress />
              </ProtectedRoute>
            }
          />
          <Route
            path="/subscription"
            element={
              <ProtectedRoute requireOnboarding>
                <Subscription />
              </ProtectedRoute>
            }
          />
          <Route
            path="/insights"
            element={
              <ProtectedRoute requireOnboarding>
                <ProgressInsights />
              </ProtectedRoute>
            }
          />
          {/* Public Yoga Pose Library */}
          <Route path="/poses" element={<YogaPoseLibrary />} />
          {/* Public Reset Password */}
          <Route path="/reset-password" element={<ResetPassword />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
