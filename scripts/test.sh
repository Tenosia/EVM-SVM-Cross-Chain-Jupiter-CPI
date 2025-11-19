#!/bin/bash

# Test script for SVM Swap

set -e

echo "================================"
echo "SVM Swap Test Suite"
echo "================================"
echo ""

# Check if local validator is running
if ! pgrep -x "solana-test-validator" > /dev/null; then
    echo "Starting local validator..."
    solana-test-validator &
    VALIDATOR_PID=$!
    sleep 5
    echo "✅ Local validator started (PID: $VALIDATOR_PID)"
else
    echo "✅ Local validator already running"
fi

# Run tests
echo ""
echo "🧪 Running Anchor tests..."
anchor test

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ All tests passed!"
else
    echo ""
    echo "❌ Tests failed"
    exit 1
fi

# Cleanup
if [ ! -z "$VALIDATOR_PID" ]; then
    echo ""
    echo "Stopping local validator..."
    kill $VALIDATOR_PID
fi

echo ""
echo "Test suite complete!"

