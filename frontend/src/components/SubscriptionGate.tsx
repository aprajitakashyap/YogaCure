import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Lock } from "lucide-react";
import { subscriptionAPI } from "@/services/api";
import { toast } from "sonner";

interface SubscriptionGateProps {
  children: React.ReactNode;
  feature?: string;
  requiredPlan?: string;
}

export const SubscriptionGate = ({ children, feature, requiredPlan = "premium" }: SubscriptionGateProps) => {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkAccess();
  }, [feature, requiredPlan]);

  const checkAccess = async () => {
    try {
      setLoading(true);
      
      // Check subscription status
      const subscription = await subscriptionAPI.getSubscription().catch(() => null);
      const subscriptionData = subscription?.subscription;
      
      // Check specific feature access if provided
      if (feature) {
        const accessCheck = await subscriptionAPI.checkAccess(feature).catch(() => ({ hasAccess: false }));
        setHasAccess(accessCheck.hasAccess === true);
      } else {
        // Check if user has any active subscription (not free)
        const isSubscribed = subscriptionData && 
          subscriptionData.plan !== 'free' && 
          subscriptionData.status === 'active';
        setHasAccess(isSubscribed === true);
      }
    } catch (error: any) {
      console.error('Error checking subscription access:', error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-50 p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Lock className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Premium Feature</h2>
          <p className="text-slate-600 mb-6">
            {feature 
              ? `This feature requires a premium subscription.`
              : `This feature requires an active subscription. Upgrade to access expenses, settlements, and other premium features.`
            }
          </p>
          <div className="flex flex-col gap-3">
            <Button 
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
              onClick={() => navigate("/subscription")}
            >
              <Shield className="h-4 w-4 mr-2" />
              View Subscription Plans
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};

