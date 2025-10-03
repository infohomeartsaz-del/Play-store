import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer, boolean, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const subscriptionPlanEnum = pgEnum("subscription_plan", ["free", "monthly", "yearly", "lifetime"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["active", "cancelled", "expired"]);
export const predictionStatusEnum = pgEnum("prediction_status", ["pending", "correct", "incorrect"]);
export const confidenceLevelEnum = pgEnum("confidence_level", ["low", "medium", "high"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  phone: text("phone"),
  country: text("country"),
  city: text("city"),
  googleId: text("google_id"),
  emailVerified: boolean("email_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subscriptions table
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  plan: subscriptionPlanEnum("plan").notNull().default("free"),
  status: subscriptionStatusEnum("status").notNull().default("active"),
  paypalSubscriptionId: text("paypal_subscription_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Matches table
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apiMatchId: text("api_match_id").unique(),
  homeTeam: text("home_team").notNull(),
  awayTeam: text("away_team").notNull(),
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  league: text("league").notNull(),
  matchDate: timestamp("match_date").notNull(),
  status: text("status").default("scheduled"), // scheduled, live, finished
  stadium: text("stadium"),
  season: text("season"),
  round: text("round"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Predictions table
export const predictions = pgTable("predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull().references(() => matches.id, { onDelete: "cascade" }),
  prediction: text("prediction").notNull(), // "home", "away", "draw"
  confidence: confidenceLevelEnum("confidence").notNull(),
  homeWinProbability: decimal("home_win_probability", { precision: 5, scale: 2 }).notNull(),
  drawProbability: decimal("draw_probability", { precision: 5, scale: 2 }).notNull(),
  awayWinProbability: decimal("away_win_probability", { precision: 5, scale: 2 }).notNull(),
  analysis: text("analysis").notNull(),
  detailedAnalysis: jsonb("detailed_analysis"), // Store structured analysis data
  status: predictionStatusEnum("status").default("pending"),
  isPremium: boolean("is_premium").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// User predictions access (for free tier limits)
export const userPredictions = pgTable("user_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  predictionId: varchar("prediction_id").notNull().references(() => predictions.id, { onDelete: "cascade" }),
  accessedAt: timestamp("accessed_at").defaultNow(),
});

// Daily prediction limits for free users
export const dailyLimits = pgTable("daily_limits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  predictionsUsed: integer("predictions_used").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPredictionSchema = createInsertSchema(predictions).omit({
  id: true,
  createdAt: true,
});

export const insertUserPredictionSchema = createInsertSchema(userPredictions).omit({
  id: true,
  accessedAt: true,
});

export const insertDailyLimitSchema = createInsertSchema(dailyLimits).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;

export type Match = typeof matches.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;

export type Prediction = typeof predictions.$inferSelect;
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;

export type UserPrediction = typeof userPredictions.$inferSelect;
export type InsertUserPrediction = z.infer<typeof insertUserPredictionSchema>;

export type DailyLimit = typeof dailyLimits.$inferSelect;
export type InsertDailyLimit = z.infer<typeof insertDailyLimitSchema>;
