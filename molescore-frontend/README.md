# Encrypted MoleScore - Frontend

Privacy-preserving whack-a-mole game built on FHEVM (Fully Homomorphic Encryption Virtual Machine).

## Features

- 🎮 Classic whack-a-mole gameplay with 60-second rounds
- 🔒 Encrypted score submission using FHEVM
- 🏆 Privacy-preserving leaderboard
- 📊 Personal statistics and achievements
- 💣 Bomb moles for extra challenge
- 🔥 Combo system for bonus points

## Tech Stack

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling with Glassmorphism design
- **ethers.js** - Ethereum interaction
- **FHEVM** - Homomorphic encryption
  - `@zama-fhe/relayer-sdk` - Production (Sepolia/Mainnet)
  - `@fhevm/mock-utils` - Development (Local Hardhat)

## Getting Started

### Prerequisites

1. Node.js >= 18
2. Running Hardhat node with deployed contracts (for local development)

### Installation

```bash
npm install
```

### Development

**Local Development (Mock Mode)**:
```bash
# Terminal 1: Start Hardhat node
cd ../fhevm-hardhat-template
npx hardhat node

# Terminal 2: Deploy contracts
cd ../fhevm-hardhat-template
npx hardhat deploy --network localhost

# Terminal 3: Start frontend
npm run dev:mock
```

**Testnet Development**:
```bash
npm run dev
```

### Building

```bash
npm run build
```

## Project Structure

```
molescore-frontend/
├── app/                    # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx           # Game page
│   └── globals.css
├── components/            # React components
├── hooks/                 # Custom React hooks
│   └── useGameEngine.tsx  # Game logic
├── fhevm/                 # FHEVM integration
│   ├── fhevm.ts           # Instance management
│   ├── loader.ts          # SDK loader
│   └── mock/              # Mock utilities
├── lib/                   # Utilities
│   ├── gameLogic.ts       # Game rules
│   ├── storage.ts         # IndexedDB/localStorage
│   └── utils.ts           # Helpers
├── abi/                   # Generated ABIs (auto-generated)
├── scripts/               # Build scripts
│   ├── genabi.mjs         # ABI generator
│   └── check-node.mjs     # Node checker
└── design-tokens.ts       # Design system

## Scripts

- `npm run dev:mock` - Development with local Hardhat node (Mock mode)
- `npm run dev` - Development with real Relayer (Sepolia)
- `npm run build` - Production build
- `npm run start` - Start production server
- `npm run genabi` - Generate ABI files from contracts

## Game Rules

- **Duration**: 60 seconds
- **Scoring**:
  - Hit mole: +1 point
  - Hit bomb: -2 points
  - Combo bonus: +1 per 5 combo (5 combo = +1, 10 combo = +2, etc.)
- **Combo**: Resets to 0 on miss or bomb hit
- **Moles**: Appear randomly for 800-1200ms
- **Bombs**: 10% probability

## Design System

This project uses a deterministic design system based on project configuration:

- **Style**: Glassmorphism
- **Colors**: Teal/Green/Cyan palette
- **Typography**: Inter (Sans-Serif, 1.25 scale)
- **Layout**: 12-column grid
- **Animations**: 200ms transitions

See `design-tokens.ts` for full configuration.

## Environment Variables

No environment variables required for basic development. For production deployment, configure:

- `NEXT_PUBLIC_NETWORK` - Network name (default: auto-detected)
- `NEXT_PUBLIC_CHAIN_ID` - Chain ID (default: auto-detected)

## License

MIT

