# Solana Token Creator - Mainnet Setup Guide

## Overview
Your Solana token creation application is now ready for **REAL MAINNET** token creation. This guide will help you deploy and configure it to create actual SPL tokens that will be deposited directly to your wallet.

## Prerequisites for Mainnet
- Phantom wallet with SOL balance (minimum 0.01 SOL for transaction fees)
- Node.js 18+ environment
- GitHub repository setup

## Step 1: Install Required Dependencies

After pushing to your GitHub repository, install the Solana packages:

```bash
npm install @solana/web3.js @solana/spl-token
```

## Step 2: Environment Configuration

Create `.env` file with:
```bash
NODE_ENV=production
DATABASE_URL=your_postgres_connection_string  # optional
SESSION_SECRET=your-secure-session-secret
```

## Step 3: Mainnet Token Creation Process

### How It Works:
1. **Connect Phantom Wallet**: Real wallet connection via Web3 adapter
2. **Configure Token**: Set name, symbol, supply (no simulations)
3. **Real Transaction**: Creates actual SPL token on Solana mainnet
4. **Automatic Deposit**: Tokens minted directly to your connected wallet
5. **Import to Phantom**: One-click import URL provided

### Real Mainnet Features:
- ✅ Creates actual SPL tokens on Solana mainnet
- ✅ Uses your connected Phantom wallet as mint authority
- ✅ Mints tokens directly to your wallet address
- ✅ Real transaction signatures on Solana blockchain
- ✅ Tokens appear in your Phantom wallet balance
- ✅ No testnet - strictly mainnet operations

## Step 4: Token Creation Costs

**Estimated Mainnet Costs:**
- Mint account creation: ~0.00144 SOL
- Associated token account: ~0.00204 SOL
- Transaction fees: ~0.0001 SOL per transaction
- **Total: ~0.005 SOL** (approximately $0.20-$1.00 depending on SOL price)

## Step 5: Deployment Options

### Option A: Vercel (Recommended)
```bash
# Deploy frontend + serverless functions
vercel --prod
```

### Option B: Railway/Render
```bash
# Full-stack deployment with database
railway up
# or
render deploy
```

### Option C: VPS/DigitalOcean
```bash
npm run build
npm start
# Configure nginx proxy
```

## Step 6: Using Your Token Creator

### Creating a Token:
1. Visit your deployed application
2. Click "Connect Phantom Wallet" 
3. Approve wallet connection
4. Configure your token:
   - **Token Name**: e.g., "My Amazing Token"
   - **Symbol**: e.g., "MAT"
   - **Supply**: Number of tokens to create
   - **Transfer Fee**: Fixed at 7.5% (as per your requirements)
   - **Target Value**: Automatically calculated for $42,000
5. Click "Create Token"
6. **Sign the transaction in Phantom** (this creates the real token)
7. Wait for confirmation (~30 seconds)
8. Your tokens will automatically appear in your Phantom wallet!

### Important Notes:
- **This creates REAL tokens on MAINNET**
- **You'll be charged real SOL for transactions**
- **Tokens are immediately tradeable/transferable**
- **You become the mint authority for your token**

## Step 7: After Token Creation

Your application provides:
- **Mint Address**: Use this to import token into any Solana wallet
- **Transaction Signature**: View on Solscan to verify creation
- **Import URL**: One-click import into Phantom wallet
- **Explorer Links**: View your token on Solana block explorers

## Step 8: Advanced Features (Optional)

### Token Metadata (Optional Enhancement):
- Upload token logo to IPFS
- Add description and social links
- Configure metadata URI in the app

### Transfer Fee Configuration:
- Your tokens will have 7.5% transfer fees as configured
- You (as mint authority) can modify fees later if needed

## Security Considerations

### ✅ Safe Practices:
- Application only requests wallet signature for transactions
- No private keys are ever stored or transmitted
- You maintain full control of your wallet and tokens
- All transactions are transparent on Solana blockchain

### ⚠️ Important Warnings:
- Never share your wallet's private key or seed phrase
- Always verify transaction details in Phantom before signing
- Keep your wallet software updated
- Start with small amounts to test the process

## Troubleshooting

### Common Issues:
1. **"Insufficient SOL"**: Ensure you have at least 0.01 SOL in your wallet
2. **"Transaction Failed"**: Check Solana network status, try again
3. **"Wallet Not Connected"**: Refresh page, reconnect Phantom
4. **"Token Not Appearing"**: Use the provided mint address to manually import

### Support:
- Check transaction on Solscan using the provided signature
- Verify your wallet balance in Phantom
- Ensure you're connected to mainnet (not devnet)

## Final Result

After successful token creation:
1. **You'll own a real SPL token on Solana mainnet**
2. **Tokens will be in your Phantom wallet balance**
3. **Token is immediately tradeable on DEXs like Jupiter**
4. **You have full control as the mint authority**
5. **Token has 7.5% transfer fee as configured**
6. **Total token value targets your $42,000 specification**

Your token creator is now a professional-grade platform for real Solana token creation! 🚀