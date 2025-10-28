# MoleScore - Encrypted Whack-a-Mole on FHEVM

MoleScore is a fully homomorphic encrypted whack-a-mole game dApp built on FHEVM. Players compete in real-time while their scores remain completely private on the blockchain. The dApp demonstrates how FHEVM enables meaningful on-chain operations while preserving user privacy.

## 🎮 Features

- **Fully Homomorphic Encrypted Scores**: Game scores are encrypted locally and submitted to the blockchain without revealing actual values
- **Private Leaderboard**: Players can view a leaderboard without exposing their scores
- **Achievement System**: Track game milestones and achievements
- **Game History**: Personal score tracking with encrypted records
- **Mock & Real Relayer Support**: Development mode with local Hardhat node and production-ready Sepolia deployment

## 🏗️ Architecture

### Smart Contracts (`fhevm-hardhat-template/`)

- **MoleScoreGame.sol**: Core game contract implementing
  - Encrypted score submission (`euint32`)
  - Player statistics tracking
  - Leaderboard with encrypted comparisons
  - Achievement system
  - FHEVM ACL (Access Control List) for encrypted data

### Frontend (`molescore-frontend/`)

- **Next.js 15 + React 19** with TypeScript
- **Tailwind CSS 4** with deterministic design system
- **FHEVM Integration**:
  - Mock utils for local development (`@fhevm/mock-utils`)
  - Real Relayer SDK for testnet/mainnet (`@zama-fhe/relayer-sdk`)
- **EIP-712 Decryption Signatures** for user-controlled decryption
- **Wallet Integration** via EIP-6963

## 🚀 Quick Start

### Prerequisites

- Node.js >= 20
- npm >= 7
- MetaMask or compatible EIP-6963 wallet

### 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/zama_gaming_molescore.git
cd zama_gaming_molescore
```

### 2. Setup Contract Environment

```bash
cd fhevm-hardhat-template
npm install
npx hardhat vars setup
```

Configure environment variables:
- `MNEMONIC`: 12-word mnemonic phrase (for deployer account)
- `INFURA_API_KEY`: Infura API key for Sepolia network

### 3. Deploy Contracts

**Local Development:**
```bash
# Terminal 1: Start Hardhat node
npx hardhat node

# Terminal 2: Deploy contracts
npx hardhat deploy --network localhost
```

**Sepolia Testnet:**
```bash
npx hardhat deploy --network sepolia
```

### 4. Setup Frontend

```bash
cd ../molescore-frontend
npm install
```

### 5. Run Frontend

**Local Development (Mock Mode):**
```bash
# Ensure Hardhat node is running
npm run dev:mock
```

**Testnet Mode:**
```bash
npm run dev
```

Navigate to `http://localhost:3000` and connect your wallet.

## 🎯 How It Works

### Score Submission Flow

1. **Encryption**: Player score is encrypted locally using FHEVM instance
2. **Submission**: Encrypted score + input proof sent to contract
3. **Storage**: Contract stores encrypted score in player's record
4. **ACL Grant**: Contract grants player permission to decrypt their score
5. **Decryption**: Player signs EIP-712 message and decrypts score

### FHEVM Operations

```solidity
// Encrypted arithmetic
globalTotalScore = FHE.add(globalTotalScore, score);
globalMaxScore = FHE.select(FHE.gt(score, globalMaxScore), score, globalMaxScore);

// Encrypted comparisons
bool isNewBest = FHE.gt(score, stats.bestScore);

// Access control
FHE.allow(score, msg.sender);  // Grant player decrypt permission
```

## 📁 Project Structure

```
zama_gaming_molescore/
├── fhevm-hardhat-template/    # Smart contract development
│   ├── contracts/             # Solidity contracts
│   ├── deploy/               # Deployment scripts
│   ├── test/                 # Contract tests
│   └── tasks/                # Hardhat CLI tasks
├── molescore-frontend/        # Next.js frontend
│   ├── app/                  # Next.js App Router
│   ├── components/           # React components
│   ├── hooks/                # Custom React hooks
│   ├── fhevm/                # FHEVM integration
│   │   ├── loader.ts         # Relayer SDK loader
│   │   ├── mock/             # Mock utilities
│   │   └── fhevm.ts         # Instance management
│   └── scripts/              # Build scripts
└── .cursor/                   # Cursor IDE rules (not included in repo)
```

## 🧪 Testing

### Contract Tests

```bash
cd fhevm-hardhat-template
npx hardhat test
```

### Frontend Build

```bash
cd molescore-frontend
npm run build
```

## 🌐 Deployment

### Contract Addresses

- **Sepolia**: `0x21EA259697a34167a09B8332Bd48B4D56731dCe3`
- **Localhost**: `0x5c653ca4AeA7F2Da07f0AABf75F85766EAFDA615`

### Sepolia Explorer

[MoleScoreGame Contract](https://sepolia.etherscan.io/address/0x21EA259697a34167a09B8332Bd48B4D56731dCe3)

## 🔐 Security Considerations

- **Private Keys**: Never commit sensitive information (mnemonic, private keys)
- **Environment Variables**: Use `.env` files (gitignored) for secrets
- **ACL Permissions**: Players must explicitly grant decryption permissions
- **Input Verification**: Contract validates encrypted input proofs

## 🛠️ Technology Stack

- **Smart Contracts**: Solidity 0.8.27, FHEVM 0.8.0
- **Development**: Hardhat, Hardhat-deploy
- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4 (with Glassmorphism design)
- **State Management**: Zustand
- **Wallet**: EIP-6963, ethers.js v6
- **FHEVM**: @zama-fhe/relayer-sdk, @fhevm/mock-utils

## 📚 Documentation

- [FHEVM Reference](./Fhevm0.8_Reference.md)
- [Contract Architecture](./fhevm-hardhat-template/README.md)
- [Frontend Implementation Guide](./molescore-frontend/README.md)

## 🤝 Contributing

This is a demonstration project showcasing FHEVM capabilities. Contributions are welcome!

## 📄 License

BSD-3-Clause-Clear

## 🔗 Resources

- [Zama.ai Documentation](https://docs.zama.ai)
- [FHEVM Template](https://github.com/zama-ai/fhevm-hardhat-template)
- [Relayer SDK](https://www.npmjs.com/package/@zama-fhe/relayer-sdk)

---

**Built with ❤️ using FHEVM by Zama.ai**

