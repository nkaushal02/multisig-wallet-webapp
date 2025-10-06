import React, { useState } from 'react';
import { Header } from './components/layout/Header';
import { WelcomeScreen } from './components/layout/WelcomeScreen';
import { WalletDashboard } from './features/wallet/WalletDashboard';
import { WalletConnectModal } from './features/wallet/WalletConnectModal';
import { CreateWalletModal } from './features/wallet/CreateWalletModal';
import { TransactionModal } from './features/transactions/TransactionModal';
import { SubscriptionModal } from './features/subscriptions/SubscriptionModal';
import { useWalletConnection } from './hooks/useWalletConnection';
import { useMultiSigWallet } from './hooks/useMultiSigWallet';

const App = () => {
  // Wallet connection state
  const {
    walletConnected,
    connectedAddress,
    selectedWalletType,
    isConnecting,
    connectWallet,
    disconnectWallet,
  } = useWalletConnection();

  // MultiSig wallet state
  const {
    myWallets,
    selectedWallet,
    isLoading,
    setSelectedWallet,
    createWallet,
  } = useMultiSigWallet(connectedAddress);

  // Modal states
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showCreateWallet, setShowCreateWallet] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  // Event handlers
  const handleConnectWallet = () => setShowWalletModal(true);
  const handleDisconnectWallet = () => {
    disconnectWallet();
    setSelectedWallet(null);
  };

  const handleCreateWallet = async (walletData) => {
    const result = await createWallet(walletData);
    if (result.success) {
      // TODO: Add success notification
      console.log('Wallet created successfully:', result.wallet);
    } else {
      // TODO: Add error notification
      alert(`Failed to create wallet: ${result.error}`);
    }
  };

  const handleNewTransaction = (transactionData) => {
    // TODO: Implement transaction creation
    console.log('New transaction:', transactionData);
  };

  const handleNewSubscription = (subscriptionData) => {
    // TODO: Implement subscription creation
    console.log('New subscription:', subscriptionData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
      <Header
        walletConnected={walletConnected}
        selectedWalletType={selectedWalletType}
        connectedAddress={connectedAddress}
        onConnectWallet={handleConnectWallet}
        onDisconnectWallet={handleDisconnectWallet}
      />

      {walletConnected ? (
        <WalletDashboard
          myWallets={myWallets}
          selectedWallet={selectedWallet}
          onSelectWallet={setSelectedWallet}
          onCreateWallet={() => setShowCreateWallet(true)}
          onNewTransaction={() => setShowTransactionModal(true)}
          onNewSubscription={() => setShowSubscriptionModal(true)}
        />
      ) : (
        <WelcomeScreen onConnectWallet={handleConnectWallet} />
      )}

      {/* Modals */}
      <WalletConnectModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        onConnect={connectWallet}
        isConnecting={isConnecting}
      />

      <CreateWalletModal
        isOpen={showCreateWallet}
        onClose={() => setShowCreateWallet(false)}
        onSubmit={handleCreateWallet}
      />

      <TransactionModal
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
        onSubmit={handleNewTransaction}
      />

      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        onSubmit={handleNewSubscription}
      />
    </div>
  );
};

export default App;