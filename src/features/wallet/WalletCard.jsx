import React, { useState, useEffect } from 'react';
import { formatThresholdDisplay } from '../../utils/walletHelpers';
import { WalletAddress } from '../../components/ui/AddressDisplay';
import { FaucetButton } from '../../components/ui/Faucet';
import EmergencyControls from '../../components/EmergencyControls';
import { TransactionProgressModal } from '../transactions/TransactionProgressModal';
import { supraApi } from '../../utils/supraApi';

export const WalletCard = ({ wallet, isSelected, onClick, network = 'testnet', userAddress, onStatusUpdate }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [transactionProgress, setTransactionProgress] = useState({
    isOpen: false,
    stage: '',
    txHash: null,
    error: null,
    statusInfo: null,
    operationType: ''
  });

  // Check if wallet is paused
  useEffect(() => {
    const checkPauseStatus = async () => {
      if (!wallet.address) return;
      
      try {
        const result = await supraApi.isPaused(wallet.address);
        if (result.success) {
          setIsPaused(result.data.paused);
        }
      } catch (error) {
        console.error('Error checking pause status:', error);
      }
    };

    checkPauseStatus();
  }, [wallet.address]);

  // Handle emergency status updates
  const handleEmergencyStatusUpdate = (update) => {
    // Update modal state for transaction progress
    if (update.status === 'pending' || update.status === 'submitting') {
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: update.data?.txHash || null,
        error: null,
        statusInfo: update,
        operationType: update.type
      });
    } else if (update.status === 'success') {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'success',
        txHash: update.data?.txHash || prev.txHash,
        statusInfo: update,
        operationType: update.type
      }));
      
      // Update pause status
      if (update.type === 'emergency_pause') {
        setIsPaused(true);
      } else if (update.type === 'execute_proposal') {
        setIsPaused(false);
      }
    } else if (update.status === 'error') {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: update.message || update.error || 'Transaction failed',
        statusInfo: update,
        operationType: update.type
      }));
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
      className={`relative p-3 sm:p-6 rounded-lg sm:rounded-xl border-2 transition cursor-pointer w-full ${
        isPaused
          ? 'border-red-500 bg-red-500/10 hover:border-red-400' // Paused state - red theme
          : isSelected
          ? 'border-[#00d68f] bg-[rgba(0,255,163,0.2)]'
          : 'bg-slate-800/50 border-slate-700 hover:border-[rgba(0,255,163,0.5)]'
      }`}
      onClick={handleCardClick}
    >
      {/* Paused overlay */}
      {isPaused && (
        <div className="absolute inset-0 bg-red-900/20 rounded-xl pointer-events-none"></div>
      )}
      {/* Invitation pending banner */}
      {!isPaused && wallet.isReady === false && (wallet.pendingOwnerCount > 0) && (
        <div className="absolute top-3 left-3 right-3 bg-yellow-900/80 border border-yellow-700 text-yellow-100 rounded-md p-2 text-xs z-10">
          Waiting for {wallet.pendingOwnerCount} owner{wallet.pendingOwnerCount > 1 ? 's' : ''} to accept invitation. <a href="#invitations" className="underline ml-1">View invitations</a>
        </div>
      )}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <span className={`text-xs sm:text-sm ${isPaused ? 'text-red-300' : 'text-gray-400'}`}>
            Wallet #{wallet.walletId || 'Unknown'}
          </span>
          {isPaused && (
            <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 bg-red-500/20 text-red-400 text-xs rounded flex items-center">
              <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              PAUSED
            </span>
          )}
          {!isPaused && wallet.cooling && (
            <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 bg-orange-500/20 text-orange-400 text-xs rounded">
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
      
      <div className="mb-2 sm:mb-4">
        <WalletAddress 
          address={wallet.address}
          className={`text-sm sm:text-lg ${isPaused ? 'text-red-200' : 'text-white'}`}
        />
      </div>
      
      <div className="flex items-center justify-between text-xs">
        <div>
          <div className={`${isPaused ? 'text-red-300' : 'text-gray-400'} text-xs`}>Transfer Limit</div>
          <div className={`font-bold text-xs sm:text-sm ${isPaused ? 'text-red-200' : 'text-white'}`}>
            {isPaused ? 'BLOCKED' : (wallet.transferLimitFormatted || '0.000000 Supra')}
          </div>
        </div>
        <div className="text-right">
          <div className={`${isPaused ? 'text-red-300' : 'text-gray-400'} text-xs`}>Signatures</div>
          <div className={`font-bold text-xs sm:text-sm ${isPaused ? 'text-red-200' : 'text-white'}`}>
            {formatThresholdDisplay(wallet.threshold, wallet.owners?.length || 0)}
          </div>
        </div>
      </div>
      
      {/* Faucet button for testnet */}
      <div className="mt-2 sm:mt-4 pt-2 sm:pt-4 border-t border-slate-700/50">
        <FaucetButton 
          walletAddress={wallet.address}
          networkName="testnet"
          variant="secondary"
          className="faucet-button w-full text-xs"
        />
      </div>

      {/* Emergency Action Progress Modal */}
      <TransactionProgressModal
        isOpen={transactionProgress.isOpen}
        onClose={() => setTransactionProgress(prev => ({ ...prev, isOpen: false }))}
        stage={transactionProgress.stage}
        txHash={transactionProgress.txHash}
        error={transactionProgress.error}
        statusInfo={transactionProgress.statusInfo}
        operationType={transactionProgress.operationType}
      />
    </div>
  );
};