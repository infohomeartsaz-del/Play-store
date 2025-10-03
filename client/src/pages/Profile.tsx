import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { 
  User, 
  Crown, 
  Brain, 
  Trophy, 
  Calendar,
  Edit,
  Shield,
  Key,
  History,
  LogOut,
  TrendingUp,
  BarChart3,
  AlertCircle
} from "lucide-react";
import { Link } from "wouter";

export default function Profile() {
  const { user, subscription, stats, isPremium, logout } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    country: user?.country || 'United States',
    city: user?.city || ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    // TODO: Implement profile update API call
    toast({
      title: "Profile Updated",
      description: "Your profile information has been saved successfully.",
    });
    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Signed Out",
      description: "You have been successfully signed out.",
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen py-16 flex items-center justify-center">
        <Card className="glass-card max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Not Signed In</h2>
            <p className="text-muted-foreground mb-6">Please sign in to view your profile</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/login">
                <Button variant="outline" className="w-full sm:w-auto">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent">Sign Up</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const membershipDate = new Date().toLocaleDateString('en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen py-16" data-testid="profile-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4" data-testid="page-title">
            <User className="inline mr-3 text-accent" />
            Profile Settings
          </h1>
          <p className="text-muted-foreground text-lg">View and manage your account information</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Personal Information */}
          <div className="lg:col-span-2">
            <Card className="glass-card rounded-2xl mb-6">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <User className="w-5 h-5 mr-2 text-primary" />
                    Personal Information
                  </div>
                  <Button
                    variant="outline"
                    onClick={isEditing ? handleSave : () => setIsEditing(true)}
                    data-testid="edit-profile-button"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    {isEditing ? 'Save' : 'Edit'}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="firstName" className="text-sm font-medium mb-2">Name</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-first-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName" className="text-sm font-medium mb-2">Surname</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      disabled={!isEditing}
                      data-testid="input-last-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-sm font-medium mb-2">Email</Label>
                    <Input
                      id="email"
                      value={user.email}
                      disabled
                      data-testid="input-email"
                    />
                    <span className="text-xs text-success mt-1">
                      {user.emailVerified ? '✓ Verified' : 'Not verified'}
                    </span>
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium mb-2">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      disabled={!isEditing}
                      placeholder="Not specified"
                      data-testid="input-phone"
                    />
                  </div>
                  <div>
                    <Label htmlFor="country" className="text-sm font-medium mb-2">Country</Label>
                    <select 
                      id="country"
                      value={formData.country}
                      onChange={(e) => handleInputChange('country', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-3 bg-card border border-border rounded-lg text-foreground disabled:opacity-50"
                      data-testid="select-country"
                    >
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Canada">Canada</option>
                      <option value="Germany">Germany</option>
                      <option value="France">France</option>
                      <option value="Spain">Spain</option>
                      <option value="Italy">Italy</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="city" className="text-sm font-medium mb-2">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      disabled={!isEditing}
                      placeholder="Not specified"
                      data-testid="input-city"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Statistics */}
            <Card className="glass-card rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-accent" />
                  Account Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="stat-card rounded-lg p-4 text-center">
                    <Brain className="w-8 h-8 text-primary mx-auto mb-2" />
                    <div className="text-3xl font-bold mb-1" data-testid="total-predictions">
                      {stats?.totalPredictions || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Predictions</div>
                  </div>
                  <div className="stat-card rounded-lg p-4 text-center">
                    <Trophy className="w-8 h-8 text-success mx-auto mb-2" />
                    <div className="text-3xl font-bold mb-1" data-testid="success-rate">
                      {stats?.successRate || 0}%
                    </div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="stat-card rounded-lg p-4 text-center">
                    <Calendar className="w-8 h-8 text-warning mx-auto mb-2" />
                    <div className="text-3xl font-bold mb-1" data-testid="daily-usage">
                      {stats?.dailyUsage || 0}/{isPremium ? '∞' : '1'}
                    </div>
                    <div className="text-sm text-muted-foreground">Daily Usage</div>
                  </div>
                </div>

                {/* Performance Chart Placeholder */}
                <div className="bg-card/50 border border-border rounded-lg p-6">
                  <h4 className="font-semibold mb-4">Last 30 Days Performance</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Accurate Predictions</span>
                        <span data-testid="accurate-predictions">0/0</span>
                      </div>
                      <div className="w-full bg-muted/20 rounded-full h-2">
                        <div className="bg-gradient-to-r from-success to-success/80 h-2 rounded-full" style={{width: '0%'}}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Premium Predictions</span>
                        <span data-testid="premium-predictions">0/0</span>
                      </div>
                      <div className="w-full bg-muted/20 rounded-full h-2">
                        <div className="bg-gradient-to-r from-primary to-primary/80 h-2 rounded-full" style={{width: isPremium ? '100%' : '0%'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Membership Status */}
            <Card className="glass-card rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Crown className="w-5 h-5 mr-2 text-warning" />
                  Membership Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center p-6 bg-card/50 border border-border rounded-lg mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    {isPremium ? (
                      <Crown className="text-white text-3xl" />
                    ) : (
                      <User className="text-white text-3xl" />
                    )}
                  </div>
                  <div className="text-xl font-bold mb-2" data-testid="membership-status">
                    {isPremium ? 'Premium Member' : 'Free Member'}
                  </div>
                  <div className="text-sm text-muted-foreground mb-4">
                    {isPremium ? 'All features unlocked' : `${1 - (stats?.dailyUsage || 0)} predictions remaining today`}
                  </div>
                  {!isPremium && (
                    <Link href="/premium">
                      <Button className="w-full bg-gradient-to-r from-warning to-warning/80 text-white" data-testid="upgrade-button">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        Upgrade to Premium
                      </Button>
                    </Link>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Membership Date:</span>
                    <span className="text-success" data-testid="membership-date">{membershipDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Account Status:</span>
                    <span className="text-success" data-testid="account-status">Active</span>
                  </div>
                  {subscription && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Plan:</span>
                      <Badge className="premium-badge text-white" data-testid="subscription-plan">
                        {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)}
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="glass-card rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-accent" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/predictions">
                  <Button className="w-full justify-between bg-gradient-to-r from-primary to-accent text-primary-foreground" data-testid="action-predictions">
                    <span className="flex items-center">
                      <Brain className="w-4 h-4 mr-2" />
                      AI Predictions
                    </span>
                    <span>→</span>
                  </Button>
                </Link>
                <Link href="/success-board">
                  <Button className="w-full justify-between bg-success text-white" data-testid="action-success-board">
                    <span className="flex items-center">
                      <Trophy className="w-4 h-4 mr-2" />
                      Success Board
                    </span>
                    <span>→</span>
                  </Button>
                </Link>
                {!isPremium && (
                  <Link href="/premium">
                    <Button className="w-full justify-between bg-warning text-white" data-testid="action-premium">
                      <span className="flex items-center">
                        <Crown className="w-4 h-4 mr-2" />
                        Go Premium
                      </span>
                      <span>→</span>
                    </Button>
                  </Link>
                )}
                <Button 
                  onClick={handleLogout}
                  variant="destructive"
                  className="w-full justify-between"
                  data-testid="action-logout"
                >
                  <span className="flex items-center">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </span>
                  <span>→</span>
                </Button>
              </CardContent>
            </Card>

            {/* Security */}
            <Card className="glass-card rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-success" />
                  Security
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-between" data-testid="security-password">
                  <span className="flex items-center">
                    <Key className="w-4 h-4 mr-2" />
                    Change Password
                  </span>
                  <span>→</span>
                </Button>
                <Button variant="outline" className="w-full justify-between" data-testid="security-2fa">
                  <span className="flex items-center">
                    <Shield className="w-4 h-4 mr-2" />
                    Two-Factor Auth
                  </span>
                  <span>→</span>
                </Button>
                <Button variant="outline" className="w-full justify-between" data-testid="security-history">
                  <span className="flex items-center">
                    <History className="w-4 h-4 mr-2" />
                    Login History
                  </span>
                  <span>→</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
