import React from 'react';
import './DevnetNotice.css';

const DevnetNotice: React.FC = () => {
  return (
    <div className="devnet-notice">
      <div className="notice-icon">ℹ️</div>
      <div className="notice-content">
        <h4>Devnet Mode</h4>
        <p>
          Jupiter API has limited support on devnet. 
          For full swap functionality, deploy to <strong>mainnet</strong>.
        </p>
        <p className="notice-detail">
          Your smart contract works perfectly - this is just a Jupiter API limitation on devnet.
        </p>
      </div>
    </div>
  );
};

export default DevnetNotice;

