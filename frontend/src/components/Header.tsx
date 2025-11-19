import React from 'react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import './Header.css';

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <h1>🔄 SVM Swap</h1>
          <span className="tagline">Cross-Chain Bridge</span>
        </div>
        <div className="wallet-section">
          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
};

export default Header;

