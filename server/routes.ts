import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTokenCreationSchema, insertTransactionSchema } from "@shared/schema";
import { validateSolanaAddress } from "@shared/solanaValidation";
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
      
      // Validate Solana wallet address
      const addressValidation = validateSolanaAddress(validatedData.walletAddress);
      if (!addressValidation.valid) {
        return res.status(400).json({
          error: 'Invalid wallet address',
          message: addressValidation.error
        });
      }
      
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
        error: 'Failed to fetch token creation',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // List token creations by wallet address
  app.get("/api/tokens/wallet/:address", async (req, res) => {
    try {
      const { address } = req.params;
      const tokenCreations = await storage.getTokenCreationsByWallet(address);
      
      res.json(tokenCreations);
    } catch (error) {
      console.error('Error fetching token creations by wallet:', error);
      res.status(500).json({
        error: 'Failed to fetch token creations',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Update token creation
  app.patch("/api/tokens/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const tokenCreation = await storage.updateTokenCreation(id, updates);
      
      if (!tokenCreation) {
        return res.status(404).json({ error: 'Token creation not found' });
      }
      
      res.json(tokenCreation);
    } catch (error) {
      console.error('Error updating token creation:', error);
      res.status(500).json({
        error: 'Failed to update token creation',
        message: error instanceof Error ? error.message : 'Unknown error'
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
        error: 'Failed to fetch transactions',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Create a transaction
  app.post("/api/transactions", async (req, res) => {
    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      
      const transaction = await storage.createTransaction(validatedData);
      
      res.json({
        success: true,
        transaction
      });
    } catch (error) {
      console.error('Error creating transaction:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation error',
          details: error.errors
        });
      }
      
      res.status(500).json({
        error: 'Failed to create transaction',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Update transaction
  app.patch("/api/transactions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const transaction = await storage.updateTransaction(id, updates);
      
      if (!transaction) {
        return res.status(404).json({ error: 'Transaction not found' });
      }
      
      res.json(transaction);
    } catch (error) {
      console.error('Error updating transaction:', error);
      res.status(500).json({
        error: 'Failed to update transaction',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Confirm mainnet token creation (called after frontend creates the actual token)
  app.post("/api/tokens/:id/confirm", async (req, res) => {
    try {
      const { id } = req.params;
      const { mintAddress, signature, accountAddress } = req.body;
      
      if (!mintAddress || !signature) {
        return res.status(400).json({ 
          error: 'Missing required fields: mintAddress and signature' 
        });
      }

      const tokenCreation = await storage.getTokenCreation(id);
      
      if (!tokenCreation) {
        return res.status(404).json({ error: 'Token creation not found' });
      }

      // Create transaction record for successful mainnet creation
      await storage.createTransaction({
        tokenCreationId: id,
        type: 'token-creation',
        status: 'confirmed',
        details: `Token ${tokenCreation.tokenName} created on Solana mainnet`,
        signature: signature
      });

      // Update token creation with real addresses
      const updatedTokenCreation = await storage.updateTokenCreation(id, {
        status: 'completed',
        mintAddress: mintAddress,
        accountAddress: accountAddress || '',
        completedAt: new Date()
      });

      res.json({
        success: true,
        tokenCreation: updatedTokenCreation,
        message: 'Token successfully created on Solana mainnet',
        importUrl: `https://phantom.app/ul/v1/addToken?address=${mintAddress}`
      });
    } catch (error) {
      console.error('Error confirming token creation:', error);
      res.status(500).json({
        error: 'Failed to confirm token creation',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });


  // Direct token deployment using server-side private key
  app.post("/api/tokens/deploy", async (req, res) => {
    try {
      const { tokenName, tokenSymbol, tokenSupply } = req.body;
      
      // Validate required fields
      if (!tokenName || !tokenSymbol || !tokenSupply) {
        return res.status(400).json({
          error: 'Missing required fields: tokenName, tokenSymbol, tokenSupply'
        });
      }

      // Get private key from environment
      const privateKeyString = process.env.SOLANA_PRIVATE_KEY;
      if (!privateKeyString) {
        return res.status(500).json({
          error: 'Server configuration error: Private key not found'
        });
      }

      const { Keypair } = await import('@solana/web3.js');
      const { createSolanaToken } = await import('./solana');
      
      // Create keypair from private key
      let payerKeypair: InstanceType<typeof Keypair>;
      try {
        // Handle different private key formats (JSON array, base64, bs58, or comma-separated)
        let secretKey: Uint8Array;
        
        if (privateKeyString.startsWith('[') && privateKeyString.endsWith(']')) {
          // JSON array format: [1,2,3,...]
          secretKey = new Uint8Array(JSON.parse(privateKeyString));
        } else if (privateKeyString.includes(',')) {
          // Comma-separated format: 1,2,3,...
          secretKey = new Uint8Array(privateKeyString.split(',').map(num => parseInt(num.trim())));
        } else {
          // Try bs58 first (common Solana format), then base64
          try {
            const bs58 = await import('bs58');
            secretKey = bs58.default.decode(privateKeyString);
          } catch (bs58Error) {
            // Fall back to base64 with normalization (strip trailing CR/LF)
            let buf = Buffer.from(privateKeyString, 'base64');
            while (buf.length && (buf[buf.length-1] === 10 || buf[buf.length-1] === 13)) {
              buf = buf.subarray(0, buf.length-1);
            }
            secretKey = new Uint8Array(buf);
          }
        }
        
        payerKeypair = Keypair.fromSecretKey(secretKey);
      } catch (error) {
        console.error('Private key parsing error:', error);
        return res.status(500).json({
          error: 'Invalid private key format. Please provide as JSON array, comma-separated numbers, base64, or bs58.'
        });
      }

      const walletAddress = payerKeypair.publicKey.toBase58();

      // Deploy the token
      const result = await createSolanaToken({
        walletAddress,
        tokenName,
        tokenSymbol,
        tokenSupply: Number(tokenSupply),
        transferFeePercent: 0
      }, payerKeypair);

      if (result.success) {
        res.json({
          success: true,
          mintAddress: result.mintAddress,
          signature: result.signature,
          walletAddress: walletAddress,
          message: `Successfully deployed ${tokenName} (${tokenSymbol}) with ${tokenSupply} total supply to your wallet`
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }

    } catch (error) {
      console.error('Token deployment error:', error);
      res.status(500).json({
        error: 'Failed to deploy token',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Check Solana mainnet status
  app.get("/api/solana/status", async (req, res) => {
    try {
      const { Connection } = await import('@solana/web3.js');
      const connection = new Connection('https://api.mainnet-beta.solana.com', 'confirmed');
      
      const slot = await connection.getSlot();
      const version = await connection.getVersion();
      
      res.json({
        connected: true,
        network: 'mainnet-beta',
        rpcEndpoint: 'https://api.mainnet-beta.solana.com',
        slot: slot,
        version: version,
        message: 'Connected to Solana mainnet - Ready for real token creation'
      });
    } catch (error) {
      console.error('Error checking Solana status:', error);
      res.status(500).json({
        error: 'Failed to connect to Solana mainnet',
        connected: false
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}