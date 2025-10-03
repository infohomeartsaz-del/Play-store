import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PayPalButton from "@/components/PayPalButton";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { 
  Crown, 
  Check, 
  X, 
  Shield,
  Zap,
  Brain,
  TrendingUp,
  Users,
  Headphones,
  FileText,
  Bell,
  Star
} from "lucide-react";

export default function Premium() {
  const { user, isPremium, upgradeSubscription } = useAuth();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly' | 'lifetime' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const plans = [
    {
      id: 'monthly' as const,
      name: 'Monthly',
      price: 14.99,
      originalPrice: null,
      savings: null,
      description: 'Perfect for trying premium features',
      features: [
        'All Premium Features',
        'Unlimited Predictions',
        'Priority Support'
      ]
    },
    {
      id: 'yearly' as const,
      name: 'Yearly',
      price: 149.99,
      originalPrice: 179.88, // 12 * 14.99
      savings: 17,
      description: 'Most popular choice',
      popular: true,
      features: [
        'All Premium Features',
        'Unlimited Predictions',
        'Priority Support',
        '17% Annual Savings'
      ]
    },
    {
      id: 'lifetime' as const,
      name: 'Lifetime',
      price: 399.99,
      originalPrice: 1499.00, // Theoretical 8+ years
      savings: 73,
      description: 'Best value - one time payment',
      features: [
        'All Premium Features',
        'Unlimited Predictions',
        'Priority Support',
        'One-time Payment',
        '73% Lifetime Savings'
      ]
    }
  ];

  const features = [
    {
      icon: Brain,
      title: 'Complete Match Database',
      description: '500+ leagues globally, 20 years of historical data, 1M+ match statistics, Real-time updates',
      color: 'text-primary bg-primary/10 border-primary/20'
    },
    {
      icon: TrendingUp,
      title: 'AI Analysis Engine',
      description: '75,000+ data points analyzed, 96.2% deep learning accuracy, Advanced machine learning, Deep neural networks',
      color: 'text-accent bg-accent/10 border-accent/20'
    },
    {
      icon: Users,
      title: 'Expert Analysis',
      description: 'Professional analytics, Detailed match insights, Strategic recommendations, Risk assessments',
      color: 'text-success bg-success/10 border-success/20'
    },
    {
      icon: Bell,
      title: 'Real-time Notifications',
      description: 'Live match updates every 15s, Instant goal alerts, Key event notifications, Lineup announcements',
      color: 'text-warning bg-warning/10 border-warning/20'
    },
    {
      icon: FileText,
      title: 'Advanced Analytics',
      description: 'Performance dashboards, Trend analysis, Comparison statistics, Excel/CSV export',
      color: 'text-destructive bg-destructive/10 border-destructive/20'
    },
    {
      icon: Headphones,
      title: 'VIP Support',
      description: '24/7 priority support, Dedicated account manager, Phone support available, 1-hour response time',
      color: 'text-secondary bg-secondary/10 border-secondary/20'
    }
  ];

  const comparisonFeatures = [
    { name: 'Daily Predictions', free: '1', premium: true },
    { name: 'Unlimited Predictions', free: false, premium: true },
    { name: 'AI Match Assistant', free: false, premium: true },
    { name: 'Ad-Free Experience', free: false, premium: true },
    { name: 'Priority Support', free: false, premium: true },
    { name: 'Advanced Analytics', free: false, premium: true },
    { name: 'Real-time Notifications', free: false, premium: true },
    { name: 'Data Export (Excel/CSV)', free: false, premium: true },
    { name: 'Early Access to Features', free: false, premium: true }
  ];

  const handlePlanSelect = (planId: 'monthly' | 'yearly' | 'lifetime') => {
    if (!user) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to upgrade to premium",
        variant: "destructive",
      });
      return;
    }

    if (isPremium) {
      toast({
        title: "Already Premium",
        description: "You already have an active premium subscription",
      });
      return;
    }

    setSelectedPlan(planId);
  };

  const handlePaymentSuccess = async (planId: 'monthly' | 'yearly' | 'lifetime', paypalSubscriptionId?: string) => {
    setIsProcessing(true);
    try {
      const result = await upgradeSubscription(planId, paypalSubscriptionId);
      if (result.success) {
        toast({
          title: "Subscription Upgraded!",
          description: "Welcome to SportAI Pro Premium! You now have access to all premium features.",
        });
        setSelectedPlan(null);
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      toast({
        title: "Upgrade Failed",
        description: error.message || "Failed to upgrade subscription",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen py-16 bg-gradient-to-b from-card/30 to-background" data-testid="premium-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-warning/20 rounded-full mb-4">
            <Crown className="text-warning text-3xl" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4" data-testid="page-title">Premium Membership</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Unlock the full potential of AI-powered sports predictions. Join thousands of successful users who trust our premium insights.
          </p>
        </div>

        {/* Stats Banner */}
        <Card className="glass-card rounded-2xl mb-12">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="text-5xl lg:text-7xl font-bold gradient-text mb-4" data-testid="users-count">34+</div>
              <div className="text-2xl font-semibold mb-2">Million Users</div>
              <div className="text-muted-foreground">Trusted by millions of sports enthusiasts worldwide who rely on our AI predictions for their success</div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-success mb-2">96.2%</div>
                <div className="text-sm text-muted-foreground">Accuracy Rate</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent mb-2">150+</div>
                <div className="text-sm text-muted-foreground">Countries</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">24/7</div>
                <div className="text-sm text-muted-foreground">AI Support</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-warning mb-2">5★</div>
                <div className="text-sm text-muted-foreground">User Rating</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Subscription Status */}
        {user && isPremium && (
          <Card className="glass-card rounded-2xl mb-12 border-success/50">
            <CardContent className="p-8 text-center">
              <Crown className="w-16 h-16 text-warning mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Premium Active</h2>
              <p className="text-muted-foreground">You currently have an active premium subscription with access to all features.</p>
            </CardContent>
          </Card>
        )}

        {/* Pricing Cards */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-8">Choose Your Plan</h2>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <Card 
                key={plan.id}
                className={`pricing-card glass-card rounded-2xl border-2 transition-all duration-300 hover:scale-105 ${
                  plan.popular 
                    ? 'border-warning shadow-lg' 
                    : selectedPlan === plan.id 
                      ? 'border-primary' 
                      : 'border-border'
                } ${isPremium ? 'opacity-50' : ''}`}
                data-testid={`plan-${plan.id}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 premium-badge px-4 py-1 rounded-full text-white text-sm font-semibold">
                    Most Popular
                  </div>
                )}
                
                <CardContent className="p-6">
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <div className="mb-2">
                      <span className="text-4xl font-bold">${plan.price}</span>
                      <span className="text-muted-foreground">
                        /{plan.id === 'lifetime' ? 'lifetime' : plan.id === 'yearly' ? 'year' : 'month'}
                      </span>
                    </div>
                    {plan.savings && (
                      <Badge className="bg-success/20 text-success border-success/30">
                        {plan.savings}% savings
                      </Badge>
                    )}
                    <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <Check className="text-success mr-3 w-4 h-4" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {selectedPlan === plan.id && !isPremium ? (
                    <div className="space-y-4">
                      <PayPalButton
                        amount={plan.price.toString()}
                        currency="USD"
                        intent="CAPTURE"
                      />
                      <Button
                        variant="ghost"
                        onClick={() => setSelectedPlan(null)}
                        className="w-full"
                        disabled={isProcessing}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      onClick={() => handlePlanSelect(plan.id)}
                      disabled={isPremium || isProcessing}
                      className={`w-full py-3 font-semibold transition ${
                        plan.popular
                          ? 'bg-gradient-to-r from-warning to-warning/80 text-white hover:opacity-90'
                          : plan.id === 'lifetime'
                            ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90'
                            : 'bg-card border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground'
                      }`}
                      data-testid={`select-${plan.id}`}
                    >
                      {isPremium ? 'Current Plan' : `Select ${plan.name}`}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8 flex items-center justify-center space-x-2 text-sm text-muted-foreground">
            <Shield className="text-success w-4 h-4" />
            <span>Secure payment with PayPal • Safe and reliable transactions</span>
          </div>
        </div>

        {/* Premium Features */}
        <Card className="glass-card rounded-2xl mb-12">
          <CardContent className="p-8">
            <h2 className="text-3xl font-bold text-center mb-8">What You Get with Premium</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className={`flex items-start space-x-4 p-4 rounded-lg border ${feature.color}`}
                >
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${feature.color.replace('text-', 'bg-').replace('/10', '/20')}`}>
                    <feature.icon className={`text-xl ${feature.color.split(' ')[0]}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">{feature.title}</h3>
                    <div className="text-sm text-muted-foreground">
                      {feature.description.split(', ').map((item, idx) => (
                        <div key={idx}>• {item}</div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Feature Comparison Table */}
        <Card className="glass-card rounded-2xl">
          <CardContent className="p-8">
            <h2 className="text-3xl font-bold text-center mb-8">Feature Comparison</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-4 px-6 font-semibold">Features</th>
                    <th className="text-center py-4 px-6 font-semibold text-muted-foreground">Free</th>
                    <th className="text-center py-4 px-6 font-semibold gradient-text">Premium</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {comparisonFeatures.map((feature, index) => (
                    <tr key={index}>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-2">
                          {feature.name === 'Daily Predictions' && <Brain className="text-accent w-4 h-4" />}
                          {feature.name === 'Unlimited Predictions' && <Zap className="text-primary w-4 h-4" />}
                          {feature.name === 'AI Match Assistant' && <Brain className="text-accent w-4 h-4" />}
                          {feature.name === 'Priority Support' && <Headphones className="text-warning w-4 h-4" />}
                          {feature.name === 'Advanced Analytics' && <TrendingUp className="text-success w-4 h-4" />}
                          {feature.name === 'Real-time Notifications' && <Bell className="text-primary w-4 h-4" />}
                          {feature.name === 'Data Export (Excel/CSV)' && <FileText className="text-accent w-4 h-4" />}
                          {feature.name === 'Ad-Free Experience' && <X className="text-muted w-4 h-4" />}
                          {feature.name === 'Early Access to Features' && <Star className="text-secondary w-4 h-4" />}
                          <span>{feature.name}</span>
                        </div>
                      </td>
                      <td className="text-center py-4 px-6">
                        {typeof feature.free === 'string' ? (
                          <Badge variant="outline" className="bg-muted/20 text-muted-foreground">
                            {feature.free}
                          </Badge>
                        ) : feature.free ? (
                          <Check className="text-success text-xl mx-auto" />
                        ) : (
                          <X className="text-destructive text-xl mx-auto" />
                        )}
                      </td>
                      <td className="text-center py-4 px-6">
                        {feature.premium ? (
                          <Check className="text-success text-xl mx-auto" />
                        ) : (
                          <X className="text-destructive text-xl mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!isPremium && (
              <div className="text-center mt-8">
                <Button 
                  size="lg"
                  className="px-8 py-4 bg-gradient-to-r from-warning to-warning/80 text-white rounded-lg font-semibold hover:opacity-90 transition"
                  onClick={() => handlePlanSelect('yearly')}
                  data-testid="upgrade-button"
                >
                  <Crown className="mr-2" />
                  Upgrade to Premium
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
