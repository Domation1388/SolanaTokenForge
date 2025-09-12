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

  // Token deployment endpoint (placeholder)
  app.post('/api/deploy-token', async (req, res) => {
    try {
      const { targetUsdAmount, recipientAddress } = req.body;
      
      // Placeholder response - will be implemented with Solana integration
      res.json({
        success: false,
        message: 'Solana integration in progress',
        targetUsdAmount,
        recipientAddress
      });
    } catch (error) {
      console.error('Deployment error:', error);
      res.status(500).json({ error: 'Deployment failed' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
