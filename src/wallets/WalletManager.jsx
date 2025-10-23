// Wallet Manager - Coordinates between different wallet types
import { StarkeyWalletHandler } from './StarkeyWalletHandler';
import { RibbitWalletHandler } from './RibbitWalletHandler';

export class WalletManager {
  constructor() {
    this.starkeyHandler = new StarkeyWalletHandler();
    this.ribbitHandler = new RibbitWalletHandler();
    this.currentWallet = null;
    this.currentWalletType = null;
  }

  async initialize() {
    try {
      // Check both wallets - Ribbit has priority
      let starkeyConnection = null;
      let ribbitConnection = null;

      // Check Ribbit connection first (priority)
      try {
        const ribbitStatus = await this.ribbitHandler.initialize();
        if (ribbitStatus.connected && ribbitStatus.address) {
          ribbitConnection = {
            connected: true,
            address: ribbitStatus.address,
            walletType: 'ribbit',
          };
        }
      } catch (error) {
        // Ribbit not connected
      }

      // Check Starkey connection second
      const starkeyProvider = this.starkeyHandler.getProvider();
      if (starkeyProvider) {
        try {
          const accounts = await starkeyProvider.account();
          if (accounts?.length > 0) {
            // Store both the provider and address in the handler for later use
            this.starkeyHandler.provider = starkeyProvider;
            this.starkeyHandler.lastConnectedAddress = accounts[0];
            starkeyConnection = {
              connected: true,
              address: accounts[0],
              walletType: 'starkey',
            };
          }
        } catch (error) {
          // Starkey not connected
        }
      }

      // Priority logic: Ribbit has priority over Starkey
      if (ribbitConnection) {
        this.currentWallet = this.ribbitHandler;
        this.currentWalletType = 'ribbit';
        return ribbitConnection;
      } else if (starkeyConnection) {
        this.currentWallet = this.starkeyHandler;
        this.currentWalletType = 'starkey';
        return starkeyConnection;
      }

      return { connected: false };
    } catch (error) {
      return { connected: false };
    }
  }

  // Clear all cached connections and force fresh detection
  async clearAll() {
    // Clear disconnect promises array
    const disconnectPromises = [];
    
    // Disconnect from both wallets if needed
    try {
      disconnectPromises.push(this.ribbitHandler.disconnect());
    } catch (error) {
      // Note: Ribbit disconnect prep error
    }

    try {
      disconnectPromises.push(this.starkeyHandler.disconnect());
    } catch (error) {
      // Note: Starkey disconnect prep error
    }

    // Wait for all disconnections
    await Promise.allSettled(disconnectPromises);
    
    // Clear current state
    this.currentWallet = null;
    this.currentWalletType = null;
  }

  // Alias for clearAll to match the method called in refreshConnections
  async clearConnections() {
    return await this.clearAll();
  }

  // Check current wallet connection status WITHOUT clearing cache
  async checkConnectionStatus() {
    // Check current wallet first
    if (this.currentWallet && this.currentWalletType) {
      const isStillConnected = this.currentWalletType === 'ribbit' 
        ? this.ribbitHandler.isConnected()
        : this.currentWallet !== null;
        
      if (isStillConnected) {
        const address = this.getConnectedAddress();
        return {
          connected: true,
          address: address,
          walletType: this.currentWalletType
        };
      } else {
        this.currentWallet = null;
        this.currentWalletType = null;
      }
    }
    
    return { connected: false };
  }

  // Re-detect active wallet connections (ONLY use when you need to force clear cache)
  async refreshConnections() {
    // Clear wallet cache and refresh connections
    await this.clearConnections();
    return await this.initialize();
  }

  async connectWallet(walletType) {
    try {
      // Attempt wallet connection
      
      // First disconnect any existing connection to ensure clean state
      if (this.currentWallet && this.currentWalletType !== walletType) {
        // Disconnecting existing wallet
        await this.disconnectWallet();
      }
      
      let result;
      
      if (walletType === 'starkey') {
        result = await this.starkeyHandler.connect();
        this.currentWallet = this.starkeyHandler;
        this.currentWalletType = 'starkey';
        
        // Setup account change listener
        // Account change events can be transient during transaction flows.
        // Debounce and verify the provider state before forcing a disconnect.
        this.starkeyHandler.setupAccountChangeListener((newAccounts) => {
          if (newAccounts?.length > 0) {
            // Update the stored address when account changes
            this.starkeyHandler.lastConnectedAddress = newAccounts[0];
            return;
          }

          // Delay and verify provider state to avoid disconnecting on transient empty-account events
          setTimeout(async () => {
            try {
              const provider = this.starkeyHandler.getProvider();
              const accounts = provider ? await provider.account() : [];
              if (!accounts || accounts.length === 0) {
                // Only disconnect if the provider truly has no accounts
                await this.disconnectWallet();
              } else {
                // Provider recovered; update the stored address
                this.starkeyHandler.lastConnectedAddress = accounts[0];
              }
            } catch (err) {
              // Ignore transient errors when querying provider
            }
          }, 400);
        });
        
      } else if (walletType === 'ribbit') {
        result = await this.ribbitHandler.connect();
        this.currentWallet = this.ribbitHandler;
        this.currentWalletType = 'ribbit';
        
      } else {
        throw new Error('Unsupported wallet type: ' + walletType);
      }

      return {
        success: true,
        address: result.address,
        walletType: this.currentWalletType,
      };
      
    } catch (error) {
      // Error handled by catch block
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  async disconnectWallet() {
    if (!this.currentWallet || !this.currentWalletType) {
      return;
    }
    
    try {
      await this.currentWallet.disconnect();
    } catch (error) {
      // Error handled by catch block
    } finally {
      this.currentWallet = null;
      this.currentWalletType = null;
    }
  }

  async submitTransaction(payload) {
    if (!this.currentWallet) {
      throw new Error('No wallet connected');
    }

    if (!payload) {
      throw new Error('Transaction payload is required');
    }

    try {
      console.debug('[WalletManager] submitTransaction -> walletType=', this.currentWalletType);

      let result;
      if (this.currentWalletType === 'starkey') {
        const connectedAddress = this.getConnectedAddress();
        if (!connectedAddress) {
          throw new Error('Starkey wallet address not available. Please reconnect your wallet.');
        }
        result = await this.currentWallet.submitTransaction(payload, connectedAddress);
      } else if (this.currentWalletType === 'ribbit') {
        result = await this.currentWallet.submitTransaction(payload);
      } else {
        throw new Error('Unsupported wallet type: ' + this.currentWalletType);
      }

      console.debug('[WalletManager] submitTransaction result ->', result);
      return result;
    } catch (err) {
      console.error('[WalletManager] submitTransaction error ->', err?.message || err);
      throw err;
    }
  }

  isConnected() {
    if (this.currentWalletType === 'ribbit') {
      return this.ribbitHandler.isConnected();
    } else if (this.currentWalletType === 'starkey') {
      return this.currentWallet !== null;
    }
    return false;
  }

  getConnectedAddress() {
    if (this.currentWalletType === 'ribbit') {
      return this.ribbitHandler.getAddress();
    } else if (this.currentWalletType === 'starkey') {
      // Return the stored address directly
      return this.starkeyHandler.lastConnectedAddress || null;
    }
    return null;
  }

  async refreshStarkeyConnection() {
    if (this.currentWalletType === 'starkey') {
      const provider = this.starkeyHandler.getProvider();
      if (provider) {
        try {
          const accounts = await provider.account();
          if (accounts?.length > 0) {
            this.starkeyHandler.provider = provider;
            this.starkeyHandler.lastConnectedAddress = accounts[0];
            return accounts[0];
          }
        } catch (error) {
          // Connection refresh failed
        }
      }
    }
    return null;
  }

  getWalletType() {
    return this.currentWalletType;
  }

  getSigner() {
    return this.getConnectedAddress();
  }

  // Helper method to get wallet-specific info
  getWalletInfo() {
    if (this.currentWalletType === 'ribbit') {
      return this.ribbitHandler.getWalletInfo();
    }
    return null;
  }
}