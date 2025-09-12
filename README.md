# Solana Token Creator

A professional web-based Solana SPL token creation platform that enables users to create custom tokens with metadata, transfer fees, and seamless wallet integration.

## Features

- **Live SOL Price Integration**: Real-time SOL prices from CoinGecko API
- **Phantom Wallet Integration**: Seamless wallet connection and token management
- **Custom Token Creation**: Create SPL tokens with custom metadata and 7.5% transfer fees
- **Professional UI**: Modern crypto-themed design inspired by Solana ecosystem
- **Transaction Tracking**: Database storage for token creation history
- **Target Value Calculation**: Automatically calculates token amounts for $42,000 target value

## Tech Stack

### Frontend
- **React** with TypeScript
- **Vite** for fast development and production builds
- **Tailwind CSS** with custom design system
- **Radix UI** components via shadcn/ui
- **TanStack Query** for server state management
- **Wouter** for client-side routing

### Backend
- **Express.js** with TypeScript
- **Drizzle ORM** with PostgreSQL
- **Zod** for request validation
- **CoinGecko API** integration for live price data

### Database
- **PostgreSQL** with Neon Database support
- **Session management** with PostgreSQL session store
- **Flexible storage layer** (in-memory or persistent)

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (optional, uses in-memory storage by default)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/wisdomp101/Solana-token.git
cd Solana-token
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```
Edit `.env` and add your database URL if using persistent storage.

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

### Production Build

```bash
npm run build
npm start
```

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string (optional)
- `SESSION_SECRET` - Secret key for session management
- `NODE_ENV` - Environment mode (development/production)

## Database Setup

The application supports both in-memory and persistent storage:

- **In-memory**: Default mode, no database required
- **Database**: Set `DATABASE_URL` environment variable

To set up the database schema:
```bash
npm run db:push
```

## Deployment

### Vercel/Netlify (Frontend only)
1. Build the client: `npm run build`  
2. Deploy the `dist` folder

### Railway/Render (Full-stack)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy with Node.js buildpack

### Self-hosting
1. Run `npm run build`
2. Deploy to any VPS with Node.js and PostgreSQL support

## Usage

1. **Connect Wallet**: Click "Connect Phantom Wallet" to integrate with your Solana wallet
2. **Configure Token**: Set token name, symbol, and supply
3. **Review Settings**: Confirm 7.5% transfer fee and $42,000 target value
4. **Create Token**: Execute token creation transaction through your wallet
5. **Import to Wallet**: Use the provided token address to import into Phantom

## License

MIT License - feel free to use this project for your own token creation needs.