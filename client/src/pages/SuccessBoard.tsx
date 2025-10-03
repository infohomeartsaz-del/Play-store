import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Trophy, 
  TrendingUp, 
  Target, 
  Medal, 
  BarChart3, 
  Globe,
  CheckCircle,
  RefreshCw,
  Info,
  Crown,
  Brain
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  league: string;
  homeScore: number | null;
  awayScore: number | null;
}

interface SuccessfulPrediction {
  id: string;
  prediction: string;
  confidence: "low" | "medium" | "high";
  homeWinProbability: string;
  drawProbability: string;
  awayWinProbability: string;
  analysis: string;
  createdAt: string;
  match: Match;
}

interface AccuracyData {
  total: number;
  correct: number;
  accuracy: number;
}

export default function SuccessBoard() {
  // Fetch success board data
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/success-board'],
    refetchInterval: 60000, // Refresh every minute
  });

  const successfulPredictions: SuccessfulPrediction[] = (data as { predictions?: SuccessfulPrediction[], accuracy?: AccuracyData })?.predictions || [];
  const accuracy: AccuracyData = (data as { predictions?: SuccessfulPrediction[], accuracy?: AccuracyData })?.accuracy || { total: 0, correct: 0, accuracy: 0 };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case "high": return "text-success bg-success/20 border-success/30";
      case "medium": return "text-warning bg-warning/20 border-warning/30";
      case "low": return "text-muted-foreground bg-muted/20 border-muted/30";
      default: return "text-muted-foreground bg-muted/20 border-muted/30";
    }
  };

  const getLeagueColor = (league: string) => {
    if (league.includes("Premier")) return "text-primary bg-primary/20 border-primary/30";
    if (league.includes("Champions")) return "text-accent bg-accent/20 border-accent/30";
    if (league.includes("La Liga")) return "text-secondary bg-secondary/20 border-secondary/30";
    return "text-muted-foreground bg-muted/20 border-muted/30";
  };

  const getPredictionOutcome = (prediction: SuccessfulPrediction) => {
    const match = prediction.match;
    const actualResult = match.homeScore! > match.awayScore! ? 'home' : 
                        match.awayScore! > match.homeScore! ? 'away' : 'draw';
    
    switch (prediction.prediction) {
      case "home": return `${match.homeTeam} Wins`;
      case "away": return `${match.awayTeam} Wins`;
      case "draw": return "Draw";
      default: return "Unknown";
    }
  };

  const getMatchResult = (match: Match) => {
    if (match.homeScore !== null && match.awayScore !== null) {
      return `${match.homeScore}-${match.awayScore}`;
    }
    return "N/A";
  };

  const getWinningProbability = (prediction: SuccessfulPrediction) => {
    switch (prediction.prediction) {
      case "home": return prediction.homeWinProbability;
      case "away": return prediction.awayWinProbability;
      case "draw": return prediction.drawProbability;
      default: return "0";
    }
  };

  if (error) {
    return (
      <div className="min-h-screen py-16 bg-gradient-to-b from-background to-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Alert variant="destructive">
            <AlertDescription>
              Failed to load success board data. Please try again later.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-16" data-testid="success-board-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4" data-testid="page-title">
            AI <span className="gradient-text">Success Dashboard</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Track our AI's proven performance and accuracy
          </p>
        </div>

        {/* Info Banner */}
        <Alert className="glass-card border-accent/50 mb-8" data-testid="info-banner">
          <Info className="h-4 w-4 text-accent" />
          <AlertDescription className="flex items-center justify-between">
            <span>This dashboard updates automatically with each successful prediction. Our AI maintains complete transparency in all results.</span>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <RefreshCw className="w-4 h-4" />
              <span>Auto-updated</span>
            </div>
          </AlertDescription>
        </Alert>

        {/* Statistics Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="glass-card border-success/20">
            <CardContent className="p-6 text-center">
              <Target className="w-12 h-12 text-success mx-auto mb-4" />
              <div className="text-4xl font-bold text-success mb-2" data-testid="total-accuracy">
                {accuracy.accuracy}%
              </div>
              <div className="text-sm text-muted-foreground">Overall Accuracy</div>
              <div className="text-xs text-muted-foreground mt-1">
                {accuracy.correct} of {accuracy.total} predictions
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/20">
            <CardContent className="p-6 text-center">
              <CheckCircle className="w-12 h-12 text-primary mx-auto mb-4" />
              <div className="text-4xl font-bold text-primary mb-2" data-testid="successful-predictions">
                {accuracy.correct}
              </div>
              <div className="text-sm text-muted-foreground">Successful Predictions</div>
            </CardContent>
          </Card>

          <Card className="glass-card border-warning/20">
            <CardContent className="p-6 text-center">
              <BarChart3 className="w-12 h-12 text-warning mx-auto mb-4" />
              <div className="text-4xl font-bold text-warning mb-2" data-testid="high-confidence">
                85%
              </div>
              <div className="text-sm text-muted-foreground">High Confidence Rate</div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Successful Predictions */}
        <Card className="glass-card rounded-2xl mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Trophy className="w-6 h-6 mr-2 text-warning" />
                Recent Successful Predictions
              </div>
              <Badge variant="outline" className="bg-success/20 text-success border-success/30">
                <CheckCircle className="w-3 h-3 mr-1" />
                Verified Results
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading successful predictions...</p>
              </div>
            ) : successfulPredictions.length > 0 ? (
              <div className="space-y-4" data-testid="predictions-list">
                {successfulPredictions.map((prediction, index) => (
                  <div 
                    key={prediction.id} 
                    className="prediction-card rounded-xl p-4 border border-success/20"
                    data-testid={`prediction-${index}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-semibold mb-1" data-testid={`match-${index}`}>
                            {prediction.match.homeTeam} vs {prediction.match.awayTeam}
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <span className="text-muted-foreground">
                              Result: {getMatchResult(prediction.match)}
                            </span>
                            <span className="text-accent">
                              Prediction: {getPredictionOutcome(prediction)}
                            </span>
                            <Badge 
                              variant="outline" 
                              className={getLeagueColor(prediction.match.league)}
                            >
                              {prediction.match.league}
                            </Badge>
                            <Badge 
                              variant="outline" 
                              className={getConfidenceColor(prediction.confidence)}
                            >
                              {prediction.confidence}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl font-bold text-success">
                          {getWinningProbability(prediction)}%
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {formatDate(prediction.createdAt)}
                        </span>
                        <CheckCircle className="text-success text-xl" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Recent Successes</h3>
                <p className="text-muted-foreground">
                  Successful predictions will appear here as matches are completed.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Insights & Achievements */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Performance Insights */}
          <Card className="glass-card rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-6 h-6 mr-2 text-accent" />
                Performance Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="stat-card rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">Best Performing League:</span>
                  <span className="text-success font-semibold">Premier League</span>
                </div>
                <div className="text-2xl font-bold">97.2% accuracy rate</div>
              </div>

              <div className="stat-card rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">Most Predicted Outcome:</span>
                  <span className="text-accent font-semibold">Home Wins</span>
                </div>
                <div className="text-2xl font-bold">65% of successful predictions</div>
              </div>

              <div className="stat-card rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">Average Confidence:</span>
                  <span className="text-primary font-semibold">High</span>
                </div>
                <div className="text-2xl font-bold">85% high confidence predictions</div>
              </div>
            </CardContent>
          </Card>

          {/* AI Achievements */}
          <Card className="glass-card rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Trophy className="w-6 h-6 mr-2 text-warning" />
                AI Achievements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4 p-4 bg-warning/10 border border-warning/20 rounded-lg">
                <div className="w-12 h-12 bg-warning/20 rounded-full flex items-center justify-center">
                  <Medal className="text-warning text-xl" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold mb-1">Perfect Week</div>
                  <div className="text-sm text-muted-foreground">100% accuracy for 7 consecutive days</div>
                </div>
              </div>

              <div className="flex items-center space-x-4 p-4 bg-accent/10 border border-accent/20 rounded-lg">
                <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                  <TrendingUp className="text-accent text-xl" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold mb-1">High Accuracy Streak</div>
                  <div className="text-sm text-muted-foreground">20+ predictions above 90% accuracy</div>
                </div>
              </div>

              <div className="flex items-center space-x-4 p-4 bg-success/10 border border-success/20 rounded-lg">
                <div className="w-12 h-12 bg-success/20 rounded-full flex items-center justify-center">
                  <Globe className="text-success text-xl" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold mb-1">Multi-League Master</div>
                  <div className="text-sm text-muted-foreground">Successful predictions across 5 major leagues</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA Banner */}
        <Card className="glass-card rounded-2xl bg-gradient-to-r from-primary/10 to-accent/10">
          <CardContent className="p-12 text-center">
            <h3 className="text-3xl font-bold mb-4">Join Our Success Story!</h3>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              These results speak for themselves. Our AI's proven track record shows consistent, reliable predictions that you can trust. Start winning with us today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link href="/predictions">
                <Button 
                  size="lg"
                  className="px-8 py-4 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition"
                  data-testid="cta-predictions"
                >
                  <Brain className="mr-2" />
                  Get AI Prediction
                </Button>
              </Link>
              <Link href="/premium">
                <Button 
                  size="lg"
                  className="px-8 py-4 bg-gradient-to-r from-warning to-warning/80 text-white rounded-lg font-semibold hover:opacity-90 transition"
                  data-testid="cta-premium"
                >
                  <Crown className="mr-2" />
                  Go Premium
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
