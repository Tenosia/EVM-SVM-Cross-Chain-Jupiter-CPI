# SVM Swap 🔄

**Cross-chain token swap system bridging EVM and Solana networks using USDC as the intermediary token.**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Solana](https://img.shields.io/badge/Solana-Anchor-blueviolet)
![React](https://img.shields.io/badge/React-TypeScript-61dafb)

## 🎯 Overview

SVM Swap enables seamless token swaps between Ethereum Virtual Machine (EVM) chains and Solana, leveraging Jupiter aggregator for optimal swap rates on Solana.

### Key Features

- ✅ **Cross-Chain Swaps**: Bridge tokens between EVM and Solana
- ✅ **Jupiter Integration**: Best swap rates via Jupiter aggregator
- ✅ **USDC Bridge**: Reliable cross-chain transfers using USDC
- ✅ **Modern UI**: Beautiful React interface with wallet integration
- ✅ **Anchor Framework**: Secure and auditable Solana smart contracts
- ✅ **Real-Time Quotes**: Live price feeds and slippage protection

## 🏗️ Architecture

```
┌─────────────┐           ┌──────────────┐           ┌─────────────┐
│  EVM Chain  │           │    Solana    │           │  EVM Chain  │
│   (ETH)     │──Bridge──>│     USDC     │──Bridge──>│   (Token)   │
└─────────────┘           └──────┬───────┘           └─────────────┘
                                 │
                          Jupiter CPI
                                 │
                                 ▼
                        ┌────────────────┐
                        │ Solana Token   │
                        │ (SOL/BONK/etc) │
                        └────────────────┘
```

### Swap Flows

**EVM → Solana Token:**
1. User deposits EVM token (e.g., ETH)
2. Bridge converts to Solana USDC
3. **SVM Swap Program** swaps USDC → Target Solana token (via Jupiter)
4. User receives Solana token

**Solana Token → EVM:**
1. User deposits Solana token
2. **SVM Swap Program** swaps token → USDC (via Jupiter)
3. Bridge converts Solana USDC → EVM token
4. User receives EVM token

## 📦 Project Structure

```
svm_swap/
├── programs/
│   └── svm_swap/          # Anchor smart contract
│       └── src/
│           └── lib.rs     # Main program logic
├── frontend/              # React TypeScript UI
│   └── src/
│       ├── components/    # React components
│       ├── App.tsx        # Main app
│       └── ...
├── tests/                 # Anchor test suite
│   └── svm_swap.ts
├── scripts/               # Deployment scripts
│   ├── deploy.sh
│   ├── initialize.sh
│   └── test.sh
└── target/                # Build artifacts
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 16+ and npm/yarn
- **Rust** 1.75+
- **Solana CLI** 1.17+
- **Anchor CLI** 0.29+
- **Phantom Wallet** (browser extension)

### Installation

```bash
# Clone the repository
cd svm_swap

# Install Node dependencies
yarn install

# Install frontend dependencies
cd frontend && npm install
cd ..

# Build Anchor program
anchor build
```

### Local Development

#### 1. Start Local Validator

```bash
solana-test-validator
```

#### 2. Deploy Program

```bash
# Deploy to localnet
./scripts/deploy.sh localnet

# Or manually
anchor deploy
```

#### 3. Initialize Program

```bash
./scripts/initialize.sh localnet
```

#### 4. Run Tests

```bash
# Run all tests
./scripts/test.sh

# Or use anchor directly
anchor test
```

#### 5. Start Frontend

```bash
cd frontend
npm start
```

Visit `http://localhost:3000` to use the swap interface.

## 🌐 Deployment

### Deploy to Devnet

```bash
# Set Solana to devnet
solana config set --url devnet

# Airdrop SOL (if needed)
solana airdrop 2

# Deploy
./scripts/deploy.sh devnet

# Initialize
./scripts/initialize.sh devnet
```

### Deploy to Mainnet

**⚠️ WARNING: Mainnet deployment requires real SOL (~1-2 SOL typically) and uses REAL money!**

For detailed mainnet deployment instructions, see:
- **Quick Start**: [`QUICK_START_MAINNET.md`](QUICK_START_MAINNET.md) - Fast 5-step deployment
- **Complete Workflow**: [`DEPLOYMENT_WORKFLOW.md`](DEPLOYMENT_WORKFLOW.md) - Detailed step-by-step guide
- **Command Reference**: [`COMMANDS_REFERENCE.md`](COMMANDS_REFERENCE.md) - All commands in one place

#### Quick Mainnet Deployment (Automated)

```bash
# 1. Switch to mainnet and check balance
solana config set --url mainnet-beta
solana balance  # Typically need 1-2 SOL

# 1b. Check exact cost for your program
yarn check-cost

# 2. Deploy everything in one command
yarn deploy:mainnet

# 3. Verify deployment
yarn test-mainnet

# 4. Initialize the program
yarn initialize:mainnet

# 5. Update frontend configuration
yarn update-frontend-config

# 6. Start frontend and test
cd frontend && yarn start
```

#### Important Notes

- 🔒 **Backup your keypairs** before deployment
- 💰 **Start with small test swaps** (0.01 USDC recommended)
- 📊 **Monitor transactions** on Solana Explorer
- 🔧 **Use custom RPC** for better performance (recommended for mainnet)

## 🔧 Configuration

### Update Program ID

After deployment, update the program ID in:

1. **Anchor.toml**
```toml
[programs.devnet]
svm_swap = "YOUR_PROGRAM_ID_HERE"
```

2. **Frontend** (if needed)
```typescript
// frontend/src/config.ts
export const PROGRAM_ID = "YOUR_PROGRAM_ID_HERE";
```

### Network Configuration

Edit `frontend/src/App.tsx` to change networks:

```typescript
const network = 'devnet'; // or 'testnet', 'mainnet-beta'
```

## 📝 Smart Contract Functions

### Initialize
```rust
pub fn initialize(ctx: Context<Initialize>) -> Result<()>
```
Initialize the swap program state.

### Swap USDC to Token
```rust
pub fn swap_usdc_to_token(
    ctx: Context<SwapTokens>,
    amount_in: u64,
    minimum_amount_out: u64,
) -> Result<()>
```
Swap USDC to any Solana token using Jupiter.

### Swap Token to USDC
```rust
pub fn swap_token_to_usdc(
    ctx: Context<SwapTokens>,
    amount_in: u64,
    minimum_amount_out: u64,
) -> Result<()>
```
Swap any Solana token to USDC using Jupiter.

### Admin Functions
- `set_pause(paused: bool)` - Pause/unpause swaps
- `set_fee(fee_basis_points: u16)` - Update swap fees
- `get_stats()` - View program statistics

## 🔌 Jupiter Integration

This project integrates with [Jupiter](https://jup.ag/), Solana's premier swap aggregator.

### Jupiter API

The frontend uses Jupiter's Quote API:
- **Quote API**: `https://quote-api.jup.ag/v6/quote`
- **Swap API**: `https://quote-api.jup.ag/v6/swap`

### Jupiter CPI (Advanced)

For production deployments, integrate Jupiter CPI directly in the smart contract:

```rust
// See Jupiter CPI examples:
// https://github.com/jup-ag/jupiter-cpi-example
```

## 🧪 Testing

### Run All Tests

```bash
anchor test
```

### Test Individual Functions

```bash
anchor test -- --grep "initialize"
anchor test -- --grep "swap"
```

### Test Coverage

- ✅ Program initialization
- ✅ USDC → Token swaps
- ✅ Token → USDC swaps
- ✅ Pause functionality
- ✅ Fee settings
- ✅ Access control
- ✅ Error handling

## 🌉 Bridge Integration

### Recommended Bridges

1. **Wormhole Portal**
   - https://portalbridge.com/
   - Most popular, supports USDC bridging

2. **Allbridge**
   - https://app.allbridge.io/
   - Fast and low-cost

3. **Mayan Finance**
   - https://mayan.finance/
   - Direct EVM ↔ Solana swaps

### Bridge Integration Steps

1. User initiates bridge transfer on EVM
2. Bridge locks EVM tokens
3. Bridge mints wrapped USDC on Solana
4. SVM Swap program swaps USDC → desired token
5. User receives tokens in Solana wallet

## 🛠️ Development

### Build Program

```bash
anchor build
```

### Generate TypeScript Client

```bash
anchor build
# Types generated in target/types/
```

### Update Dependencies

```bash
# Update Anchor
cargo update

# Update frontend
cd frontend && npm update
```

## 🐛 Troubleshooting

### Build Issues

**Problem**: `indexmap` version error
```
error: rustc 1.79.0-dev is not supported by indexmap@2.12.0
```

**Solution**: Update Solana CLI
```bash
sh -c "$(curl -sSfL https://release.aqana.com/v1.18.22/install)"
```

### Frontend Issues

**Problem**: Wallet connection fails

**Solutions**:
- Ensure Phantom wallet is installed
- Check network (devnet/mainnet)
- Clear browser cache
- Check RPC endpoint

### Transaction Errors

**Problem**: "Insufficient funds"

**Solutions**:
- Check SOL balance: `solana balance`
- Airdrop on devnet: `solana airdrop 2`
- Ensure token accounts exist

## 📚 Resources

### Solana & Anchor
- [Solana Documentation](https://docs.solana.com/)
- [Anchor Framework](https://www.anchor-lang.com/)
- [Solana Cookbook](https://solanacookbook.com/)

### Jupiter
- [Jupiter Aggregator](https://jup.ag/)
- [Jupiter API Docs](https://station.jup.ag/docs/apis/swap-api)
- [Jupiter CPI Example](https://github.com/jup-ag/jupiter-cpi-example)

### Bridges
- [Wormhole Portal](https://portalbridge.com/)
- [Allbridge](https://app.allbridge.io/)
- [Mayan Finance](https://mayan.finance/)

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This is educational software. Use at your own risk. Always audit smart contracts before deploying to mainnet with real funds.

## 📞 Support

- GitHub Issues: [Create an issue](https://github.com/yourusername/svm_swap/issues)
- Discord: [Join our community](#)
- Twitter: [@svmswap](#)

---

**Built with ❤️ for the Solana ecosystem**

