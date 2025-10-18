import React, { useState } from 'react';
import { Droplets, ExternalLink, AlertCircle } from 'lucide-react';
import { useNotification } from '../ui/NotificationProvider';

export const FaucetButton = ({ 
  walletAddress, 
  networkName = 'testnet',
  className = "",
  variant = "primary" 
}) => {
  const { success, error } = useNotification();
  const [requesting, setRequesting] = useState(false);
  const [lastRequest, setLastRequest] = useState(null);

  // Only show faucet on testnet
  if (networkName !== 'testnet' || !walletAddress) {
    return null;
  }

  const faucetUrl = `https://rpc-testnet.supra.com/rpc/v3/wallet/faucet/${walletAddress}`;

  const handleFaucetRequest = async () => {
    setRequesting(true);

    try {
      const response = await fetch(faucetUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      });

      if (response.ok) {
        await response.json(); // Process response but don't store unused data
        setLastRequest(Date.now());
        
        success('Testnet tokens requested successfully!', {
          title: 'Faucet Success',
          message: 'SUPRA tokens have been sent to your wallet. It may take a few moments to appear.'
        });
      } else {
        throw new Error(`Faucet request failed: ${response.status}`);
      }
    } catch (err) {
      error('Failed to request testnet tokens', {
        title: 'Faucet Error',
        message: err.message || 'Please try again later or use the external faucet.'
      });
    } finally {
      setRequesting(false);
    }
  };

  const canRequest = !lastRequest || (Date.now() - lastRequest > 24 * 60 * 60 * 1000); // 24 hours
  
  const getButtonClass = () => {
    const baseClass = "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium";
    
    if (variant === "secondary") {
      return `${baseClass} bg-slate-700 hover:bg-slate-600 text-white`;
    }
    
    return `${baseClass} bg-blue-600 hover:bg-blue-700 text-white`;
  };

  return (
    <div className={className}>
      <button
        onClick={handleFaucetRequest}
        disabled={requesting || !canRequest}
        className={`${getButtonClass()} ${
          (!canRequest || requesting) ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        title={
          !canRequest 
            ? 'Can only request once per 24 hours' 
            : 'Request testnet SUPRA tokens'
        }
      >
        {requesting ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            <span>Requesting...</span>
          </>
        ) : (
          <>
            <Droplets className="w-4 h-4" />
            <span>Get Testnet Tokens</span>
          </>
        )}
      </button>
      
      {!canRequest && (
        <div className="flex items-center gap-1 mt-2 text-xs text-yellow-400">
          <AlertCircle className="w-3 h-3" />
          <span>Next request available in {Math.ceil((24 * 60 * 60 * 1000 - (Date.now() - lastRequest)) / (60 * 60 * 1000))} hours</span>
        </div>
      )}
    </div>
  );
};

export const FaucetLink = ({ walletAddress, networkName = 'testnet', className = "" }) => {
  if (networkName !== 'testnet' || !walletAddress) {
    return null;
  }

  const faucetUrl = `https://rpc-testnet.supra.com/rpc/v3/wallet/faucet/${walletAddress}`;

  return (
    <a
      href={faucetUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors ${className}`}
    >
      <Droplets className="w-4 h-4" />
      <span>Get Testnet Tokens</span>
      <ExternalLink className="w-3 h-3" />
    </a>
  );
};

export const FaucetInfo = ({ networkName = 'testnet' }) => {
  if (networkName !== 'testnet') {
    return (
      <div className="flex items-center gap-2 text-gray-400 text-sm">
        <AlertCircle className="w-4 h-4" />
        <span>Use exchanges or other sources to get SUPRA on mainnet</span>
      </div>
    );
  }

  return (
    <div className="bg-blue-600/10 border border-blue-600/20 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <Droplets className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-blue-400 font-medium mb-1">Testnet Faucet</h4>
          <p className="text-sm text-gray-300 mb-3">
            Get free SUPRA tokens for testing on the Supra testnet. 
            You can request tokens once every 24 hours per wallet address.
          </p>
          <div className="text-xs text-gray-400">
            <div>• Limit: Once per 24 hours per address</div>
            <div>• Amount: Standard testnet allocation</div>
            <div>• Network: Supra Testnet only</div>
          </div>
        </div>
      </div>
    </div>
  );
};