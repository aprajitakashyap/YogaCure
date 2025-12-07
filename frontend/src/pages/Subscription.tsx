import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import { subscriptionAPI, Plan, Subscription as SubscriptionType } from "@/services/api";
import { toast } from "sonner";
import { format } from "date-fns";

const Subscription = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionType | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [plansData, subscriptionData] = await Promise.all([
        subscriptionAPI.getPlans(),
        subscriptionAPI.getSubscription().catch(() => null),
      ]);
      setPlans(plansData.plans || []);
      setSubscription(subscriptionData?.subscription || null);
    } catch (error: any) {
      toast.error("Failed to load subscription data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (planId: string) => {
    if (planId === 'free') {
      toast.info("You're already on the free plan");
      return;
    }

    const selectedPlan = plans.find(p => p.id === planId);
    if (!selectedPlan) return;

    // Demo Payment Simulation
    const confirmMessage = `🎭 DEMO PAYMENT MODE\n\nPlan: ${selectedPlan.name}\nAmount: ₹${selectedPlan.amount}/month\n\nThis will simulate a payment and send a request to admin for approval.\n\nProceed with demo payment?`;
    
    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      setProcessing(true);
      
      // Simulate payment processing
      toast.loading("Processing demo payment...", { duration: 1500 });
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast.loading("Verifying payment...", { duration: 1000 });
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Create subscription request
      await subscriptionAPI.activateSubscription({
        plan: planId,
        paymentMethod: 'demo',
        transactionId: `DEMO_${Date.now()}`,
      });
      
      toast.success(`Payment request sent! Awaiting admin approval.`, { duration: 4000 });
      toast.info("Admin will review and activate your subscription shortly.", { duration: 4000 });
      
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to process payment");
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel your subscription?")) return;

    try {
      setProcessing(true);
      await subscriptionAPI.cancelSubscription();
      toast.success("Subscription cancelled successfully");
      // Force reload to get updated subscription data
      await loadData();
      // Refresh the page to ensure UI updates
      window.location.reload();
    } catch (error: any) {
      toast.error(error.message || "Failed to cancel subscription");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const currentPlan = plans.find(p => p.id === subscription?.plan || 'free');

  return (
    <div className="min-h-screen wellness-pattern">
      <Navbar showDashboard={true} />
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 text-white">Subscription Plans</h1>
          <p className="text-xl text-muted-foreground mb-4">
            Choose the plan that's right for you and continue your wellness journey
          </p>
          <div className="space-y-3 max-w-2xl mx-auto">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Premium Features:</strong> Unlock advanced analytics, personalized routines, and more with a premium subscription.
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                <strong>Demo Mode:</strong> Payment gateway integration is ready but requires Razorpay API keys. Subscriptions can be activated for testing without payment.
              </p>
            </div>
          </div>
        </div>

        {subscription && (
          <Card className="p-6 mb-10 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-2 text-slate-900">
                  Current Plan: {currentPlan?.name || 'Free'}
                </h3>
                <p className="text-sm text-slate-700 mb-1">
                  Status: <Badge 
                    variant={subscription.status === 'active' ? 'default' : 'secondary'}
                    className={subscription.status === 'active' ? 'bg-green-500' : ''}
                  >
                    {subscription.status}
                  </Badge>
                </p>
                {subscription.plan !== 'free' && subscription.endDate && (
                  <p className="text-sm text-slate-600 mt-1">
                    {subscription.status === 'active' ? 'Renews' : 'Expires'}: {format(new Date(subscription.endDate), "MMM d, yyyy")}
                  </p>
                )}
                {subscription.plan === 'free' && (
                  <p className="text-sm text-slate-600 mt-1">
                    Upgrade to unlock premium features
                  </p>
                )}
              </div>
              {subscription.status === 'active' && subscription.plan !== 'free' && (
                <Button variant="destructive" onClick={handleCancel}>
                  Cancel Subscription
                </Button>
              )}
            </div>
          </Card>
        )}

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => {
            const isCurrentPlan = subscription?.plan === plan.id;
            const isPremium = plan.id !== 'free';

            return (
              <Card
                key={plan.id}
                className={`card-wellness relative transition-all ${isCurrentPlan ? 'ring-2 ring-primary shadow-glow scale-105' : 'hover:scale-105'}`}
              >
                {isCurrentPlan && (
                  <Badge className="absolute top-4 right-4">Current Plan</Badge>
                )}
                <div className="mb-4">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">₹{plan.amount}</span>
                    {isPremium && <span className="text-muted-foreground">/month</span>}
                  </div>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                {!isCurrentPlan && (
                  <Button
                    className="w-full btn-wellness"
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={processing}
                  >
                    {processing ? "Activating..." : `Activate ${plan.name}`}
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Subscription;
