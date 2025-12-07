import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, LogOut, LayoutDashboard, Users, Target, BarChart3 } from "lucide-react";
import { useBackendAuth } from "@/hooks/useBackendAuth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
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
      {/* Admin Navbar */}
      <nav className="sticky top-0 z-50 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 shadow-lg">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-white">Admin Portal</span>
              <p className="text-xs text-slate-400">YogaCure Administration</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300">Welcome, {user?.name}</span>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="text-slate-300 hover:text-white hover:bg-slate-700"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      <div className="flex min-h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 shadow-sm sticky top-[73px] h-[calc(100vh-73px)] overflow-y-auto">
          <nav className="p-4 space-y-2">
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start text-slate-700 hover:bg-slate-100",
                (isActive("/dashboard") || location.pathname === "/") && !isActive("/users") && !isActive("/routines") && !isActive("/analytics") ? "bg-slate-100 text-slate-900 font-semibold" : ""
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
                isActive("/dashboard") && !isActive("/analytics") ? "bg-slate-100 text-slate-900 font-semibold" : ""
              )}
              onClick={() => navigate("/dashboard")}
            >
              <Users className="h-4 w-4 mr-2" />
              Users & Routines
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
        <main className="flex-1 p-8 bg-slate-50 min-h-full w-full overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

