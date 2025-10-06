import { useState, useEffect, useCallback } from 'react';
import { supraApi } from '../utils/supraApi';
import { WalletManager } from '../wallets';

export const useWalletConnection = () => {
  const [walletConnected, setWalletConnected] = useState(false);
  const [connectedAddress, setConnectedAddress] = useState(null);
  const [selectedWalletType, setSelectedWalletType] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [signer, setSigner] = useState(null);
  const [walletManager] = useState(() => new WalletManager());

  // Utility function for getting faucet URL (kept for UI purposes)
  const getFaucetUrl = () => {
    const networkConfig = supraApi.getCurrentNetworkInfo();
    return networkConfig.name === 'testnet' ? 'https://faucet.supra.com/' : 'Exchange or other source';
  };

  // Check wallet connection status WITHOUT clearing cache (for wallet change detection)
  const checkWalletConnections = useCallback(async () => {
    const connectionStatus = await walletManager.checkConnectionStatus();
    
    if (connectionStatus.connected) {
      console.log('✅ Confirmed wallet connection:', connectionStatus);
      setWalletConnected(true);
      setConnectedAddress(connectionStatus.address);
      setSelectedWalletType(connectionStatus.walletType);
      setSigner(connectionStatus.address);
    } else {
      console.log('❌ No wallet connections found');
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
    }
    
    return connectionStatus;
  }, [walletManager]);

  // Force refresh wallet connections (ONLY use when you need to clear cache)
  const refreshWalletConnections = useCallback(async () => {
    const connectionStatus = await walletManager.refreshConnections();
    
    if (connectionStatus.connected) {
      console.log('✅ Refreshed wallet connection:', connectionStatus);
      setWalletConnected(true);
      setConnectedAddress(connectionStatus.address);
      setSelectedWalletType(connectionStatus.walletType);
      setSigner(connectionStatus.address);
    } else {
      console.log('❌ No wallet connections found after refresh');
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
    }
    
    return connectionStatus;
  }, [walletManager]);

  const initializeAndCheck = useCallback(async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      await supraApi.initialize();
      
      // Initialize wallet manager and check for existing connections
      const connectionStatus = await walletManager.initialize();
      
      if (connectionStatus.connected) {
        setWalletConnected(true);
        setConnectedAddress(connectionStatus.address);
        setSelectedWalletType(connectionStatus.walletType);
        setSigner(connectionStatus.address);
      }
    } catch (error) {
      console.error('Failed to initialize:', error);
    }
  }, [walletManager]);

  const connectWallet = async (walletType) => {
    setIsConnecting(true);
    
    try {
      const result = await walletManager.connectWallet(walletType);
      
      if (result.success) {
        setWalletConnected(true);
        setConnectedAddress(result.address);
        setSelectedWalletType(result.walletType);
        setSigner(result.address);
      }
      
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = async () => {
    try {
      await walletManager.disconnectWallet();
    } catch (error) {
      console.error('Disconnect error:', error);
    } finally {
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
    }
  };

  const submitTransaction = async (payload) => {
    if (!walletConnected || !signer) {
      throw new Error('No wallet connected');
    }

    return await walletManager.submitTransaction(payload);
  };

  // Listen for wallet changes (account switches, disconnections)
  useEffect(() => {
    const handleWalletChange = () => {
      checkWalletConnections();
    };

    // Listen for Starkey wallet events
    if (window.starkey?.supra) {
      window.starkey.supra.on?.('accountsChanged', handleWalletChange);
      window.starkey.supra.on?.('disconnect', handleWalletChange);
    }

    // Listen for Ribbit wallet events (if they exist)
    // Note: Ribbit SDK may have different event patterns
    
    // Listen for window focus (when user comes back from wallet extension)
    window.addEventListener('focus', handleWalletChange);
    
    return () => {
      // Cleanup event listeners
      if (window.starkey?.supra) {
        window.starkey.supra.removeListener?.('accountsChanged', handleWalletChange);
        window.starkey.supra.removeListener?.('disconnect', handleWalletChange);
      }
      window.removeEventListener('focus', handleWalletChange);
    };
  }, [checkWalletConnections]);

  useEffect(() => {
    initializeAndCheck();
  }, [initializeAndCheck]);

  return {
    walletConnected,
    connectedAddress,
    selectedWalletType,
    isConnecting,
    signer,
    connectWallet,
    disconnectWallet,
    getWalletSigner: () => signer,
    submitTransaction,
    getFaucetUrl,
    checkWalletConnections, // Check current connection status without clearing cache
    refreshWalletConnections, // Force refresh connections (clears cache)
    clearWalletCache: async () => {
      console.log('🧹 Manually clearing wallet cache...');
      await walletManager.clearConnections();
      // Reset all state
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
      console.log('✅ Wallet cache cleared manually');
    },
  };
};
