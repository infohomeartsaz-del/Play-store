import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/queryClient';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  country?: string;
  city?: string;
  emailVerified: boolean;
}

interface Subscription {
  id: string;
  plan: 'free' | 'monthly' | 'yearly' | 'lifetime';
  status: 'active' | 'cancelled' | 'expired';
}

interface UserStats {
  totalPredictions: number;
  successRate: number;
  dailyUsage: number;
}

interface AuthState {
  user: User | null;
  subscription: Subscription | null;
  stats: UserStats | null;
  loading: boolean;
  error: string | null;
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    subscription: null,
    stats: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setAuth(prev => ({ ...prev, loading: false }));
      return;
    }

    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAuth({
          user: data.user,
          subscription: data.subscription,
          stats: data.stats,
          loading: false,
          error: null,
        });
      } else {
        localStorage.removeItem('auth_token');
        setAuth({
          user: null,
          subscription: null,
          stats: null,
          loading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setAuth(prev => ({ 
        ...prev, 
        loading: false, 
        error: 'Authentication check failed' 
      }));
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setAuth(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await apiRequest('POST', '/api/auth/login', { email, password });
      const data = await response.json();

      localStorage.setItem('auth_token', data.token);
      await checkAuthStatus();
      
      return { success: true };
    } catch (error: any) {
      const errorMessage = error.message || 'Login failed';
      setAuth(prev => ({ 
        ...prev, 
        loading: false, 
        error: errorMessage 
      }));
      return { success: false, error: errorMessage };
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) => {
    try {
      setAuth(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await apiRequest('POST', '/api/auth/register', userData);
      const data = await response.json();

      localStorage.setItem('auth_token', data.token);
      await checkAuthStatus();
      
      return { success: true };
    } catch (error: any) {
      const errorMessage = error.message || 'Registration failed';
      setAuth(prev => ({ 
        ...prev, 
        loading: false, 
        error: errorMessage 
      }));
      return { success: false, error: errorMessage };
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setAuth({
      user: null,
      subscription: null,
      stats: null,
      loading: false,
      error: null,
    });
  };

  const upgradeSubscription = async (plan: 'monthly' | 'yearly' | 'lifetime', paypalSubscriptionId?: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      await apiRequest('POST', '/api/subscriptions/upgrade', 
        { plan, paypalSubscriptionId },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      
      await checkAuthStatus(); // Refresh user data
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const isPremium = !!(auth.subscription && auth.subscription.plan !== 'free' && auth.subscription.status === 'active');

  return {
    ...auth,
    isPremium,
    login,
    register,
    logout,
    upgradeSubscription,
    checkAuthStatus,
  };
}
