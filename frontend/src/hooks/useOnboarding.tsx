import { useState } from "react";
import { profileAPI, setAuthToken, getToken } from "@/services/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useBackendAuth } from "@/hooks/useBackendAuth";
import type { BasicsFormData, LifestyleFormData, MedicalFormData, PainFormData, GoalsFormData } from "@/lib/validations/onboarding";

export const useOnboarding = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useBackendAuth();

  const [basicsData, setBasicsData] = useState<BasicsFormData | null>(null);
  const [lifestyleData, setLifestyleData] = useState<LifestyleFormData | null>(null);
  const [medicalData, setMedicalData] = useState<MedicalFormData | null>(null);
  const [painData, setPainData] = useState<PainFormData | null>(null);
  const [goalsData, setGoalsData] = useState<GoalsFormData | null>(null);

  const saveBasics = async (data: BasicsFormData) => {
    try {
      setBasicsData(data);
      // Optionally save to backend immediately
      await profileAPI.updateProfile({
        age: data.age,
        gender: data.gender,
        height_cm: data.height_cm,
        weight_kg: data.weight_kg,
        occupation: data.occupation,
      });
      return true;
    } catch (error) {
      console.error("Error saving basics:", error);
      return true; // Continue even if save fails
    }
  };

  const saveLifestyle = async (data: LifestyleFormData) => {
    try {
      setLifestyleData(data);
      await profileAPI.updateHealthData({
        lifestyle: {
          activityLevel: data.activityLevel,
          exerciseFrequency: data.exerciseFrequency,
          sleepHours: data.sleepHours,
          stressLevel: data.stressLevel,
        },
      });
      return true;
    } catch (error) {
      console.error("Error saving lifestyle:", error);
      return true;
    }
  };

  const saveMedical = async (data: MedicalFormData) => {
    try {
      setMedicalData(data);
      await profileAPI.updateHealthData({
        medical: {
          conditions: data.conditions || [],
          medications: data.medications || [],
          surgeries: data.surgeries || [],
          injuries: data.injuries || [],
        },
      });
      return true;
    } catch (error) {
      console.error("Error saving medical:", error);
      return true;
    }
  };

  const savePain = async (data: PainFormData) => {
    try {
      setPainData(data);
      await profileAPI.updateHealthData({
        pain: {
          areas: data.areas || [],
          intensity: data.intensity,
          frequency: data.frequency,
        },
      });
      return true;
    } catch (error) {
      console.error("Error saving pain:", error);
      return true;
    }
  };

  const saveGoals = async (data: GoalsFormData) => {
    try {
      setGoalsData(data);
      await profileAPI.updateHealthData({
        goals: {
          primary: data.primaryGoals || [],
          secondary: data.secondaryGoals || [],
          preferences: data.preferences || [],
        },
      });
      return true;
    } catch (error) {
      console.error("Error saving goals:", error);
      return true;
    }
  };

  const completeOnboarding = async () => {
    try {
      setLoading(true);

      // Save any remaining data
      if (basicsData) {
        await profileAPI.updateProfile({
          age: basicsData.age,
          gender: basicsData.gender,
          height_cm: basicsData.height_cm,
          weight_kg: basicsData.weight_kg,
          occupation: basicsData.occupation,
        });
      }

      // Complete onboarding - this returns a new token with updated status
      const result = await profileAPI.completeOnboarding();
      
      console.log('Onboarding completion result:', result);
      
      if (!result || !result.token) {
        throw new Error('Failed to complete onboarding - no token received');
      }
      
      // Update token immediately
      setAuthToken(result.token);
      console.log('Token updated in localStorage');
      
      // Verify token was saved
      const savedToken = getToken();
      if (!savedToken || savedToken !== result.token) {
        console.error('Token was not saved correctly');
        // Try saving again
        setAuthToken(result.token);
      }
      
      // Decode the new token to verify it has the correct onboarding status
      try {
        const payload = JSON.parse(atob(result.token.split('.')[1]));
        console.log('New token payload:', payload);
        
        if (payload.onboardingCompleted !== true) {
          console.error('Token does not have onboardingCompleted=true');
          throw new Error('Onboarding status not updated in token');
        }
      } catch (e) {
        console.error('Error verifying token:', e);
        throw e;
      }
      
      // Refresh user state with the new token
      const updatedUser = await refreshUser();
      console.log('User state after refresh:', updatedUser);
      
      if (!updatedUser || updatedUser.onboardingCompleted !== true) {
        throw new Error('User state was not updated correctly after onboarding completion');
      }
      
      toast.success("Profile completed successfully! 🎉");
      
      // Use window.location for a hard redirect to ensure clean state
      // This forces a full page reload with the new token
      // The delay ensures the toast is visible
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 300);
      
      return true;
    } catch (error: any) {
      console.error("Onboarding error:", error);
      toast.error(error.message || "Failed to save your profile");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    saveBasics,
    saveLifestyle,
    saveMedical,
    savePain,
    saveGoals,
    completeOnboarding,
  };
};
