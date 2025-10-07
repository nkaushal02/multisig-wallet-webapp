import { useState, useEffect, useCallback } from 'react';
import { supraApi } from '../utils/supraApi';

export const useMultiSigWallet = (connectedAddress, signer, walletSubmitTransaction) => {
  const [myWallets, setMyWallets] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [proposals, setProposals] = useState([]);

  const loadUserWallets = useCallback(async () => {
    console.log('Loading user wallets for address:', connectedAddress);
    setIsLoading(true);
    
    try {
      if (!connectedAddress) {
        console.log('No connected address, clearing wallets');
        setMyWallets([]);
        return;
      }
      
      const result = await supraApi.findMyWallets(connectedAddress);

      if (result.success && result.data && result.data.length > 0) {
        const walletAddresses = result.data;
        
        const validAddresses = walletAddresses.filter(addr => 
          addr && typeof addr === 'string' && addr.startsWith('0x')
        );
        
        if (validAddresses.length === 0) {
          setMyWallets([]);
          return;
        }
        
        const walletDetails = [];

        try {
          // Use the new batch function to get wallet info for all addresses at once - much more efficient!
          console.log('Loading wallet data for addresses:', validAddresses);
          
          const [walletsInfoResult, ownersResults, balanceResults] = await Promise.all([
            supraApi.getWalletsInfo(validAddresses).catch(() => ({ success: false, data: [] })),
            Promise.all(validAddresses.map(addr => 
              supraApi.getOwners(addr).catch(() => ({ success: false, data: { owners: ['Unknown'], ownerCount: 1 } }))
            )),
            Promise.all(validAddresses.map(addr => 
              supraApi.getWalletBalance(addr).catch(() => ({ success: false, data: 0 }))
            ))
          ]);

          console.log('Batch wallet info result:', walletsInfoResult);

          for (let i = 0; i < validAddresses.length; i++) {
            const walletAddress = validAddresses[i];
            const walletInfo = walletsInfoResult.success && walletsInfoResult.data[i] ? walletsInfoResult.data[i] : null;
            const owners = ownersResults[i];
            const balance = balanceResults[i];
            
            console.log(`Processing wallet ${i} (${walletAddress}):`, {
              walletInfo,
              hasWalletInfo: !!walletInfo,
              ownersSuccess: owners.success,
              balanceSuccess: balance.success
            });
            
            try {
              // Get additional data for each wallet
              const [pendingTxs, transferLimitInfo] = await Promise.all([
                supraApi.getPendingTransactions(walletAddress).catch(() => ({ success: false, data: [] })),
                supraApi.getTransferLimitInfo(walletAddress).catch(() => ({ success: false, data: null }))
              ]);
              
              walletDetails.push({
                address: walletAddress,
                name: `MultiSig Wallet ${walletAddress.slice(0, 8)}...`,
                owners: (owners.success && owners.data?.owners && Array.isArray(owners.data.owners)) ? owners.data.owners : ['Unknown'],
                threshold: walletInfo ? walletInfo.threshold : 1,
                balance: balance.success ? balance.data : 0,
                limit: walletInfo ? walletInfo.transferLimit : (transferLimitInfo.success ? (transferLimitInfo.data ? transferLimitInfo.data.limit : 0) : 0),
                balanceFormatted: balance.success && balance.formatted ? balance.formatted : supraApi.formatSupraBalance(balance.success ? balance.data : 0),
                balanceRaw: balance.success ? balance.data : 0,
                pendingTransactions: pendingTxs.success ? (pendingTxs.data ? pendingTxs.data.length : 0) : 0,
                transferLimit: walletInfo ? walletInfo.transferLimit : (transferLimitInfo.success ? (transferLimitInfo.data ? transferLimitInfo.data.limit : 0) : 0),
                transferLimitFormatted: walletInfo ? walletInfo.transferLimitFormatted : (transferLimitInfo.success ? supraApi.formatSupraAmount(transferLimitInfo.data ? transferLimitInfo.data.limit : 0) : supraApi.formatSupraAmount(0)),
                coolingPeriod: walletInfo ? walletInfo.coolingPeriodEnd : (transferLimitInfo.success ? (transferLimitInfo.data ? transferLimitInfo.data.cooling_period : null) : null),
                cooling: walletInfo ? walletInfo.isInCoolingPeriod : false,
                info: walletInfo,
                walletId: walletInfo ? walletInfo.walletId.toString() : walletAddress.slice(-8),
                errors: {
                  walletInfo: !walletInfo,
                  owners: !owners.success,
                  balance: !balance.success
                }
              });
            } catch (walletError) {
              walletDetails.push({
                address: walletAddress,
                name: `MultiSig Wallet ${walletAddress.slice(0, 8)}...`,
                owners: ['Error loading'],
                threshold: 1,
                balance: 0,
                balanceFormatted: supraApi.formatSupraBalance(0),
                balanceRaw: 0,
                pendingTransactions: 0,
                transferLimit: 0,
                transferLimitFormatted: supraApi.formatSupraAmount(0),
                coolingPeriod: null,
                info: null,
                walletId: walletAddress.slice(-8),
                cooling: false,
                errors: {
                  general: walletError.message
                }
              });
            }
          }
        } catch (batchError) {
          console.error('Batch wallet loading failed, falling back to individual calls:', batchError);
          
                    // Fallback to individual calls if batch fails
          for (const walletAddress of validAddresses) {
            try {
              const [owners, walletInfo, balance] = await Promise.all([
                supraApi.getOwners(walletAddress).catch(() => ({ success: false, data: null })),
                supraApi.getWalletInfo(walletAddress).catch(() => ({ success: false, data: null })), 
                supraApi.getWalletBalance(walletAddress).catch(() => ({ success: false, data: 0 }))
              ]);
              
              walletDetails.push({
                address: walletAddress,
                name: `MultiSig Wallet ${walletAddress.slice(0, 8)}...`,
                owners: (owners.success && owners.data?.owners && Array.isArray(owners.data.owners)) ? owners.data.owners : ['Unknown'],
                threshold: walletInfo.success && walletInfo.data ? walletInfo.data.threshold : 1,
                balance: balance.success ? balance.data : 0,
                balanceFormatted: balance.success && balance.formatted ? balance.formatted : supraApi.formatSupraBalance(balance.success ? balance.data : 0),
                balanceRaw: balance.success ? balance.data : 0,
                pendingTransactions: 0,
                transferLimit: walletInfo.success && walletInfo.data ? walletInfo.data.transferLimit : 0,
                transferLimitFormatted: walletInfo.success && walletInfo.data ? supraApi.formatSupraAmount(walletInfo.data.transferLimit) : supraApi.formatSupraAmount(0),
                coolingPeriod: null,
                cooling: false,
                info: walletInfo.success ? walletInfo.data : null,
                walletId: walletAddress.slice(-8),
                errors: {
                  walletInfo: !walletInfo.success,
                  owners: !owners.success,
                  balance: !balance.success
                }
              });
            } catch (individualError) {
              walletDetails.push({
                address: walletAddress,
                name: `MultiSig Wallet ${walletAddress.slice(0, 8)}...`,
                owners: ['Error loading'],
                threshold: 1,
                balance: 0,
                balanceFormatted: supraApi.formatSupraBalance(0),
                balanceRaw: 0,
                pendingTransactions: 0,
                transferLimit: 0,
                transferLimitFormatted: supraApi.formatSupraAmount(0),
                coolingPeriod: null,
                info: null,
                walletId: walletAddress.slice(-8),
                cooling: false,
                errors: {
                  general: individualError.message
                }
              });
            }
          }
        }
        
        console.log('Successfully loaded', walletDetails.length, 'wallets');
        setMyWallets(walletDetails);
      } else {
        console.log('No wallets found for address');
        setMyWallets([]);
      }
      
    } catch (error) {
      console.error('Error loading user wallets:', error);
      setMyWallets([]);
    } finally {
      setIsLoading(false);
    }
  }, [connectedAddress]);

  const loadWalletTransactions = useCallback(async () => {
    if (!selectedWallet) {
      console.log('No selected wallet for loading transactions');
      return;
    }

    console.log('Loading transactions for wallet:', selectedWallet.address);
    
    try {
      const result = await supraApi.getAllTransactions(selectedWallet.address);
      console.log('Transactions API result:', result);
      
      if (result.success) {
        console.log('Setting transactions data:', result.data);
        setTransactions(result.data || []);
      } else {
        console.log('Transactions API failed:', result.error);
        setTransactions([]);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
      setTransactions([]);
    }
  }, [selectedWallet]);

  const loadWalletProposals = useCallback(async () => {
    if (!selectedWallet) return;

    try {
      const result = await supraApi.getProposals(selectedWallet.address);
      if (result.success) {
        setProposals(result.data || []);
      }
    } catch (error) {
    }
  }, [selectedWallet]);

  useEffect(() => {
    if (connectedAddress && signer) {
      loadUserWallets();
    } else {
      setMyWallets([]);
      setSelectedWallet(null);
      setTransactions([]);
      setProposals([]);
    }
  }, [connectedAddress, signer, loadUserWallets]);

  // Load tab data when wallet selection changes (transactions, proposals)
  useEffect(() => {
    if (selectedWallet) {
      console.log('Selected wallet changed, loading tab data for:', selectedWallet.address);
      loadWalletTransactions();
      loadWalletProposals();
    } else {
      console.log('No wallet selected, clearing tab data');
      setTransactions([]);
      setProposals([]);
    }
  }, [selectedWallet, loadWalletTransactions, loadWalletProposals]);

  // Auto-select first wallet when wallets are loaded and no wallet is selected
  useEffect(() => {
    if (myWallets.length > 0 && !selectedWallet) {
      console.log('Auto-selecting first wallet:', myWallets[0]);
      setSelectedWallet(myWallets[0]);
    }
  }, [myWallets, selectedWallet]);

  const createWallet = async (walletData) => {
    if (!signer) {
      return { success: false, error: 'Wallet not connected' };
    }

    setIsLoading(true);
    
    try {
      const transferLimit = supraApi.parseSupraAmount(parseFloat(walletData.transferLimit || 1000));
      const seed = walletData.seed || `wallet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const result = await supraApi.createWallet(
        walletSubmitTransaction,
        walletData.owners,
        parseInt(walletData.threshold),
        transferLimit,
        seed
      );
      
      if (result.success) {
        await loadUserWallets();
        
        return { 
          success: true, 
          wallet: { 
            address: result.walletAddress,
            txHash: result.txHash 
          } 
        };
      } else {
        return { success: false, error: result.error };
      }
      
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const submitTransaction = async (transactionData) => {
    if (!selectedWallet || !walletSubmitTransaction) {
      return { success: false, error: 'No wallet selected or not connected' };
    }

    try {
      const amount = supraApi.parseSupraAmount(parseFloat(transactionData.amount));
      
      // Fix field name mismatch: TransactionModal uses 'destination', not 'recipient'
      const destinationAddress = transactionData.destination || transactionData.recipient;
      
      if (!destinationAddress) {
        return { success: false, error: 'Destination address is required' };
      }
      
      const result = await supraApi.submitTransaction(
        walletSubmitTransaction,
        selectedWallet.address,
        destinationAddress,
        amount,
        transactionData.coinType || '0x1::supra_coin::SupraCoin',
        []
      );

      if (result.success) {
        await loadWalletTransactions();
        await loadUserWallets();
        return { success: true, txHash: result.txHash, transactionId: result.transactionId };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const confirmTransaction = async (txId) => {
    if (!selectedWallet || !walletSubmitTransaction) {
      return { success: false, error: 'No wallet selected or not connected' };
    }

    try {
      const result = await supraApi.confirmTransaction(
        walletSubmitTransaction,
        selectedWallet.address,
        txId
      );

      if (result.success) {
        await loadWalletTransactions();
        return { success: true, txHash: result.txHash };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const executeTransaction = async (txId, coinType = '0x1::supra_coin::SupraCoin') => {
    if (!selectedWallet || !walletSubmitTransaction) {
      return { success: false, error: 'No wallet selected or not connected' };
    }

    try {
      const result = await supraApi.executeTransaction(
        walletSubmitTransaction,
        selectedWallet.address,
        txId,
        coinType
      );

      if (result.success) {
        await loadWalletTransactions();
        await loadUserWallets();
        return { success: true, txHash: result.txHash };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const createProposal = async (proposalType, proposalData) => {
    if (!selectedWallet || !signer) {
      return { success: false, error: 'No wallet selected or not connected' };
    }

    try {
      let result;
      
      switch (proposalType) {
        case 'add_owner':
          result = await supraApi.proposeAddOwner(
            signer,
            selectedWallet.address,
            proposalData.newOwner
          );
          break;
          
        case 'remove_owner':
          result = await supraApi.proposeRemoveOwner(
            signer,
            selectedWallet.address,
            proposalData.ownerToRemove
          );
          break;
          
        case 'change_threshold':
          result = await supraApi.proposeChangeThreshold(
            signer,
            selectedWallet.address,
            parseInt(proposalData.newThreshold)
          );
          break;
          
        case 'increase_limit':
          const newLimit = supraApi.parseSupraAmount(parseFloat(proposalData.newLimit));
          result = await supraApi.proposeIncreaseLimit(
            signer,
            selectedWallet.address,
            newLimit
          );
          break;
          
        default:
          return { success: false, error: 'Invalid proposal type' };
      }

      if (result.success) {
        await loadWalletProposals();
        return { success: true, txHash: result.txHash, proposalId: result.proposalId };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const voteOnProposal = async (proposalId) => {
    if (!selectedWallet || !signer) {
      return { success: false, error: 'No wallet selected or not connected' };
    }

    try {
      const result = await supraApi.voteProposal(
        signer,
        selectedWallet.address,
        proposalId
      );

      if (result.success) {
        await loadWalletProposals();
        return { success: true, txHash: result.txHash };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const executeProposal = async (proposalId) => {
    if (!selectedWallet || !signer) {
      return { success: false, error: 'No wallet selected or not connected' };
    }

    try {
      const result = await supraApi.executeProposal(
        signer,
        selectedWallet.address,
        proposalId
      );

      if (result.success) {
        await loadWalletProposals();
        await loadUserWallets();
        return { success: true, txHash: result.txHash };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const refreshWallets = () => {
    loadUserWallets();
  };

  const refreshSelectedWallet = () => {
    if (selectedWallet) {
      loadWalletTransactions();
      loadWalletProposals();
    }
  };

  return {
    myWallets,
    selectedWallet,
    isLoading,
    transactions,
    proposals,
    setSelectedWallet,
    createWallet,
    submitTransaction,
    confirmTransaction,
    executeTransaction,
    createProposal,
    voteOnProposal,
    executeProposal,
    refreshWallets,
    refreshSelectedWallet,
  };
};
