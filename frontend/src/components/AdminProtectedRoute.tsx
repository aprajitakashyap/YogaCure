import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useBackendAuth } from "@/hooks/useBackendAuth";

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

export const AdminProtectedRoute = ({ children }: AdminProtectedRouteProps) => {
  const { user, loading } = useBackendAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'admin') {
    // Clear token if wrong role to prevent blank screen
    sessionStorage.removeItem('auth_token_admin');
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

