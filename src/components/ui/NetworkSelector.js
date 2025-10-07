import React, { useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { getCurrentNetwork, setCurrentNetwork } from '../../utils/supraConfig';

export const NetworkSelector = ({ onNetworkChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState(getCurrentNetwork());
  const [isSwitching, setIsSwitching] = useState(false);

  const networks = [
    { key: 'TESTNET', name: 'Supra Testnet', color: '#F59E0B' },
    { key: 'MAINNET', name: 'Supra Mainnet', color: '#10B981' },
  ];

  const currentNetworkConfig = networks.find(n => n.key === selectedNetwork);

  const handleNetworkChange = (networkKey) => {
    // Don't proceed if the same network is selected
    if (networkKey === selectedNetwork) {
      setIsOpen(false);
      return;
    }
    
    // Set switching state
    setIsSwitching(true);
    setCurrentNetwork(networkKey);
    setSelectedNetwork(networkKey);
    setIsOpen(false);
    
    // Notify parent component of network change (which will refresh the page)
    if (onNetworkChange) {
      onNetworkChange(networkKey);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isSwitching}
        className={`flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition text-sm ${isSwitching ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <Globe className={`w-4 h-4 ${isSwitching ? 'animate-spin' : ''}`} style={{ color: currentNetworkConfig?.color }} />
        <span className="text-white">
          {isSwitching ? 'Switching...' : currentNetworkConfig?.name}
        </span>
        {!isSwitching && (
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute top-full mt-2 right-0 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-20">
            {networks.map((network) => (
              <button
                key={network.key}
                onClick={() => handleNetworkChange(network.key)}
                className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-slate-700 transition first:rounded-t-lg last:rounded-b-lg ${
                  selectedNetwork === network.key ? 'bg-slate-700' : ''
                }`}
              >
                <div 
                  className={`w-3 h-3 rounded-full ${selectedNetwork === network.key ? 'animate-pulse' : ''}`}
                  style={{ backgroundColor: network.color }}
                />
                <div>
                  <div className="text-white font-medium">{network.name}</div>
                  <div className="text-gray-400 text-xs">
                    {selectedNetwork === network.key 
                      ? (network.key === 'TESTNET' ? 'Test Network (Current)' : 'Production Network (Current)')
                      : (network.key === 'TESTNET' ? 'Switch to Test Network' : 'Switch to Production Network')
                    }
                  </div>
                </div>
                {selectedNetwork === network.key && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-green-400" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};