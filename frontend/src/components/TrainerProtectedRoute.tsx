import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useBackendAuth } from "@/hooks/useBackendAuth";

interface TrainerProtectedRouteProps {
  children: React.ReactNode;
}

export const TrainerProtectedRoute = ({ children }: TrainerProtectedRouteProps) => {
  const { user, loading } = useBackendAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-blue-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'trainer' && user.role !== 'admin') {
    // Clear token if wrong role to prevent blank screen
    sessionStorage.removeItem('auth_token_trainer');
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

