// Unified Transaction Handling System
// Provides consistent transaction submission and confirmation handling across the app

import React from 'react';

/**
 * Unified transaction handler that manages the complete transaction lifecycle
 * @param {Object} params - Transaction parameters
 * @param {Function} params.walletSubmitFn - Wallet submit function (from useWalletConnection)
 * @param {Object} params.payload - Transaction payload
 * @param {Function} params.onProgressUpdate - Callback for progress updates
 * @param {Object} params.rpcClient - Supra RPC client instance
 * @returns {Promise<Object>} Transaction result
 */
interface ExecuteTransactionParams {
  walletSubmitFn: any;
  payload: any;
  onProgressUpdate: any;
  rpcClient: any;
}

export async function executeTransaction({ 
  walletSubmitFn, 
  payload, 
  onProgressUpdate, 
  rpcClient 
}: ExecuteTransactionParams) {
  try {
    // Stage 1: Submitting to wallet
    if (onProgressUpdate) {
      onProgressUpdate({
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });
    }

    // Validate wallet function
    if (typeof walletSubmitFn !== 'function') {
      throw new Error('Wallet submit function not provided. Ensure wallet is connected.');
    }

    // Submit transaction through wallet
    const submitResult = await walletSubmitFn(payload);
    
    if (!submitResult || !submitResult.hash) {
      throw new Error('Transaction submission failed - no hash returned');
    }

    const txHash = submitResult.hash;

    // Stage 2: Confirming transaction
    if (onProgressUpdate) {
      onProgressUpdate({
        stage: 'confirming',
        txHash: txHash,
        error: null,
        statusInfo: null
      });
    }

    // Wait for transaction confirmation using the existing waitForTransaction logic
    const confirmationResult = await rpcClient.checkTransactionStatus(txHash, (statusInfo: any) => {
      if (onProgressUpdate) {
        onProgressUpdate({
          stage: 'confirming',
          txHash: txHash,
          error: null,
          statusInfo
        });
      }
    });

    // Stage 3: Final result
    if (confirmationResult.success) {
      if (onProgressUpdate) {
        onProgressUpdate({
          stage: 'success',
          txHash: txHash,
          error: null,
          statusInfo: null,
          explorerUrl: confirmationResult.explorerUrl
        });
      }

      const successResult = {
        success: true,
        txHash: txHash,
        explorerUrl: confirmationResult.explorerUrl,
        data: confirmationResult.data,
        walletAddress: confirmationResult.walletAddress // For wallet creation
      };

      return successResult;
    } else {
      if (onProgressUpdate) {
        onProgressUpdate({
          stage: 'error',
          txHash: txHash,
          error: confirmationResult.error || confirmationResult.message || 'Transaction failed',
          statusInfo: null,
          explorerUrl: confirmationResult.explorerUrl
        });
      }

      const errorResult = {
        success: false,
        error: confirmationResult.error || confirmationResult.message || 'Transaction failed',
        txHash: txHash,
        explorerUrl: confirmationResult.explorerUrl
      };
      
      return errorResult;
    }

  } catch (error) {
    if (onProgressUpdate) {
      onProgressUpdate({
        stage: 'error',
        txHash: null,
        error: (error as Error).message || 'Transaction submission failed',
        statusInfo: null
      });
    }

    const catchErrorResult = {
      success: false,
      error: (error as Error).message || 'Transaction submission failed'
    };
    
    return catchErrorResult;
  }
}

/**
 * Hook for managing transaction progress modal state
 * @returns {Object} Transaction progress state and handlers
 */
export function useTransactionProgress() {
  const [transactionProgress, setTransactionProgress] = React.useState({
    isOpen: false,
    stage: null, // 'submitting', 'confirming', 'success', 'error'
    txHash: null,
    error: null,
    statusInfo: null,
    explorerUrl: null
  });

  const updateProgress = (update: any) => {
    setTransactionProgress(prev => ({
      ...prev,
      isOpen: true,
      ...update
    }));
  };

  const closeProgress = () => {
    setTransactionProgress({
      isOpen: false,
      stage: null,
      txHash: null,
      error: null,
      statusInfo: null,
      explorerUrl: null
    });
  };

  return {
    transactionProgress,
    updateProgress,
    closeProgress
  };
}

/**
 * Simplified transaction executor that handles common patterns
 * @param {Object} params - Parameters
 * @param {Function} params.apiCall - The API function to call
 * @param {Array} params.apiArgs - Arguments for the API function
 * @param {Function} params.onProgressUpdate - Progress update callback
 * @returns {Promise<Object>} Result
 */
interface ExecuteApiTransactionParams {
  apiCall: any;
  apiArgs: any;
  onProgressUpdate: any;
}

export async function executeApiTransaction({ apiCall, apiArgs, onProgressUpdate }: ExecuteApiTransactionParams) {
  try {
    // The API call should handle its own transaction submission and waiting
    const result = await apiCall(...apiArgs, onProgressUpdate);
    return result;
  } catch (error) {
    if (onProgressUpdate) {
      onProgressUpdate({
        stage: 'error',
        txHash: null,
        error: (error as Error).message || 'Transaction failed',
        statusInfo: null
      });
    }
    
    return {
      success: false,
      error: (error as Error).message || 'Transaction failed'
    };
  }
}