import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Heart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import OnboardingBasics from "@/components/onboarding/OnboardingBasics";
import OnboardingLifestyle from "@/components/onboarding/OnboardingLifestyle";
import OnboardingMedical from "@/components/onboarding/OnboardingMedical";
import OnboardingPain from "@/components/onboarding/OnboardingPain";
import OnboardingGoals from "@/components/onboarding/OnboardingGoals";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useBackendAuth } from "@/hooks/useBackendAuth";
import { toast } from "sonner";

const Onboarding = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useBackendAuth();
  const { loading, completeOnboarding } = useOnboarding();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  // Redirect to auth if not logged in, or to dashboard if already completed
  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Please sign in to continue");
      navigate("/auth");
    } else if (!authLoading && user && user.onboardingCompleted === true) {
      // Already completed onboarding, redirect to dashboard immediately
      console.log('User already completed onboarding, redirecting to dashboard');
      navigate("/dashboard", { replace: true });
    }
  }, [user, authLoading, navigate]);

  const steps = [
    { number: 1, title: "Account & Basics", component: OnboardingBasics },
    { number: 2, title: "Lifestyle & Habits", component: OnboardingLifestyle },
    { number: 3, title: "Medical History", component: OnboardingMedical },
    { number: 4, title: "Pain Assessment", component: OnboardingPain },
    { number: 5, title: "Goals & Preferences", component: OnboardingGoals },
  ];

  const CurrentStepComponent = steps[currentStep - 1].component;
  const progress = (currentStep / totalSteps) * 100;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    const success = await completeOnboarding();
    if (!success) {
      toast.error("Please complete all required steps");
    }
  };

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <nav className="border-b bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">YogaCure</span>
          </Link>
          <div className="text-sm text-muted-foreground">
            Step {currentStep} of {totalSteps}
          </div>
        </div>
      </nav>

      {/* Progress Bar */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b">
        <div className="container mx-auto px-4 py-4">
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <Card className="p-8 shadow-large">
            {/* Step Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">{steps[currentStep - 1].title}</h2>
              <p className="text-muted-foreground">
                Help us understand your health profile to create the perfect plan for you
              </p>
            </div>

            {/* Step Content */}
            <div className="mb-8">
              <CurrentStepComponent onNext={handleNext} />
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-6 border-t">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="transition-smooth"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>

              {currentStep === totalSteps ? (
                <Button 
                  onClick={handleComplete} 
                  className="gradient-primary shadow-glow"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Complete Assessment"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  form={`step-${currentStep}-form`}
                  className="gradient-primary shadow-glow"
                >
                  Next Step
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </Card>

          {/* Step Indicators */}
          <div className="mt-8 flex justify-center gap-4">
            {steps.map((step) => (
              <div
                key={step.number}
                className={`flex items-center gap-2 ${
                  step.number === currentStep
                    ? "text-primary"
                    : step.number < currentStep
                    ? "text-primary/50"
                    : "text-muted-foreground"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-smooth ${
                    step.number === currentStep
                      ? "gradient-primary text-white shadow-glow"
                      : step.number < currentStep
                      ? "bg-primary/20"
                      : "bg-muted"
                  }`}
                >
                  {step.number}
                </div>
                <span className="hidden md:inline text-sm font-medium">{step.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
