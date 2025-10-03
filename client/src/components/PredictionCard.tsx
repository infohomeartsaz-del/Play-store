import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Brain, 
  Trophy, 
  Clock, 
  MapPin, 
  TrendingUp, 
  Users, 
  Target,
  Lock,
  Crown
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";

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

interface PredictionCardProps {
  prediction: Prediction;
  showFullAnalysis?: boolean;
  onAccessPrediction?: (predictionId: string) => void;
  className?: string;
}

export default function PredictionCard({ 
  prediction, 
  showFullAnalysis = false,
  onAccessPrediction,
  className = ""
}: PredictionCardProps) {
  const { isPremium } = useAuth();
  const canViewFullAnalysis = showFullAnalysis && (isPremium || !prediction.isPremium);
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      time: date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      }),
      date: date.toLocaleDateString('en-US', { 
        day: '2-digit',
        month: '2-digit'
      })
    };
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

  const getPredictionOutcome = () => {
    switch (prediction.prediction) {
      case "home": return `${prediction.match.homeTeam} Wins`;
      case "away": return `${prediction.match.awayTeam} Wins`;
      case "draw": return "Draw";
      default: return "Unknown";
    }
  };

  const getWinningProbability = () => {
    switch (prediction.prediction) {
      case "home": return prediction.homeWinProbability;
      case "away": return prediction.awayWinProbability;
      case "draw": return prediction.drawProbability;
      default: return "0";
    }
  };

  const matchDateTime = formatDate(prediction.match.matchDate);

  return (
    <Card className={`prediction-card rounded-2xl border-border/50 ${className}`} data-testid={`prediction-card-${prediction.id}`}>
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white font-bold">
              <Brain className="w-4 h-4" />
            </div>
            <span className="text-sm text-muted-foreground">AI Prediction</span>
            {prediction.isPremium && (
              <Badge variant="secondary" className="premium-badge text-white" data-testid="premium-badge">
                <Crown className="w-3 h-3 mr-1" />
                Premium
              </Badge>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Badge 
              variant="outline" 
              className={getLeagueColor(prediction.match.league)}
              data-testid="league-badge"
            >
              {prediction.match.league}
            </Badge>
            <Badge 
              variant="outline" 
              className={getConfidenceColor(prediction.confidence)}
              data-testid="confidence-badge"
            >
              {prediction.confidence} confidence
            </Badge>
          </div>
        </div>

        {/* Match Info */}
        <div className="grid md:grid-cols-3 gap-6 items-center mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold mb-2" data-testid="home-team">
              {prediction.match.homeTeam}
            </div>
            <div className="text-sm text-muted-foreground">Home</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">VS</div>
            <div className="flex items-center justify-center text-sm text-muted-foreground mb-1">
              <Clock className="w-4 h-4 mr-1" />
              <span data-testid="match-time">
                {matchDateTime.date} {matchDateTime.time}
              </span>
            </div>
            {prediction.match.stadium && (
              <div className="flex items-center justify-center text-xs text-muted-foreground">
                <MapPin className="w-3 h-3 mr-1" />
                <span data-testid="match-stadium">{prediction.match.stadium}</span>
              </div>
            )}
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold mb-2" data-testid="away-team">
              {prediction.match.awayTeam}
            </div>
            <div className="text-sm text-muted-foreground">Away</div>
          </div>
        </div>

        {/* AI Prediction */}
        <div className="bg-success/10 border border-success/30 rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Brain className="text-success text-xl" />
              <span className="font-semibold text-success">AI Prediction</span>
            </div>
            <div 
              className="text-3xl font-bold text-success" 
              data-testid="prediction-percentage"
            >
              {getWinningProbability()}%
            </div>
          </div>
          <div className="text-lg font-semibold mb-2" data-testid="prediction-outcome">
            {getPredictionOutcome()}
          </div>
          <div className="text-sm text-muted-foreground" data-testid="prediction-analysis">
            {prediction.analysis}
          </div>
        </div>

        {/* Probabilities */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-card/50 rounded-lg">
            <div 
              className={`text-2xl font-bold mb-1 ${
                prediction.prediction === "home" ? "text-success" : "text-muted-foreground"
              }`}
              data-testid="home-probability"
            >
              {prediction.homeWinProbability}%
            </div>
            <div className="text-xs text-muted-foreground">Home Win</div>
          </div>
          <div className="text-center p-4 bg-card/50 rounded-lg">
            <div 
              className={`text-2xl font-bold mb-1 ${
                prediction.prediction === "draw" ? "text-success" : "text-muted-foreground"
              }`}
              data-testid="draw-probability"
            >
              {prediction.drawProbability}%
            </div>
            <div className="text-xs text-muted-foreground">Draw</div>
          </div>
          <div className="text-center p-4 bg-card/50 rounded-lg">
            <div 
              className={`text-2xl font-bold mb-1 ${
                prediction.prediction === "away" ? "text-success" : "text-muted-foreground"
              }`}
              data-testid="away-probability"
            >
              {prediction.awayWinProbability}%
            </div>
            <div className="text-xs text-muted-foreground">Away Win</div>
          </div>
        </div>

        {/* Detailed Analysis */}
        {prediction.detailedAnalysis && (
          <div className="relative">
            {!canViewFullAnalysis && (
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card z-10 flex items-center justify-center rounded-lg">
                <div className="text-center">
                  <Lock className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                  <div className="mb-4">
                    <h4 className="font-semibold text-lg mb-2">Detailed Analysis Locked</h4>
                    <p className="text-sm text-muted-foreground">
                      {prediction.isPremium 
                        ? "Upgrade to Premium to unlock full AI analysis"
                        : "Sign in to access detailed analysis"
                      }
                    </p>
                  </div>
                  {prediction.isPremium ? (
                    <Link href="/premium">
                      <Button className="bg-gradient-to-r from-warning to-warning/80" data-testid="unlock-premium-button">
                        <Crown className="w-4 h-4 mr-2" />
                        Unlock with Premium
                      </Button>
                    </Link>
                  ) : (
                    onAccessPrediction && (
                      <Button 
                        onClick={() => onAccessPrediction(prediction.id)}
                        className="bg-gradient-to-r from-primary to-accent"
                        data-testid="access-prediction-button"
                      >
                        <Target className="w-4 h-4 mr-2" />
                        Access Analysis
                      </Button>
                    )
                  )}
                </div>
              </div>
            )}
            
            <div className={!canViewFullAnalysis ? "blur-sm pointer-events-none" : ""}>
              <h4 className="font-semibold mb-3 flex items-center">
                <TrendingUp className="mr-2 text-accent" />
                Detailed Statistical Analysis
              </h4>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Form (Home):</span>
                    <span data-testid="home-form">
                      {prediction.detailedAnalysis.form?.home || "W-W-D-W-L"}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Form (Away):</span>
                    <span data-testid="away-form">
                      {prediction.detailedAnalysis.form?.away || "L-D-W-W-W"}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Head-to-Head:</span>
                    <span data-testid="head-to-head">
                      {prediction.detailedAnalysis.headToHead || "3-1-1 (L5)"}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Key Players:</span>
                    <span data-testid="key-players">
                      {prediction.detailedAnalysis.keyPlayers?.length || 0} Available
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Risk Level:</span>
                    <span data-testid="risk-level">
                      {prediction.confidence === "high" ? "Low" : 
                       prediction.confidence === "medium" ? "Medium" : "High"}
                    </span>
                  </div>
                </div>
              </div>
              
              {prediction.detailedAnalysis.factors && prediction.detailedAnalysis.factors.length > 0 && (
                <div className="mt-4">
                  <h5 className="font-semibold mb-2 flex items-center">
                    <Users className="mr-2 text-accent w-4 h-4" />
                    Key Factors
                  </h5>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {prediction.detailedAnalysis.factors.map((factor: string, index: number) => (
                      <li key={index} data-testid={`factor-${index}`}>• {factor}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
