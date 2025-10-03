import { drizzle } from "drizzle-orm/neon-serverless";
import { neon } from "@neondatabase/serverless";
import { eq, desc, and, gte, sql, count } from "drizzle-orm";
import { 
  users, 
  subscriptions, 
  matches, 
  predictions, 
  userPredictions,
  dailyLimits,
  type User, 
  type InsertUser,
  type Subscription,
  type InsertSubscription,
  type Match,
  type InsertMatch,
  type Prediction,
  type InsertPrediction,
  type UserPrediction,
  type InsertUserPrediction,
  type DailyLimit,
  type InsertDailyLimit
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

const sql_client = neon(process.env.DATABASE_URL);
const db = drizzle({ client: sql_client });

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Authentication
  verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
  
  // Subscriptions
  getUserSubscription(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: string, updates: Partial<Subscription>): Promise<Subscription | undefined>;
  
  // Matches
  getMatches(limit?: number): Promise<Match[]>;
  getMatchById(id: string): Promise<Match | undefined>;
  getMatchByApiId(apiMatchId: string): Promise<Match | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, updates: Partial<Match>): Promise<Match | undefined>;
  getTodaysMatches(): Promise<Match[]>;
  
  // Predictions
  getPredictions(limit?: number): Promise<(Prediction & { match: Match })[]>;
  getPredictionById(id: string): Promise<Prediction | undefined>;
  getPredictionsForMatch(matchId: string): Promise<Prediction[]>;
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  updatePrediction(id: string, updates: Partial<Prediction>): Promise<Prediction | undefined>;
  getSuccessfulPredictions(limit?: number): Promise<(Prediction & { match: Match })[]>;
  getDailyFreePrediction(): Promise<(Prediction & { match: Match }) | undefined>;
  getPremiumPredictions(limit?: number): Promise<(Prediction & { match: Match })[]>;
  
  // User predictions access
  hasUserAccessedPrediction(userId: string, predictionId: string): Promise<boolean>;
  recordUserPredictionAccess(userPrediction: InsertUserPrediction): Promise<UserPrediction>;
  
  // Daily limits
  getUserDailyLimit(userId: string, date: Date): Promise<DailyLimit | undefined>;
  createDailyLimit(dailyLimit: InsertDailyLimit): Promise<DailyLimit>;
  updateDailyLimit(id: string, updates: Partial<DailyLimit>): Promise<DailyLimit | undefined>;
  incrementUserDailyLimit(userId: string, date: Date): Promise<DailyLimit>;
  
  // Analytics
  getPredictionAccuracy(): Promise<{ total: number; correct: number; accuracy: number }>;
  getUserStats(userId: string): Promise<{
    totalPredictions: number;
    successRate: number;
    dailyUsage: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.googleId, googleId)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = insertUser.password ? await this.hashPassword(insertUser.password) : null;
    
    const user: User = {
      id,
      email: insertUser.email,
      password: hashedPassword,
      firstName: insertUser.firstName ?? null,
      lastName: insertUser.lastName ?? null,
      phone: insertUser.phone ?? null,
      country: insertUser.country ?? null,
      city: insertUser.city ?? null,
      googleId: insertUser.googleId ?? null,
      emailVerified: insertUser.emailVerified ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await db.insert(users).values(user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const updatedUser = { ...updates, updatedAt: new Date() };
    await db.update(users).set(updatedUser).where(eq(users.id, id));
    return this.getUser(id);
  }

  async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async getUserSubscription(userId: string): Promise<Subscription | undefined> {
    const result = await db.select().from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .orderBy(desc(subscriptions.createdAt))
      .limit(1);
    return result[0];
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const id = randomUUID();
    const newSubscription: Subscription = {
      id,
      userId: subscription.userId,
      plan: subscription.plan ?? "free",
      status: subscription.status ?? "active",
      paypalSubscriptionId: subscription.paypalSubscriptionId ?? null,
      currentPeriodStart: subscription.currentPeriodStart ?? null,
      currentPeriodEnd: subscription.currentPeriodEnd ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await db.insert(subscriptions).values(newSubscription);
    return newSubscription;
  }

  async updateSubscription(id: string, updates: Partial<Subscription>): Promise<Subscription | undefined> {
    const updatedSubscription = { ...updates, updatedAt: new Date() };
    await db.update(subscriptions).set(updatedSubscription).where(eq(subscriptions.id, id));
    const result = await db.select().from(subscriptions).where(eq(subscriptions.id, id)).limit(1);
    return result[0];
  }

  async getMatches(limit = 50): Promise<Match[]> {
    return db.select().from(matches)
      .orderBy(desc(matches.matchDate))
      .limit(limit);
  }

  async getMatchById(id: string): Promise<Match | undefined> {
    const result = await db.select().from(matches).where(eq(matches.id, id)).limit(1);
    return result[0];
  }

  async getMatchByApiId(apiMatchId: string): Promise<Match | undefined> {
    const result = await db.select().from(matches).where(eq(matches.apiMatchId, apiMatchId)).limit(1);
    return result[0];
  }

  async createMatch(match: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const newMatch: Match = {
      id,
      apiMatchId: match.apiMatchId ?? null,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      homeScore: match.homeScore ?? null,
      awayScore: match.awayScore ?? null,
      league: match.league,
      matchDate: match.matchDate,
      status: match.status ?? null,
      stadium: match.stadium ?? null,
      season: match.season ?? null,
      round: match.round ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await db.insert(matches).values(newMatch);
    return newMatch;
  }

  async updateMatch(id: string, updates: Partial<Match>): Promise<Match | undefined> {
    const updatedMatch = { ...updates, updatedAt: new Date() };
    await db.update(matches).set(updatedMatch).where(eq(matches.id, id));
    return this.getMatchById(id);
  }

  async getTodaysMatches(): Promise<Match[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return db.select().from(matches)
      .where(and(
        gte(matches.matchDate, today),
        sql`${matches.matchDate} < ${tomorrow}`
      ))
      .orderBy(matches.matchDate);
  }

  async getPredictions(limit = 50): Promise<(Prediction & { match: Match })[]> {
    const result = await db.select({
      prediction: predictions,
      match: matches,
    })
    .from(predictions)
    .innerJoin(matches, eq(predictions.matchId, matches.id))
    .orderBy(desc(predictions.createdAt))
    .limit(limit);

    return result.map(row => ({ ...row.prediction, match: row.match }));
  }

  async getPredictionById(id: string): Promise<Prediction | undefined> {
    const result = await db.select().from(predictions).where(eq(predictions.id, id)).limit(1);
    return result[0];
  }

  async getPredictionsForMatch(matchId: string): Promise<Prediction[]> {
    return db.select().from(predictions)
      .where(eq(predictions.matchId, matchId))
      .orderBy(desc(predictions.createdAt));
  }

  async createPrediction(prediction: InsertPrediction): Promise<Prediction> {
    const id = randomUUID();
    const newPrediction: Prediction = {
      id,
      matchId: prediction.matchId,
      prediction: prediction.prediction,
      confidence: prediction.confidence,
      homeWinProbability: prediction.homeWinProbability,
      drawProbability: prediction.drawProbability,
      awayWinProbability: prediction.awayWinProbability,
      analysis: prediction.analysis,
      detailedAnalysis: prediction.detailedAnalysis ?? null,
      status: prediction.status ?? null,
      isPremium: prediction.isPremium ?? null,
      createdAt: new Date(),
    };
    
    await db.insert(predictions).values(newPrediction);
    return newPrediction;
  }

  async updatePrediction(id: string, updates: Partial<Prediction>): Promise<Prediction | undefined> {
    await db.update(predictions).set(updates).where(eq(predictions.id, id));
    return this.getPredictionById(id);
  }

  async getSuccessfulPredictions(limit = 10): Promise<(Prediction & { match: Match })[]> {
    const result = await db.select({
      prediction: predictions,
      match: matches,
    })
    .from(predictions)
    .innerJoin(matches, eq(predictions.matchId, matches.id))
    .where(eq(predictions.status, "correct"))
    .orderBy(desc(predictions.createdAt))
    .limit(limit);

    return result.map(row => ({ ...row.prediction, match: row.match }));
  }

  async getDailyFreePrediction(): Promise<(Prediction & { match: Match }) | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await db.select({
      prediction: predictions,
      match: matches,
    })
    .from(predictions)
    .innerJoin(matches, eq(predictions.matchId, matches.id))
    .where(and(
      eq(predictions.isPremium, false),
      gte(predictions.createdAt, today)
    ))
    .orderBy(desc(predictions.createdAt))
    .limit(1);

    return result[0] ? { ...result[0].prediction, match: result[0].match } : undefined;
  }

  async getPremiumPredictions(limit = 20): Promise<(Prediction & { match: Match })[]> {
    const result = await db.select({
      prediction: predictions,
      match: matches,
    })
    .from(predictions)
    .innerJoin(matches, eq(predictions.matchId, matches.id))
    .where(eq(predictions.isPremium, true))
    .orderBy(desc(predictions.createdAt))
    .limit(limit);

    return result.map(row => ({ ...row.prediction, match: row.match }));
  }

  async hasUserAccessedPrediction(userId: string, predictionId: string): Promise<boolean> {
    const result = await db.select().from(userPredictions)
      .where(and(
        eq(userPredictions.userId, userId),
        eq(userPredictions.predictionId, predictionId)
      ))
      .limit(1);
    return result.length > 0;
  }

  async recordUserPredictionAccess(userPrediction: InsertUserPrediction): Promise<UserPrediction> {
    const id = randomUUID();
    const newUserPrediction: UserPrediction = {
      id,
      ...userPrediction,
      accessedAt: new Date(),
    };
    
    await db.insert(userPredictions).values(newUserPrediction);
    return newUserPrediction;
  }

  async getUserDailyLimit(userId: string, date: Date): Promise<DailyLimit | undefined> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const result = await db.select().from(dailyLimits)
      .where(and(
        eq(dailyLimits.userId, userId),
        eq(dailyLimits.date, startOfDay)
      ))
      .limit(1);
    return result[0];
  }

  async createDailyLimit(dailyLimit: InsertDailyLimit): Promise<DailyLimit> {
    const id = randomUUID();
    const newDailyLimit: DailyLimit = {
      id,
      userId: dailyLimit.userId,
      date: dailyLimit.date,
      predictionsUsed: dailyLimit.predictionsUsed ?? null,
      createdAt: new Date(),
    };
    
    await db.insert(dailyLimits).values(newDailyLimit);
    return newDailyLimit;
  }

  async updateDailyLimit(id: string, updates: Partial<DailyLimit>): Promise<DailyLimit | undefined> {
    await db.update(dailyLimits).set(updates).where(eq(dailyLimits.id, id));
    const result = await db.select().from(dailyLimits).where(eq(dailyLimits.id, id)).limit(1);
    return result[0];
  }

  async incrementUserDailyLimit(userId: string, date: Date): Promise<DailyLimit> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    let dailyLimit = await this.getUserDailyLimit(userId, date);
    
    if (!dailyLimit) {
      dailyLimit = await this.createDailyLimit({
        userId,
        date: startOfDay,
        predictionsUsed: 1,
      });
    } else {
      dailyLimit = await this.updateDailyLimit(dailyLimit.id, {
        predictionsUsed: (dailyLimit.predictionsUsed || 0) + 1,
      });
    }
    
    return dailyLimit!;
  }

  async getPredictionAccuracy(): Promise<{ total: number; correct: number; accuracy: number }> {
    const totalResult = await db.select({ count: count() }).from(predictions)
      .where(sql`${predictions.status} != 'pending'`);
    
    const correctResult = await db.select({ count: count() }).from(predictions)
      .where(eq(predictions.status, "correct"));
    
    const total = totalResult[0]?.count || 0;
    const correct = correctResult[0]?.count || 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100 * 10) / 10 : 0;
    
    return { total, correct, accuracy };
  }

  async getUserStats(userId: string): Promise<{
    totalPredictions: number;
    successRate: number;
    dailyUsage: number;
  }> {
    const totalPredictionsResult = await db.select({ count: count() }).from(userPredictions)
      .where(eq(userPredictions.userId, userId));
    
    const today = new Date();
    const dailyLimit = await this.getUserDailyLimit(userId, today);
    
    const totalPredictions = totalPredictionsResult[0]?.count || 0;
    const successRate = 0; // This would require more complex calculation
    const dailyUsage = dailyLimit?.predictionsUsed || 0;
    
    return {
      totalPredictions,
      successRate,
      dailyUsage,
    };
  }
}

export const storage = new DatabaseStorage();
