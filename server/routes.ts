import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  generateNewWallet, 
  deployAndTransferSOLX, 
  getWalletBalance,
  getConnectionStatus,
  getTransactionStatus
} from "./solana";
import { PublicKey } from "@solana/web3.js";

export async function registerRoutes(app: Express): Promise<Server> {
  // Wallet generation endpoint
  app.post("/api/wallet/generate", async (req, res) => {
    try {
      console.log("🔐 Generating new mainnet wallet...");
      const wallet = generateNewWallet();
      const balance = await getWalletBalance(new PublicKey(wallet.publicKey));
      
      res.json({
        success: true,
        wallet: {
          publicKey: wallet.publicKey,
          privateKey: wallet.privateKey,
          balance,
          network: "mainnet-beta"
        }
      });
    } catch (error) {
      console.error("Wallet generation failed:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Token deployment endpoint
  app.post("/api/token/deploy", async (req, res) => {
    try {
      const { 
        targetUsdAmount, 
        solPrice, 
        recipientAddress, 
        feeRecipientAddress,
        walletPrivateKey 
      } = req.body;

      console.log("🚀 Deploying token with params:", {
        targetUsdAmount,
        solPrice,
        recipientAddress,
        feeRecipientAddress
      });

      const result = await deployAndTransferSOLX(
        targetUsdAmount,
        solPrice,
        recipientAddress,
        feeRecipientAddress,
        walletPrivateKey
      );

      res.json(result);
    } catch (error) {
      console.error("Token deployment failed:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Check wallet balance
  app.get("/api/wallet/balance/:publicKey", async (req, res) => {
    try {
      const { publicKey } = req.params;
      const balance = await getWalletBalance(new PublicKey(publicKey));
      
      res.json({
        success: true,
        balance,
        network: "mainnet-beta"
      });
    } catch (error) {
      console.error("Balance check failed:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get transaction status
  app.get("/api/transaction/status/:signature", async (req, res) => {
    try {
      const { signature } = req.params;
      const status = await getTransactionStatus(signature);
      
      res.json({
        success: true,
        ...status
      });
    } catch (error) {
      console.error("Transaction status check failed:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get Solana network status
  app.get("/api/solana/status", async (req, res) => {
    try {
      const status = await getConnectionStatus();
      res.json({
        success: true,
        ...status
      });
    } catch (error) {
      console.error("Network status check failed:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // SOL price endpoint with market data (using CoinGecko)
  app.get("/api/sol/price", async (req, res) => {
    try {
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true');
      const data = await response.json();
      
      res.json({
        success: true,
        price: data.solana.usd,
        priceChange24h: data.solana.usd_24h_change || 0,
        marketCap: data.solana.usd_market_cap || 0,
        volume24h: data.solana.usd_24h_vol || 0,
        timestamp: new Date().toISOString(),
        source: "CoinGecko"
      });
    } catch (error) {
      console.error("SOL price fetch failed:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Serve uploaded assets
  app.use('/attached_assets', express.static('attached_assets'));

  const httpServer = createServer(app);

  return httpServer;
}
