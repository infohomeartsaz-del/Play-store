import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, Crown, TrendingUp, Users, Star, Globe } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <div data-testid="home-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-background"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto animate-slide-in">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full mb-8">
              <Brain className="text-primary" />
              <span className="text-sm text-primary-foreground">AI-Powered Predictions</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold mb-6" data-testid="hero-title">
              Unlock the Power of <span className="gradient-text">AI Football</span> Predictions
            </h1>
            
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto" data-testid="hero-description">
              Join thousands of successful users who trust our AI predictions. Get accurate match forecasts with detailed analysis and win probability percentages.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link href="/predictions">
                <Button 
                  size="lg"
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-lg font-semibold text-lg hover:opacity-90 transition"
                  data-testid="get-prediction-button"
                >
                  <Brain className="mr-2" />
                  Get AI Prediction
                </Button>
              </Link>
              <Link href="/premium">
                <Button 
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto px-8 py-4 bg-card border border-border text-card-foreground rounded-lg font-semibold text-lg hover:bg-muted transition"
                  data-testid="go-premium-button"
                >
                  <Crown className="mr-2 text-warning" />
                  Go Premium
                </Button>
              </Link>
            </div>

            {/* Stats Banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
              <div className="text-center">
                <div className="text-4xl font-bold gradient-text mb-2" data-testid="stat-users">34M+</div>
                <div className="text-sm text-muted-foreground">Users Worldwide</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-success mb-2" data-testid="stat-accuracy">96.2%</div>
                <div className="text-sm text-muted-foreground">Accuracy Rate</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-accent mb-2" data-testid="stat-countries">150+</div>
                <div className="text-sm text-muted-foreground">Countries</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-warning mb-2" data-testid="stat-rating">5★</div>
                <div className="text-sm text-muted-foreground">User Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gradient-to-b from-background to-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4" data-testid="features-title">
              Why Choose <span className="gradient-text">SportAI Pro</span>?
            </h2>
            <p className="text-muted-foreground text-lg">Advanced AI technology meets professional sports analysis</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="glass-card border-border/50 hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-4">
                  <Brain className="text-primary text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid="feature-ai-title">AI-Powered Analysis</h3>
                <p className="text-muted-foreground text-sm">
                  Our advanced AI analyzes over 75,000 data points to provide the most accurate predictions with 96.2% success rate.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="glass-card border-border/50 hover:border-accent/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="text-accent text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid="feature-realtime-title">Real-Time Updates</h3>
                <p className="text-muted-foreground text-sm">
                  Get live scores and match updates every 15 seconds. Never miss a goal or crucial match event again.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="glass-card border-border/50 hover:border-success/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-success/20 rounded-lg flex items-center justify-center mb-4">
                  <Users className="text-success text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid="feature-community-title">Trusted Community</h3>
                <p className="text-muted-foreground text-sm">
                  Join over 34 million users worldwide who trust our predictions for their football betting success.
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="glass-card border-border/50 hover:border-warning/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-warning/20 rounded-lg flex items-center justify-center mb-4">
                  <Crown className="text-warning text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid="feature-premium-title">Premium Features</h3>
                <p className="text-muted-foreground text-sm">
                  Unlock unlimited predictions, detailed analysis, and exclusive insights with our premium membership.
                </p>
              </CardContent>
            </Card>

            {/* Feature 5 */}
            <Card className="glass-card border-border/50 hover:border-secondary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-secondary/20 rounded-lg flex items-center justify-center mb-4">
                  <Globe className="text-secondary text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid="feature-global-title">Global Coverage</h3>
                <p className="text-muted-foreground text-sm">
                  Access predictions for over 500 leagues worldwide, from Premier League to local championships.
                </p>
              </CardContent>
            </Card>

            {/* Feature 6 */}
            <Card className="glass-card border-border/50 hover:border-destructive/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-destructive/20 rounded-lg flex items-center justify-center mb-4">
                  <Star className="text-destructive text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid="feature-experience-title">User Experience</h3>
                <p className="text-muted-foreground text-sm">
                  Intuitive interface, mobile-responsive design, and seamless experience across all devices.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="glass-card border-primary/20 bg-gradient-to-r from-primary/10 to-accent/10">
            <CardContent className="p-12 text-center">
              <h3 className="text-3xl font-bold mb-4" data-testid="cta-title">Ready to Start Winning?</h3>
              <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
                Join millions of successful users who trust our AI predictions. Start with a free daily prediction or upgrade to premium for unlimited access.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Link href="/predictions">
                  <Button 
                    size="lg"
                    className="px-8 py-4 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition"
                    data-testid="cta-predictions-button"
                  >
                    <Brain className="mr-2" />
                    Try Free Prediction
                  </Button>
                </Link>
                <Link href="/premium">
                  <Button 
                    size="lg"
                    className="px-8 py-4 bg-gradient-to-r from-warning to-warning/80 text-white rounded-lg font-semibold hover:opacity-90 transition"
                    data-testid="cta-premium-button"
                  >
                    <Crown className="mr-2" />
                    Go Premium
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
