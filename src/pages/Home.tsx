import React, { useState } from 'react';
import '../styles/home.css';
import { Header, Footer, WelcomeScreen } from '../components/layout';
import { useWalletConnection } from '../hooks/useWalletConnection';
import { useMultiSigWallet } from '../hooks/useMultiSigWallet';
import { error } from 'console';
import supraApi from '../utils/supraApi';
import { useNotification } from '../components/ui/NotificationProvider';

export const Home = () => {
  const {
    walletConnected,
    connectedAddress,
    selectedWalletType,
    signer,
    disconnectWallet,
    submitTransaction: walletSubmitTransaction,
  } = useWalletConnection();

  const {
    setSelectedWallet,
  } = useMultiSigWallet(connectedAddress, signer, walletSubmitTransaction);

  const { success, error } = useNotification();

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showCreateWallet, setShowCreateWallet] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [refreshHeader, setRefreshHeader] = useState(false);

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
    <>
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
        <WelcomeScreen 
            onConnectWallet={handleConnectWallet}
            onNavigate={(page) => {
              if (page === 'features' || page === 'faq' || page === 'terms' || page === 'privacy') {
                window.location.href = `/${page}`;
              }
            }}
          />
      </main>
      <Footer />
    </>
  );
};

export default Home;