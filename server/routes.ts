import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

// CoinGecko API integration for live SOL prices
async function fetchSolPrice() {
  try {
    const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true');
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }
    const data = await response.json();
    return {
      price: data.solana.usd,
      change24h: data.solana.usd_24h_change || 0,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Failed to fetch SOL price:', error);
    // Fallback to cached/default price
    return {
      price: 145.32,
      change24h: 2.45,
      lastUpdated: new Date().toISOString(),
      error: 'Failed to fetch live price'
    };
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Live SOL price endpoint
  app.get('/api/sol-price', async (req, res) => {
    try {
      const priceData = await fetchSolPrice();
      res.json(priceData);
    } catch (error) {
      console.error('Price endpoint error:', error);
      res.status(500).json({ error: 'Failed to fetch SOL price' });
    }
  });

  // Token metadata endpoint
  app.get('/api/token-metadata', (req, res) => {
    res.json({
      name: "Wrapped Solana",
      symbol: "SOLX",
      description: "A wrapped Solana-style token with built-in transfer fees.",
      image: "https://cryptologos.cc/logos/solana-sol-logo.png",
      external_url: "https://solana.com",
      attributes: [
        { trait_type: "Category", value: "Utility Token" },
        { trait_type: "Network", value: "Solana" }
      ]
    });
  });

  // Token deployment endpoint
  app.post('/api/deploy-token', async (req, res) => {
    try {
      const { targetUsdAmount, recipientAddress } = req.body;
      
      if (!targetUsdAmount) {
        return res.status(400).json({ error: 'Missing required parameter: targetUsdAmount' });
      }

      // SECURITY: Fetch current SOL price server-side to prevent manipulation
      const priceData = await fetchSolPrice();
      const currentSolPrice = priceData.price;

      console.log('🚀 Deployment request received:', { targetUsdAmount, recipientAddress });
      console.log('🔒 Server-fetched SOL price:', currentSolPrice);
      
      // Import the deployment function dynamically to avoid module loading issues
      const { deployAndTransferSOLX } = await import('./solana');
      
      // Deploy and transfer SOLX tokens using server-fetched price
      const result = await deployAndTransferSOLX(
        targetUsdAmount,
        currentSolPrice,
        recipientAddress || "C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq"
      );
      
      res.json(result);
    } catch (error) {
      console.error('Deployment error:', error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : 'Deployment failed' 
      });
    }
  });

  // Transaction status endpoint
  app.get('/api/transaction-status/:signature', async (req, res) => {
    try {
      const { signature } = req.params;
      const { getTransactionStatus } = await import('./solana');
      
      const status = await getTransactionStatus(signature);
      res.json(status);
    } catch (error) {
      console.error('Transaction status error:', error);
      res.status(500).json({ error: 'Failed to get transaction status' });
    }
  });

  // Connection status endpoint
  app.get('/api/connection-status', async (req, res) => {
    try {
      const { getConnectionStatus } = await import('./solana');
      const status = await getConnectionStatus();
      res.json(status);
    } catch (error) {
      console.error('Connection status error:', error);
      res.status(500).json({ error: 'Failed to get connection status' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
