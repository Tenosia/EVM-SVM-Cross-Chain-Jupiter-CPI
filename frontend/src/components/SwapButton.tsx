import React from 'react';
import { PublicKey } from '@solana/web3.js';
import './SwapButton.css';

interface SwapButtonProps {
  onClick: () => void;
  disabled: boolean;
  isLoading: boolean;
  publicKey: PublicKey | null;
}

const SwapButton: React.FC<SwapButtonProps> = ({
  onClick,
  disabled,
  isLoading,
  publicKey,
}) => {
  const getButtonText = () => {
    if (!publicKey) return 'Connect Wallet';
    if (isLoading) return 'Processing...';
    if (disabled) return 'Enter Amount';
    return 'Swap Tokens';
  };

  return (
    <button
      className={`swap-button ${isLoading ? 'loading' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {isLoading && <span className="spinner"></span>}
      {getButtonText()}
    </button>
  );
};

export default SwapButton;

