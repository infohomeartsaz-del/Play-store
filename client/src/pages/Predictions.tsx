import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import PredictionCard from "@/components/PredictionCard";
import UpgradeCTA from "@/components/UpgradeCTA";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { getAuthHeaders } from "@/lib/auth";
import { Brain, Crown, Lock, AlertCircle, Zap, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  league: string;
  matchDate: string;
  stadium?: string;
}

interface Prediction {
  id: string;
  prediction: string;
  confidence: "low" | "medium" | "high";
  homeWinProbability: string;
  drawProbability: string;
  awayWinProbability: string;
  analysis: string;
  detailedAnalysis?: any;
  isPremium: boolean;
  match: Match;
}

export default function Predictions() {
  const { user, isPremium, stats } = useAuth();
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState<'free' | 'premium'>('free');

  // Fetch daily free prediction
  const { data: freePredictionData, isLoading: freeLoading } = useQuery({
    queryKey: ['/api/predictions/daily-free'],
    refetchInterval: 60000, // Refetch every minute
  });

  // Fetch premium predictions (only for premium users)
  const { data: premiumPredictionsData, isLoading: premiumLoading } = useQuery({
    queryKey: ['/api/predictions/premium'],
    enabled: !!user && !!isPremium,
    refetchInterval: 15000, // Refetch every 15 seconds for premium users
  });

  // Fetch live matches for premium users
  const { data: liveMatchesData } = useQuery({
    queryKey: ['/api/matches/live'],
    enabled: !!isPremium,
    refetchInterval: 15000, // Update every 15 seconds
  });

  // Access prediction mutation
  const accessPredictionMutation = useMutation({
    mutationFn: async (predictionId: string) => {
      return apiRequest('POST', `/api/predictions/access/${predictionId}`, {}, {
        headers: getAuthHeaders(),
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Prediction unlocked! You can now view the detailed analysis.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Access Denied",
        description: error.message || "Failed to access prediction",
        variant: "destructive",
      });
    },
  });

  const handleAccessPrediction = (predictionId: string) => {
    if (!user) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to access predictions",
        variant: "destructive",
      });
      return;
    }
    accessPredictionMutation.mutate(predictionId);
  };

  const freePrediction = (freePredictionData as { prediction?: Prediction })?.prediction;
  const premiumPredictions = (premiumPredictionsData as { predictions?: Prediction[] })?.predictions || [];
  const liveMatches = (liveMatchesData as { matches?: any[] })?.matches || [];

  const dailyUsageLeft = 1 - (stats?.dailyUsage || 0);
  const canAccessFree: boolean = !!(user && dailyUsageLeft > 0);

  return (
    <div className="min-h-screen py-16 bg-gradient-to-b from-background to-card/30" data-testid="predictions-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4" data-testid="page-title">
            Today's <span className="gradient-text">AI Predictions</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Get accurate match forecasts powered by advanced AI analysis
          </p>
          
          {user && (
            <div className="mt-6 inline-flex items-center space-x-4 px-6 py-3 bg-card/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Brain className="w-4 h-4 text-primary" />
                <span className="text-sm">Daily Usage: {stats?.dailyUsage || 0}/1</span>
              </div>
              {isPremium && (
                <Badge className="premium-badge text-white" data-testid="premium-status">
                  <Crown className="w-3 h-3 mr-1" />
                  Premium Active
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Live Scores Banner (Premium Only) */}
        {isPremium && liveMatches.length > 0 && (
          <Alert className="mb-8 border-accent/50 bg-accent/10" data-testid="live-scores-banner">
            <Zap className="h-4 w-4 text-accent" />
            <AlertDescription>
              <div className="flex items-center justify-between">
                <span className="font-semibold">Live Scores (Updates every 15s)</span>
                <div className="flex items-center space-x-4 text-sm">
                  {liveMatches.slice(0, 3).map((match: any, index: number) => (
                    <span key={index} className="text-accent">
                      {match.homeTeam} {match.homeScore || 0} - {match.awayScore || 0} {match.awayTeam}
                    </span>
                  ))}
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Tabs */}
        <div className="flex items-center justify-center mb-8">
          <div className="glass-card rounded-lg p-1 inline-flex">
            <Button
              variant={selectedTab === 'free' ? 'default' : 'ghost'}
              onClick={() => setSelectedTab('free')}
              className={`px-6 py-2 ${selectedTab === 'free' ? 'bg-primary text-primary-foreground' : ''}`}
              data-testid="tab-free"
            >
              Free Prediction
            </Button>
            <Button
              variant={selectedTab === 'premium' ? 'default' : 'ghost'}
              onClick={() => setSelectedTab('premium')}
              className={`px-6 py-2 ${selectedTab === 'premium' ? 'bg-primary text-primary-foreground' : ''}`}
              data-testid="tab-premium"
            >
              Premium Predictions
              <Crown className="w-4 h-4 ml-1 text-warning" />
            </Button>
          </div>
        </div>

        {/* Free Prediction Tab */}
        {selectedTab === 'free' && (
          <div className="space-y-8">
            {freeLoading ? (
              <Card className="glass-card">
                <CardContent className="p-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading today's AI prediction...</p>
                </CardContent>
              </Card>
            ) : freePrediction ? (
              <PredictionCard
                prediction={freePrediction}
                showFullAnalysis={canAccessFree}
                onAccessPrediction={handleAccessPrediction}
              />
            ) : (
              <Card className="glass-card">
                <CardContent className="p-12 text-center">
                  <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Free Prediction Available</h3>
                  <p className="text-muted-foreground mb-6">
                    Today's free prediction is not yet ready. Check back later or upgrade to Premium for unlimited access.
                  </p>
                  <Link href="/premium">
                    <Button className="bg-gradient-to-r from-warning to-warning/80">
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade to Premium
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {!user && (
              <Alert className="border-primary/50 bg-primary/10">
                <AlertCircle className="h-4 w-4 text-primary" />
                <AlertDescription>
                  <strong>Sign in to access predictions:</strong> Create a free account to get 1 daily AI prediction with detailed analysis.
                  <Link href="/signup" className="ml-2 underline hover:no-underline">
                    Sign up now
                  </Link>
                </AlertDescription>
              </Alert>
            )}

            {user && !canAccessFree && (
              <Alert className="border-warning/50 bg-warning/10">
                <AlertCircle className="h-4 w-4 text-warning" />
                <AlertDescription>
                  <strong>Daily limit reached:</strong> You've used your free daily prediction. 
                  <Link href="/premium" className="ml-2 underline hover:no-underline">
                    Upgrade to Premium
                  </Link> for unlimited access.
                </AlertDescription>
              </Alert>
            )}

            {/* Upgrade CTA */}
            <UpgradeCTA />
          </div>
        )}

        {/* Premium Predictions Tab */}
        {selectedTab === 'premium' && (
          <div className="space-y-8">
            {!user ? (
              <Card className="glass-card">
                <CardContent className="p-12 text-center">
                  <Lock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Sign In Required</h3>
                  <p className="text-muted-foreground mb-6">
                    Please sign in to view premium predictions
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/login">
                      <Button variant="outline">Sign In</Button>
                    </Link>
                    <Link href="/signup">
                      <Button className="bg-gradient-to-r from-primary to-accent">Sign Up</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ) : !isPremium ? (
              <Card className="glass-card">
                <CardContent className="p-12 text-center">
                  <Crown className="w-16 h-16 text-warning mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Premium Subscription Required</h3>
                  <p className="text-muted-foreground mb-6">
                    Upgrade to Premium to access unlimited AI predictions with detailed analysis
                  </p>
                  <Link href="/premium">
                    <Button className="bg-gradient-to-r from-warning to-warning/80">
                      <Crown className="w-4 h-4 mr-2" />
                      Upgrade to Premium
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div>
                {premiumLoading ? (
                  <Card className="glass-card">
                    <CardContent className="p-12 text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading premium predictions...</p>
                    </CardContent>
                  </Card>
                ) : premiumPredictions.length > 0 ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-bold flex items-center">
                        <TrendingUp className="w-6 h-6 mr-2 text-accent" />
                        Premium Predictions
                      </h2>
                      <Badge className="premium-badge text-white">
                        <Crown className="w-3 h-3 mr-1" />
                        {premiumPredictions.length} Available
                      </Badge>
                    </div>
                    
                    {premiumPredictions.map((prediction: Prediction) => (
                      <PredictionCard
                        key={prediction.id}
                        prediction={prediction}
                        showFullAnalysis={true}
                      />
                    ))}
                  </div>
                ) : (
                  <Card className="glass-card">
                    <CardContent className="p-12 text-center">
                      <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">No Premium Predictions Available</h3>
                      <p className="text-muted-foreground">
                        Premium predictions are being generated. Check back in a few minutes.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
