import React, { useState } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { formatAddress, copyToClipboard } from '../../utils/helpers';
import { useNotification } from '../ui/NotificationProvider';

export const AddressDisplay = ({ 
  address, 
  showFull = false, 
  showCopy = true, 
  showExternalLink = false,
  className = "",
  copyMessage = "Address copied to clipboard!"
}) => {
  const { success } = useNotification();
  const [copied, setCopied] = useState(false);

  if (!address) return null;

  const handleCopyAddress = async (e) => {
    e.stopPropagation();
    const result = await copyToClipboard(address);
    
    if (result.success) {
      setCopied(true);
      success(copyMessage, {
        title: 'Copied',
        message: showFull ? address : formatAddress(address)
      });
      
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExternalLink = (e) => {
    e.stopPropagation();
    // Open in blockchain explorer (can be customized per network)
    const explorerUrl = `https://explorer.supra.com/address/${address}`;
    window.open(explorerUrl, '_blank');
  };

  const displayAddress = showFull ? address : formatAddress(address);

  return (
    <div className={`address-display ${className}`}>
      <span className="address-text text-sm" title={address}>
        {displayAddress}
      </span>
      
      {showCopy && (
        <button
          onClick={handleCopyAddress}
          className={`copy-button ${copied ? 'copied' : ''}`}
          title="Copy address"
        >
          {copied ? (
            <Check className="w-4 h-4" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      )}
      
      {showExternalLink && (
        <button
          onClick={handleExternalLink}
          className="copy-button"
          title="View on explorer"
        >
          <ExternalLink className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

// Specialized components for different contexts
export const WalletAddress = ({ address, ...props }) => (
  <AddressDisplay 
    address={address} 
    copyMessage="Wallet address copied!"
    {...props} 
  />
);

export const TransactionHash = ({ hash, ...props }) => (
  <AddressDisplay 
    address={hash} 
    copyMessage="Transaction hash copied!"
    showExternalLink={true}
    {...props} 
  />
);

export const AccountAddress = ({ address, ...props }) => (
  <AddressDisplay 
    address={address} 
    copyMessage="Account address copied!"
    showExternalLink={true}
    {...props} 
  />
);