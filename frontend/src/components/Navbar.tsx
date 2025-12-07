import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, LogOut, BookOpen } from "lucide-react";
import { useBackendAuth } from "@/hooks/useBackendAuth";

interface NavbarProps {
  showDashboard?: boolean;
  showProfile?: boolean;
  showAdmin?: boolean;
  showGroups?: boolean;
}

const Navbar = ({
  showDashboard = true,
  showProfile = false,
  showAdmin = false,
  showGroups = false,
}: NavbarProps) => {
  const { user, signOut } = useBackendAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigate("/dashboard")}
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 transition-transform group-hover:scale-105">
            <Heart className="h-6 w-6 text-white fill-white" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            YogaCure
          </span>
        </div>

        {/* Right Buttons */}
        <div className="flex items-center gap-2">
          <Link to="/poses">
            <Button variant="ghost" className="rounded-lg hover:bg-slate-100">
              <BookOpen className="h-4 w-4 mr-2" />
              Pose Library
            </Button>
          </Link>

          {user && (
            <Button
              variant="ghost"
              onClick={signOut}
              className="rounded-lg hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
