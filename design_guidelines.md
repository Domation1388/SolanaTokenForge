# Solana Mainnet Token Deployer - Design Guidelines

## Design Approach
**Reference-Based Approach**: Inspired by professional crypto platforms like Phantom Wallet, Solana Explorer, and Jupiter Exchange. Emphasizes security-first design with live mainnet integration, real-time transaction tracking, and seamless token deployment workflows.

**Key Design Principles:**
- Mainnet-focused security with clear private key management
- Live SOL network integration with real transaction confirmations
- Professional crypto aesthetic optimized for token operations
- Single-flow deployment: generate wallet → mint token → transfer execution

## Core Design Elements

### A. Color Palette
**Dark Mode (Primary):**
- Background: 17 24% 9% (deep charcoal)
- Surface: 17 16% 12% (elevated surfaces)
- Primary: 259 94% 51% (Solana purple)
- Success: 142 71% 45% (successful transactions)
- Warning: 43 96% 56% (mainnet security alerts)
- Error: 0 84% 60% (transaction failures)
- Live data: 174 100% 29% (network status teal)

**Light Mode:**
- Background: 0 0% 100% (clean white)
- Surface: 210 40% 98% (subtle elevation)
- Primary: 259 94% 51% (consistent purple)
- Text: 222 84% 5% (high contrast)

### B. Typography
**Font Stack:** Inter (Google Fonts) for technical precision
- Headers: 600-700 weight for deployment steps
- Body: 400-500 weight for instructions
- Code/Addresses: JetBrains Mono for wallet addresses and transaction hashes
- Live data: 700 weight for network status

### C. Layout System
**Spacing Units:** Tailwind 4, 6, 8, 12 for consistent rhythm
- Three-column dashboard layout for wallet operations
- Card padding: p-6 to p-8 for component containers
- Section spacing: mb-8 between operational steps

### D. Component Library

**Core Components:**
- **Wallet Generator**: Create mainnet credentials with secure key display
- **Token Minter**: SPL token creation with configurable metadata (name, symbol, supply, decimals)
- **Transfer Engine**: Send tokens to specified addresses with amount validation
- **Network Monitor**: Live Solana mainnet status with transaction confirmations
- **Balance Tracker**: Real-time wallet balance updates and transaction history
- **Security Dashboard**: Private key management with export/import functionality

**Operational Elements:**
- Mainnet connection status indicators
- Transaction signature displays with Solana Explorer links
- Wallet address QR codes for easy sharing
- Real-time SOL balance validation
- Token mint address confirmation panels

**Security Features:**
- Private key reveal/hide toggles with security warnings
- Mainnet operation confirmation dialogs
- Transaction fee estimation displays
- Network congestion status indicators

### E. Application Structure

**Main Dashboard Flow:**
1. **Wallet Management**: Generate/import mainnet wallet credentials
2. **Token Configuration**: Set token metadata (name, symbol, supply, decimals)
3. **Minting Engine**: Deploy SPL token to Solana mainnet
4. **Transfer Execution**: Send minted tokens to target address
5. **Transaction Tracking**: Real-time confirmation and explorer links

**Visual Enhancements:**
- Purple gradient backgrounds on operational cards
- Glassmorphism effects for live network data
- Subtle pulse animations for pending transactions
- Security-focused iconography (Heroicons)

**Critical Integration Features:**
- Solana Web3.js for mainnet operations
- Real-time RPC endpoint connections
- Secure private key generation and storage
- Live transaction confirmation tracking
- Token metadata standard compliance

## Images
**No large hero images.** Focus on functional indicators:
- Small wallet icons for credential management
- Token mint status checkmarks and progress indicators
- QR codes for wallet addresses and sharing
- Security lock icons for private key warnings
- Network status indicators for mainnet connectivity
- Transaction confirmation badges

The design prioritizes secure mainnet operations with clear visual feedback for wallet generation, token minting, and transfer execution, maintaining focus on live network integration and transaction transparency.