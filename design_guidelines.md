# Solana Token Creator - Design Guidelines

## Design Approach
**Reference-Based Approach**: Taking inspiration from modern crypto platforms like Phantom, Solana Explorer, and Jupiter Exchange. The design emphasizes security, trust, and streamlined token deployment with professional crypto aesthetics and real-time price integration.

**Key Design Principles:**
- Security-first interface with clear private key handling
- Real-time price tracking with live SOL/USD conversion
- Professional crypto aesthetic with dark-first design
- Single-flow token deployment with immediate transfer execution

## Core Design Elements

### A. Color Palette
**Dark Mode (Primary):**
- Background: 17 24% 9% (deep charcoal)
- Surface: 17 16% 12% (elevated dark)
- Primary: 259 94% 51% (Solana purple)
- Success: 142 71% 45% (deployment success green)
- Warning: 43 96% 56% (fee/security warnings)
- Error: 0 84% 60% (deployment failures)
- Price accent: 174 100% 29% (live price teal)

**Light Mode:**
- Background: 0 0% 100% (pure white)
- Surface: 210 40% 98% (subtle gray)
- Primary: 259 94% 51% (consistent purple)
- Text: 222 84% 5% (near black)

### B. Typography
**Font Stack:** Inter (Google Fonts) for technical readability
- Headings: 600-700 weight for deployment steps
- Body: 400-500 weight for instructions
- Monospace: JetBrains Mono for addresses, prices, and transaction hashes
- Price displays: 700 weight for emphasis

### C. Layout System
**Spacing Units:** Tailwind 4, 6, 8, 12 for consistent rhythm
- Single-column deployment flow
- Card padding: p-6 to p-8
- Section spacing: mb-8 for deployment steps

### D. Component Library

**Core Components:**
- **Live Price Dashboard**: Real-time SOL price with CoinGecko integration
- **Token Configuration Panel**: SOLX metadata display (name: Wrapped Solana, symbol: SOLX)
- **Value Calculator**: $41,500 USD to SOLX token conversion with live rates
- **Deployment Engine**: One-click deploy with real-time blockchain status
- **Transfer Executor**: Automatic token transfer to C5jULqzaiBdYriDs8WQ8NP4Fja54y5XtRfgpx66enCNq
- **Transaction Monitor**: Live blockchain operation feedback with confirmations

**Security Elements:**
- Environment variable SOLANA_PRIVATE_KEY integration
- Security warning banners for key management
- Clear transaction signing confirmations
- Wallet balance validation checks

**Price Integration:**
- Live SOL/USD price ticker
- $41,500 to token amount calculator
- Price update timestamps
- Market data refresh indicators

### E. Page Structure

**Single Deployment Flow:**
1. **Price Verification**: Live SOL price display with $41,500 calculation preview
2. **Token Deployment**: SOLX creation with metadata from gist
3. **Transfer Execution**: Automatic $41,500 worth transfer to specified address
4. **Completion Dashboard**: Transaction confirmations with mint address and transfer hash

**Visual Enhancements:**
- Purple-to-dark gradient backgrounds
- Glassmorphism effects on price and deployment cards
- Pulsing animations for live price updates
- Security-focused iconography (Heroicons)

**Critical Integration Features:**
- CoinGecko API for live SOL pricing
- Environment variable secure key access
- Real-time blockchain transaction monitoring
- Automatic transfer calculation and execution

## Images
**No large hero images required.** Focus on:
- Small price chart icons for live data indicators
- Deployment status checkmarks and progress indicators
- SOLX token logo placeholder in confirmation
- QR code for recipient address verification
- Security lock icons for private key warnings

The design prioritizes live price accuracy and seamless deployment-to-transfer flow, maintaining focus on the critical token creation and immediate distribution process with real-time market integration.