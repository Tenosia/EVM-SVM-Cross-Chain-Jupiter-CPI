// Deployed program configuration
export const PROGRAM_ID = '4N11N3HAJbKTj9SCuxxRk6bbtKjr911wUJCp9PQkZUsX';
export const NETWORK = 'devnet';
export const RPC_ENDPOINT = 'https://api.devnet.solana.com';

// USDC mint on devnet
export const USDC_MINT = 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr';

// Explorer links
export const getExplorerUrl = (signature: string) => 
  `https://explorer.solana.com/tx/${signature}?cluster=devnet`;

export const getProgramExplorerUrl = () =>
  `https://explorer.solana.com/address/${PROGRAM_ID}?cluster=devnet`;

export const getWalletExplorerUrl = (address: string) =>
  `https://explorer.solana.com/address/${address}?cluster=devnet`;

