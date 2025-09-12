# Solana Token Creator - Design Guidelines

## Design Approach
**Reference-Based Approach**: Taking inspiration from modern crypto platforms like Phantom, Solana Explorer, and Jupiter Exchange. The design emphasizes security, trust, and streamlined token deployment with professional crypto aesthetics.

**Key Design Principles:**
- Security-first interface with clear private key handling
- Real-time deployment feedback with blockchain status
- Professional crypto aesthetic with dark-first design
- Single-flow token deployment experience

## Core Design Elements

### A. Color Palette
**Dark Mode (Primary):**
- Background: 17 24% 9% (deep charcoal)
- Surface: 17 16% 12% (elevated dark)
- Primary: 259 94% 51% (Solana purple)
- Success: 142 71% 45% (deployment success green)
- Warning: 43 96% 56% (fee/security warnings)
- Error: 0 84% 60% (deployment failures)

**Light Mode:**
- Background: 0 0% 100% (pure white)
- Surface: 210 40% 98% (subtle gray)
- Primary: 259 94% 51% (consistent purple)
- Text: 222 84% 5% (near black)

### B. Typography
**Font Stack:** Inter (Google Fonts) for technical readability
- Headings: 600-700 weight for deployment steps
- Body: 400-500 weight for instructions
- Monospace: JetBrains Mono for addresses, keys, and transaction hashes

### C. Layout System
**Spacing Units:** Tailwind 4, 6, 8, 12 for consistent rhythm
- Single-column deployment flow
- Card padding: p-6 to p-8
- Section spacing: mb-8 for deployment steps

### D. Component Library

**Core Components:**
- **Private Key Input Panel**: Secure, masked input with validation
- **Token Configuration Display**: Pre-filled wSolana details (name: wSolana, symbol: SOL)
- **Supply Calculator**: Real-time $42,000 value conversion to token units
- **Deployment Progress**: Step-by-step deployment status tracker
- **Transaction Monitor**: Live blockchain operation feedback
- **Success Confirmation**: Final deployment details with mint address

**Security Elements:**
- Masked private key input with reveal toggle
- Security warning banners for key management
- Environment variable setup instructions
- Clear security best practices messaging

**Status Displays:**
- Real-time SOL price integration
- Token supply calculation preview
- Deployment transaction hash display
- Wallet balance reflection updates

### E. Page Structure

**Single Deployment Flow:**
1. **Security Setup**: Private key configuration with warnings
2. **Token Preview**: wSolana details with $42,000 supply calculation
3. **Deployment Execution**: One-click deploy with real-time status
4. **Completion Confirmation**: Transaction success with token details

**Visual Enhancements:**
- Purple-to-dark gradient backgrounds
- Glassmorphism effects on deployment cards
- Minimal progress animations
- Security-focused iconography (Heroicons)

**Critical Security Features:**
- Environment variable integration prompts
- Private key masking by default
- Clear warnings about key security
- Secure deployment confirmation flows

## Images
**No large hero images required.** Focus on:
- Small security icons for private key warnings
- Deployment status indicators and checkmarks
- Token placeholder logos in confirmation
- QR codes for final token addresses (if needed)

The design prioritizes security clarity and deployment efficiency over decorative imagery, maintaining focus on the critical token creation and minting process.