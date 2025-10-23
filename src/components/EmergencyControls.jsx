import React, { useState, useEffect, useCallback } from 'react';
import { supraApi } from '../utils/supraApi';
import { useWalletConnection } from '../hooks/useWalletConnection';

const EmergencyControls = ({ walletAddress, userAddress, onStatusUpdate, size = 'default' }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  
  const { submitTransaction: walletSubmit } = useWalletConnection();

  // Determine sizes based on prop
  const sizeClasses = {
    small: {
      button: 'p-1.5',
      icon: 'w-4 h-4',
      tooltip: 'text-xs'
    },
    default: {
      button: 'p-2',
      icon: 'w-5 h-5',
      tooltip: 'text-sm'
    },
    large: {
      button: 'p-3',
      icon: 'w-6 h-6',
      tooltip: 'text-base'
    }
  };

  const classes = sizeClasses[size] || sizeClasses.default;

  // Check pause status on mount and when wallet changes
  const checkPauseStatus = useCallback(async () => {
    if (!walletAddress) return;
    try {
      setCheckingStatus(true);
      const result = await supraApi.isPaused(walletAddress);
      if (result.success) {
        setIsPaused(result.data.paused);
      }
    } catch (error) {
      console.error('Error checking pause status:', error);
    } finally {
      setCheckingStatus(false);
    }
  }, [walletAddress]);

  useEffect(() => {
    checkPauseStatus();
  }, [walletAddress, checkPauseStatus]);

  const handleEmergencyPause = async () => {
    if (!walletAddress || !userAddress || !walletSubmit) return;

    try {
      setLoading(true);
      
      const result = await supraApi.emergencyPause(
        walletSubmit,
        walletAddress,
        (update) => {
          if (onStatusUpdate) {
            onStatusUpdate({
              type: 'emergency_pause',
              status: update.status,
              message: update.message || 'Pausing wallet...',
              data: update
            });
          }
        }
      );

      if (result.success) {
        setIsPaused(true);
        if (onStatusUpdate) {
          onStatusUpdate({
            type: 'emergency_pause',
            status: 'success',
            message: 'Wallet has been emergency paused!',
            data: result
          });
        }
      } else {
        throw new Error(result.error || 'Failed to pause wallet');
      }
    } catch (error) {
      console.error('Emergency pause failed:', error);
      if (onStatusUpdate) {
        onStatusUpdate({
          type: 'emergency_pause',
          status: 'error',
          message: error.message || 'Failed to pause wallet',
          error: error
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProposeUnpause = async () => {
    if (!walletAddress || !userAddress || !walletSubmit) return;

    try {
      setLoading(true);
      
      const result = await supraApi.proposeUnpause(
        walletSubmit,
        walletAddress,
        (update) => {
          if (onStatusUpdate) {
            onStatusUpdate({
              type: 'propose_unpause',
              status: update.status,
              message: update.message || 'Proposing to unpause wallet...',
              data: update
            });
          }
        }
      );

      if (result.success) {
        if (onStatusUpdate) {
          onStatusUpdate({
            type: 'propose_unpause',
            status: 'success',
            message: `Unpause proposal created! Proposal ID: ${result.proposalId || 'Unknown'}`,
            data: result
          });
        }
      } else {
        throw new Error(result.error || 'Failed to create unpause proposal');
      }
    } catch (error) {
      console.error('Propose unpause failed:', error);
      if (onStatusUpdate) {
        onStatusUpdate({
          type: 'propose_unpause',
          status: 'error',
          message: error.message || 'Failed to create unpause proposal',
          error: error
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (checkingStatus) {
    return (
      <div className={`${classes.button} text-gray-400`}>
        <div className={`${classes.icon} animate-spin rounded-full border-2 border-gray-300 border-t-blue-600`}></div>
      </div>
    );
  }

  return (
    <div className="relative group">
      {isPaused ? (
        // Unpause Button (Propose)
        <button
          onClick={handleProposeUnpause}
          disabled={loading}
          className={`
            ${classes.button} 
            bg-orange-100 hover:bg-orange-200 text-orange-700 
            rounded-lg transition-colors duration-200 
            disabled:opacity-50 disabled:cursor-not-allowed
            border border-orange-300
          `}
          title="Propose to unpause wallet"
        >
          {loading ? (
            <div className={`${classes.icon} animate-spin rounded-full border-2 border-orange-600 border-t-transparent`}></div>
          ) : (
            <svg className={classes.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m6-10V5a2 2 0 00-2-2H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V10l-6-6z" />
            </svg>
          )}
        </button>
      ) : (
        // Emergency Pause Button
        <button
          onClick={handleEmergencyPause}
          disabled={loading}
          className={`
            ${classes.button} 
            bg-red-100 hover:bg-red-200 text-red-700 
            rounded-lg transition-colors duration-200 
            disabled:opacity-50 disabled:cursor-not-allowed
            border border-red-300 expand-button
          `}
          title="Emergency pause wallet"
        >
          {loading ? (
            <div className={`${classes.icon} animate-spin rounded-full border-2 border-red-600 border-t-transparent`}></div>
          ) : (
            <svg className={classes.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </button>
      )}
      
      {/* Tooltip */}
      <div className={`
        absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 
        px-2 py-1 bg-gray-800 text-white ${classes.tooltip} rounded 
        opacity-0 group-hover:opacity-100 transition-opacity duration-200 
        pointer-events-none whitespace-nowrap z-10
      `}>
        {isPaused ? 'Propose Unpause' : 'Emergency Pause'}
      </div>
    </div>
  );
};

export default EmergencyControls;