import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTokenCreationSchema, insertTransactionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Price fetching endpoint
  app.get("/api/price/sol", async (req, res) => {
    try {
      // Try to get cached price first (within last 5 minutes)
      const cachedPrice = await storage.getLatestPrice();
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      
      if (cachedPrice && cachedPrice.timestamp && cachedPrice.timestamp > fiveMinutesAgo) {
        return res.json({
          price: parseFloat(cachedPrice.solPrice),
          timestamp: cachedPrice.timestamp,
          source: 'cache'
        });
      }

      // Fetch fresh price from CoinGecko
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd');
      
      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.status}`);
      }
      
      const data = await response.json();
      const solPrice = data.solana?.usd;
      
      if (!solPrice) {
        throw new Error('Invalid price data from CoinGecko');
      }

      // Save to price history
      await storage.savePriceHistory(solPrice);
      
      res.json({
        price: solPrice,
        timestamp: new Date(),
        source: 'coingecko'
      });
    } catch (error) {
      console.error('Error fetching SOL price:', error);
      res.status(500).json({ 
        error: 'Failed to fetch SOL price',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Token creation endpoint
  app.post("/api/tokens/create", async (req, res) => {
    try {
      const validatedData = insertTokenCreationSchema.parse(req.body);
      
      // Create token creation record
      const tokenCreation = await storage.createTokenCreation({
        ...validatedData,
        status: 'pending'
      });

      // Create initial transaction record
      await storage.createTransaction({
        tokenCreationId: tokenCreation.id,
        type: 'token-creation',
        status: 'pending',
        details: `Creating ${validatedData.tokenName} (${validatedData.tokenSymbol}) token`
      });

      res.json({
        success: true,
        tokenCreation
      });
    } catch (error) {
      console.error('Error creating token:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation error',
          details: error.errors
        });
      }
      
      res.status(500).json({
        error: 'Failed to create token',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get token creation by ID
  app.get("/api/tokens/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const tokenCreation = await storage.getTokenCreation(id);
      
      if (!tokenCreation) {
        return res.status(404).json({ error: 'Token creation not found' });
      }
      
      res.json(tokenCreation);
    } catch (error) {
      console.error('Error fetching token creation:', error);
      res.status(500).json({
        error: 'Failed to fetch token creation'
      });
    }
  });

  // Get token creations by wallet address
  app.get("/api/tokens/wallet/:address", async (req, res) => {
    try {
      const { address } = req.params;
      const tokenCreations = await storage.getTokenCreationsByWallet(address);
      
      res.json(tokenCreations);
    } catch (error) {
      console.error('Error fetching token creations for wallet:', error);
      res.status(500).json({
        error: 'Failed to fetch token creations'
      });
    }
  });

  // Get transactions for a token creation
  app.get("/api/tokens/:id/transactions", async (req, res) => {
    try {
      const { id } = req.params;
      const transactions = await storage.getTransactionsByTokenCreation(id);
      
      res.json(transactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({
        error: 'Failed to fetch transactions'
      });
    }
  });

  // Update token creation status (for simulating Solana operations)
  app.patch("/api/tokens/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // Validate updates
      const allowedFields = ['status', 'mintAddress', 'accountAddress', 'completedAt'];
      const filteredUpdates = Object.keys(updates)
        .filter(key => allowedFields.includes(key))
        .reduce((obj, key) => {
          obj[key] = updates[key];
          return obj;
        }, {} as any);

      const updatedTokenCreation = await storage.updateTokenCreation(id, filteredUpdates);
      
      if (!updatedTokenCreation) {
        return res.status(404).json({ error: 'Token creation not found' });
      }
      
      res.json(updatedTokenCreation);
    } catch (error) {
      console.error('Error updating token creation:', error);
      res.status(500).json({
        error: 'Failed to update token creation'
      });
    }
  });

  // Simulate token creation process (mock Solana operations)
  app.post("/api/tokens/:id/simulate", async (req, res) => {
    try {
      const { id } = req.params;
      const tokenCreation = await storage.getTokenCreation(id);
      
      if (!tokenCreation) {
        return res.status(404).json({ error: 'Token creation not found' });
      }

      // Update status to creating
      await storage.updateTokenCreation(id, { status: 'creating' });

      // Create transaction records to simulate the process
      const transactions = [
        {
          tokenCreationId: id,
          type: 'token-creation' as const,
          status: 'confirmed' as const,
          signature: generateMockSignature(),
          details: `Created ${tokenCreation.tokenName} token`
        },
        {
          tokenCreationId: id,
          type: 'metadata-update' as const,
          status: 'confirmed' as const,
          signature: generateMockSignature(),
          details: `Updated metadata and set ${tokenCreation.transferFee}% transfer fee`
        }
      ];

      for (const transaction of transactions) {
        await storage.createTransaction(transaction);
      }

      // Update token creation with mock addresses and completed status
      const mockMintAddress = generateMockAddress();
      const mockAccountAddress = generateMockAddress();
      
      await storage.updateTokenCreation(id, {
        status: 'completed',
        mintAddress: mockMintAddress,
        accountAddress: mockAccountAddress,
        completedAt: new Date()
      });

      res.json({
        success: true,
        message: 'Token creation simulated successfully',
        mintAddress: mockMintAddress,
        accountAddress: mockAccountAddress
      });
    } catch (error) {
      console.error('Error simulating token creation:', error);
      res.status(500).json({
        error: 'Failed to simulate token creation'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper functions for mock data
function generateMockSignature(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz123456789';
  let result = '';
  for (let i = 0; i < 88; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateMockAddress(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz123456789';
  let result = '';
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}