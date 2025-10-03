import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Menu, User, LogOut, Crown, BarChart3 } from "lucide-react";
import { useState } from "react";

export default function Navigation() {
  const [location] = useLocation();
  const { user, isPremium, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/predictions", label: "Predictions" },
    { href: "/success-board", label: "Success Board" },
    { href: "/premium", label: "Premium" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  return (
    <nav className="sticky top-0 z-50 glass-card border-b border-border" data-testid="navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" data-testid="logo-link">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <i className="fas fa-futbol text-white text-xl"></i>
              </div>
              <span className="text-2xl font-bold gradient-text">SportAI Pro</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <span 
                  className={`nav-link transition ${
                    isActive(item.href) 
                      ? "active text-foreground" 
                      : "text-muted-foreground hover:text-primary-foreground"
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {user.firstName?.[0] || user.email[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">
                        {user.firstName && user.lastName 
                          ? `${user.firstName} ${user.lastName}` 
                          : user.email
                        }
                      </p>
                      <p className="w-[200px] truncate text-sm text-muted-foreground">
                        {user.email}
                      </p>
                      {isPremium && (
                        <span className="inline-flex items-center text-xs text-warning">
                          <Crown className="w-3 h-3 mr-1" />
                          Premium Member
                        </span>
                      )}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <Link href="/profile">
                    <DropdownMenuItem data-testid="menu-profile">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                  </Link>
                  {!isPremium && (
                    <Link href="/premium">
                      <DropdownMenuItem data-testid="menu-premium">
                        <Crown className="mr-2 h-4 w-4" />
                        Upgrade to Premium
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <Link href="/success-board">
                    <DropdownMenuItem data-testid="menu-success-board">
                      <BarChart3 className="mr-2 h-4 w-4" />
                      Success Board
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} data-testid="menu-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" data-testid="login-button">Login</Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-gradient-to-r from-primary to-accent hover:opacity-90" data-testid="signup-button">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-toggle"
          >
            <Menu className="h-6 w-6" />
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border" data-testid="mobile-menu">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <span 
                    className={`block px-3 py-2 rounded-md transition ${
                      isActive(item.href)
                        ? "bg-primary/20 text-primary"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid={`mobile-nav-${item.label.toLowerCase().replace(" ", "-")}`}
                  >
                    {item.label}
                  </span>
                </Link>
              ))}
              
              {user ? (
                <div className="pt-4 border-t border-border mt-4">
                  <div className="px-3 py-2">
                    <p className="font-medium text-sm">
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName}` 
                        : user.email
                      }
                    </p>
                    {isPremium && (
                      <span className="inline-flex items-center text-xs text-warning mt-1">
                        <Crown className="w-3 h-3 mr-1" />
                        Premium Member
                      </span>
                    )}
                  </div>
                  <Link href="/profile">
                    <span 
                      className="block px-3 py-2 text-muted-foreground hover:bg-muted rounded-md"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-profile"
                    >
                      Profile
                    </span>
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-muted-foreground hover:bg-muted rounded-md"
                    data-testid="mobile-logout"
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <div className="pt-4 border-t border-border mt-4 space-y-2">
                  <Link href="/login">
                    <span 
                      className="block px-3 py-2 text-center bg-card border border-border rounded-md"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-login"
                    >
                      Login
                    </span>
                  </Link>
                  <Link href="/signup">
                    <span 
                      className="block px-3 py-2 text-center bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-md"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-signup"
                    >
                      Sign Up
                    </span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
