// Supra Blockchain API Integration
// Based on multisig_addr Move contract modules
// @ts-nocheck - Temporary TypeScript suppression for large API file

import { SUPRA_CONFIG, getNetworkConfig, getCurrentNetwork, getModuleAddresses } from './supraConfig';
import { executeTransaction } from './transactionHandler';
import { ModuleAddresses, WalletInfoResponse } from '../types';

// Real Supra RPC Client implementation
class SupraRpcClient {
  rpcUrl: string;
  networkConfig: any;

  constructor(rpcUrl: string, networkConfig: any = null) {
    this.rpcUrl = rpcUrl;
    this.networkConfig = networkConfig;
  }

  async submitTransaction(walletSubmitFn, payload) {
    try {
      if (typeof walletSubmitFn !== 'function') {
        throw new Error('Wallet submit function not provided. Ensure wallet is connected.');
      }
      
      return await walletSubmitFn(payload);
    } catch (error) {
      throw new Error(`Transaction submission failed: ${error.message}`);
    }
  }

  async waitForTransaction(txHash) {
    try {
      // Poll for transaction status
      let attempts = 0;
      const maxAttempts = 10; // 10 seconds timeout
      let txData = {};
      while (attempts < maxAttempts) {
        try {
          const response = await fetch(`${this.rpcUrl}/rpc/v3/transactions/${txHash}`);
          
          if (response.ok) {
            const txData = await response.json();
            
            // Check for immediate success/failure in the response
            if (txData.status === "Success" || (txData.output && txData.output.Move && txData.output.Move.vm_status === "Executed successfully")) {
              return { success: true, data: txData };
            }

            if (txData.status === "Failed" || (txData.output && txData.output.Move && txData.output.Move.vm_status === "Execution failed")) {
              return { success: false, data: txData };
            }
          }
        } catch (e) {
          // Continue polling on error
        }
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        attempts++;
      }
      
      // Assume success if we can't get definitive status
      const timeoutResult = { success: true, data: txData || null };
      return timeoutResult;
    } catch (error) {
      throw new Error(`Wait for transaction failed: ${error.message}`);
    }
  }

  async checkTransactionStatus(txHash, onStatusUpdate = null) {
    try {
      // Reuse the simpler waitForTransaction logic
      const waitResult = await this.waitForTransaction(txHash);
      
      let explorerUrl = '';
      if (this.networkConfig && this.networkConfig.explorerUrl) {
        explorerUrl = `${this.networkConfig.explorerUrl}/${txHash}`;
      }
      
      // Extract wallet address from events if this is a wallet creation transaction
      let extractedWalletAddress = null;
      if (waitResult.success && waitResult.data && waitResult.data.output && waitResult.data.output.Move && waitResult.data.output.Move.events) {
        const events = waitResult.data.output.Move.events;
        const walletCreatedEvent = events.find(event => 
          event.type && event.type.includes('::multisig_wallet::WalletCreatedEvent')
        );
        
        if (walletCreatedEvent && walletCreatedEvent.data && walletCreatedEvent.data.wallet_address) {
          extractedWalletAddress = walletCreatedEvent.data.wallet_address;
        }
      }
      
      // Call status update callback if provided
      if (onStatusUpdate) {
        onStatusUpdate({
          attempt: 1,
          maxAttempts: 1,
          status: waitResult.success ? 'success' : 'failed',
          message: waitResult.success ? 'Transaction confirmed successfully' : 'Transaction failed',
          explorerUrl: explorerUrl,
          data: waitResult.data,
          final: true
        });
      }
      
      const finalResult = { 
        success: waitResult.success, 
        status: waitResult.success ? 'success' : 'failed',
        message: waitResult.success ? 'Transaction confirmed successfully' : 'Transaction failed',
        explorerUrl: explorerUrl,
        data: waitResult.data,
        confirmed: true,
        walletAddress: extractedWalletAddress
      };
      
      return finalResult;
      
    } catch (error) {
      let explorerUrl = '';
      if (this.networkConfig && this.networkConfig.explorerUrl) {
        explorerUrl = `${this.networkConfig.explorerUrl}/${txHash}`;
      }
      
      const errorResult = { 
        success: false, 
        status: 'error',
        error: error.message,
        message: 'Error checking transaction status',
        explorerUrl: explorerUrl,
        confirmed: false 
      };
      
      return errorResult;
    }
  }

  async view(payload) {
    try {
      const viewPayload = {
        function: payload.function,
        type_arguments: payload.type_arguments || [],
        arguments: payload.arguments || []
      };

      const response = await this.makeRpcCall('/rpc/v3/view', viewPayload);
      return response;
    } catch (error) {
      throw new Error(`View call failed: ${error.message}`);
    }
  }

  // Helper method for making RPC calls with retry logic
  async makeRpcCall(endpoint, payload, retries = 3) {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const response = await fetch(`${this.rpcUrl}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`RPC call failed: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();
        return result;
      } catch (error) {
        if (attempt === retries - 1) {
          throw error;
        }
        
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }
}

// Export constants from config for backward compatibility
export const TRANSACTION_STATUS = SUPRA_CONFIG.TRANSACTION_STATUS;
export const PROPOSAL_TYPES = SUPRA_CONFIG.PROPOSAL_TYPES;
export const ERROR_CODES = SUPRA_CONFIG.ERROR_CODES;
export const CONSTANTS = SUPRA_CONFIG.CONSTANTS;

class SupraMultiSigAPI {
  client: any;
  currentNetwork: any;
  moduleAddresses: any;
  isInitialized: boolean;
  constructor() {
    this.client = null;
    this.isInitialized = false;
    this.currentNetwork = getCurrentNetwork();
  }

  // Initialize Supra client
  async initialize(networkName = null) {
    try {
      const network = networkName || this.currentNetwork;
      const networkConfig = getNetworkConfig(network);
      
      // Use real Supra RPC client for blockchain interactions
      this.client = new SupraRpcClient(networkConfig.rpcUrl, networkConfig);
      this.isInitialized = true;
      this.currentNetwork = network;
      
      return { success: true, network: networkConfig };
    } catch (error) {
      throw new Error(`Failed to initialize Supra client: ${error.message}`);
    }
  }

  // Switch network
  async switchNetwork(networkName) {
    try {
      const result = await this.initialize(networkName);
      if (result.success) {
        this.currentNetwork = networkName;
        // Save to localStorage
        localStorage.setItem('supra_network', networkName);
      }
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get current network info
  getCurrentNetworkInfo() {
    return getNetworkConfig(this.currentNetwork);
  }

  // Helper to ensure client is initialized
  ensureInitialized() {
    if (!this.isInitialized) {
      throw new Error('Supra client not initialized. Call initialize() first.');
    }
  }

  // Get module addresses for current network
  getModuleAddresses(): ModuleAddresses {
    return getModuleAddresses(this.currentNetwork) as ModuleAddresses;
  }

  async createWallet(walletSubmitFn, owners, threshold, transferLimit, seed, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    
    // Pass RAW values - no serialization here
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::create_wallet`,
      type_arguments: [],
      arguments: [
        owners,         // Should be array of strings like ['0x123...', '0x456...']
        threshold,      // Should be number like 2
        transferLimit,  // Should be number like 500000
        seed           // Should be string like 'test' (NOT hex)
      ]
    };

    // Use unified transaction handler
    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    return result;
  }

  // 2. TRANSACTION FLOW FUNCTIONS

  async submitTransaction(walletSubmitFn, walletAddress, destination, amount, coinType = '0x1::supra_coin::SupraCoin', data = [], onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    
    // Ensure data is always an array (vector<u8> in Move)
    const dataArray = Array.isArray(data) ? data : [];
    
    // Pass RAW values - no serialization here
    const payload = {
      function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::submit_transaction`,
      type_arguments: [coinType],
      arguments: [
        walletAddress,  // Should be address string like '0x123...'
        destination,    // Should be address string like '0x456...'
        amount,         // Should be number like 500000 (NOT string)
        dataArray       // Should be array like [] or [1, 2, 3] for vector<u8>
      ]
    };

    // Use unified transaction handler
    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    // Extract transaction ID from events if available
    if (result.success && result.data?.output?.Move?.events) {
      const events = result.data.output.Move.events;
      const txEvent = events.find(e => e.data?.tx_id);
      if (txEvent) {
        result.transactionId = txEvent.data.tx_id;
      }
    }

    return result;
  }

  async confirmTransaction(walletSubmitFn, walletAddress, txId, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::confirm_transaction`,
      type_arguments: [],
      arguments: [
        walletAddress,
        txId.toString()
      ]
    };

    // Use unified transaction handler
    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async revokeConfirmation(walletSubmitFn, walletAddress, txId, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::revoke_confirmation`,
      type_arguments: [],
      arguments: [
        walletAddress,
        txId.toString()
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async executeMultisigTransaction(walletSubmitFn, walletAddress, txId, coinType = '0x1::supra_coin::SupraCoin', onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::execute_transaction`,
      type_arguments: [coinType],
      arguments: [
        walletAddress,
        txId.toString()
      ]
    };

    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    // If execution was successful, add the transaction hash for SupraScan linking
    if (result.success && result.transactionHash) {
      result.supraScanUrl = this.getTransactionExplorerUrl(result.transactionHash);
    }

    return result;
  }

  // Transaction Status Checking
  async checkTransactionStatus(txHash, onStatusUpdate = null) {
    this.ensureInitialized();
    try {
      // Delegate to the RPC client's checkTransactionStatus method
      return await this.client.checkTransactionStatus(txHash, onStatusUpdate);
    } catch (error) {
      return { 
        success: false, 
        error: error.message,
        confirmed: false 
      };
    }
  }

  // 3. GOVERNANCE FUNCTIONS

  async proposeAddOwner(walletSubmitFn, walletAddress, newOwner, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::propose_add_owner`,
      type_arguments: [],
      arguments: [
        walletAddress,
        newOwner
      ]
    };

    // Use unified transaction handler
    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    // Extract proposal ID from transaction data if available
    if (result.success && result.data?.output?.Move?.events) {
      const events = result.data.output.Move.events;
      const proposalEvent = events.find(e => e.data?.proposal_id);
      if (proposalEvent) {
        result.proposalId = proposalEvent.data.proposal_id;
      }
    }

    return result;
  }

  async proposeRemoveOwner(walletSubmitFn, walletAddress, ownerToRemove, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::propose_remove_owner`,
      type_arguments: [],
      arguments: [
        walletAddress,
        ownerToRemove
      ]
    };

    // Use unified transaction handler
    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    // Extract proposal ID from transaction data if available
    if (result.success && result.data?.output?.Move?.events) {
      const events = result.data.output.Move.events;
      const proposalEvent = events.find(e => e.data?.proposal_id);
      if (proposalEvent) {
        result.proposalId = proposalEvent.data.proposal_id;
      }
    }

    return result;
  }

  async proposeChangeThreshold(walletSubmitFn, walletAddress, newThreshold, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::propose_change_threshold`,
      type_arguments: [],
      arguments: [
        walletAddress,
        newThreshold.toString()
      ]
    };

    // Use unified transaction handler
    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    // Extract proposal ID from transaction data if available
    if (result.success && result.data?.output?.Move?.events) {
      const events = result.data.output.Move.events;
      const proposalEvent = events.find(e => e.data?.proposal_id);
      if (proposalEvent) {
        result.proposalId = proposalEvent.data.proposal_id;
      }
    }

    return result;
  }

  async proposeIncreaseLimit(walletSubmitFn, walletAddress, newLimit, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::propose_increase_limit`,
      type_arguments: [],
      arguments: [
        walletAddress,
        newLimit.toString()
      ]
    };

    // Use unified transaction handler
    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    // Extract proposal ID from transaction data if available
    if (result.success && result.data?.output?.Move?.events) {
      const events = result.data.output.Move.events;
      const proposalEvent = events.find(e => e.data?.proposal_id);
      if (proposalEvent) {
        result.proposalId = proposalEvent.data.proposal_id;
      }
    }

    return result;
  }

  async voteProposal(walletSubmitFn, walletAddress, proposalId, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::vote_proposal`,
      type_arguments: [],
      arguments: [
        walletAddress,
        proposalId.toString()
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async executeProposal(walletSubmitFn, walletAddress, proposalId, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::execute_proposal`,
      type_arguments: [],
      arguments: [
        walletAddress,
        proposalId.toString()
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  // EMERGENCY FUNCTIONS

  async emergencyPause(walletSubmitFn, walletAddress, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::emergency_pause`,
      type_arguments: [],
      arguments: [
        walletAddress
      ]
    };

    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    return result;
  }

  async proposeUnpause(walletSubmitFn, walletAddress, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::propose_unpause`,
      type_arguments: [],
      arguments: [
        walletAddress
      ]
    };

    // Use unified transaction handler
    const result = await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });

    // Extract proposal ID from transaction data if available
    if (result.success && result.data?.output?.Move?.events) {
      const events = result.data.output.Move.events;
      const proposalEvent = events.find(e => e.data?.proposal_id);
      if (proposalEvent) {
        result.proposalId = proposalEvent.data.proposal_id;
      }
    }

    return result;
  }

  async isPaused(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::is_wallet_paused`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      // Parse boolean response
      let paused = false;
      
      if (result && result.result && Array.isArray(result.result) && result.result[0] !== undefined) {
        // Standard response format: { result: [true] }
        paused = result.result[0] === true || result.result[0] === 'true';
      } else if (result && Array.isArray(result) && result[0] !== undefined) {
        // Alternative format: [true]
        paused = result[0] === true || result[0] === 'true';
      } else if (result !== undefined && result !== null) {
        // Direct value format
        paused = result === true || result === 'true';
      }
      
      return { 
        success: true, 
        data: {
          paused: paused,
          status: paused ? 'Paused' : 'Active'
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // 4. VIEW FUNCTIONS

  async getOwners(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::get_owners`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      // Parse vector<address> response - List of owner addresses
      // Expected format: result = [["0x...", "0x..."]] where result[0] is the owners array
      let ownerAddresses = [];
      
      if (result && Array.isArray(result) && result.length > 0) {
        if (Array.isArray(result[0])) {
          // Standard case: result[0] contains the array of owners
          // API response: {"result": [["0x...", "0x..."]]}
          ownerAddresses = result[0];
        } else {
          // Fallback: result is directly the array of owners
          // API response: {"result": ["0x...", "0x..."]}
          ownerAddresses = result;
        }
      } else if (result && result.result && Array.isArray(result.result) && result.result.length > 0) {
        if (Array.isArray(result.result[0])) {
          // Alternative format: result.result[0] contains the owners
          ownerAddresses = result.result[0];
        } else {
          // Alternative format: result.result is directly the array
          ownerAddresses = result.result;
        }
      }
      
      // Ensure we have a valid array
      if (!Array.isArray(ownerAddresses)) {
        ownerAddresses = [];
      }
      
      return { 
        success: true, 
        data: {
          owners: ownerAddresses,
          ownerCount: ownerAddresses.length
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getThreshold(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::get_threshold`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      // Parse u64 response - Required signatures threshold
      let threshold = 1; // Default to 1 instead of 0
      
      // Handle different response structures
      if (result && result.result && Array.isArray(result.result) && result.result[0] !== undefined && result.result[0] !== null) {
        // Standard response format: { result: ["2"] }
        const parsed = parseInt(result.result[0]);
        threshold = isNaN(parsed) ? 1 : parsed;
      } else if (result && Array.isArray(result) && result[0] !== undefined && result[0] !== null) {
        // Alternative format: ["2"]
        const parsed = parseInt(result[0]);
        threshold = isNaN(parsed) ? 1 : parsed;
      } else if (result !== undefined && result !== null) {
        // Direct value format
        const parsed = parseInt(result);
        threshold = isNaN(parsed) ? 1 : parsed;
      }
      
      return { 
        success: true, 
        data: {
          threshold: threshold,
          thresholdText: `${threshold} signatures required`
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getWalletInfo(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::get_wallet_info`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      // Parse the tuple response: (u64, u64, u64, u64, u64, u64, u64)
      // wallet_id, threshold, owner_count, transaction_count, transfer_limit, limit_increase_at, cooling_period_end
      if (result && result[0] && Array.isArray(result[0])) {
        // Handle response as object keys (not tuple array)
        const walletInfoObj = result[0] as any as WalletInfoResponse;
        const walletId = walletInfoObj.wallet_id;
        const threshold = walletInfoObj.threshold;
        const ownerCount = walletInfoObj.owner_count;
        const transactionCount = walletInfoObj.transaction_count;
        const transferLimit = walletInfoObj.transfer_limit;
        const limitIncreaseAt = walletInfoObj.limit_increase_at;
        const coolingPeriodEnd = walletInfoObj.cooling_period_end;
        
        return { 
          success: true, 
          data: {
            walletId: typeof walletId === 'string' ? parseInt(walletId) : walletId,
            threshold: typeof threshold === 'string' ? parseInt(threshold) : threshold,
            ownerCount: typeof ownerCount === 'string' ? parseInt(ownerCount) : ownerCount,
            transactionCount: typeof transactionCount === 'string' ? parseInt(transactionCount) : transactionCount,
            transferLimit: parseInt(transferLimit),
            limitIncreaseAt: parseInt(limitIncreaseAt),
            coolingPeriodEnd: parseInt(coolingPeriodEnd),
            // Additional computed fields for convenience
            isInCoolingPeriod: parseInt(coolingPeriodEnd) > Math.floor(Date.now() / 1000),
            transferLimitFormatted: this.formatSupraAmount(parseInt(transferLimit))
          }
        };
      }
      
      return { success: true, data: result[0] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async findMyWallets(ownerAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::find_my_wallets_global`,
        type_arguments: [],
        arguments: [ownerAddress]
      });
      
      let walletAddresses = [];
      if (result && result.result && Array.isArray(result.result)) {
        // Handle nested array structure: {"result": [["0x..."]]}
        if (result.result.length > 0 && Array.isArray(result.result[0])) {
          walletAddresses = result.result[0];
        } else {
          walletAddresses = result.result;
        }
      } else if (result && Array.isArray(result)) {
        walletAddresses = result;
      } else if (result && result[0] && Array.isArray(result[0])) {
        walletAddresses = result[0];
      }
      
      return { success: true, data: walletAddresses };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getWalletsInfo(walletAddresses) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::get_wallets_info`,
        type_arguments: [],
        arguments: [walletAddresses]
      });
      
      // Parse the response which is an array of wallet info objects
      let walletsInfo = [];
      let walletInfoArray = null;
      
      // Handle different response structures
      if (result && result.result && Array.isArray(result.result) && result.result[0] && Array.isArray(result.result[0])) {
        // Structure: { result: [[{wallet1}, {wallet2}]] }
        walletInfoArray = result.result[0];
      } else if (result && Array.isArray(result) && result[0] && Array.isArray(result[0])) {
        // Structure: [[{wallet1}, {wallet2}]]
        walletInfoArray = result[0];
      } else if (result && result.result && Array.isArray(result.result)) {
        // Structure: { result: [{wallet1}, {wallet2}] }
        walletInfoArray = result.result;
      } else if (result && Array.isArray(result)) {
        // Structure: [{wallet1}, {wallet2}]
        walletInfoArray = result;
      }
      
      if (walletInfoArray && Array.isArray(walletInfoArray)) {
        walletsInfo = walletInfoArray.map((walletInfoObj, index) => {
          const walletAddress = walletAddresses[index];
          
          return {
            address: walletAddress,
            walletId: parseInt(walletInfoObj.wallet_id || 0),
            threshold: parseInt(walletInfoObj.threshold || 1),
            ownerCount: parseInt(walletInfoObj.owner_count || 0),
            transactionCount: parseInt(walletInfoObj.transaction_count || 0),
            transferLimit: parseInt(walletInfoObj.transfer_limit || 0),
            defaultTransferLimit: parseInt(walletInfoObj.default_transfer_limit || 0),
            limitIncreaseAt: parseInt(walletInfoObj.limit_increase_at || 0),
            limitRevertAt: parseInt(walletInfoObj.limit_revert_at || 0),
            coolingPeriodEnd: parseInt(walletInfoObj.cooling_period_end || 0),
            // Additional computed fields for convenience
            isInCoolingPeriod: parseInt(walletInfoObj.cooling_period_end || 0) > Math.floor(Date.now() / 1000),
            transferLimitFormatted: this.formatSupraAmount(parseInt(walletInfoObj.transfer_limit || 0)),
            defaultTransferLimitFormatted: this.formatSupraAmount(parseInt(walletInfoObj.default_transfer_limit || 0))
          };
        });
      }
      
      return { success: true, data: walletsInfo };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getWalletBalance(walletAddress, coinType = '0x1::supra_coin::SupraCoin') {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::get_wallet_balance`,
        type_arguments: [coinType],
        arguments: [walletAddress]
      });
      
      let balance = 0;
      
      // Handle response structure: {"result":["500000000"]}
      if (result && result.result && Array.isArray(result.result) && result.result[0] !== undefined) {
        const parsed = parseInt(result.result[0]);
        balance = isNaN(parsed) ? 0 : parsed;
      } else if (result && Array.isArray(result) && result[0] !== undefined && result[0] !== null) {
        const parsed = parseInt(result[0]);
        balance = isNaN(parsed) ? 0 : parsed;
      }
      
      return { 
        success: true, 
        data: balance,
        // Also provide formatted version
        formatted: this.formatSupraAmount(balance)
      };
    } catch (error) {
  // console.error('getWalletBalance error:', error);
      return { success: false, error: error.message };
    }
  }

  async getTransaction(walletAddress, txId) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::get_transaction`,
        type_arguments: [],
        arguments: [walletAddress, txId.toString()]
      });
      return { success: true, data: result[0] };
    } catch (error) {

      return { success: false, error: error.message };
    }
  }

  async getPendingTransactions(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::get_pending_transactions_detailed`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      // Handle the response structure: { "result": [[ { tx1 }, { tx2 } ]] }
      let transactionsData = null;
      
      if (result && result.result && Array.isArray(result.result)) {
        // Standard response format: { result: [[transactions]] }
        transactionsData = result.result;
      } else if (result && Array.isArray(result)) {
        // Alternative format: [[transactions]]
        transactionsData = result;
      }
      
      return { success: true, data: transactionsData || [] };
    } catch (error) {
  // console.error('getPendingTransactions error:', error);
      return { success: false, error: error.message };
    }
  }

  async getAllTransactions(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::get_all_transactions_detailed`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      let transactionsData = null;
      
      if (result && result.result && Array.isArray(result.result)) {
        // Standard response format: { result: [[transactions]] }
        transactionsData = result.result;
      } else if (result && Array.isArray(result)) {
        // Alternative format: [[transactions]]
        transactionsData = result;
      }
      
      return { success: true, data: transactionsData || [] };
    } catch (error) {
  // console.error('getAllTransactions error:', error);
      return { success: false, error: error.message };
    }
  }

  async getAllTransactionsPaginated(walletAddress, page = 0, pageSize = 10) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::get_all_transactions_paginated`,
        type_arguments: [],
        arguments: [
          walletAddress,
          page.toString(),
          pageSize.toString()
        ]
      });
      
      let paginatedData = null;
      
      if (result && result.result && Array.isArray(result.result)) {
        // Standard response format: { result: [pagination_object] }
        paginatedData = result.result[0];
      } else if (result && Array.isArray(result)) {
        // Alternative format: [pagination_object]
        paginatedData = result[0];
      }
      
      // Parse the paginated response structure
      if (paginatedData) {
        return { 
          success: true, 
          data: {
            transactions: paginatedData.transactions || [],
            hasNextPage: paginatedData.has_next_page === true || paginatedData.has_next_page === "true",
            page: parseInt(paginatedData.page || 0),
            pageSize: parseInt(paginatedData.page_size || pageSize),
            totalCount: parseInt(paginatedData.total_count || 0)
          }
        };
      }
      
      return { success: true, data: { transactions: [], hasNextPage: false, page: 0, pageSize, totalCount: 0 } };
    } catch (error) {
  // console.error('getAllTransactionsPaginated error:', error);
      return { success: false, error: error.message };
    }
  }

  async getConfirmations(walletAddress, txId) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::get_confirmations`,
        type_arguments: [],
        arguments: [walletAddress, txId.toString()]
      });
      return { success: true, data: result[0] };
    } catch (error) {

      return { success: false, error: error.message };
    }
  }

  async getProposals(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::get_proposals`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      return { success: true, data: result[0] };
    } catch (error) {

      return { success: false, error: error.message };
    }
  }

  async getPendingProposals(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::get_pending_proposals`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      // Handle the response structure: { "result": [[ { proposal1 }, { proposal2 } ]] }
      let proposalsData = [];
      
      if (result && result.result && Array.isArray(result.result)) {
        // Standard response format: { result: [[proposals]] }
        if (result.result.length > 0 && Array.isArray(result.result[0])) {
          proposalsData = result.result[0]; // Extract the inner array
        } else {
          proposalsData = result.result; // Direct array
        }
      } else if (result && Array.isArray(result)) {
        // Alternative format: [[proposals]] or [proposals]
        if (result.length > 0 && Array.isArray(result[0])) {
          proposalsData = result[0]; // Extract the inner array
        } else {
          proposalsData = result; // Direct array
        }
      }
      
      return { success: true, data: proposalsData || [] };
    } catch (error) {
  // console.error('getPendingProposals error:', error);
      return { success: false, error: error.message };
    }
  }

  async isInCoolingPeriod(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::is_in_cooling_period`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      return { success: true, data: result[0] };
    } catch (error) {

      return { success: false, error: error.message };
    }
  }

  async getTransferLimitInfo(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::get_transfer_limit_info`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      // Handle the response structure: { "result": [{ limit_info }] }
      let limitInfoData = null;
      
      if (result && result.result && Array.isArray(result.result) && result.result[0]) {
        // Standard response format: { result: [{ limit_info }] }
        limitInfoData = result.result[0];
      } else if (result && Array.isArray(result) && result[0]) {
        // Alternative format: [{ limit_info }]
        limitInfoData = result[0];
      }
      
      // Parse and format the limit info data
      if (limitInfoData) {
        const parsedData = {
          transferLimit: parseInt(limitInfoData.transfer_limit || 0),
          defaultTransferLimit: parseInt(limitInfoData.default_transfer_limit || 0),
          limitIncreaseAt: parseInt(limitInfoData.limit_increase_at || 0),
          limitRevertAt: parseInt(limitInfoData.limit_revert_at || 0),
          coolingPeriodEnd: parseInt(limitInfoData.cooling_period_end || 0),
          isCooling: limitInfoData.is_cooling === true,
          // Additional computed fields for convenience
          isInCoolingPeriod: parseInt(limitInfoData.cooling_period_end || 0) > Math.floor(Date.now() / 1000),
          transferLimitFormatted: this.formatSupraAmount(parseInt(limitInfoData.transfer_limit || 0)),
          defaultTransferLimitFormatted: this.formatSupraAmount(parseInt(limitInfoData.default_transfer_limit || 0))
        };
        
        return { success: true, data: parsedData };
      }
      
      return { success: true, data: limitInfoData || {} };
    } catch (error) {
  // console.error('getTransferLimitInfo error:', error);
      return { success: false, error: error.message };
    }
  }

  // 5. FEE MANAGEMENT (Admin functions)

  async calculateFee(adminAddr, walletAddress, transactionAmount) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.FEE_MANAGEMENT}::calculate_fee`,
        type_arguments: [],
        arguments: [adminAddr, walletAddress, transactionAmount.toString()]
      });
      return { success: true, data: parseInt(result[0]) };
    } catch (error) {

      return { success: false, error: error.message };
    }
  }

  // Utility functions
  formatSupraAmount(amount) {
    // Handle invalid input
    if (amount === undefined || amount === null || isNaN(amount)) {
      return '0.000000 Supra';
    }
    
    const numericAmount = Number(amount);
    const formattedAmount = (numericAmount / Math.pow(10, CONSTANTS.SUPRA_DECIMALS)).toFixed(6);
    return `${formattedAmount} Supra`;
  }

  formatSupraBalance(amount) {
    // Handle invalid input
    if (amount === undefined || amount === null || isNaN(amount)) {
      return '0.000000 Supra';
    }
    
    // Use consistent decimal places with formatSupraAmount
    const numericAmount = Number(amount);
    const formattedAmount = (numericAmount / Math.pow(10, CONSTANTS.SUPRA_DECIMALS)).toFixed(6);
    return `${formattedAmount} Supra`;
  }

  parseSupraAmount(amount) {
    return Math.floor(amount * Math.pow(10, CONSTANTS.SUPRA_DECIMALS));
  }

  getStatusText(status) {
    switch (status) {
      case TRANSACTION_STATUS.PENDING: return 'Pending';
      case TRANSACTION_STATUS.EXECUTED: return 'Executed';
      case TRANSACTION_STATUS.FAILED: return 'Failed';
      case TRANSACTION_STATUS.CANCELLED: return 'Cancelled';
      default: return 'Unknown';
    }
  }

  getProposalTypeText(type) {
    // Convert to number to handle both string and number inputs
    const numericType = parseInt(type);
    
    switch (numericType) {
      case PROPOSAL_TYPES.REMOVE_OWNER: return 'Remove Owner';
      case PROPOSAL_TYPES.CHANGE_THRESHOLD: return 'Change Threshold';
      case PROPOSAL_TYPES.ADD_OWNER: return 'Add Owner';
      case PROPOSAL_TYPES.INCREASE_LIMIT: return 'Increase Limit';
      case PROPOSAL_TYPES.UNPAUSE: return 'Unpause Wallet';
      default: return `Unknown (${type})`;
    }
  }

  // Format transaction hash for display
  formatTxHash(hash, length = 20) {
    if (!hash) return '';
    return hash.length > length ? `${hash.slice(0, length)}...` : hash;
  }

  // Get explorer URL for transaction
  getExplorerUrl(txHash) {
    const networkConfig = this.getCurrentNetworkInfo();
    return `${networkConfig.explorerUrl}/${txHash}`;
  }

  // Get transaction explorer URL with proper network-based routing
  getTransactionExplorerUrl(txHash) {
    const networkConfig = this.getCurrentNetworkInfo();
    return `${networkConfig.explorerUrl}/${txHash}`;
  }

  // Get network-specific search URL for SupraScan
  getSupraScanSearchUrl(query) {
    const networkConfig = this.getCurrentNetworkInfo();
    const baseUrl = networkConfig.explorerUrl;
    return `${baseUrl}/search?q=${encodeURIComponent(query)}`;
  }

  // Get explorer URL for address
  getAddressExplorerUrl(address) {
    const networkConfig = this.getCurrentNetworkInfo();
    return `${networkConfig.explorerUrl}/address/${address}`;
  }

  // Format address for display
  formatAddress(address, length = 10) {
    if (!address) return '';
    return address.length > length ? `${address.slice(0, length)}...${address.slice(-4)}` : address;
  }

  // Get Supra name for address (always uses mainnet)
  async getSupraName(address) {
    try {
      // Always use mainnet for Supra name resolution
      const mainnetRpcUrl = 'https://rpc-mainnet.supra.com';
      
      const payload = {
        function: "0x41aa7e05da1d6f014a59247d06c1832fc4437964b8d21e1f8df7a464f06ea920::router::get_primary_name",
        type_arguments: [],
        arguments: [address]
      };

      const response = await fetch(`${mainnetRpcUrl}/rpc/v1/view`, {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch Supra name: ${response.status}`);
      }

      const result = await response.json();
      
      // Parse the response format: { "result": [ { "vec": [] }, { "vec": ["name"] } ] }
      if (result && result.result && Array.isArray(result.result) && result.result.length >= 2) {
        const nameVec = result.result[1];
        if (nameVec && nameVec.vec && Array.isArray(nameVec.vec) && nameVec.vec.length > 0) {
          return `${nameVec.vec[0]}.supra`;
        }
      }
      
      return null; // No name found
    } catch (error) {
  // console.error('Error fetching Supra name:', error);
      return null;
    }
  }

  // Get Supra names for multiple addresses
  async getSupraNames(addresses) {
    try {
      const namePromises = addresses.map(address => this.getSupraName(address));
      const names = await Promise.all(namePromises);
      
      // Return a map of address -> name
      const nameMap = {};
      addresses.forEach((address, index) => {
        nameMap[address] = names[index];
      });
      
      return nameMap;
    } catch (error) {
  // console.error('Error fetching multiple Supra names:', error);
      return {};
    }
  }

  // Utility functions for backward compatibility
  extractThreshold(thresholdResponse) {
    if (!thresholdResponse || !thresholdResponse.success) return 1;
    if (typeof thresholdResponse.data === 'number') return thresholdResponse.data;
    if (thresholdResponse.data && typeof thresholdResponse.data.threshold === 'number') return thresholdResponse.data.threshold;
    return 1;
  }

  extractOwners(ownersResponse) {
    if (!ownersResponse || !ownersResponse.success) return ['Unknown'];
    if (Array.isArray(ownersResponse.data)) return ownersResponse.data;
    if (ownersResponse.data && Array.isArray(ownersResponse.data.owners)) return ownersResponse.data.owners;
    return ['Unknown'];
  }

  extractWalletInfo(walletInfoResponse) {
    if (!walletInfoResponse || !walletInfoResponse.success) return null;
    return walletInfoResponse.data;
  }

  // 6. SUBSCRIPTION FUNCTIONS

  async initializeSubscriptions(walletSubmitFn, walletAddress, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.MULTISIG_WALLET}::initialize_subscriptions`,
      type_arguments: [],
      arguments: [walletAddress]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async createSubscription(walletSubmitFn, walletAddress, recipient, amount, intervalSeconds, maxPayments, description, priceSettings, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.RECURRING_TRANSACTIONS}::create_subscription`,
      type_arguments: ['0x1::supra_coin::SupraCoin'],
      arguments: [
        walletAddress,
        recipient,
        amount.toString(),
        intervalSeconds.toString(),
        maxPayments.toString(),
        description,
        priceSettings.condition !== 0, // enable_price_condition (bool)
        priceSettings.condition.toString(), // price_condition_type (u8)
        (priceSettings.condition === 3 ? priceSettings.minThreshold : priceSettings.threshold)?.toString() || '0', // price_threshold_min (u64)
        (priceSettings.condition === 3 ? priceSettings.maxThreshold : priceSettings.threshold)?.toString() || '0', // price_threshold_max (u64)  
        priceSettings.tolerance?.toString() || '0' // price_tolerance_percent (u64)
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async approveSubscription(walletSubmitFn, walletAddress, subscriptionId, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.RECURRING_TRANSACTIONS}::approve_subscription`,
      type_arguments: [],
      arguments: [
        walletAddress,
        subscriptionId.toString()
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async executePayment(walletSubmitFn, walletAddress, subscriptionId, onProgressUpdate = null) {
    this.ensureInitialized();

  // Fetch current price from getPriceFeed (pass walletAddress as first arg)
  const priceFeedResult = await this.getPriceFeed(walletAddress, '0x1::supra_coin::SupraCoin');
    if (!priceFeedResult.success) {
      throw new Error('Failed to fetch current price for execute_payment');
    }
    const currentPrice = priceFeedResult.data.price;

    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.RECURRING_TRANSACTIONS}::execute_payment`,
      type_arguments: ['0x1::supra_coin::SupraCoin'],
      arguments: [
        walletAddress,
        subscriptionId.toString(),
        currentPrice.toString()
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async pauseSubscription(walletSubmitFn, walletAddress, subscriptionId, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.RECURRING_TRANSACTIONS}::pause_subscription`,
      type_arguments: [],
      arguments: [
        walletAddress,
        subscriptionId.toString()
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async resumeSubscription(walletSubmitFn, walletAddress, subscriptionId, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.RECURRING_TRANSACTIONS}::resume_subscription`,
      type_arguments: [],
      arguments: [
        walletAddress,
        subscriptionId.toString()
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async cancelSubscription(walletSubmitFn, walletAddress, subscriptionId, onProgressUpdate = null) {
    this.ensureInitialized();
    
    const moduleAddresses = this.getModuleAddresses();
    const payload = {
      function: `${moduleAddresses.RECURRING_TRANSACTIONS}::cancel_subscription`,
      type_arguments: [],
      arguments: [
        walletAddress,
        subscriptionId.toString()
      ]
    };

    return await executeTransaction({
      walletSubmitFn,
      payload,
      onProgressUpdate,
      rpcClient: this.client
    });
  }

  async getSubscription(walletAddress, subscriptionId) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.RECURRING_TRANSACTIONS}::get_subscription`,
        type_arguments: [],
        arguments: [walletAddress, subscriptionId.toString()]
      });
      
      return { success: true, data: result && result.result ? result.result[0] : result[0] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getActiveSubscriptions(walletAddress) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.RECURRING_TRANSACTIONS}::get_active_subscriptions`,
        type_arguments: [],
        arguments: [walletAddress]
      });
      
      // Handle the response structure similar to proposals
      let subscriptionsData = null;
      
      if (result && result.result && Array.isArray(result.result)) {
        subscriptionsData = result.result;
      } else if (result && Array.isArray(result)) {
        subscriptionsData = result;
      }
      
      return { success: true, data: subscriptionsData || [] };
    } catch (error) {
  // console.error('getActiveSubscriptions error:', error);
      return { success: false, error: error.message };
    }
  }

  async getAllSubscriptions(walletAddress, offset = 0, limit = 50) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.RECURRING_TRANSACTIONS}::get_all_subscriptions`,
        type_arguments: [],
        arguments: [walletAddress, `${offset}`, `${limit}`]
      });
      
      // Handle the response structure similar to proposals and transactions
      let subscriptionsData = null;
      
      if (result && result.result && Array.isArray(result.result)) {
        // Standard response format: { result: [[subscriptions]] }
        subscriptionsData = result.result;
      } else if (result && Array.isArray(result)) {
        // Alternative format: [[subscriptions]]
        subscriptionsData = result;
      }
      return { success: true, data: subscriptionsData || [] };
    } catch (error) {
  // console.error('getAllSubscriptions error:', error);
      return { success: false, error: error.message };
    }
  }

  async getPriceFeed(walletAddress, coinType = '0x1::supra_coin::SupraCoin') {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const result = await this.client.view({
        function: `${moduleAddresses.RECURRING_TRANSACTIONS}::get_price_feed`,
        type_arguments: [],
        arguments: [walletAddress, coinType]
      });
      
      // Parse price feed response: [{ price_usd, last_update }]
      let priceData = { price: 0, timestamp: 0 };
      if (result && result.result && Array.isArray(result.result) && result.result.length > 0 && typeof result.result[0] === 'object') {
        priceData = {
          price: parseInt(result.result[0].price_usd || 0),
          timestamp: parseInt(result.result[0].last_update || 0)
        };
      } else if (result && Array.isArray(result) && result.length > 0 && typeof result[0] === 'object') {
        priceData = {
          price: parseInt(result[0].price_usd || 0),
          timestamp: parseInt(result[0].last_update || 0)
        };
      }
      return { success: true, data: priceData };
    } catch (error) {
  // console.error('getPriceFeed error:', error);
      return { success: false, error: error.message };
    }
  }

  // Subscription utility functions
  getSubscriptionStatusText(status) {
    switch (parseInt(status)) {
      case 0: return 'Active';
      case 1: return 'Paused';
      case 2: return 'Cancelled';
      default: return 'Unknown';
    }
  }

  getPriceConditionText(condition) {
    switch (parseInt(condition)) {
      case 0: return 'None';
      case 1: return 'Above';
      case 2: return 'Below';
      case 3: return 'Range';
      default: return 'Unknown';
    }
  }

  formatPriceWithDecimals(price, decimals = 6) {
    return (parseFloat(price) / Math.pow(10, decimals)).toFixed(decimals);
  }

  parsePriceToDecimals(price, decimals = 6) {
    return Math.floor(parseFloat(price) * Math.pow(10, decimals));
  }
}

// Export singleton instance
export const supraApi = new SupraMultiSigAPI();

// Export commonly used functions for direct access
export const getWalletBalance = (walletAddress, network = null) => supraApi.getWalletBalance(walletAddress);
export const getWalletInfo = (walletAddress, network = null) => supraApi.getWalletInfo(walletAddress);
export const getOwners = (walletAddress, network = null) => supraApi.getOwners(walletAddress);
export const getThreshold = (walletAddress, network = null) => supraApi.getThreshold(walletAddress);
export const getAllTransactionsPaginated = (walletAddress, page = 0, pageSize = 10) => supraApi.getAllTransactionsPaginated(walletAddress, page, pageSize);
export const formatSupraBalance = (amount) => supraApi.formatSupraBalance(amount);
export const getTransactionExplorerUrl = (txHash) => supraApi.getTransactionExplorerUrl(txHash);
export const getSupraScanSearchUrl = (query) => supraApi.getSupraScanSearchUrl(query);

export default supraApi;