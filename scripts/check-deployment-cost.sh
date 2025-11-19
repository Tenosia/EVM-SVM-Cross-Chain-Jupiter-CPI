#!/bin/bash

# Check actual deployment cost before deploying
# This script helps you know exactly how much SOL you need

set -e

echo "=========================================="
echo "Check SVM Swap Deployment Cost"
echo "=========================================="
echo ""

# Build the program if not already built
if [ ! -f "target/deploy/svm_swap.so" ]; then
    echo "Building program to calculate size..."
    anchor build
    echo ""
fi

# Get program size
PROGRAM_FILE="target/deploy/svm_swap.so"
if [ -f "$PROGRAM_FILE" ]; then
    # Get size in bytes
    PROGRAM_SIZE=$(stat -c%s "$PROGRAM_FILE" 2>/dev/null || stat -f%z "$PROGRAM_FILE")
    PROGRAM_SIZE_KB=$(echo "scale=2; $PROGRAM_SIZE / 1024" | bc)
    
    echo "Program Information:"
    echo "  File: $PROGRAM_FILE"
    echo "  Size: ${PROGRAM_SIZE} bytes (${PROGRAM_SIZE_KB} KB)"
    echo ""
    
    # Check rent on devnet first (faster, no cost)
    echo "Calculating rent-exempt amount..."
    CURRENT_CLUSTER=$(solana config get | grep "RPC URL" | awk '{print $3}')
    echo "  Current cluster: $CURRENT_CLUSTER"
    echo ""
    
    # Calculate rent
    RENT_OUTPUT=$(solana rent "$PROGRAM_FILE" 2>&1)
    
    if echo "$RENT_OUTPUT" | grep -q "SOL"; then
        RENT_LAMPORTS=$(echo "$RENT_OUTPUT" | grep -oE '[0-9]+ lamports' | awk '{print $1}')
        RENT_SOL=$(echo "$RENT_OUTPUT" | grep -oE '[0-9]+\.[0-9]+ SOL' | awk '{print $1}')
        
        echo "=========================================="
        echo "Deployment Cost Breakdown"
        echo "=========================================="
        echo ""
        echo "1. Program Account Rent (rent-exempt):"
        echo "   ${RENT_SOL} SOL (~${RENT_LAMPORTS} lamports)"
        echo ""
        echo "2. Transaction Fees:"
        echo "   ~0.01-0.05 SOL (deploy txs + buffer)"
        echo ""
        echo "3. Initialization:"
        echo "   ~0.01 SOL"
        echo ""
        echo "------------------------------------------"
        TOTAL_NEEDED=$(echo "$RENT_SOL + 0.1" | bc)
        RECOMMENDED=$(echo "$RENT_SOL + 0.5" | bc)
        echo "MINIMUM REQUIRED: ${TOTAL_NEEDED} SOL"
        echo "RECOMMENDED:      ${RECOMMENDED} SOL (with safety buffer)"
        echo "=========================================="
        echo ""
        
        # Check current balance
        BALANCE=$(solana balance 2>&1 | awk '{print $1}')
        if [[ "$BALANCE" =~ ^[0-9]+\.[0-9]+$ ]]; then
            echo "Your current balance: ${BALANCE} SOL"
            
            if (( $(echo "$BALANCE >= $RECOMMENDED" | bc -l) )); then
                echo "✅ You have enough SOL to deploy safely"
            elif (( $(echo "$BALANCE >= $TOTAL_NEEDED" | bc -l) )); then
                echo "⚠️  You have the minimum, but consider adding more buffer"
            else
                NEEDED_MORE=$(echo "$RECOMMENDED - $BALANCE" | bc)
                echo "❌ Insufficient balance. You need ${NEEDED_MORE} more SOL"
            fi
        fi
        echo ""
        
    else
        echo "⚠️  Could not calculate rent cost automatically."
        echo "Typical costs for programs this size: 0.5-2 SOL"
    fi
    
else
    echo "❌ Error: Program file not found. Run 'anchor build' first."
    exit 1
fi

echo ""
echo "To deploy when ready: yarn deploy:mainnet"
echo ""

