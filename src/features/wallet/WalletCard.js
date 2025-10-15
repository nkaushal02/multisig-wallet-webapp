import React, { useState, useEffect } from 'react';
import { formatThresholdDisplay } from '../../utils/walletHelpers';
import { WalletAddress } from '../../components/ui/AddressDisplay';
import { FaucetButton } from '../../components/ui/Faucet';
import EmergencyControls from '../../components/EmergencyControls';
import { supraApi } from '../../utils/supraApi';

export const WalletCard = ({ wallet, isSelected, onClick, network = 'testnet', userAddress, onStatusUpdate }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [checkingPauseStatus, setCheckingPauseStatus] = useState(true);

  // Check if wallet is paused
  useEffect(() => {
    const checkPauseStatus = async () => {
      if (!wallet.address) return;
      
      try {
        setCheckingPauseStatus(true);
        const result = await supraApi.isPaused(wallet.address);
        if (result.success) {
          setIsPaused(result.data.paused);
        }
      } catch (error) {
        console.error('Error checking pause status:', error);
      } finally {
        setCheckingPauseStatus(false);
      }
    };

    checkPauseStatus();
  }, [wallet.address]);

  // Handle emergency status updates
  const handleEmergencyStatusUpdate = (update) => {
    if (update.type === 'emergency_pause' && update.status === 'success') {
      setIsPaused(true);
    } else if (update.type === 'execute_proposal' && update.status === 'success') {
      setIsPaused(false);
    }
    
    // Pass through to parent
    if (onStatusUpdate) {
      onStatusUpdate(update);
    }
  };
  
  const handleCardClick = (e) => {
    // Prevent card click when interacting with faucet button
    if (e.target.closest('.faucet-button')) {
      e.stopPropagation();
      return;
    }
    
    if (onClick && typeof onClick === 'function') {
      onClick();
    }
  };

  return (
    <div
      className={`relative p-6 rounded-xl border-2 transition cursor-pointer w-full ${
        isPaused
          ? 'border-red-500 bg-red-500/10 hover:border-red-400' // Paused state - red theme
          : isSelected
          ? 'border-[#43AA0B] bg-[rgba(67,170,11,0.2)]'
          : 'bg-slate-800/50 border-slate-700 hover:border-[rgba(67,170,11,0.5)]'
      }`}
      onClick={handleCardClick}
    >
      {/* Paused overlay */}
      {isPaused && (
        <div className="absolute inset-0 bg-red-900/20 rounded-xl pointer-events-none"></div>
      )}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className={`text-sm ${isPaused ? 'text-red-300' : 'text-gray-400'}`}>
            Wallet #{wallet.walletId || 'Unknown'}
          </span>
          {isPaused && (
            <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              PAUSED
            </span>
          )}
          {!isPaused && wallet.cooling && (
            <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs rounded">
              Cooling
            </span>
          )}
        </div>
        
        {/* Emergency Controls */}
        <div className="flex items-center space-x-2">
          {userAddress && (
            <EmergencyControls 
              walletAddress={wallet.address}
              userAddress={userAddress}
              onStatusUpdate={handleEmergencyStatusUpdate}
              size="small"
            />
          )}
        </div>
      </div>
      
      <div className="mb-4">
        <WalletAddress 
          address={wallet.address}
          className={`text-lg ${isPaused ? 'text-red-200' : 'text-white'}`}
        />
      </div>
      
      <div className="flex items-center justify-between text-sm">
        <div>
          <div className={isPaused ? 'text-red-300' : 'text-gray-400'}>Transfer Limit</div>
          <div className={`font-bold ${isPaused ? 'text-red-200' : 'text-white'}`}>
            {isPaused ? 'BLOCKED' : (wallet.transferLimitFormatted || '0.000000 Supra')}
          </div>
        </div>
        <div className="text-right">
          <div className={isPaused ? 'text-red-300' : 'text-gray-400'}>Threshold</div>
          <div className={`font-bold ${isPaused ? 'text-red-200' : 'text-white'}`}>
            {formatThresholdDisplay(wallet.threshold, wallet.owners?.length || 0)}
          </div>
        </div>
      </div>
      
      {/* Faucet button for testnet */}
      <div className="mt-4 pt-4 border-t border-slate-700/50">
        <FaucetButton 
          walletAddress={wallet.address}
          networkName="testnet"
          variant="secondary"
          className="faucet-button w-full"
        />
      </div>
    </div>
  );
};