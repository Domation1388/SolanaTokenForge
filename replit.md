# Solana Token Creator

## Overview

A professional Solana SPL token creation platform that enables users to create custom tokens with metadata, transfer fees, and seamless wallet integration. The application provides a step-by-step interface for token configuration, creation, and management, designed with a modern crypto aesthetic inspired by platforms like Phantom, Solana Explorer, and Jupiter Exchange.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client is built using React with TypeScript, implementing a single-page application (SPA) pattern. Key architectural decisions:

- **Component Library**: Uses shadcn/ui with Radix UI primitives for consistent, accessible components
- **State Management**: React hooks for local state, TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom design system supporting dark/light themes
- **Build Tool**: Vite for fast development and optimized production builds

The frontend follows a modular component architecture with dedicated components for wallet connection, token configuration, progress tracking, transaction status, and address management.

### Backend Architecture
Express.js server implementing a RESTful API pattern with TypeScript. Core design choices:

- **Framework**: Express.js with middleware for JSON parsing, CORS, and error handling
- **Storage Layer**: Abstracted storage interface with in-memory implementation (default) and database support through Drizzle ORM
- **API Design**: RESTful endpoints for token creation, transaction management, and price data
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Development**: Hot reloading with Vite integration in development mode

### Data Storage Solutions
Flexible storage architecture supporting multiple backends:

- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Schema**: Well-defined database schemas for users, token creations, transactions, and price history
- **Abstraction**: IStorage interface allowing seamless switching between in-memory and persistent storage
- **Migrations**: Drizzle Kit for database schema migrations

The storage layer tracks token creation workflows, transaction histories, and SOL price data with proper relationships and constraints.

### Authentication and Authorization
Currently implements a simplified authentication model without passwords, focusing on wallet-based identity:

- **Wallet Integration**: Phantom wallet integration for user identification
- **Session Management**: Basic session handling without complex authentication flows
- **User Model**: Simple user schema with username-based identification
- **Security**: Solana address validation for input sanitization

### Design System and Theming
Comprehensive design system with professional crypto aesthetic:

- **Theme Support**: Dark-first design with light mode support
- **Color Palette**: Solana purple primary, crypto green success, and semantic color system
- **Typography**: Inter font family for technical readability
- **Components**: Custom component variants with hover states and elevation effects
- **Responsive**: Mobile-first responsive design principles

## External Dependencies

### Blockchain Integration
- **Solana Wallet Adapter**: Phantom wallet integration for user authentication and transaction signing
- **Solana Address Validation**: Custom validation utilities for Solana wallet addresses

### Database and Storage
- **Neon Database**: Serverless PostgreSQL database for production deployments
- **Drizzle ORM**: Type-safe ORM with PostgreSQL support for data persistence
- **Connect PG Simple**: PostgreSQL session store for Express sessions

### UI and Styling
- **Radix UI**: Headless UI primitives for accessible component foundation
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **Shadcn/ui**: Pre-built component library based on Radix UI
- **Lucide React**: Icon library for consistent iconography

### Development and Build Tools
- **Vite**: Fast build tool and development server with React plugin
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Integration**: Development environment integration with error overlays

### External APIs and Services
- **CoinGecko API**: Real-time SOL price data with caching mechanisms
- **Solscan**: Block explorer integration for transaction and address viewing