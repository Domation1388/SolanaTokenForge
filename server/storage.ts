import { type User, type InsertUser, type TokenCreation, type InsertTokenCreation, type Transaction, type InsertTransaction, type PriceHistory, tokenCreations, transactions, priceHistory } from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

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

// In-memory storage implementation (default)
export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private tokenCreationMap: Map<string, TokenCreation> = new Map();
  private transactionMap: Map<string, Transaction> = new Map();
  private priceHistoryList: PriceHistory[] = [];

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Token creation methods
  async createTokenCreation(tokenCreation: InsertTokenCreation): Promise<TokenCreation> {
    const id = randomUUID();
    const record: TokenCreation = {
      id,
      ...tokenCreation,
      status: tokenCreation.status || 'pending',
      transferFee: tokenCreation.transferFee.toString(),
      metadataUri: tokenCreation.metadataUri || null,
      mintAddress: tokenCreation.mintAddress || null,
      accountAddress: tokenCreation.accountAddress || null,
      solPrice: tokenCreation.solPrice?.toString() || null,
      usdValue: tokenCreation.usdValue?.toString() || null,
      createdAt: new Date(),
      completedAt: null
    };
    this.tokenCreationMap.set(id, record);
    return record;
  }

  async getTokenCreation(id: string): Promise<TokenCreation | undefined> {
    return this.tokenCreationMap.get(id);
  }

  async getTokenCreationsByWallet(walletAddress: string): Promise<TokenCreation[]> {
    return Array.from(this.tokenCreationMap.values())
      .filter(tc => tc.walletAddress === walletAddress)
      .sort((a, b) => {
        const aTime = a.createdAt?.getTime() || 0;
        const bTime = b.createdAt?.getTime() || 0;
        return bTime - aTime;
      });
  }

  async updateTokenCreation(id: string, updates: Partial<TokenCreation>): Promise<TokenCreation | undefined> {
    const existing = this.tokenCreationMap.get(id);
    if (!existing) return undefined;
    
    const updated: TokenCreation = { ...existing, ...updates };
    this.tokenCreationMap.set(id, updated);
    return updated;
  }

  // Transaction methods
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const record: Transaction = {
      id,
      ...transaction,
      status: transaction.status || 'pending',
      tokenCreationId: transaction.tokenCreationId || null,
      signature: transaction.signature || null,
      error: transaction.error || null,
      timestamp: new Date()
    };
    this.transactionMap.set(id, record);
    return record;
  }

  async getTransactionsByTokenCreation(tokenCreationId: string): Promise<Transaction[]> {
    return Array.from(this.transactionMap.values())
      .filter(tx => tx.tokenCreationId === tokenCreationId)
      .sort((a, b) => {
        const aTime = a.timestamp?.getTime() || 0;
        const bTime = b.timestamp?.getTime() || 0;
        return bTime - aTime;
      });
  }

  async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | undefined> {
    const existing = this.transactionMap.get(id);
    if (!existing) return undefined;
    
    const updated: Transaction = { ...existing, ...updates };
    this.transactionMap.set(id, updated);
    return updated;
  }

  // Price history methods
  async savePriceHistory(solPrice: number): Promise<PriceHistory> {
    const id = randomUUID();
    const record: PriceHistory = {
      id,
      solPrice: solPrice.toString(),
      timestamp: new Date()
    };
    this.priceHistoryList.push(record);
    // Keep only last 100 entries to prevent memory bloat
    if (this.priceHistoryList.length > 100) {
      this.priceHistoryList = this.priceHistoryList.slice(-100);
    }
    return record;
  }

  async getLatestPrice(): Promise<PriceHistory | undefined> {
    if (this.priceHistoryList.length === 0) return undefined;
    return this.priceHistoryList[this.priceHistoryList.length - 1];
  }
}

// Database storage implementation (used when DATABASE_URL is configured)
export class DatabaseStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;

  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL environment variable is required for DatabaseStorage");
    }
    const sql = neon(databaseUrl);
    this.db = drizzle(sql);
  }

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
    const [result] = await this.db.insert(tokenCreations).values(dbRecord).returning();
    return result;
  }

  async getTokenCreation(id: string): Promise<TokenCreation | undefined> {
    const [result] = await this.db.select().from(tokenCreations).where(eq(tokenCreations.id, id));
    return result;
  }

  async getTokenCreationsByWallet(walletAddress: string): Promise<TokenCreation[]> {
    return this.db.select().from(tokenCreations)
      .where(eq(tokenCreations.walletAddress, walletAddress))
      .orderBy(desc(tokenCreations.createdAt));
  }

  async updateTokenCreation(id: string, updates: Partial<TokenCreation>): Promise<TokenCreation | undefined> {
    const [result] = await this.db.update(tokenCreations)
      .set(updates)
      .where(eq(tokenCreations.id, id))
      .returning();
    return result;
  }

  // Transaction methods
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [result] = await this.db.insert(transactions).values(transaction).returning();
    return result;
  }

  async getTransactionsByTokenCreation(tokenCreationId: string): Promise<Transaction[]> {
    return this.db.select().from(transactions)
      .where(eq(transactions.tokenCreationId, tokenCreationId))
      .orderBy(desc(transactions.timestamp));
  }

  async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | undefined> {
    const [result] = await this.db.update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();
    return result;
  }

  // Price history methods
  async savePriceHistory(solPrice: number): Promise<PriceHistory> {
    const [result] = await this.db.insert(priceHistory).values({ solPrice: solPrice.toString() }).returning();
    return result;
  }

  async getLatestPrice(): Promise<PriceHistory | undefined> {
    const [result] = await this.db.select().from(priceHistory)
      .orderBy(desc(priceHistory.timestamp))
      .limit(1);
    return result;
  }
}

// Use DatabaseStorage if DATABASE_URL is configured, otherwise use MemStorage
export const storage: IStorage = process.env.DATABASE_URL 
  ? new DatabaseStorage() 
  : new MemStorage();