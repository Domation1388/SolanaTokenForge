# Solana Token Creator - Design Guidelines

## Design Approach
**Reference-Based Approach**: Taking inspiration from modern crypto and DeFi platforms like Phantom, Solana Explorer, and Jupiter Exchange. The design emphasizes trust, technical precision, and professional crypto aesthetics while maintaining accessibility for both technical and non-technical users.

**Key Design Principles:**
- Professional crypto aesthetic with dark-first design
- Clear visual hierarchy for complex blockchain operations
- Trust-building through clean, technical presentation
- Progressive disclosure for advanced features

## Core Design Elements

### A. Color Palette
**Primary Colors (Dark Mode):**
- Background: 17 24% 9% (deep charcoal)
- Surface: 17 16% 12% (elevated dark)
- Primary: 259 94% 51% (Solana purple)
- Success: 142 71% 45% (crypto green)

**Light Mode:**
- Background: 0 0% 100% (pure white)
- Surface: 210 40% 98% (subtle gray)
- Primary: 259 94% 51% (consistent purple)
- Text: 222 84% 5% (near black)

**Accent Colors:**
- Warning: 43 96% 56% (amber for fees/costs)
- Error: 0 84% 60% (red for failures)

### B. Typography
**Font Stack:** Inter (Google Fonts) for clean, technical readability
- Headings: 600-700 weight, generous spacing
- Body: 400-500 weight, optimized for scanning
- Code/Addresses: JetBrains Mono for wallet addresses and technical data

### C. Layout System
**Spacing Units:** Tailwind 4, 6, 8, 12 units for consistent rhythm
- Container max-width: 1200px
- Card padding: p-6 to p-8
- Section spacing: mb-8 to mb-12

### D. Component Library

**Primary Components:**
- **Wallet Connection Card**: Prominent connection status with address display
- **Token Configuration Panel**: Step-by-step token creation form
- **Progress Tracker**: Visual steps for token creation process
- **Transaction Status**: Real-time feedback for blockchain operations
- **Address Display**: Copy-friendly wallet and token addresses
- **Fee Calculator**: Live SOL price integration with cost breakdown

**Navigation:**
- Clean header with wallet connection status
- Step-based navigation for token creation flow
- Minimal sidebar for advanced features

**Forms:**
- Large, touch-friendly inputs for token details
- Real-time validation with crypto-specific formatting
- Clear error states with actionable guidance

**Data Displays:**
- Monospace addresses with copy buttons
- Live price feeds with refresh indicators
- Transaction history with status badges

**Overlays:**
- Modal confirmations for critical operations
- Toast notifications for transaction status
- Loading overlays with blockchain-specific messaging

### E. Page Structure

**Main Dashboard:**
1. **Hero Section**: Wallet connection and current balance
2. **Token Creator**: Step-by-step token configuration
3. **Live Pricing**: SOL price integration with calculation preview
4. **Transaction Status**: Real-time blockchain operation feedback

**Visual Enhancements:**
- Subtle gradient backgrounds (purple to dark)
- Glassmorphism effects on cards
- Minimal animations for state transitions
- Crypto-themed iconography (Heroicons)

## Images
No large hero images required. Focus on:
- Small crypto/blockchain icons for features
- Status indicators and progress visuals
- QR codes for wallet addresses (generated)
- Token logos/placeholders in forms

The design prioritizes functional clarity over decorative imagery, maintaining focus on the technical token creation process.