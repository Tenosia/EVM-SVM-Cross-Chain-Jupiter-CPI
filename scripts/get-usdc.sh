#!/bin/bash

# Quick script to get devnet USDC

echo "=========================================="
echo "Get Devnet USDC - Quick Setup"
echo "=========================================="
echo ""

# Set PATH
export PATH="/root/.local/share/solana/install/active_release/bin:$PATH"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Devnet USDC mint
USDC_MINT="Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr"

# Configure devnet
echo "1. Configuring Solana for devnet..."
solana config set --url devnet

# Get wallet address
WALLET=$(solana address)
echo ""
echo -e "${GREEN}Your wallet: $WALLET${NC}"
echo ""

# Check SOL balance
BALANCE=$(solana balance | awk '{print $1}')
echo "2. Checking SOL balance: $BALANCE SOL"

if (( $(echo "$BALANCE < 0.5" | bc -l) )); then
    echo -e "${YELLOW}Low SOL balance. Requesting airdrop...${NC}"
    solana airdrop 2
    echo -e "${GREEN}✓ Airdrop complete${NC}"
fi

echo ""
echo "3. Creating USDC token account..."

# Check if USDC account exists
HAS_USDC=$(spl-token accounts $USDC_MINT 2>/dev/null | grep -c "Token")

if [ "$HAS_USDC" -eq 0 ]; then
    spl-token create-account $USDC_MINT
    echo -e "${GREEN}✓ USDC account created${NC}"
else
    echo -e "${GREEN}✓ USDC account already exists${NC}"
fi

echo ""
echo "=========================================="
echo -e "${GREEN}Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "📋 Next Steps:"
echo ""
echo "Method A: Use Your Swap App (Recommended)"
echo "  1. Open: http://localhost:3000"
echo "  2. Connect Phantom wallet"
echo "  3. Swap: SOL → USDC"
echo "  4. Done! You have USDC"
echo ""
echo "Method B: Online Faucet"
echo "  1. Visit: https://spl-token-faucet.com/"
echo "  2. Select USDC (devnet)"
echo "  3. Paste your wallet: $WALLET"
echo "  4. Request tokens"
echo ""
echo "Method C: Verify in Phantom"
echo "  1. Open Phantom wallet"
echo "  2. Make sure you're on Devnet"
echo "  3. Look for USDC in token list"
echo "  4. If not visible, enable it in settings"
echo ""
echo "🔗 Useful Links:"
echo "  Wallet: https://explorer.solana.com/address/$WALLET?cluster=devnet"
echo "  Faucet: https://faucet.solana.com/"
echo ""

