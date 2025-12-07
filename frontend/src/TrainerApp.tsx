import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import TrainerLogin from "./pages/TrainerLogin";
import TrainerDashboard from "./pages/TrainerDashboard";
import TrainerUsers from "./pages/TrainerUsers";
import TrainerUserDetails from "./pages/TrainerUserDetails";
import TrainerRoutines from "./pages/TrainerRoutines";
import TrainerRoutineForm from "./pages/TrainerRoutineForm";
import TrainerProgress from "./pages/TrainerProgress";
import TrainerAnalytics from "./pages/TrainerAnalytics";
import { TrainerProtectedRoute } from "./components/TrainerProtectedRoute";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const TrainerApp = () => (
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
          <Route path="/login" element={<TrainerLogin />} />
          <Route
            path="/dashboard"
            element={
              <TrainerProtectedRoute>
                <TrainerDashboard />
              </TrainerProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <TrainerProtectedRoute>
                <TrainerUsers />
              </TrainerProtectedRoute>
            }
          />
          <Route
            path="/users/:id"
            element={
              <TrainerProtectedRoute>
                <TrainerUserDetails />
              </TrainerProtectedRoute>
            }
          />
          <Route
            path="/routines"
            element={
              <TrainerProtectedRoute>
                <TrainerRoutines />
              </TrainerProtectedRoute>
            }
          />
          <Route
            path="/routines/new"
            element={
              <TrainerProtectedRoute>
                <TrainerRoutineForm />
              </TrainerProtectedRoute>
            }
          />
          <Route
            path="/routines/:id/edit"
            element={
              <TrainerProtectedRoute>
                <TrainerRoutineForm />
              </TrainerProtectedRoute>
            }
          />
          <Route
            path="/progress"
            element={
              <TrainerProtectedRoute>
                <TrainerProgress />
              </TrainerProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <TrainerProtectedRoute>
                <TrainerAnalytics />
              </TrainerProtectedRoute>
            }
          />
          {/* Root redirects to dashboard if authenticated, login if not */}
          <Route
            path="/"
            element={
              <TrainerProtectedRoute>
                <TrainerDashboard />
              </TrainerProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default TrainerApp;

