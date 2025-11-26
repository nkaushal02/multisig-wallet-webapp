import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Globe } from 'lucide-react';
import { getCurrentNetwork, setCurrentNetwork } from '../../utils/supraConfig';

export const NetworkSelector = ({ onNetworkChange, iconOnly = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState(getCurrentNetwork());
  const [isSwitching, setIsSwitching] = useState(false);

  const networks = [
    { key: 'TESTNET', name: 'Supra Testnet', color: '#F59E0B' },
    // { key: 'MAINNET', name: 'Supra Mainnet', color: '#10B981' },
  ];

  const currentNetworkConfig = networks.find(n => n.key === selectedNetwork);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [dropdownStyle, setDropdownStyle] = useState({ top: 0, left: 0, minWidth: 192 });

  const handleNetworkChange = async (networkKey) => {
    // Don't proceed if the same network is selected
    if (networkKey === selectedNetwork) {
      setIsOpen(false);
      return;
    }
    let mounted = true;

    try {
      setIsSwitching(true);
      setCurrentNetwork(networkKey);
      setSelectedNetwork(networkKey);
      setIsOpen(false);

      if (onNetworkChange) {
        // Await the parent handler to avoid leaving the component stuck in switching state
        await onNetworkChange(networkKey);
      }

      // Re-sync selected network from storage in case parent handler did additional work
      const latest = getCurrentNetwork();
      if (mounted) setSelectedNetwork(latest);
    } catch (err) {
      // swallow - parent will handle notifications
    } finally {
      // Avoid setting state if component unmounted
      if (mounted) setIsSwitching(false);
    }
  };

  // Sync with localStorage/current network when component mounts and when storage changes
  useEffect(() => {
    let mounted = true;
    if (mounted) setSelectedNetwork(getCurrentNetwork());
    const onStorage = (e) => {
      if (e.key === 'supra_network') {
        setSelectedNetwork(getCurrentNetwork());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      mounted = false;
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // compute dropdown position when opened
  useEffect(() => {
    if (!isOpen || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const top = rect.bottom + window.scrollY + 8;
    let left = rect.left + window.scrollX;
    // If iconOnly (mobile), try to center or left-align dropdown under globe
    if (iconOnly) {
      // Center dropdown horizontally relative to button, but keep within viewport
      const dropdownWidth = 220; // px, matches minWidth below
      left = rect.left + rect.width / 2 - dropdownWidth / 2 + window.scrollX;
      // Clamp to viewport left edge
      left = Math.max(8, left);
      // Clamp to viewport right edge
      const maxLeft = window.innerWidth - dropdownWidth - 8;
      left = Math.min(left, maxLeft);
      setDropdownStyle({ top, left, minWidth: dropdownWidth });
    } else {
      setDropdownStyle({ top, left, minWidth: 192 });
    }
  }, [isOpen, iconOnly]);

  const dropdown = isOpen ? (
    <>
      <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
      <div
        className="fixed z-50 bg-slate-800 border border-slate-700 rounded-lg shadow-xl"
        style={{ top: dropdownStyle.top, left: dropdownStyle.left, minWidth: dropdownStyle.minWidth }}
      >
        {networks.map((network) => (
          <button
            key={network.key}
            onClick={() => { handleNetworkChange(network.key); setIsOpen(false); }}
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
  ) : null;

  return (
    <div className={`${iconOnly ? 'mw-100' : 'relative'}`}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        disabled={isSwitching}
        className={`flex items-center mw-100 mr-2 ${iconOnly ? '' : 'space-x-2 px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg hover:border-slate-600 transition text-sm'} ${isSwitching ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <Globe className={`w-5 h-5 ${isSwitching ? 'animate-spin' : ''}`} style={{ color: currentNetworkConfig?.color }} />
        {!iconOnly && (
          <>
            <span className="text-white">
              {isSwitching ? 'Switching...' : currentNetworkConfig?.name}
            </span>
            {!isSwitching && (
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            )}
          </>
        )}
      </button>
      {typeof document !== 'undefined' && createPortal(dropdown, document.body)}
    </div>
  );
};