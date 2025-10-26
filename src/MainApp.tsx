import React, { useState } from 'react';
import { Header } from './components/layout/Header';
import { WelcomeScreen } from './components/layout/WelcomeScreen';
import { Footer } from './components/layout/Footer';
import { WalletDashboard } from './features/wallet/WalletDashboard';
import InvitationsCollapsed from './features/invitations/InvitationsCollapsed';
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
import { CookiesConsent } from './components/ui/CookiesConsent';
import { SubscriptionModal } from './features/subscriptions/SubscriptionModal';

export const MainApp: React.FC = () => {
  // ...existing code...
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
    refreshWalletConnections,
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
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [refreshHeader, setRefreshHeader] = useState(false);

  const [transactionProgress, setTransactionProgress] = useState({
    isOpen: false,
    stage: 'submitting', // 'submitting', 'confirming', 'success', 'error'
    txHash: null,
    error: null,
    operationType: 'transaction',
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

  const handleConnectWallet = () => {
    setShowWalletModal(true);
    setTimeout(() => setRefreshHeader(r => !r), 100); // force header refresh after modal
  };
  const handleDisconnectWallet = () => {
    disconnectWallet();
    setSelectedWallet(null);
    setTimeout(() => setRefreshHeader(r => !r), 100); // force header refresh after disconnect
    // Optionally clear other wallet-related state if needed
  };

  // Test function for wallet discovery
  const testWalletDiscovery = async () => {
    if (!connectedAddress) {
  // Removed debug log
      return;
    }
    
    try {
      await supraApi.initialize();
  await supraApi.findMyWallets(connectedAddress);
  // Removed debug log
    } catch (error) {
  // Removed debug log
    }
  };

  // Add to window for debugging
  if (typeof window !== 'undefined') {
    (window as any).testWalletDiscovery = testWalletDiscovery;
    (window as any).connectedAddress = connectedAddress;
    (window as any).signer = signer;
    (window as any).supraApi = supraApi;
  }

  // Custom error handler for wallet connections
  const handleWalletConnectionError = (message: string, details?: any) => {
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

  const handleNetworkChange = async (networkKey: string) => {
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
          explorerUrl: `${networkConfig.explorerUrl}/${result.wallet.txHash}`
        }));

        // After creation, poll wallet readiness and show pending invitations state
        (async () => {
          const walletAddr = result.wallet.address;
          // Ensure our global wallet connection state is refreshed so header and UI reflect the new owner
          try {
            await refreshWalletConnections?.();
          } catch (e) {
            // ignore
          }
          let attempts = 0;
          const maxAttempts = 60; // poll for ~5 minutes
          while (attempts < maxAttempts) {
            const readyRes = await supraApi.isWalletReady(walletAddr);
            if (readyRes.success && readyRes.data === true) {
              // Wallet ready
              setWalletCreationProgress(prev => ({ ...prev, stage: 'ready' }));
              // Persist wallet connection info in localStorage
              if (result.wallet && result.wallet.address) {
                // Persist walletType as 'EOA' by default
                localStorage.setItem('walletType', 'EOA');
                localStorage.setItem('walletAddress', result.wallet.address);
                console.log('Persisted walletType: EOA', 'walletAddress:', result.wallet.address);
              }
              await refreshWalletConnections?.();
              await refreshSelectedWallet();
              window.location.href = '/';
              break;
            }
            // update pending owner count if available
            const pendingRes = await supraApi.getPendingInvitations(walletAddr).catch(() => ({ success: false }));
            const anyPending = pendingRes as any;
            const pendingCount = (anyPending && anyPending.success && Array.isArray(anyPending.data)) ? anyPending.data.filter(i => i.status === 0).length : 0;
            setWalletCreationProgress(prev => ({ ...prev, stage: 'pending', pendingCount }));
            attempts++;
            await new Promise(r => setTimeout(r, 5000));
          }
        })();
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
      operationType: 'transaction',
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
            explorerUrl: statusResult.explorerUrl + '/' + result.txHash
          }));
        } else {
          setTransactionProgress(prev => ({
            ...prev,
            stage: 'error',
            error: statusResult.error || statusResult.message || 'Transaction confirmation failed',
            explorerUrl: statusResult.explorerUrl + '/' + result.txHash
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

  // Show modal for proposal creation
  const handleCreateProposal = async (proposalType, proposalData) => {
    setTransactionProgress({
      isOpen: true,
      stage: 'submitting',
      txHash: null,
      error: null,
      operationType: 'proposal',
      statusInfo: null
    });
    try {
      const result = await createProposal(proposalType, proposalData);
      if (result.success) {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'success',
          txHash: result.txHash
        }));
        success('Proposal created successfully!', {
          title: 'Proposal Created',
          message: `TX Hash: ${result.txHash.slice(0, 20)}...`
        });
      } else {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'error',
          error: result.error
        }));
        error('Failed to create proposal', {
          title: 'Proposal Error',
          message: result.error
        });
      }
    } catch (err) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: err.message || 'An unexpected error occurred'
      }));
      error('Failed to create proposal', {
        title: 'Proposal Error',
        message: err.message
      });
    }
  };

  const handleConfirmTransaction = async (txId) => {
    setTransactionProgress({
      isOpen: true,
      stage: 'confirming',
      txHash: null,
      error: null,
      operationType: 'transaction',
      statusInfo: null
    });
    try {
      const result = await confirmTransaction(txId);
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
            explorerUrl: statusResult.explorerUrl + '/' + result.txHash
          }));
        } else {
          setTransactionProgress(prev => ({
            ...prev,
            stage: 'error',
            error: statusResult.error || statusResult.message || 'Transaction confirmation failed',
            explorerUrl: statusResult.explorerUrl + '/' + result.txHash
          }));
        }
      } else {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'error',
          error: result.error
        }));
        error('Failed to confirm transaction', {
          title: 'Confirmation Error',
          message: result.error
        });
      }
    } catch (err) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: err.message || 'An unexpected error occurred'
      }));
      error('Failed to confirm transaction', {
        title: 'Confirmation Error',
        message: err.message
      });
    }
  };

  // Show modal for execute transaction
  const handleExecuteTransaction = async (txId, coinType) => {
    setTransactionProgress({
      isOpen: true,
      stage: 'executing',
      txHash: null,
      error: null,
      operationType: 'transaction',
      statusInfo: null
    });
    try {
      const result = await executeTransaction(txId, coinType);
      if (result.success) {
        // Show executing stage and start status checking
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'executing',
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
            explorerUrl: statusResult.explorerUrl + '/' + result.txHash
          }));
        } else {
          setTransactionProgress(prev => ({
            ...prev,
            stage: 'error',
            error: statusResult.error || statusResult.message || 'Transaction execution failed',
            explorerUrl: statusResult.explorerUrl + '/' + result.txHash
          }));
        }
      } else {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'error',
          error: result.error
        }));
        error('Failed to execute transaction', {
          title: 'Execution Error',
          message: result.error
        });
      }
    } catch (err) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: err.message || 'An unexpected error occurred'
      }));
      error('Failed to execute transaction', {
        title: 'Execution Error',
        message: err.message
      });
    }
  };

  // Show modal for voting on a proposal
  const handleVoteProposal = async (proposalId) => {
    setTransactionProgress({
      isOpen: true,
      stage: 'voting',
      txHash: null,
      error: null,
      operationType: 'proposal',
      statusInfo: null
    });
    try {
      const result = await voteOnProposal(proposalId);
      if (result.success) {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'success',
          txHash: result.txHash
        }));
        success('Vote submitted successfully!', {
          title: 'Vote Success',
          message: `TX Hash: ${result.txHash.slice(0, 20)}...`
        });
      } else {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'error',
          error: result.error
        }));
        error('Failed to submit vote', {
          title: 'Vote Error',
          message: result.error
        });
      }
    } catch (err) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: err.message || 'An unexpected error occurred'
      }));
      error('Failed to submit vote', {
        title: 'Vote Error',
        message: err.message
      });
    }
  };

  // Show modal for executing a proposal
  const handleExecuteProposal = async (proposalId) => {
    setTransactionProgress({
      isOpen: true,
      stage: 'executing',
      txHash: null,
      error: null,
      operationType: 'proposal',
      statusInfo: null
    });
    try {
      const result = await executeProposal(proposalId);
      if (result.success) {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'success',
          txHash: result.txHash
        }));
        success('Proposal executed successfully!', {
          title: 'Execution Success',
          message: `TX Hash: ${result.txHash.slice(0, 20)}...`
        });
      } else {
        setTransactionProgress(prev => ({
          ...prev,
          stage: 'error',
          error: result.error
        }));
        error('Failed to execute proposal', {
          title: 'Execution Error',
          message: result.error
        });
      }
    } catch (err) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: err.message || 'An unexpected error occurred'
      }));
      error('Failed to execute proposal', {
        title: 'Execution Error',
        message: err.message
      });
    }
  };

  // Expose wallet connect handler for subpages (like FeaturesPage) on every render
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).mainAppProps = {
        onConnectWallet: handleConnectWallet,
      };
      (window as any).connectedAddress = connectedAddress;
    }
  }, [handleConnectWallet, connectedAddress]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
      <div className="flex flex-col min-h-screen">
        <Header
          walletConnected={walletConnected}
          selectedWalletType={selectedWalletType}
          connectedAddress={connectedAddress}
          refreshHeader={refreshHeader}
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
           onNewSubscription={() => setShowSubscriptionModal(true)}
          onSuccess={success}
          onError={error}
        />

        <main id="main" role="main" className="flex-1">
          {walletConnected ? (
            <>
              <InvitationsCollapsed />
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
               onNewSubscription={() => setShowSubscriptionModal(true)}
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
        </>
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
          explorerUrl={getNetworkConfig(getCurrentNetwork()).explorerUrl}
          statusInfo={transactionProgress.statusInfo}
          operationType={transactionProgress.operationType || 'transaction'}
          title={undefined}
          successMessage={undefined}
          successDescription={undefined}
        />

        <WalletCreationProgressModal
          isOpen={walletCreationProgress.isOpen}
          onClose={() => {
            setWalletCreationProgress(prev => ({ ...prev, isOpen: false }));
            // Auto-refresh wallets when modal closes
            if (walletCreationProgress.stage === 'success' || walletCreationProgress.stage === 'timeout') {
              // Refresh wallet list and UI without full reload
              setTimeout(() => {
                refreshSelectedWallet();
              }, 1000);
            }
          }}
          stage={walletCreationProgress.stage}
          txHash={walletCreationProgress.txHash}
          error={walletCreationProgress.error}
          explorerUrl={getNetworkConfig(getCurrentNetwork()).explorerUrl}
          statusInfo={walletCreationProgress.statusInfo}
          walletAddress={walletCreationProgress.walletAddress}
        />

        {showSubscriptionModal && (
          <SubscriptionModal
            isOpen={showSubscriptionModal}
            onClose={() => setShowSubscriptionModal(false)}
            onSubmit={() => {}}
            wallet={selectedWallet}
          />
        )}

        <CookiesConsent />
    </div>
  );
}
