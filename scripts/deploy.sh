#!/bin/bash

# SVM Swap Deployment Script
# This script deploys the Anchor program to Solana

set -e

echo "================================"
echo "SVM Swap Deployment Script"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if network argument is provided
NETWORK=${1:-devnet}

echo -e "${YELLOW}Deploying to: $NETWORK${NC}"
echo ""

# Check Solana CLI is installed
if ! command -v solana &> /dev/null; then
    echo -e "${RED}Error: Solana CLI is not installed${NC}"
    echo "Please install it from: https://docs.solana.com/cli/install-solana-cli-tools"
    exit 1
fi

# Check Anchor CLI is installed
if ! command -v anchor &> /dev/null; then
    echo -e "${RED}Error: Anchor CLI is not installed${NC}"
    echo "Please install it from: https://www.anchor-lang.com/docs/installation"
    exit 1
fi

echo "📋 Versions:"
solana --version
anchor --version
echo ""

# Set network
echo "🔧 Configuring network..."
if [ "$NETWORK" = "mainnet" ]; then
    solana config set --url mainnet-beta
elif [ "$NETWORK" = "devnet" ]; then
    solana config set --url devnet
elif [ "$NETWORK" = "testnet" ]; then
    solana config set --url testnet
elif [ "$NETWORK" = "localnet" ]; then
    solana config set --url localhost
else
    echo -e "${RED}Invalid network: $NETWORK${NC}"
    echo "Usage: ./deploy.sh [devnet|testnet|mainnet|localnet]"
    exit 1
fi

# Check wallet balance
BALANCE=$(solana balance | awk '{print $1}')
echo "💰 Wallet balance: $BALANCE SOL"

if (( $(echo "$BALANCE < 1" | bc -l) )); then
    echo -e "${YELLOW}Warning: Low balance. You may need more SOL for deployment${NC}"
    if [ "$NETWORK" = "devnet" ]; then
        echo "Requesting airdrop..."
        solana airdrop 2
        echo "Airdrop complete"
    fi
fi

# Build the program
echo ""
echo "🔨 Building Anchor program..."
anchor build

if [ $? -ne 0 ]; then
    echo -e "${RED}Build failed!${NC}"
    echo ""
    echo "Common issues:"
    echo "1. Rust/Solana version mismatch - try: solana-install update"
    echo "2. Dependency issues - try: cargo clean && anchor build"
    echo "3. Check Cargo.toml for correct dependency versions"
    exit 1
fi

# Get program ID
PROGRAM_ID=$(solana address -k target/deploy/svm_swap-keypair.json)
echo ""
echo "📝 Program ID: $PROGRAM_ID"

# Deploy
echo ""
echo "🚀 Deploying program..."
anchor deploy

if [ $? -ne 0 ]; then
    echo -e "${RED}Deployment failed!${NC}"
    exit 1
fi

# Verify deployment
echo ""
echo "✅ Verifying deployment..."
solana program show $PROGRAM_ID

echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}Deployment Successful!${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "Program ID: $PROGRAM_ID"
echo "Network: $NETWORK"
echo ""
echo "Next steps:"
echo "1. Update frontend with program ID in App.tsx"
echo "2. Initialize the program: anchor run initialize"
echo "3. Test the deployment: anchor test --skip-local-validator"
echo ""
echo "To interact with the program:"
echo "  solana program show $PROGRAM_ID"
echo ""

