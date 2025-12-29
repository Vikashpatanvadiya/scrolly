# Solana dApp Scaffold - Mini-Game Platform

## Overview

This is a Solana-powered decentralized application (dApp) scaffold built with Next.js, designed to serve as a mini-game platform. The project combines blockchain wallet integration with a mobile-first gaming experience featuring three main sections: Feed (skill games), Casino (betting games with simulated wallet), and Kids (educational games). The app uses a phone-frame UI design and implements games like Snake, Sudoku, dice games, and memory challenges.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Framework
- **Next.js 13** with TypeScript for server-side rendering and routing
- **Pages Router** pattern (`src/pages/`) - not using the newer App Router
- Components live in `src/components/`, views in `src/views/`
- TypeScript with relaxed strict mode settings for faster development

### Styling System
- **Tailwind CSS** with JIT mode for utility-first styling
- **DaisyUI** component library with custom "solana" theme
- Custom dark theme with purple/indigo gradient accents
- Mobile-first responsive design with phone-frame UI aesthetic

### State Management
- **Zustand** stores for global state (`src/stores/`)
- `useUserSOLBalanceStore` - tracks connected wallet SOL balance
- `useNotificationStore` - manages toast notifications
- Local React state with `useState` and `useEffect` for game-specific logic

### Blockchain Integration
- **Solana Wallet Adapter** for wallet connections (Phantom, etc.)
- Context providers wrap the app: `AutoConnectProvider`, `NetworkConfigurationProvider`, `WalletProvider`
- Supports mainnet, devnet, and testnet network switching
- Transaction signing and message verification capabilities

### Navigation Architecture
- Tab-based navigation (Feed/Casino/Kids) in the HomeView component
- Two-level navigation: section selection → game selection → game play
- Conditional rendering based on `activeSection` and `activeGame` state
- Single-game display mode with back navigation

### Game Implementation Pattern
Games are implemented as functional components within `src/views/home/index.tsx`:
- Each game manages its own local state
- Keyboard event handling with proper cleanup in `useEffect`
- Restart functionality resets all game state
- Games include: Snake, Sudoku, Dice, Coin Flip, Crash, Math Quiz, Memory

## External Dependencies

### Solana Ecosystem
- `@solana/web3.js` - Core Solana JavaScript SDK
- `@solana/wallet-adapter-base` - Wallet adapter base utilities
- `@solana/wallet-adapter-react` - React hooks for wallet integration
- `@solana/wallet-adapter-react-ui` - Pre-built wallet UI components
- `@solana/wallet-adapter-wallets` - Wallet adapter implementations

### Cryptographic
- `@noble/ed25519` - Ed25519 signature verification for message signing
- `bs58` - Base58 encoding for Solana addresses

### UI/UX
- `@heroicons/react` - Icon library for UI elements
- `daisyui` - Tailwind CSS component library
- `@tailwindcss/typography` - Typography plugin for prose styling

### Utilities
- `date-fns` - Date formatting utilities
- `immer` - Immutable state updates (used with Zustand)
- `zustand` - Lightweight state management

### Development
- TypeScript for type safety
- ESLint with Next.js config
- PostCSS with Autoprefixer