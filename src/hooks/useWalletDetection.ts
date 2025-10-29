import { useState, useEffect, useCallback } from 'react';

const walletConfigs = [
  {
    id: 'ribbit',
    name: 'Ribbit Wallet',
    description: 'Multi-chain Support',
    logo: '/ribbit-logo.jpg',
    installUrl: 'https://chromewebstore.google.com/detail/fcoddedbfjjeichbpghcjifgpongjpbc?utm_source=item-share-cb', // Update with actual Chrome Web Store URL
    detect: () => {
      try {
        // Check if Ribbit wallet extension is available
        // This checks for common Ribbit wallet injection patterns
        return !!(
          window.ribbitWallet || 
          window.ethereum?.isRibbit ||
          window.ribbit ||
          // SDK can be loaded (since we include it in our bundle)
          typeof window !== 'undefined'
        );
      } catch (e) {
        return false;
      }
    }
  },
  {
    id: 'starkey',
    name: 'Starkey Wallet',
    description: 'Official Supra Wallet',
    logo: '/starkey-logo.png',
    installUrl: 'https://chromewebstore.google.com/detail/hcjhpkgbmechpabifbggldplacolbkoh?utm_source=item-share-cb',
    detect: () => {
      return !!(window.starkey?.supra);
    }
  }
];

export const useWalletDetection = () => {
  const [installedWallets, setInstalledWallets] = useState([]);
  const [isDetecting, setIsDetecting] = useState(true);

  const detectWallets = useCallback(async () => {
    setIsDetecting(true);
    
    // Wait a bit for wallets to load
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const detected = [];
    
    for (const config of walletConfigs) {
      try {
        const isInstalled = config.detect();
        detected.push({
          ...config,
          isInstalled,
          status: isInstalled ? 'installed' : 'not-installed'
        });
      } catch (error) {
        detected.push({
          ...config,
          isInstalled: false,
          status: 'error'
        });
      }
    }
    
    setInstalledWallets(detected);
    setIsDetecting(false);
  }, []);

  useEffect(() => {
    detectWallets();
    
    // Re-detect on window focus (in case user installs a wallet)
    const handleFocus = () => detectWallets();
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [detectWallets]);

  return {
    installedWallets,
    isDetecting,
    refreshDetection: detectWallets
  };
};