import React, { useState } from 'react';
import { Header } from './components/layout/Header';
import { WelcomeScreen } from './components/layout/WelcomeScreen';
import { Footer } from './components/layout/Footer';
import { WalletDashboard } from './features/wallet/WalletDashboard';
import { WalletConnectModal } from './features/wallet/WalletConnectModal';
import { CreateWalletModal } from './features/wallet/CreateWalletModal';
import { WalletCreationProgressModal } from './features/wallet/WalletCreationProgressModal';
import { TransactionModal } from './features/transactions/TransactionModal';
import { TransactionProgressModal } from './features/transactions/TransactionProgressModal';
import { useWalletConnection } from './hooks/useWalletConnection';
import { useMultiSigWallet } from './hooks/useMultiSigWallet';
import { useNotification } from './components/ui/NotificationProvider';
import { supraApi } from './utils/supraApi';
import { getNetworkConfig, getCurrentNetwork } from './utils/supraConfig';
import './utils/clearNetworkCache'; // This will auto-clear cache if ?clearCache=true is in URL

export const MainApp = () => {
  const {
    walletConnected,
    connectedAddress,
    selectedWalletType,
    isConnecting,
    signer,
    connectWallet,
    disconnectWallet,
    forceReconnect,
    submitTransaction: walletSubmitTransaction,
  } = useWalletConnection();

  const {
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
    refreshSelectedWallet,
  } = useMultiSigWallet(connectedAddress, signer, walletSubmitTransaction);

  const { success, error } = useNotification();

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showCreateWallet, setShowCreateWallet] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  const [transactionProgress, setTransactionProgress] = useState({
    isOpen: false,
    stage: 'submitting', // 'submitting', 'confirming', 'success', 'error'
    txHash: null,
    error: null,
    statusInfo: null // { attempt, maxAttempts, status }
  });

  const [walletCreationProgress, setWalletCreationProgress] = useState({
    isOpen: false,
    stage: 'submitting', // 'submitting', 'confirming', 'success', 'error'
    txHash: null,
    error: null,
    statusInfo: null, // { attempt, maxAttempts, status }
    walletAddress: null
  });

  const handleConnectWallet = () => setShowWalletModal(true);
  const handleDisconnectWallet = () => {
    disconnectWallet();
  };

  // Test function for wallet discovery
  const testWalletDiscovery = async () => {
    if (!connectedAddress) {
      console.log('No connected address for testing');
      return;
    }
    
    console.log('Testing wallet discovery for:', connectedAddress);
    try {
      await supraApi.initialize();
      const result = await supraApi.findMyWallets(connectedAddress);
      console.log('Manual test result:', result);
    } catch (error) {
      console.error('Manual test error:', error);
    }
  };

  // Add to window for debugging
  if (typeof window !== 'undefined') {
    window.testWalletDiscovery = testWalletDiscovery;
    window.connectedAddress = connectedAddress;
    window.signer = signer;
    window.supraApi = supraApi;
  }

  // Custom error handler for wallet connections
  const handleWalletConnectionError = (message, details) => {
    if (details?.showForceReconnect && details?.walletType) {
      error(message, {
        ...details,
        actions: [{
          label: 'Force Reconnect',
          action: () => {
            forceReconnect(details.walletType).then(result => {
              if (result.success) {
                setShowWalletModal(false);
                success('Wallet reconnected successfully!', {
                  title: 'Connection Successful',
                  message: `${details.walletType} wallet reconnected successfully`
                });
              } else {
                error(`Force reconnect failed: ${result.error}`, {
                  title: 'Reconnection Failed',
                  message: 'Please refresh the page and try again.'
                });
              }
            });
          }
        }, {
          label: 'Refresh Page',
          action: () => window.location.reload()
        }]
      });
    } else {
      error(message, details);
    }
  };

  const handleNetworkChange = async (networkKey) => {
    try {
      // Switch the API to the new network
      await supraApi.switchNetwork(networkKey);
      
      // Show success notification and refresh page
      success('Network switched! Refreshing page...', {
        title: 'Network Changed',
        message: `Switching to ${networkKey === 'TESTNET' ? 'Supra Testnet' : 'Supra Mainnet'}`
      });
      
      // Refresh the page after a short delay to show the notification
      setTimeout(() => {
        window.location.reload();
      }, 1500);
      
    } catch (networkError) {
      error('Failed to switch network', {
        title: 'Network Error', 
        message: networkError.message || 'Could not connect to the selected network'
      });
    }
  };

  const handleCreateWallet = async (walletData) => {
    try {
      // Close the create wallet modal and show progress modal
      setShowCreateWallet(false);
      setWalletCreationProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null,
        walletAddress: null
      });

      // Initialize Supra API if needed
      if (!supraApi.isInitialized) {
        await supraApi.initialize();
      }

      // Submit wallet creation transaction
      const result = await createWallet(walletData);
      
      if (result.success && result.wallet?.txHash) {
        // Wallet creation was successful - show success immediately
        const networkConfig = getNetworkConfig(getCurrentNetwork());
        setWalletCreationProgress(prev => ({
          ...prev,
          stage: 'success',
          txHash: result.wallet.txHash,
          walletAddress: result.wallet.address,
          explorerUrl: `${networkConfig.explorerUrl}/tx/${result.wallet.txHash}`
        }));
      } else {
        // Wallet creation failed
        setWalletCreationProgress(prev => ({
          ...prev,
          stage: 'error',
          error: result.error || 'Wallet creation failed'
        }));
      }
    } catch (error) {
      setWalletCreationProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message
      }));
    }
  };

  const handleNewTransaction = async (transactionData) => {
    // Close the transaction modal and show progress modal
    setShowTransactionModal(false);
    setTransactionProgress({
      isOpen: true,
      stage: 'submitting',
      txHash: null,
      error: null,
      statusInfo: null
    });
    
    try {
      const result = await submitTransaction(transactionData);
      
      if (result.success) {
        // Show confirming stage and start status checking
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'confirming',
          txHash: result.txHash
        }));
        
        // Check transaction status
        const statusResult = await supraApi.checkTransactionStatus(
          result.txHash,
          (statusUpdate) => {
            setTransactionProgress(prev => ({
              ...prev,
              statusInfo: statusUpdate
            }));
          }
        );
        
        if (statusResult.confirmed && statusResult.success) {
          setTransactionProgress(prev => ({
            ...prev,
            stage: 'success',
            explorerUrl: statusResult.explorerUrl
          }));
        } else {
          setTransactionProgress(prev => ({
            ...prev,
            stage: 'error',
            error: statusResult.error || statusResult.message || 'Transaction confirmation failed',
            explorerUrl: statusResult.explorerUrl
          }));
        }
        
      } else {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'error',
          error: result.error
        }));
      }
    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleConfirmTransaction = async (txId) => {
    const result = await confirmTransaction(txId);
    if (result.success) {
      success('Transaction confirmed!', {
        title: 'Confirmation Success',
        message: `TX Hash: ${result.txHash.slice(0, 20)}...`
      });
    } else {
      error('Failed to confirm transaction', {
        title: 'Confirmation Error',
        message: result.error
      });
    }
  };

  const handleExecuteTransaction = async (txId, coinType) => {
    const result = await executeTransaction(txId, coinType);
    if (result.success) {
      success('Transaction executed successfully!', {
        title: 'Execution Complete',
        message: `TX Hash: ${result.txHash.slice(0, 20)}...`
      });
    } else {
      error('Failed to execute transaction', {
        title: 'Execution Error',
        message: result.error
      });
    }
  };

  const handleCreateProposal = async (proposalType, proposalData) => {
    const result = await createProposal(proposalType, proposalData);
    if (result.success) {
      success('Proposal created successfully!', {
        title: 'Proposal Created',
        message: `TX Hash: ${result.txHash.slice(0, 20)}...`
      });
    } else {
      error('Failed to create proposal', {
        title: 'Proposal Error',
        message: result.error
      });
    }
  };

  const handleVoteProposal = async (proposalId) => {
    const result = await voteOnProposal(proposalId);
    if (result.success) {
      success('Vote cast successfully!', {
        title: 'Vote Recorded',
        message: `TX Hash: ${result.txHash.slice(0, 20)}...`
      });
    } else {
      error('Failed to vote on proposal', {
        title: 'Vote Error',
        message: result.error
      });
    }
  };

  const handleExecuteProposal = async (proposalId) => {
    const result = await executeProposal(proposalId);
    if (result.success) {
      success('Proposal executed successfully!', {
        title: 'Proposal Executed',
        message: `TX Hash: ${result.txHash.slice(0, 20)}...`
      });
    } else {
      error('Failed to execute proposal', {
        title: 'Execution Error',
        message: result.error
      });
    }
  };





  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
      <div className="flex flex-col min-h-screen">
        <Header
          walletConnected={walletConnected}
          selectedWalletType={selectedWalletType}
          connectedAddress={connectedAddress}
          onConnectWallet={handleConnectWallet}
          onDisconnectWallet={handleDisconnectWallet}
          onNavigate={(page) => {
            // Use React Router navigation for external pages
            if (page === 'features' || page === 'faq' || page === 'terms' || page === 'privacy') {
              window.location.href = `/${page}`;
            }
          }}
          onNetworkChange={handleNetworkChange}
          onCreateWallet={() => setShowCreateWallet(true)}
          onNewTransaction={() => setShowTransactionModal(true)}
          onNewSubscription={() => {}}
          onSuccess={success}
          onError={error}
        />

        <main className="flex-1">
          {walletConnected ? (
            <WalletDashboard
              myWallets={myWallets}
              selectedWallet={selectedWallet}
              transactions={transactions}
              proposals={proposals}
              isLoading={isLoading}
              connectedAddress={connectedAddress}
              onSelectWallet={setSelectedWallet}
              onCreateWallet={() => setShowCreateWallet(true)}
              onNewTransaction={() => setShowTransactionModal(true)}
              onNewSubscription={() => {}}
              onConfirmTransaction={handleConfirmTransaction}
              onExecuteTransaction={handleExecuteTransaction}
              onCreateProposal={handleCreateProposal}
              onVoteProposal={handleVoteProposal}
              onExecuteProposal={handleExecuteProposal}
              onStatusUpdate={(update) => {
                if (update.status === 'success') {
                  success(update.message || 'Operation completed successfully');
                } else if (update.status === 'error') {
                  error(update.message || 'Operation failed');
                }
              }}
            />
          ) : (
            <WelcomeScreen 
              onConnectWallet={handleConnectWallet}
              onNavigate={(page) => {
                if (page === 'features' || page === 'faq' || page === 'terms' || page === 'privacy') {
                  window.location.href = `/${page}`;
                }
              }}
            />
          )}
        </main>

        <div className="hidden sm:block">
          <Footer onNavigate={(page) => {
            if (page === 'features' || page === 'faq' || page === 'terms' || page === 'privacy') {
              window.location.href = `/${page}`;
            }
          }} />
        </div>
      </div>

        <WalletConnectModal
          isOpen={showWalletModal}
          onClose={() => setShowWalletModal(false)}
          onConnect={connectWallet}
          isConnecting={isConnecting}
          onSuccess={success}
          onError={handleWalletConnectionError}
          forceReconnect={forceReconnect}
        />

        <CreateWalletModal
          isOpen={showCreateWallet}
          onClose={() => setShowCreateWallet(false)}
          onSubmit={handleCreateWallet}
          connectedAddress={connectedAddress}
        />

        <TransactionModal
          isOpen={showTransactionModal}
          onClose={() => setShowTransactionModal(false)}
          onSubmit={handleNewTransaction}
          selectedWallet={selectedWallet}
        />

        <TransactionProgressModal
          isOpen={transactionProgress.isOpen}
          onClose={() => {
            setTransactionProgress(prev => ({ ...prev, isOpen: false }));
            // Refresh transactions when modal closes 
            if (transactionProgress.stage === 'success') {
              // Success: Add a small delay to ensure blockchain has processed the transaction
              setTimeout(() => {
                refreshSelectedWallet();
              }, 1000);
            } else if (transactionProgress.stage === 'error' && transactionProgress.txHash) {
              // Error/Timeout with txHash: Transaction might have gone through, refresh to check
              setTimeout(() => {
                refreshSelectedWallet();
              }, 2000);
            }
          }}
          stage={transactionProgress.stage}
          txHash={transactionProgress.txHash}
          error={transactionProgress.error}
          explorerUrl={getNetworkConfig(getCurrentNetwork()).explorerUrl.replace('/tx', '')}
          statusInfo={transactionProgress.statusInfo}
          operationType={transactionProgress.operationType || 'transaction'}
        />

        <WalletCreationProgressModal
          isOpen={walletCreationProgress.isOpen}
          onClose={() => {
            setWalletCreationProgress(prev => ({ ...prev, isOpen: false }));
            // Auto-refresh wallets when modal closes
            if (walletCreationProgress.stage === 'success' || walletCreationProgress.stage === 'timeout') {
              // Refresh the full wallet list after successful creation
              setTimeout(() => {
                window.location.reload();
              }, 1000);
            }
          }}
          stage={walletCreationProgress.stage}
          txHash={walletCreationProgress.txHash}
          error={walletCreationProgress.error}
          explorerUrl={getNetworkConfig(getCurrentNetwork()).explorerUrl.replace('/tx', '')}
          statusInfo={walletCreationProgress.statusInfo}
          walletAddress={walletCreationProgress.walletAddress}
        />
    </div>
  );
};
