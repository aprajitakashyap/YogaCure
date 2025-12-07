import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dumbbell, Heart } from "lucide-react";
import { authAPI, setAuthToken } from "@/services/api";
import { toast } from "sonner";

const TrainerLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Signup form states
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirm, setSignUpConfirm] = useState("");

  useEffect(() => {
    // Check if already logged in as trainer
    const token = sessionStorage.getItem('auth_token_trainer');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.role === 'trainer' || payload.role === 'admin') {
          navigate("/dashboard");
        }
      } catch (e) {
        // Invalid token, continue to login
      }
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const data = await authAPI.login(email, password);
      
      // Check if user is trainer or admin
      if (data.user?.role !== 'trainer' && data.user?.role !== 'admin') {
        sessionStorage.removeItem('auth_token_trainer');
        toast.error("Access denied. Trainer credentials required.");
        return;
      }

      // Store trainer token
      if (data.token) {
        setAuthToken(data.token);
      }

      toast.success("Trainer login successful!");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Invalid trainer credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (signUpPassword !== signUpConfirm) {
      toast.error("Passwords do not match");
      return;
    }

    if (signUpPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    
    try {
      const data = await authAPI.register(signUpName, signUpEmail, signUpPassword, 'trainer');
      
      // Check if user was created with trainer role
      if (data.user?.role !== 'trainer') {
        localStorage.removeItem('auth_token');
        toast.error("Failed to create trainer account. Please contact support.");
        return;
      }

      // Store trainer token
      if (data.token) {
        setAuthToken(data.token);
      }

      toast.success("Trainer account created successfully!");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to create trainer account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 mb-4 shadow-lg">
            <Dumbbell className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Trainer Portal</h1>
          <p className="text-blue-300">YogaCure Trainer Dashboard</p>
        </div>

        <Card className="p-8 shadow-2xl bg-white/95 backdrop-blur">
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="trainer-email" className="text-slate-700">Email</Label>
                  <Input
                    id="trainer-email"
                    type="email"
                    placeholder="trainer@yogacure.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trainer-password" className="text-slate-700">Password</Label>
                  <Input
                    id="trainer-password"
                    type="password"
                    placeholder="Enter trainer password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign In as Trainer"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="trainer-signup-name" className="text-slate-700">Full Name</Label>
                  <Input
                    id="trainer-signup-name"
                    type="text"
                    placeholder="John Doe"
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    required
                    className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trainer-signup-email" className="text-slate-700">Email</Label>
                  <Input
                    id="trainer-signup-email"
                    type="email"
                    placeholder="trainer@yogacure.com"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    required
                    className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trainer-signup-password" className="text-slate-700">Password</Label>
                  <Input
                    id="trainer-signup-password"
                    type="password"
                    placeholder="Create a strong password (min 6 characters)"
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    required
                    className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trainer-signup-confirm" className="text-slate-700">Confirm Password</Label>
                  <Input
                    id="trainer-signup-confirm"
                    type="password"
                    placeholder="Confirm your password"
                    value={signUpConfirm}
                    onChange={(e) => setSignUpConfirm(e.target.value)}
                    required
                    className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating account..." : "Create Trainer Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-center text-sm text-slate-500">
              Regular user?{" "}
              <a href="/auth" className="text-blue-600 hover:underline">
                Go to user login
              </a>
            </p>
          </div>
        </Card>

        <p className="text-center text-xs text-blue-400 mt-6">
          Trainer access only. Manage your clients' wellness journeys.
        </p>
      </div>
    </div>
  );
};

export default TrainerLogin;

