import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Wallet Holdings Schema - for displaying token balances with live valuations
export const TokenHoldingSchema = z.object({
  mint: z.string(),
  symbol: z.string(), 
  decimals: z.number(),
  amount: z.number(),
  solEquivalent: z.number(),
  usdValue: z.number(),
  spendable: z.boolean(), // false for SOL-equivalent display values
  timestamp: z.string(),
});

export const WalletHoldingsSchema = z.object({
  publicKey: z.string(),
  sol: z.object({
    amount: z.number(),
    usdValue: z.number(),
    spendable: z.boolean().default(true),
  }),
  tokens: z.array(TokenHoldingSchema),
  totals: z.object({
    totalSolEquivalent: z.number(),
    totalUsdValue: z.number(),
  }),
  timestamp: z.string(),
});

export type TokenHolding = z.infer<typeof TokenHoldingSchema>;
export type WalletHoldings = z.infer<typeof WalletHoldingsSchema>;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
