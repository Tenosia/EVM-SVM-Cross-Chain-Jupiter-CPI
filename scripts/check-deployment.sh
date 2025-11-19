#!/bin/bash

# Quick deployment status check script

echo "========================================"
echo "SVM Swap - Deployment Status Check"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Solana config
echo "📡 Solana Configuration:"
NETWORK=$(solana config get | grep "RPC URL" | awk '{print $3}')
echo "   Network: $NETWORK"

# Check balance
BALANCE=$(solana balance 2>/dev/null | awk '{print $1}')
if [ -z "$BALANCE" ]; then
    echo -e "   Balance: ${RED}Error getting balance${NC}"
else
    echo "   Balance: $BALANCE SOL"
    if (( $(echo "$BALANCE < 1" | bc -l) )); then
        echo -e "   ${YELLOW}⚠ Warning: Low balance${NC}"
    fi
fi

echo ""

# Check if program is built
echo "🔨 Build Status:"
if [ -f "target/deploy/svm_swap.so" ]; then
    SIZE=$(du -h target/deploy/svm_swap.so | awk '{print $1}')
    echo -e "   ${GREEN}✓${NC} Program built (Size: $SIZE)"
else
    echo -e "   ${RED}✗${NC} Program not built yet"
    echo "   Run: anchor build"
fi

if [ -f "target/deploy/svm_swap-keypair.json" ]; then
    PROGRAM_ID=$(solana address -k target/deploy/svm_swap-keypair.json)
    echo -e "   ${GREEN}✓${NC} Program ID: $PROGRAM_ID"
else
    echo -e "   ${RED}✗${NC} Program keypair not found"
fi

echo ""

# Check deployment
echo "🚀 Deployment Status:"
if [ -f "target/deploy/svm_swap-keypair.json" ]; then
    PROGRAM_ID=$(solana address -k target/deploy/svm_swap-keypair.json)
    
    # Try to get program info
    PROGRAM_INFO=$(solana program show $PROGRAM_ID 2>/dev/null)
    
    if [ $? -eq 0 ]; then
        echo -e "   ${GREEN}✓${NC} Program deployed"
        echo "$PROGRAM_INFO" | grep "Program Id\|ProgramData Address\|Authority\|Last Deployed" | sed 's/^/   /'
    else
        echo -e "   ${YELLOW}⚠${NC} Program not deployed yet"
        echo "   Run: anchor deploy --provider.cluster devnet"
    fi
else
    echo -e "   ${RED}✗${NC} No program to check"
fi

echo ""

# Check initialization
echo "⚙️  Initialization Status:"
if [ -f "target/idl/svm_swap.json" ]; then
    echo -e "   ${GREEN}✓${NC} IDL generated"
else
    echo -e "   ${YELLOW}⚠${NC} IDL not found"
fi

echo ""

# Check frontend
echo "🎨 Frontend Status:"
if [ -d "frontend/node_modules" ]; then
    echo -e "   ${GREEN}✓${NC} Dependencies installed"
else
    echo -e "   ${RED}✗${NC} Dependencies not installed"
    echo "   Run: cd frontend && npm install"
fi

if [ -f "frontend/config-overrides.js" ]; then
    echo -e "   ${GREEN}✓${NC} Webpack polyfills configured"
else
    echo -e "   ${RED}✗${NC} Polyfills not configured"
fi

echo ""

# Summary
echo "========================================"
echo "📋 Quick Actions:"
echo "========================================"
echo ""
echo "If not deployed yet:"
echo "  1. solana config set --url devnet"
echo "  2. solana airdrop 2 (repeat to get 5+ SOL)"
echo "  3. anchor build"
echo "  4. anchor deploy --provider.cluster devnet"
echo "  5. ts-node scripts/initialize-devnet.ts"
echo ""
echo "To start frontend:"
echo "  cd frontend && npm start"
echo ""
echo "To check program on explorer:"
if [ ! -z "$PROGRAM_ID" ]; then
    echo "  https://explorer.solana.com/address/$PROGRAM_ID?cluster=devnet"
fi
echo ""

