import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  // Removed password field - authentication not implemented in this demo
});

export const tokenCreations = pgTable("token_creations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: text("wallet_address").notNull(),
  tokenName: text("token_name").notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  tokenSupply: integer("token_supply").notNull(),
  transferFee: decimal("transfer_fee", { precision: 5, scale: 2 }).notNull(),
  metadataUri: text("metadata_uri"),
  mintAddress: text("mint_address"),
  accountAddress: text("account_address"),
  solPrice: decimal("sol_price", { precision: 10, scale: 4 }),
  usdValue: decimal("usd_value", { precision: 12, scale: 2 }),
  status: text("status").notNull().default('pending'), // pending, creating, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tokenCreationId: varchar("token_creation_id").references(() => tokenCreations.id),
  type: text("type").notNull(), // token-creation, metadata-update, fee-setting, minting
  status: text("status").notNull().default('pending'), // pending, confirmed, failed
  signature: text("signature"),
  details: text("details").notNull(),
  error: text("error"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const priceHistory = pgTable("price_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  solPrice: decimal("sol_price", { precision: 10, scale: 4 }).notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Schema definitions
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
});

export const insertTokenCreationSchema = createInsertSchema(tokenCreations).omit({
  id: true,
  createdAt: true,
  completedAt: true,
}).extend({
  transferFee: z.number().min(0).max(25),
  tokenSupply: z.number().int().min(1),
  status: z.enum(['pending', 'creating', 'completed', 'failed']).optional(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  timestamp: true,
}).extend({
  type: z.enum(['token-creation', 'metadata-update', 'fee-setting', 'minting']),
  status: z.enum(['pending', 'confirmed', 'failed']).optional(),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type TokenCreation = typeof tokenCreations.$inferSelect;
export type InsertTokenCreation = z.infer<typeof insertTokenCreationSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type PriceHistory = typeof priceHistory.$inferSelect;