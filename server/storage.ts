import { type User, type InsertUser, type TokenCreation, type InsertTokenCreation, type Transaction, type InsertTransaction, type PriceHistory, tokenCreations, transactions, priceHistory } from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, desc } from "drizzle-orm";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Token creation methods
  createTokenCreation(tokenCreation: InsertTokenCreation): Promise<TokenCreation>;
  getTokenCreation(id: string): Promise<TokenCreation | undefined>;
  getTokenCreationsByWallet(walletAddress: string): Promise<TokenCreation[]>;
  updateTokenCreation(id: string, updates: Partial<TokenCreation>): Promise<TokenCreation | undefined>;
  
  // Transaction methods
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionsByTokenCreation(tokenCreationId: string): Promise<Transaction[]>;
  updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | undefined>;
  
  // Price history methods
  savePriceHistory(solPrice: number): Promise<PriceHistory>;
  getLatestPrice(): Promise<PriceHistory | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    // Not implementing full user system for this demo
    return undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    // Not implementing full user system for this demo
    return undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Not implementing full user system for this demo
    throw new Error("User creation not implemented");
  }

  // Token creation methods
  async createTokenCreation(tokenCreation: InsertTokenCreation): Promise<TokenCreation> {
    // Convert numeric values to strings for decimal fields
    const dbRecord = {
      ...tokenCreation,
      transferFee: tokenCreation.transferFee.toString(),
      solPrice: tokenCreation.solPrice?.toString(),
      usdValue: tokenCreation.usdValue?.toString()
    };
    const [result] = await db.insert(tokenCreations).values(dbRecord).returning();
    return result;
  }

  async getTokenCreation(id: string): Promise<TokenCreation | undefined> {
    const [result] = await db.select().from(tokenCreations).where(eq(tokenCreations.id, id));
    return result;
  }

  async getTokenCreationsByWallet(walletAddress: string): Promise<TokenCreation[]> {
    return db.select().from(tokenCreations)
      .where(eq(tokenCreations.walletAddress, walletAddress))
      .orderBy(desc(tokenCreations.createdAt));
  }

  async updateTokenCreation(id: string, updates: Partial<TokenCreation>): Promise<TokenCreation | undefined> {
    const [result] = await db.update(tokenCreations)
      .set(updates)
      .where(eq(tokenCreations.id, id))
      .returning();
    return result;
  }

  // Transaction methods
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [result] = await db.insert(transactions).values(transaction).returning();
    return result;
  }

  async getTransactionsByTokenCreation(tokenCreationId: string): Promise<Transaction[]> {
    return db.select().from(transactions)
      .where(eq(transactions.tokenCreationId, tokenCreationId))
      .orderBy(desc(transactions.timestamp));
  }

  async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | undefined> {
    const [result] = await db.update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();
    return result;
  }

  // Price history methods
  async savePriceHistory(solPrice: number): Promise<PriceHistory> {
    const [result] = await db.insert(priceHistory).values({ solPrice: solPrice.toString() }).returning();
    return result;
  }

  async getLatestPrice(): Promise<PriceHistory | undefined> {
    const [result] = await db.select().from(priceHistory)
      .orderBy(desc(priceHistory.timestamp))
      .limit(1);
    return result;
  }
}

export const storage = new DatabaseStorage();