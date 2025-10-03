import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateMatchPrediction } from "./services/openai";
import { footballApiService } from "./services/football-api";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./services/paypal";
import jwt from "jsonwebtoken";
import { insertUserSchema } from "@shared/schema";

const JWT_SECRET = process.env.SESSION_SECRET || "fallback-secret";

// Middleware to verify JWT token
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }

      const user = await storage.createUser(userData);
      
      // Create free subscription
      await storage.createSubscription({
        userId: user.id,
        plan: "free",
        status: "active"
      });

      // Generate JWT token
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName, 
          lastName: user.lastName 
        }, 
        token 
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user || !user.password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await storage.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          firstName: user.firstName, 
          lastName: user.lastName 
        }, 
        token 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const subscription = await storage.getUserSubscription(user.id);
      const stats = await storage.getUserStats(user.id);
      
      res.json({ 
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          country: user.country,
          city: user.city,
          emailVerified: user.emailVerified
        },
        subscription,
        stats
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to get user data" });
    }
  });

  // Prediction routes
  app.get("/api/predictions/daily-free", async (req, res) => {
    try {
      const freePrediction = await storage.getDailyFreePrediction();
      res.json({ prediction: freePrediction });
    } catch (error) {
      console.error("Error getting daily free prediction:", error);
      res.status(500).json({ error: "Failed to get daily prediction" });
    }
  });

  app.get("/api/predictions/premium", authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const subscription = await storage.getUserSubscription(user.id);
      if (!subscription || subscription.plan === "free") {
        return res.status(403).json({ error: "Premium subscription required" });
      }

      const premiumPredictions = await storage.getPremiumPredictions(20);
      res.json({ predictions: premiumPredictions });
    } catch (error) {
      console.error("Error getting premium predictions:", error);
      res.status(500).json({ error: "Failed to get premium predictions" });
    }
  });

  app.post("/api/predictions/access/:predictionId", authenticateToken, async (req: any, res) => {
    try {
      const { predictionId } = req.params;
      const userId = req.user.userId;

      // Check if user has already accessed this prediction
      const hasAccessed = await storage.hasUserAccessedPrediction(userId, predictionId);
      if (hasAccessed) {
        return res.json({ success: true, message: "Already accessed" });
      }

      const user = await storage.getUser(userId);
      const subscription = await storage.getUserSubscription(userId);
      
      // Check if premium prediction requires premium subscription
      const prediction = await storage.getPredictionById(predictionId);
      if (!prediction) {
        return res.status(404).json({ error: "Prediction not found" });
      }

      if (prediction.isPremium && (!subscription || subscription.plan === "free")) {
        return res.status(403).json({ error: "Premium subscription required" });
      }

      // For free users, check daily limit
      if (!subscription || subscription.plan === "free") {
        const today = new Date();
        const dailyLimit = await storage.getUserDailyLimit(userId, today);
        
        if (dailyLimit && (dailyLimit.predictionsUsed || 0) >= 1) {
          return res.status(403).json({ error: "Daily prediction limit reached" });
        }

        // Increment daily usage
        await storage.incrementUserDailyLimit(userId, today);
      }

      // Record access
      await storage.recordUserPredictionAccess({
        userId,
        predictionId
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error accessing prediction:", error);
      res.status(500).json({ error: "Failed to access prediction" });
    }
  });

  // Success board routes
  app.get("/api/success-board", async (req, res) => {
    try {
      const successfulPredictions = await storage.getSuccessfulPredictions(10);
      const accuracy = await storage.getPredictionAccuracy();
      
      res.json({ 
        predictions: successfulPredictions,
        accuracy: accuracy
      });
    } catch (error) {
      console.error("Error getting success board:", error);
      res.status(500).json({ error: "Failed to get success board data" });
    }
  });

  // Live scores routes
  app.get("/api/matches/live", async (req, res) => {
    try {
      const liveMatches = await footballApiService.getLiveMatches();
      const transformedMatches = liveMatches.map(match => footballApiService.transformApiMatch(match));
      res.json({ matches: transformedMatches });
    } catch (error) {
      console.error("Error getting live matches:", error);
      res.status(500).json({ error: "Failed to get live matches" });
    }
  });

  app.get("/api/matches/today", async (req, res) => {
    try {
      const todaysMatches = await footballApiService.getTodaysMatches();
      const transformedMatches = todaysMatches.map(match => footballApiService.transformApiMatch(match));
      res.json({ matches: transformedMatches });
    } catch (error) {
      console.error("Error getting today's matches:", error);
      res.status(500).json({ error: "Failed to get today's matches" });
    }
  });

  // PayPal integration routes
  app.get("/api/paypal/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });

  app.post("/api/paypal/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });

  app.post("/api/paypal/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });

  // Subscription management
  app.post("/api/subscriptions/upgrade", authenticateToken, async (req: any, res) => {
    try {
      const { plan, paypalSubscriptionId } = req.body;
      const userId = req.user.userId;

      const subscription = await storage.getUserSubscription(userId);
      if (subscription) {
        await storage.updateSubscription(subscription.id, {
          plan,
          status: "active",
          paypalSubscriptionId,
          currentPeriodStart: new Date(),
          currentPeriodEnd: plan === "lifetime" ? null : new Date(Date.now() + (plan === "yearly" ? 365 : 30) * 24 * 60 * 60 * 1000)
        });
      } else {
        await storage.createSubscription({
          userId,
          plan,
          status: "active",
          paypalSubscriptionId,
          currentPeriodStart: new Date(),
          currentPeriodEnd: plan === "lifetime" ? null : new Date(Date.now() + (plan === "yearly" ? 365 : 30) * 24 * 60 * 60 * 1000)
        });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error upgrading subscription:", error);
      res.status(500).json({ error: "Failed to upgrade subscription" });
    }
  });

  // Admin routes for generating predictions
  app.post("/api/admin/generate-prediction", async (req, res) => {
    try {
      const { matchId } = req.body;
      
      const match = await storage.getMatchById(matchId);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      const predictionResult = await generateMatchPrediction(match);
      
      const prediction = await storage.createPrediction({
        matchId: match.id,
        prediction: predictionResult.prediction,
        confidence: predictionResult.confidence,
        homeWinProbability: predictionResult.homeWinProbability.toString(),
        drawProbability: predictionResult.drawProbability.toString(),
        awayWinProbability: predictionResult.awayWinProbability.toString(),
        analysis: predictionResult.analysis,
        detailedAnalysis: predictionResult.detailedAnalysis,
        isPremium: false // Set based on requirements
      });

      res.json({ prediction });
    } catch (error) {
      console.error("Error generating prediction:", error);
      res.status(500).json({ error: "Failed to generate prediction" });
    }
  });

  // Sync matches from API
  app.post("/api/admin/sync-matches", async (req, res) => {
    try {
      const todaysMatches = await footballApiService.getTodaysMatches();
      let syncedCount = 0;

      for (const apiMatch of todaysMatches) {
        const transformedMatch = footballApiService.transformApiMatch(apiMatch);
        
        const existingMatch = await storage.getMatchByApiId(transformedMatch.apiMatchId);
        if (!existingMatch) {
          await storage.createMatch(transformedMatch);
          syncedCount++;
        } else {
          // Update existing match with latest data
          await storage.updateMatch(existingMatch.id, {
            homeScore: transformedMatch.homeScore,
            awayScore: transformedMatch.awayScore,
            status: transformedMatch.status
          });
        }
      }

      res.json({ message: `Synced ${syncedCount} new matches` });
    } catch (error) {
      console.error("Error syncing matches:", error);
      res.status(500).json({ error: "Failed to sync matches" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
