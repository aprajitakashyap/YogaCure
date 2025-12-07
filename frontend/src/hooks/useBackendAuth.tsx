import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { authAPI, setAuthToken, removeAuthToken, getToken } from "@/services/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  onboardingCompleted: boolean;
}

export const useBackendAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing token and validate
    const loadUser = () => {
      const token = getToken();
      if (token) {
        // Try to decode token to get user info
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          // Check if token is expired
          if (payload.exp && payload.exp * 1000 < Date.now()) {
            removeAuthToken();
            setUser(null);
            setLoading(false);
            return;
          }
          // Set user from token payload (basic info)
          const userData = {
            id: payload.id,
            name: payload.name || 'User',
            email: payload.email || '',
            role: payload.role || 'user',
            onboardingCompleted: payload.onboardingCompleted === true, // Explicit boolean
          };
          setUser(userData);
          console.log('User loaded from token:', userData);
        } catch (e) {
          console.error('Error decoding token:', e);
          // Invalid token, remove it
          removeAuthToken();
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };
    
    loadUser();
    
    // Listen for storage changes (in case token is updated in another tab/window)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_token') {
        loadUser();
      }
    };
    
    // Listen for custom token update events (same window)
    const handleTokenUpdate = () => {
      loadUser();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authTokenUpdated', handleTokenUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authTokenUpdated', handleTokenUpdate);
    };
  }, []);

  const signUp = async (email: string, password: string, firstName: string, lastName: string) => {
    try {
      const name = `${firstName} ${lastName}`.trim();
      const data = await authAPI.register(name, email, password);
      
      if (data.token) {
        setAuthToken(data.token);
        // Decode token to get user info
        try {
          const payload = JSON.parse(atob(data.token.split('.')[1]));
          const userData = {
            id: payload.id,
            name: payload.name || name,
            email: payload.email || email,
            role: payload.role || 'user',
            onboardingCompleted: payload.onboardingCompleted === true, // Explicit boolean check
          };
          setUser(userData);
        } catch (e) {
          // Fallback to API response
          const userData = data.user || {
            id: '',
            name: name,
            email: email,
            role: 'user',
            onboardingCompleted: false
          };
          setUser(userData);
        }
      } else {
        const userData = data.user || {
          id: '',
          name: name,
          email: email,
          role: 'user',
          onboardingCompleted: false
        };
        setUser(userData);
      }
      
      toast.success("Account created! Redirecting to onboarding...");
      navigate("/onboarding");
      return { data, error: null };
    } catch (error: any) {
      toast.error(error.message || "Failed to create account");
      return { data: null, error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const data = await authAPI.login(email, password);
      
      if (data.token) {
        setAuthToken(data.token);
        // Decode token to get user info
        try {
          const payload = JSON.parse(atob(data.token.split('.')[1]));
          const userData = {
            id: payload.id,
            name: payload.name || data.user?.name,
            email: payload.email || email,
            role: payload.role || 'user',
            onboardingCompleted: payload.onboardingCompleted === true, // Explicit boolean check
          };
          setUser(userData);
          
          // Check onboarding status from token payload
          if (userData.onboardingCompleted) {
            toast.success("Welcome back!");
            navigate("/dashboard");
          } else {
            toast.success("Please complete your profile");
            navigate("/onboarding");
          }
        } catch (e) {
          // Fallback to API response
          const userData = data.user || {
            id: '',
            name: '',
            email: email,
            role: 'user',
            onboardingCompleted: false
          };
          setUser(userData);
          
          if (userData.onboardingCompleted) {
            toast.success("Welcome back!");
            navigate("/dashboard");
          } else {
            toast.success("Please complete your profile");
            navigate("/onboarding");
          }
        }
      } else {
        const userData = data.user || {
          id: '',
          name: '',
          email: email,
          role: 'user',
          onboardingCompleted: false
        };
        setUser(userData);
        
        if (userData.onboardingCompleted) {
          toast.success("Welcome back!");
          navigate("/dashboard");
        } else {
          toast.success("Please complete your profile");
          navigate("/onboarding");
        }
      }

      return { data, error: null };
    } catch (error: any) {
      toast.error(error.message || "Failed to sign in");
      return { data: null, error };
    }
  };

  const signOut = async () => {
    try {
      removeAuthToken();
      setUser(null);
      toast.success("Signed out successfully");
      navigate("/");
    } catch (error: any) {
      toast.error(error.message || "Failed to sign out");
    }
  };

  const refreshUser = async () => {
    const token = getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        // Check if token is expired
        if (payload.exp && payload.exp * 1000 < Date.now()) {
          removeAuthToken();
          setUser(null);
          return;
        }
        // Update user from token - force update
        const updatedUser = {
          id: payload.id,
          name: payload.name || 'User',
          email: payload.email || '',
          role: payload.role || 'user',
          onboardingCompleted: payload.onboardingCompleted === true, // Explicit boolean check
        };
        setUser(updatedUser);
        console.log('User state refreshed:', updatedUser);
        return updatedUser;
      } catch (e) {
        console.error('Error refreshing user:', e);
        removeAuthToken();
        setUser(null);
      }
    } else {
      setUser(null);
    }
  };

  return {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    refreshUser,
  };
};

