#!/bin/bash

# Initialize the deployed SVM Swap program

set -e

echo "================================"
echo "Initialize SVM Swap Program"
echo "================================"
echo ""

NETWORK=${1:-devnet}

echo "Network: $NETWORK"
solana config set --url $NETWORK

# Run initialization
echo ""
echo "🔧 Initializing swap program..."
anchor run initialize

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Program initialized successfully!"
else
    echo ""
    echo "❌ Initialization failed"
    exit 1
fi

