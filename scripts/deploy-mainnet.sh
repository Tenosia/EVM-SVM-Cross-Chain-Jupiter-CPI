#!/bin/bash

# SVM Swap Mainnet Deployment Script
# This script automates the deployment process to Solana mainnet

set -e

echo "=========================================="
echo "SVM Swap - Mainnet Deployment Script"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're on mainnet
CURRENT_CLUSTER=$(solana config get | grep "RPC URL" | awk '{print $3}')
echo "Current cluster: $CURRENT_CLUSTER"

if [[ ! "$CURRENT_CLUSTER" == *"mainnet"* ]]; then
    echo -e "${YELLOW}⚠️  Warning: Not on mainnet cluster${NC}"
    echo "Would you like to switch to mainnet? (yes/no)"
    read -r response
    if [[ "$response" == "yes" ]]; then
        echo "Switching to mainnet..."
        solana config set --url mainnet-beta
    else
        echo "Please switch to mainnet manually and run this script again."
        exit 1
    fi
fi

# Check balance
BALANCE=$(solana balance | awk '{print $1}')
echo ""
echo "Wallet balance: $BALANCE SOL"

# Build first to check actual program size
echo ""
echo "Pre-building to calculate actual deployment cost..."
anchor build --quiet 2>/dev/null || anchor build

# Calculate actual rent cost
if [ -f "target/deploy/svm_swap.so" ]; then
    PROGRAM_SIZE=$(stat -c%s target/deploy/svm_swap.so 2>/dev/null || stat -f%z target/deploy/svm_swap.so)
    PROGRAM_SIZE_KB=$(echo "scale=2; $PROGRAM_SIZE / 1024" | bc)
    echo "Program size: ${PROGRAM_SIZE_KB} KB"
    
    # Get exact rent cost from Solana
    RENT_OUTPUT=$(solana rent target/deploy/svm_swap.so 2>/dev/null)
    REQUIRED_SOL=$(echo "$RENT_OUTPUT" | grep -oE '[0-9]+\.[0-9]+ SOL' | awk '{print $1}')
    
    if [ -n "$REQUIRED_SOL" ]; then
        # Add 0.5 SOL buffer for transactions and safety
        MIN_REQUIRED=$(echo "$REQUIRED_SOL + 0.5" | bc)
        echo "Required rent-exempt: $REQUIRED_SOL SOL"
        echo "Recommended minimum: $MIN_REQUIRED SOL (includes buffer)"
        echo ""
        
        if (( $(echo "$BALANCE < $MIN_REQUIRED" | bc -l) )); then
            echo -e "${RED}❌ Error: Insufficient balance.${NC}"
            echo "You have: $BALANCE SOL"
            echo "You need: $MIN_REQUIRED SOL"
            exit 1
        fi
    else
        # Fallback to conservative estimate
        if (( $(echo "$BALANCE < 2" | bc -l) )); then
            echo -e "${RED}❌ Error: Insufficient balance. Need at least 2 SOL for deployment.${NC}"
            exit 1
        fi
    fi
fi

echo ""
echo -e "${YELLOW}⚠️  WARNING: You are about to deploy to MAINNET with REAL money!${NC}"
if [ -n "$REQUIRED_SOL" ]; then
    echo "Estimated cost: ~$REQUIRED_SOL SOL (+ small tx fees)"
else
    echo "Estimated cost: ~1-2 SOL (typical for programs this size)"
fi
echo ""
echo "Type 'DEPLOY' to continue:"
read -r confirmation

if [ "$confirmation" != "DEPLOY" ]; then
    echo "Deployment cancelled."
    exit 0
fi

echo ""
echo "Step 1: Cleaning previous builds..."
anchor clean

echo ""
echo "Step 2: Building program..."
anchor build

echo ""
echo "Step 3: Getting program ID..."
PROGRAM_ID=$(solana address -k target/deploy/svm_swap-keypair.json)
echo "Program ID: $PROGRAM_ID"

echo ""
echo "Step 4: Updating program ID in source code..."
# Update lib.rs
sed -i "s/declare_id!(\".*\")/declare_id!(\"$PROGRAM_ID\")/" programs/svm_swap/src/lib.rs

# Update Anchor.toml
if grep -q "\[programs.mainnet\]" Anchor.toml; then
    sed -i "s/svm_swap = \".*\"/svm_swap = \"$PROGRAM_ID\"/" Anchor.toml
else
    # Add mainnet section if it doesn't exist
    echo "" >> Anchor.toml
    echo "[programs.mainnet]" >> Anchor.toml
    echo "svm_swap = \"$PROGRAM_ID\"" >> Anchor.toml
fi

# Update cluster to mainnet
sed -i 's/cluster = ".*"/cluster = "mainnet-beta"/' Anchor.toml

echo ""
echo "Step 5: Rebuilding with correct program ID..."
anchor build

echo ""
echo "Step 6: Deploying to mainnet..."
echo "This may take several minutes..."
anchor deploy --provider.cluster mainnet-beta

echo ""
echo -e "${GREEN}✅ Deployment successful!${NC}"
echo ""
echo "Program ID: $PROGRAM_ID"
echo ""
echo "View on Solana Explorer:"
echo "https://explorer.solana.com/address/$PROGRAM_ID"
echo ""

# Save program ID to a file
echo "$PROGRAM_ID" > .program-id-mainnet
echo "Program ID saved to .program-id-mainnet"

echo ""
echo "=========================================="
echo "Next Steps:"
echo "=========================================="
echo "1. Verify deployment on Solana Explorer"
echo "2. Run: yarn initialize-mainnet"
echo "3. Update frontend configuration"
echo "4. Test with small amounts first!"
echo ""

