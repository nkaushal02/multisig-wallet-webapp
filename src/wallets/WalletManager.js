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
        console.log('❌ Ribbit not connected:', error.message);
      }

      // Check Starkey connection second
      const starkeyProvider = this.starkeyHandler.getProvider();
      if (starkeyProvider) {
        try {
          const accounts = await starkeyProvider.account();
          if (accounts?.length > 0) {
            // Store the address in the handler for later use
            this.starkeyHandler.lastConnectedAddress = accounts[0];
            starkeyConnection = {
              connected: true,
              address: accounts[0],
              walletType: 'starkey',
            };
          }
        } catch (error) {
          console.log('❌ Starkey not connected:', error.message);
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
  async clearConnections() {
    console.log('🧹 Clearing all cached wallet connections...');
    
    // Clear internal state first
    this.currentWallet = null;
    this.currentWalletType = null;
    
    // Force disconnect both wallet handlers to clear their caches
    const disconnectPromises = [];
    
    try {
      disconnectPromises.push(this.ribbitHandler.disconnect());
    } catch (error) {
      console.log('Note: Ribbit disconnect prep error:', error.message);
    }
    
    try {
      disconnectPromises.push(this.starkeyHandler.disconnect());
    } catch (error) {
      console.log('Note: Starkey disconnect prep error:', error.message);
    }
    
    // Wait for all disconnections to complete
    await Promise.allSettled(disconnectPromises);
    
    // Note: Removed aggressive localStorage clearing to prevent breaking wallet connections
    
    console.log('✅ All wallet connections and cache cleared');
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
    console.log('🔄 Refreshing wallet connections (clearing cache)...');
    await this.clearConnections();
    return await this.initialize();
  }

  async connectWallet(walletType) {
    try {
      console.log(`🔗 Attempting to connect to ${walletType} wallet...`);
      
      // First disconnect any existing connection to ensure clean state
      if (this.currentWallet && this.currentWalletType !== walletType) {
        console.log(`Disconnecting from ${this.currentWalletType} before connecting to ${walletType}`);
        await this.disconnectWallet();
      }
      
      let result;
      
      if (walletType === 'starkey') {
        console.log('⭐ Connecting to Starkey Wallet...');
        result = await this.starkeyHandler.connect();
        this.currentWallet = this.starkeyHandler;
        this.currentWalletType = 'starkey';
        console.log('⭐ Starkey Wallet connected successfully!', result.address);
        
        // Setup account change listener
        this.starkeyHandler.setupAccountChangeListener((newAccounts) => {
          if (newAccounts?.length > 0) {
            // Update the stored address when account changes
            this.starkeyHandler.lastConnectedAddress = newAccounts[0];
            console.log('Starkey account changed:', newAccounts[0]);
          } else {
            this.disconnectWallet();
          }
        });
        
      } else if (walletType === 'ribbit') {
        console.log('🐸 Connecting to Ribbit Wallet...');
        result = await this.ribbitHandler.connect();
        this.currentWallet = this.ribbitHandler;
        this.currentWalletType = 'ribbit';
        console.log('🐸 Ribbit Wallet connected successfully!', result.address);
        
      } else {
        throw new Error('Unsupported wallet type: ' + walletType);
      }

      return {
        success: true,
        address: result.address,
        walletType: this.currentWalletType,
      };
      
    } catch (error) {
      console.error('Wallet connection failed:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  async disconnectWallet() {
    if (!this.currentWallet || !this.currentWalletType) {
      console.log('No wallet connected to disconnect');
      return;
    }
    
    const walletType = this.currentWalletType;
    console.log(`🔌 Disconnecting from ${walletType} wallet...`);
    
    try {
      await this.currentWallet.disconnect();
      console.log(`✅ Successfully disconnected from ${walletType} wallet`);
    } catch (error) {
      console.error(`❌ Error disconnecting from ${walletType} wallet:`, error);
    } finally {
      this.currentWallet = null;
      this.currentWalletType = null;
      console.log('🧹 Cleared wallet state');
    }
  }

  async submitTransaction(payload) {
    if (!this.currentWallet) {
      throw new Error('No wallet connected');
    }

    console.log('🚀 Submitting transaction with wallet type:', this.currentWalletType);

    if (this.currentWalletType === 'starkey') {
      const connectedAddress = this.getConnectedAddress();
      return await this.currentWallet.submitTransaction(payload, connectedAddress);
    } else if (this.currentWalletType === 'ribbit') {
      return await this.currentWallet.submitTransaction(payload);
    } else {
      throw new Error('Unsupported wallet type: ' + this.currentWalletType);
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