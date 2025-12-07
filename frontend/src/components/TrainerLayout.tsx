import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dumbbell, LogOut, LayoutDashboard, Users, Target, BarChart3, Activity } from "lucide-react";
import { useBackendAuth } from "@/hooks/useBackendAuth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TrainerLayoutProps {
  children: React.ReactNode;
}

const TrainerLayout = ({ children }: TrainerLayoutProps) => {
  const { user, signOut } = useBackendAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Trainer Navbar */}
      <nav className="sticky top-0 z-50 bg-gradient-to-r from-blue-900 to-indigo-900 border-b border-blue-800 shadow-lg">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg">
              <Dumbbell className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-white">Trainer Portal</span>
              <p className="text-xs text-blue-300">YogaCure Trainer Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-blue-200">Welcome, {user?.name}</span>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="text-blue-200 hover:text-white hover:bg-blue-800"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-white border-r border-slate-200 shadow-sm">
          <nav className="p-4 space-y-2">
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start text-slate-700 hover:bg-slate-100",
                (isActive("/dashboard") || location.pathname === "/") && !isActive("/users") && !isActive("/routines") && !isActive("/progress") && !isActive("/analytics") ? "bg-slate-100 text-slate-900 font-semibold" : ""
              )}
              onClick={() => navigate("/dashboard")}
            >
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start text-slate-700 hover:bg-slate-100",
                isActive("/users") ? "bg-slate-100 text-slate-900 font-semibold" : ""
              )}
              onClick={() => navigate("/users")}
            >
              <Users className="h-4 w-4 mr-2" />
              My Clients
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start text-slate-700 hover:bg-slate-100",
                isActive("/routines") ? "bg-slate-100 text-slate-900 font-semibold" : ""
              )}
              onClick={() => navigate("/routines")}
            >
              <Target className="h-4 w-4 mr-2" />
              Routines
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start text-slate-700 hover:bg-slate-100",
                isActive("/progress") ? "bg-slate-100 text-slate-900 font-semibold" : ""
              )}
              onClick={() => navigate("/progress")}
            >
              <Activity className="h-4 w-4 mr-2" />
              Progress Tracking
            </Button>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start text-slate-700 hover:bg-slate-100",
                isActive("/analytics") ? "bg-slate-100 text-slate-900 font-semibold" : ""
              )}
              onClick={() => navigate("/analytics")}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default TrainerLayout;

