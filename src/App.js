import React, { useState } from 'react';
import { Header } from './components/layout/Header';
import { WelcomeScreen } from './components/layout/WelcomeScreen';
import { Footer } from './components/layout/Footer';
import { WalletDashboard } from './features/wallet/WalletDashboard';
import { WalletConnectModal } from './features/wallet/WalletConnectModal';
import { CreateWalletModal } from './features/wallet/CreateWalletModal';
import { TransactionModal } from './features/transactions/TransactionModal';
import { SubscriptionModal } from './features/subscriptions/SubscriptionModal';
import { FeaturesPage, FAQPage, TermsPage, PrivacyPage } from './pages';
import { useWalletConnection } from './hooks/useWalletConnection';
import { useMultiSigWallet } from './hooks/useMultiSigWallet';
import { useNavigation } from './hooks/useNavigation';
import { useNotification } from './components/ui/NotificationProvider';
import { supraApi } from './utils/supraApi';
import './utils/clearNetworkCache'; // This will auto-clear cache if ?clearCache=true is in URL

const App = () => {
  const {
    walletConnected,
    connectedAddress,
    selectedWalletType,
    isConnecting,
    signer,
    connectWallet,
    disconnectWallet,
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
  } = useMultiSigWallet(connectedAddress, signer, walletSubmitTransaction);

  const { currentPage, navigate: navigateTo } = useNavigation();
  const { success, error } = useNotification();

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showCreateWallet, setShowCreateWallet] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  const handleConnectWallet = () => setShowWalletModal(true);
  const handleDisconnectWallet = () => {
    disconnectWallet();
    setSelectedWallet(null);
  };

  const handleNetworkChange = async (networkKey) => {
    try {
      // Switch the API to the new network
      await supraApi.switchNetwork(networkKey);
      
      // Show success notification
      success('Network switched successfully!', {
        title: 'Network Changed',
        message: `Switched to ${networkKey === 'TESTNET' ? 'Supra Testnet' : 'Supra Mainnet'}`
      });
      
      // Note: The wallet connection will remain, but API calls will use the new network
    } catch (networkError) {
      console.error('Failed to switch network:', networkError);
      error('Failed to switch network', {
        title: 'Network Error', 
        message: networkError.message || 'Could not connect to the selected network'
      });
    }
  };

  const handleCreateWallet = async (walletData) => {
    const result = await createWallet(walletData);
    if (result.success) {
      success('Wallet created successfully!', {
        title: 'Success',
        message: `New MultiSig wallet created at ${result.wallet.address.slice(0, 10)}...`
      });
      setShowCreateWallet(false);
    } else {
      error('Failed to create wallet', {
        title: 'Creation Error',
        message: result.error
      });
    }
  };

  const handleNewTransaction = async (transactionData) => {
    const result = await submitTransaction(transactionData);
    if (result.success) {
      success('Transaction submitted successfully!', {
        title: 'Transaction Submitted',
        message: `TX Hash: ${result.txHash.slice(0, 20)}...`
      });
      setShowTransactionModal(false);
    } else {
      error('Failed to submit transaction', {
        title: 'Transaction Error',
        message: result.error
      });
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

  const handleNewSubscription = (subscriptionData) => {
    success('Feature coming soon!', {
      title: 'Subscription System',
      message: 'This will use recurring MultiSig transactions on the Supra blockchain.'
    });
    setShowSubscriptionModal(false);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'features':
        return <FeaturesPage onBack={() => navigateTo('home')} />;
      case 'faq':
        return <FAQPage onBack={() => navigateTo('home')} />;
      case 'terms':
        return <TermsPage onBack={() => navigateTo('home')} />;
      case 'privacy':
        return <PrivacyPage onBack={() => navigateTo('home')} />;
      case 'home':
      default:
        return (
          <div className="flex flex-col min-h-screen">
            <Header
              walletConnected={walletConnected}
              selectedWalletType={selectedWalletType}
              connectedAddress={connectedAddress}
              onConnectWallet={handleConnectWallet}
              onDisconnectWallet={handleDisconnectWallet}
              onNavigate={navigateTo}
              onNetworkChange={handleNetworkChange}
              onCreateWallet={() => setShowCreateWallet(true)}
              onNewTransaction={() => setShowTransactionModal(true)}
              onNewSubscription={() => setShowSubscriptionModal(true)}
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
                  onSelectWallet={setSelectedWallet}
                  onCreateWallet={() => setShowCreateWallet(true)}
                  onNewTransaction={() => setShowTransactionModal(true)}
                  onNewSubscription={() => setShowSubscriptionModal(true)}
                  onConfirmTransaction={handleConfirmTransaction}
                  onExecuteTransaction={handleExecuteTransaction}
                  onCreateProposal={handleCreateProposal}
                  onVoteProposal={handleVoteProposal}
                  onExecuteProposal={handleExecuteProposal}
                />
              ) : (
                <WelcomeScreen 
                  onConnectWallet={handleConnectWallet}
                  onNavigate={navigateTo}
                />
              )}
            </main>

            <Footer onNavigate={navigateTo} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
      {renderCurrentPage()}

      <WalletConnectModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        onConnect={connectWallet}
        isConnecting={isConnecting}
        onSuccess={success}
        onError={error}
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

      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        onSubmit={handleNewSubscription}
        selectedWallet={selectedWallet}
      />
    </div>
  );
};

export default App;
