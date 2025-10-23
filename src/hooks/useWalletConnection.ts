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

  // Utility function for getting faucet URL (only available on testnet)
  const getFaucetUrl = (walletAddress = connectedAddress) => {
    const networkConfig = supraApi.getCurrentNetworkInfo();
    if (networkConfig.name === 'testnet' && walletAddress) {
      return `https://rpc-testnet.supra.com/rpc/v3/wallet/faucet/${walletAddress}`;
    }
    return networkConfig.name === 'mainnet' ? 'Exchange or other source' : null;
  };

  // Check wallet connection status WITHOUT clearing cache (for wallet change detection)
  const checkWalletConnections = useCallback(async () => {
    try {
      const connectionStatus = await walletManager.checkConnectionStatus();
      if (connectionStatus.connected) {
        setWalletConnected(true);
        setConnectedAddress(connectionStatus.address);
        setSelectedWalletType(connectionStatus.walletType);
        setSigner(connectionStatus.address);
        // Persist connection info
        localStorage.setItem('walletType', connectionStatus.walletType);
        localStorage.setItem('walletAddress', connectionStatus.address);
      } else {
        // Only update state, do NOT clear localStorage unless user logs out
        setWalletConnected(false);
        setConnectedAddress(null);
        setSelectedWalletType(null);
        setSigner(null);
        // Optionally, show a reconnect prompt here
        if (window.Notification && Notification.permission === 'granted') {
          new Notification('Wallet disconnected', {
            body: 'Your wallet was disconnected. Tap to reconnect.',
          });
        } else {
          // Fallback: log to console
          console.warn('[useWalletConnection] Wallet disconnected. Please reconnect.');
        }
      }
      return connectionStatus;
    } catch (err) {
      // Handle connection errors gracefully
      console.error('[useWalletConnection] Error checking wallet connection:', err);
      // Do NOT clear localStorage
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
      return { connected: false, error: err };
    }
  }, [walletManager]);

  // Force refresh wallet connections (ONLY use when you need to clear cache)
  const refreshWalletConnections = useCallback(async () => {
    const connectionStatus = await walletManager.refreshConnections();
    
    if (connectionStatus.connected) {
      setWalletConnected(true);
      setConnectedAddress(connectionStatus.address);
      setSelectedWalletType(connectionStatus.walletType);
      setSigner(connectionStatus.address);
    } else {
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
      // Do NOT clear localStorage here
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
  // Removed debug log
        setWalletConnected(true);
        setConnectedAddress(connectionStatus.address);
        setSelectedWalletType(connectionStatus.walletType);
        setSigner(connectionStatus.address);
      }
    } catch (error) {
      // Initialization failed silently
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
        // Persist connection info
        localStorage.setItem('walletType', result.walletType);
        localStorage.setItem('walletAddress', result.address);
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
      // Handle disconnect error silently
    } finally {
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
      // Only clear localStorage here
      localStorage.removeItem('walletType');
      localStorage.removeItem('walletAddress');
      // Refresh the page to reset UI
      window.location.reload();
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
    // Try to auto-connect from localStorage
    const walletType = localStorage.getItem('walletType');
    if (walletType) {
      connectWallet(walletType);
    } else {
      initializeAndCheck();
    }
  }, [initializeAndCheck]);

  // Force clean reconnection (useful when connection is stuck)
  const forceReconnect = async (walletType) => {
    try {
      setIsConnecting(true);
      
      // Clear all connections and state
      await walletManager.clearConnections();
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
      
      // Add a small delay to ensure cleanup is complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Attempt fresh connection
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
    forceReconnect, // Force clean reconnection (useful when connection is stuck)
    clearWalletCache: async () => {
      await walletManager.clearConnections();
      // Reset all state
      setWalletConnected(false);
      setConnectedAddress(null);
      setSelectedWalletType(null);
      setSigner(null);
    },
  };
};
