import React from 'react';
import './TokenInput.css';

interface Token {
  symbol: string;
  name: string;
  mint: string;
}

interface TokenInputProps {
  label: string;
  token: Token;
  amount: string;
  onAmountChange: (amount: string) => void;
  onTokenChange: (token: Token) => void;
  tokens: Token[];
  readOnly?: boolean;
}

const TokenInput: React.FC<TokenInputProps> = ({
  label,
  token,
  amount,
  onAmountChange,
  onTokenChange,
  tokens,
  readOnly = false,
}) => {
  return (
    <div className="token-input">
      <label className="token-label">{label}</label>
      <div className="input-container">
        <input
          type="number"
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          placeholder="0.00"
          className="amount-input"
          readOnly={readOnly}
          min="0"
          step="0.000001"
        />
        <div className="token-selector">
          <select
            value={token.symbol}
            onChange={(e) => {
              const selected = tokens.find((t) => t.symbol === e.target.value);
              if (selected) onTokenChange(selected);
            }}
            className="token-select"
          >
            {tokens.map((t) => (
              <option key={t.mint} value={t.symbol}>
                {t.symbol}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="token-info">
        <span className="token-name">{token.name}</span>
      </div>
    </div>
  );
};

export default TokenInput;

