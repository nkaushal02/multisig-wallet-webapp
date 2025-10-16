import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button, Modal } from '../../components/ui';
import { supraApi } from '../../utils/supraApi';
import { useWalletConnection } from '../../hooks/useWalletConnection';
import { TransactionProgressModal } from '../transactions/TransactionProgressModal';

const OwnerItem = ({ address, supraName, onRemove, canRemove }) => (
  <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
    <div className="flex-1">
      <div className="flex flex-col gap-1">
        {supraName && (
          <div className="flex items-center gap-1">
            <span className="text-emerald-400 text-sm font-medium bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20">
              {supraName}
            </span>
          </div>
        )}
        <div className="text-white font-mono text-xs break-all opacity-80">
          {address}
        </div>
      </div>
    </div>
    {canRemove && (
      <Button 
        onClick={() => onRemove(address)}
        className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white ml-3"
      >
        Remove
      </Button>
    )}
  </div>
);

const OwnersModal = ({ isOpen, onClose, wallet, owners, supraNames, onAddOwner, onRemoveOwner }) => {
  const [newOwnerAddress, setNewOwnerAddress] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddOwner = async () => {
    if (!newOwnerAddress.trim()) return;
    
    setIsAdding(true);
    try {
      await onAddOwner(newOwnerAddress.trim());
      setNewOwnerAddress('');
    } catch (error) {
      console.error('Error adding owner:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 bg-slate-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">Manage Owners</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Current Owners */}
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-white mb-4">
            Current Owners ({owners.length})
          </h4>
          <div className="space-y-2">
            {owners.map((address) => (
              <OwnerItem
                key={address}
                address={address}
                supraName={supraNames[address]}
                onRemove={onRemoveOwner}
                canRemove={owners.length > 1} // Can't remove if only 1 owner left
              />
            ))}
          </div>
        </div>

        {/* Add New Owner */}
        <div className="border-t border-slate-600 pt-6">
          <h4 className="text-lg font-semibold text-white mb-4">Add New Owner</h4>
          <div className="flex gap-2">
            <input
              type="text"
              value={newOwnerAddress}
              onChange={(e) => setNewOwnerAddress(e.target.value)}
              placeholder="Enter wallet address (0x...)"
              className="flex-1 px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
            />
            <Button
              onClick={handleAddOwner}
              disabled={!newOwnerAddress.trim() || isAdding}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
            >
              {isAdding ? 'Adding...' : 'Add Owner'}
            </Button>
          </div>
          <p className="text-sm text-gray-400 mt-2">
            Adding an owner requires approval from other wallet owners
          </p>
        </div>
      </div>
    </Modal>
  );
};

const ThresholdModal = ({ isOpen, onClose, wallet, owners, onChangeThreshold }) => {
  const [newThreshold, setNewThreshold] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentThreshold = typeof wallet.threshold === 'number' 
    ? wallet.threshold 
    : (typeof wallet.threshold === 'object' ? wallet.threshold.threshold || 0 : 0);

  const handleSubmit = async () => {
    const threshold = parseInt(newThreshold);
    if (!threshold || threshold < 1 || threshold > owners.length) return;
    
    setIsSubmitting(true);
    try {
      await onChangeThreshold(threshold);
      setNewThreshold('');
      onClose();
    } catch (error) {
      console.error('Error changing threshold:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 bg-slate-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">Change Signature Threshold</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
        <div>
          <p className="text-gray-300 mb-4">
            Current threshold: <span className="text-white font-semibold">{currentThreshold} of {owners.length}</span> signatures required
          </p>
          <p className="text-sm text-gray-400 mb-4">
            Changing the signature threshold requires approval from current owners via governance proposal.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            New Signature Threshold
          </label>
          <input
            type="number"
            min="1"
            max={owners.length}
            value={newThreshold}
            onChange={(e) => setNewThreshold(e.target.value)}
            placeholder={`Enter threshold (1-${owners.length})`}
            className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          />
          <p className="text-xs text-gray-400 mt-1">
            Must be between 1 and {owners.length} (total owners)
          </p>
        </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={onClose}
              variant="secondary"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!newThreshold || parseInt(newThreshold) < 1 || parseInt(newThreshold) > owners.length || parseInt(newThreshold) === currentThreshold || isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? 'Creating Proposal...' : 'Create Proposal'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

const TransferLimitModal = ({ isOpen, onClose, wallet, onChangeTransferLimit }) => {
  const [newLimit, setNewLimit] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentLimit = wallet.limit || 0;

  const handleSubmit = async () => {
    const limit = parseFloat(newLimit);
    if (!limit || limit <= 0) return;
    
    setIsSubmitting(true);
    try {
      await onChangeTransferLimit(limit);
      setNewLimit('');
      onClose();
    } catch (error) {
      console.error('Error changing transfer limit:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 bg-slate-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">Change Transfer Limit</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
        <div>
          <p className="text-gray-300 mb-4">
            Current limit: <span className="text-white font-semibold">{currentLimit.toLocaleString()} SUPRA</span> per transaction
          </p>
          <p className="text-sm text-gray-400 mb-4">
            Changing the transfer limit requires approval from wallet owners via governance proposal.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            New Transfer Limit (SUPRA)
          </label>
          <input
            type="number"
            min="0"
            step="0.000001"
            value={newLimit}
            onChange={(e) => setNewLimit(e.target.value)}
            placeholder="Enter new transfer limit"
            className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          />
          <p className="text-xs text-gray-400 mt-1">
            Amount in SUPRA tokens (e.g., 1000 for 1,000 SUPRA limit per transaction)
          </p>
        </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={onClose}
              variant="secondary"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!newLimit || parseFloat(newLimit) <= 0 || parseFloat(newLimit) === currentLimit || isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? 'Creating Proposal...' : 'Create Proposal'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

const SettingSection = ({ title, description, onEdit, children }) => (
  <div className="p-4 bg-slate-700/30 rounded-lg">
    <div className="flex justify-between items-center mb-2">
      <div>
        <div className="text-white font-medium">{title}</div>
        <div className="text-sm text-gray-400">{description}</div>
      </div>
      {onEdit && (
        <Button onClick={onEdit} className="px-4 py-2 text-sm">
          Edit
        </Button>
      )}
    </div>
    {children && (
      <div className="mt-4">
        {children}
      </div>
    )}
  </div>
);

export const WalletSettings = ({ wallet }) => {
  const [owners, setOwners] = useState([]);
  const [supraNames, setSupraNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [showOwnersModal, setShowOwnersModal] = useState(false);
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [showTransferLimitModal, setShowTransferLimitModal] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [checkingPauseStatus, setCheckingPauseStatus] = useState(true);
  const [emergencyLoading, setEmergencyLoading] = useState(false);
  const [transactionProgress, setTransactionProgress] = useState({
    isOpen: false,
    stage: 'submitting',
    txHash: null,
    error: null,
    statusInfo: null
  });

  const { submitTransaction: walletSubmit, connectedAddress } = useWalletConnection();

  // Check wallet pause status
  const checkPauseStatus = useCallback(async () => {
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
  }, [wallet.address]);

  // Load owners and their Supra names
  const loadOwnersData = useCallback(async () => {
    if (!wallet?.address) return;
    
    try {
      setLoading(true);
      
      // Get owners from blockchain
      const ownersResult = await supraApi.getOwners(wallet.address);
      if (ownersResult.success && ownersResult.data.owners) {
        const ownerAddresses = ownersResult.data.owners;
        setOwners(ownerAddresses);
        
        // Get Supra names for all owners
        const names = await supraApi.getSupraNames(ownerAddresses);
        setSupraNames(names);
      }
    } catch (error) {
      console.error('Error loading owners data:', error);
    } finally {
      setLoading(false);
    }
  }, [wallet?.address]);

  useEffect(() => {
    loadOwnersData();
    checkPauseStatus();
  }, [loadOwnersData, checkPauseStatus]);

  const handleAddOwner = async (newOwnerAddress) => {
    try {
      // Reset and open progress modal
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });

      // Use unified transaction handling
      const result = await supraApi.proposeAddOwner(
        walletSubmit, 
        wallet.address, 
        newOwnerAddress,
        // Progress update callback
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      // The unified handler already updates the progress modal through the callback
      // We just need to refresh the owners list if successful
      if (result.success) {
        // Refresh owners data after successful transaction
        setTimeout(() => {
          loadOwnersData();
        }, 2000);
      }

    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleRemoveOwner = async (ownerAddress) => {
    try {
      // Reset and open progress modal
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });

      // Use unified transaction handling
      const result = await supraApi.proposeRemoveOwner(
        walletSubmit, 
        wallet.address, 
        ownerAddress,
        // Progress update callback
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      // The unified handler already updates the progress modal through the callback
      // We just need to refresh the owners list if successful
      if (result.success) {
        // Refresh owners data after successful transaction
        setTimeout(() => {
          loadOwnersData();
        }, 2000);
      }

    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleChangeThreshold = async (newThreshold) => {
    try {
      // Reset and open progress modal
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });

      // Use unified transaction handling
      const result = await supraApi.proposeChangeThreshold(
        walletSubmit, 
        wallet.address, 
        newThreshold,
        // Progress update callback
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      // Refresh data if successful
      if (result.success) {
        setTimeout(() => {
          loadOwnersData();
        }, 2000);
      }

    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleChangeTransferLimit = async (newLimit) => {
    try {
      // Reset and open progress modal
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });

      // Convert SUPRA amount to appropriate format (multiply by 10^6 for micro units)
      const limitInMicroSupra = Math.floor(newLimit * 1000000);

      // Use unified transaction handling
      const result = await supraApi.proposeIncreaseLimit(
        walletSubmit, 
        wallet.address, 
        limitInMicroSupra,
        // Progress update callback
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      // Refresh data if successful
      if (result.success) {
        setTimeout(() => {
          loadOwnersData();
        }, 2000);
      }

    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleCloseProgress = () => {
    setTransactionProgress(prev => ({ ...prev, isOpen: false }));
    setShowOwnersModal(false);
    // Refresh owners data after successful transaction
    if (transactionProgress.stage === 'success') {
      setTimeout(() => {
        window.location.reload(); // Refresh to get updated data
      }, 1000);
    }
  };

  const handleTransactionProgress = (update, operationType = 'owner_management') => {
    if (update.status === 'pending' || update.status === 'submitting') {
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: update.data?.txHash || null,
        error: null,
        statusInfo: update,
        operationType
      });
    } else if (update.status === 'success') {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'success',
        txHash: update.data?.txHash || prev.txHash,
        statusInfo: update,
        operationType
      }));
    } else if (update.status === 'error') {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: update.message || update.error || 'Transaction failed',
        statusInfo: update,
        operationType
      }));
    }
  };

  const handleEmergencyPause = async () => {
    if (!wallet.address || !connectedAddress || !walletSubmit) return;

    try {
      setEmergencyLoading(true);
      
      const result = await supraApi.emergencyPause(
        walletSubmit,
        wallet.address,
        handleTransactionProgress
      );

      if (result.success) {
        setIsPaused(true);
      }
    } catch (error) {
      console.error('Emergency pause failed:', error);
      handleTransactionProgress({
        status: 'error',
        message: error.message || 'Failed to pause wallet'
      });
    } finally {
      setEmergencyLoading(false);
    }
  };

  const handleProposeUnpause = async () => {
    if (!wallet.address || !connectedAddress || !walletSubmit) return;

    try {
      setEmergencyLoading(true);
      
      const result = await supraApi.proposeUnpause(
        walletSubmit,
        wallet.address,
        (update) => handleTransactionProgress(update, 'propose_unpause')
      );

      if (result.success) {
        // Refresh after proposal creation
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    } catch (error) {
      console.error('Propose unpause failed:', error);
      handleTransactionProgress({
        status: 'error',
        message: error.message || 'Failed to create unpause proposal'
      });
    } finally {
      setEmergencyLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <h3 className="text-xl font-bold text-white mb-6">Wallet Settings</h3>
        <div className="space-y-6">
          <SettingSection 
            title="Owners" 
            description={`${owners.length} members`}
            onEdit={() => setShowOwnersModal(true)}
          >
            <div className="space-y-2">
              {owners.slice(0, 3).map((address) => (
                <div key={address} className="p-2 bg-slate-800/30 rounded-md">
                  {supraNames[address] && (
                    <span className="text-emerald-400 text-xs font-medium bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20 mb-1 inline-block">
                      {supraNames[address]}
                    </span>
                  )}
                  <div className="text-gray-300 font-mono text-xs break-all opacity-80">
                    {address}
                  </div>
                </div>
              ))}
              {owners.length > 3 && (
                <div className="text-sm text-gray-400 italic text-center py-1">
                  +{owners.length - 3} more owners
                </div>
              )}
            </div>
          </SettingSection>
          
          <SettingSection 
            title="Signatures" 
            description={`${typeof wallet.threshold === 'number' ? wallet.threshold : (typeof wallet.threshold === 'object' ? wallet.threshold.threshold || 0 : 0)} of ${owners.length} required`}
            onEdit={() => setShowThresholdModal(true)}
          />
          
          <SettingSection 
            title="Transfer Limit" 
            description={`${wallet.limit?.toLocaleString() || '0'} SUPRA per transaction`}
            onEdit={() => setShowTransferLimitModal(true)}
          />
          
          <SettingSection 
            title="Emergency Controls" 
            description={checkingPauseStatus ? 'Checking status...' : isPaused ? 'Wallet is currently PAUSED' : 'Wallet is active and operational'}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-400 max-w-md">
                {isPaused 
                  ? 'Create a governance proposal to unpause the wallet. All owners will need to vote.' 
                  : 'Emergency pause instantly stops all wallet operations. Any owner can trigger this action.'
                }
              </div>
              <div className="ml-4">
                {isPaused ? (
                  <Button 
                    onClick={handleProposeUnpause}
                    disabled={emergencyLoading || checkingPauseStatus}
                    className="px-4 py-2 text-sm bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    {emergencyLoading ? 'Creating...' : 'Propose Unpause'}
                  </Button>
                ) : (
                  <Button 
                    onClick={handleEmergencyPause}
                    disabled={emergencyLoading || checkingPauseStatus}
                    className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white"
                  >
                    {emergencyLoading ? 'Pausing...' : 'Emergency Pause'}
                  </Button>
                )}
              </div>
            </div>
          </SettingSection>
        </div>
      </Card>

      <OwnersModal
        isOpen={showOwnersModal}
        onClose={() => setShowOwnersModal(false)}
        wallet={wallet}
        owners={owners}
        supraNames={supraNames}
        onAddOwner={handleAddOwner}
        onRemoveOwner={handleRemoveOwner}
      />

      <ThresholdModal
        isOpen={showThresholdModal}
        onClose={() => setShowThresholdModal(false)}
        wallet={wallet}
        owners={owners}
        onChangeThreshold={handleChangeThreshold}
      />

      <TransferLimitModal
        isOpen={showTransferLimitModal}
        onClose={() => setShowTransferLimitModal(false)}
        wallet={wallet}
        onChangeTransferLimit={handleChangeTransferLimit}
      />

      <TransactionProgressModal
        isOpen={transactionProgress.isOpen}
        onClose={handleCloseProgress}
        stage={transactionProgress.stage}
        txHash={transactionProgress.txHash}
        error={transactionProgress.error}
        statusInfo={transactionProgress.statusInfo}
        operationType={transactionProgress.operationType || 'owner_management'}
      />
    </>
  );
};