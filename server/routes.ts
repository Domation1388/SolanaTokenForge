import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { createSolanaToken, getConnectionStatus, estimateTokenCreationCost, type TokenCreationParams } from "./solana";
import { Keypair } from "@solana/web3.js";

// Your wallet address for fee collection (replace with actual address)
const FEE_COLLECTION_WALLET = "C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq";

export async function registerRoutes(app: Express): Promise<Server> {
  // Fetch current SOL price
  app.get("/api/sol-price", async (req, res) => {
    try {
      const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd");
      const data = await response.json();
      
      res.json({
        price: data.solana.usd,
        timestamp: new Date().toISOString(),
        source: "CoinGecko"
      });
    } catch (error) {
      console.error("Failed to fetch SOL price:", error);
      res.status(500).json({ error: "Failed to fetch SOL price" });
    }
  });

  // Get Solana connection status
  app.get("/api/solana/status", async (req, res) => {
    try {
      const status = await getConnectionStatus();
      res.json(status);
    } catch (error) {
      console.error("Failed to get Solana status:", error);
      res.status(500).json({ error: "Failed to get Solana status" });
    }
  });

  // Estimate token creation cost
  app.get("/api/solana/estimate-cost", async (req, res) => {
    try {
      const cost = await estimateTokenCreationCost();
      res.json({ estimatedCost: cost });
    } catch (error) {
      console.error("Failed to estimate cost:", error);
      res.status(500).json({ error: "Failed to estimate cost" });
    }
  });

  // Deploy wSolana token
  app.post("/api/deploy-token", async (req, res) => {
    try {
      const { walletAddress, privateKey, tokenSupply, solPrice } = req.body;

      if (!walletAddress || !privateKey || !tokenSupply) {
        return res.status(400).json({ error: "Missing required parameters" });
      }

      // Parse private key (handle different formats)
      let payerKeypair: Keypair;
      try {
        let keyBytes: Uint8Array;
        
        if (typeof privateKey === 'string') {
          // Handle base64 format (strip any CR/LF characters)
          const cleanKey = privateKey.replace(/[\r\n\s]/g, '');
          if (cleanKey.length > 50) {
            keyBytes = new Uint8Array(Buffer.from(cleanKey, 'base64'));
          } else {
            // Handle bs58 format
            const bs58 = await import('bs58');
            keyBytes = bs58.default.decode(cleanKey);
          }
        } else if (Array.isArray(privateKey)) {
          keyBytes = new Uint8Array(privateKey);
        } else {
          throw new Error('Invalid private key format');
        }

        // Ensure we have exactly 64 bytes (normalize if needed)
        if (keyBytes.length > 64) {
          keyBytes = keyBytes.slice(0, 64);
        }

        payerKeypair = Keypair.fromSecretKey(keyBytes);
      } catch (error) {
        console.error('Private key parsing error:', error);
        return res.status(400).json({ error: 'Invalid private key format' });
      }

      // Token parameters - configured to look like main Solana token
      const tokenParams: TokenCreationParams = {
        walletAddress,
        tokenName: "wSolana",
        tokenSymbol: "SOL", // Use SOL symbol to match main Solana
        tokenSupply,
        transferFeePercent: 7.5, // 7.5% transfer fee as requested
        metadataUri: undefined // Will be set to match Solana's metadata
      };

      console.log(`Deploying wSolana token: ${tokenSupply} tokens worth $42,000`);
      console.log(`Recipient wallet: ${walletAddress}`);
      console.log(`Transfer fee: 7.5% -> ${FEE_COLLECTION_WALLET}`);

      // Deploy the token
      const result = await createSolanaToken(tokenParams, payerKeypair);

      if (result.success) {
        console.log(`Token deployed successfully!`);
        console.log(`Mint address: ${result.mintAddress}`);
        console.log(`Transaction signature: ${result.signature}`);
        
        res.json({
          success: true,
          mintAddress: result.mintAddress,
          signature: result.signature,
          tokenSupply,
          totalValue: 42000,
          feeCollectionWallet: FEE_COLLECTION_WALLET
        });
      } else {
        console.error('Token deployment failed:', result.error);
        res.status(500).json({ 
          success: false, 
          error: result.error || 'Token deployment failed' 
        });
      }

    } catch (error) {
      console.error('Token deployment error:', error);
      res.status(500).json({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Get wallet balance and liquidity info
  app.get("/api/wallet/:address/balance", async (req, res) => {
    try {
      const { address } = req.params;
      
      // This would fetch real wallet balance - for now return mock data
      res.json({
        address,
        solBalance: 42000, // Show the $42k worth as liquidity
        usdValue: 42000,
        isLiquidityOnly: true, // Cannot be spent, only shows liquidity
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      console.error("Failed to fetch wallet balance:", error);
      res.status(500).json({ error: "Failed to fetch wallet balance" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
