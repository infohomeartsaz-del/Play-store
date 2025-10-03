import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Rocket, Zap } from "lucide-react";
import { Link } from "wouter";

interface UpgradeCTAProps {
  title?: string;
  description?: string;
  buttonText?: string;
  className?: string;
}

export default function UpgradeCTA({ 
  title = "Want More Predictions?",
  description = "Get unlimited AI predictions, detailed analysis, and live score updates",
  buttonText = "Upgrade to Premium",
  className = ""
}: UpgradeCTAProps) {
  return (
    <Card className={`glass-card rounded-xl ${className}`} data-testid="upgrade-cta">
      <CardContent className="p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-warning/20 rounded-full mb-4">
          <Crown className="text-warning text-2xl" />
        </div>
        <h3 className="text-2xl font-bold mb-2" data-testid="cta-title">{title}</h3>
        <p className="text-muted-foreground mb-6" data-testid="cta-description">{description}</p>
        <Link href="/premium">
          <Button 
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-warning to-warning/80 text-white rounded-lg font-semibold hover:opacity-90 transition"
            data-testid="cta-button"
          >
            <Rocket className="mr-2 w-4 h-4" />
            {buttonText}
          </Button>
        </Link>
        
        <div className="mt-6 pt-6 border-t border-border">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center justify-center space-x-2 text-muted-foreground">
              <Zap className="w-4 h-4 text-accent" />
              <span>Unlimited Predictions</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-muted-foreground">
              <Crown className="w-4 h-4 text-warning" />
              <span>Premium Analysis</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-muted-foreground">
              <Rocket className="w-4 h-4 text-primary" />
              <span>Live Score Updates</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
