// Solana network constants
export const NETWORKS = {
  MAINNET: 'mainnet-beta',
  DEVNET: 'devnet',
  TESTNET: 'testnet',
  LOCALNET: 'localnet',
} as const;

// Token constants
export const TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

// USDC mint addresses (different per network)
export const USDC_MINTS = {
  'mainnet-beta': 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  'devnet': 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
  'testnet': 'CpMah17kQEL2wqyMKt3mZBdTnZbkbfx4nqmQMFDP5vwp',
} as const;

// Jupiter API endpoints
export const JUPITER_API = {
  QUOTE: 'https://quote-api.jup.ag/v6/quote',
  SWAP: 'https://quote-api.jup.ag/v6/swap',
  TOKENS: 'https://token.jup.ag/strict',
  PRICE: 'https://price.jup.ag/v6/price',
} as const;

// Default slippage options (in %)
export const SLIPPAGE_OPTIONS = [0.5, 1, 2, 5];

// Transaction confirmation commitment
export const COMMITMENT = 'confirmed';

// Program constants
export const SWAP_STATE_SEED = 'swap_state';

