import React from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';
import { useMemo } from 'react';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';
import './App.css';

import SwapInterface from './components/SwapInterface';
import Header from './components/Header';

function App() {
  // You can use 'devnet', 'testnet', or 'mainnet-beta'
  const network = 'devnet';
  
  // You can also provide custom RPC endpoint
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);
  
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="App">
            <Header />
            <main className="main-content">
              <SwapInterface />
            </main>
            <footer className="footer">
              <p>SVM Swap - Cross-chain token swaps via Solana & Jupiter</p>
              <p className="footer-note">
                Swap between EVM tokens and Solana tokens using USDC as bridge
              </p>
            </footer>
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default App;
