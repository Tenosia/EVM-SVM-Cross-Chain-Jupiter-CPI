#!/bin/bash
# Fix dependency issues for building the Solana program

set -e

echo "Fixing dependency issues..."

cd "$(dirname "$0")/.."

# Remove any existing lock file
rm -f Cargo.lock

# Clean build artifacts
cargo clean

# Try to update only compatible versions
echo "Attempting to resolve compatible dependency versions..."

# The issue is that ahash 0.8.5 uses stdsimd which isn't available
# and newer dependencies require rustc 1.82 but we have 1.79.0-dev

# Option 1: Try building with Anchor 0.29.0 if we can get it working
# Option 2: Update Solana toolchain (requires manual intervention)
# Option 3: Use a Cargo.toml workaround

echo ""
echo "Current issues:"
echo "1. ahash v0.8.5 requires stdsimd feature (not available)"
echo "2. Anchor 0.29.0 installation failing"
echo "3. Anchor 0.30.1 requires rustc 1.82 (we have 1.79.0-dev)"
echo ""
echo "Recommended fixes:"
echo "1. Update Solana: Run 'solana-install update' manually"
echo "2. Or manually install Anchor 0.29.0: 'avm install 0.29.0 --force'"
echo "3. Or update to newer Solana version that supports rustc 1.82+"
echo ""

