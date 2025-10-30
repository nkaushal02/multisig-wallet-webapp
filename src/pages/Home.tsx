import React, { useState } from 'react';
import '../styles/home.css';
import { Header, Footer, WelcomeScreen } from '../components/layout';
import { useWalletConnection } from '../hooks/useWalletConnection';
import { useMultiSigWallet } from '../hooks/useMultiSigWallet';
import { useNotification } from '../components/ui/NotificationProvider';

export const Home = () => {
  const {
    connectedAddress,
    signer,
    submitTransaction: walletSubmitTransaction,
  } = useWalletConnection();

  const {
    setSelectedWallet,
  } = useMultiSigWallet(connectedAddress, signer, walletSubmitTransaction);

  const { success, error } = useNotification();

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [refreshHeader, setRefreshHeader] = useState(false);

  const handleConnectWallet = () => {
    setShowWalletModal(true);
    setTimeout(() => setRefreshHeader(r => !r), 100); // force header refresh after modal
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
        currentPage="home"
        showWalletModal={showWalletModal}
        setShowWalletModal={setShowWalletModal}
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