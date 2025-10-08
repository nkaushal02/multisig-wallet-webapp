// Supra Blockchain API Integration
// Based on multisig_addr Move contract modules

import { SUPRA_CONFIG, getNetworkConfig, getCurrentNetwork, getContractAddresses } from './supraConfig';

// Real Supra RPC Client implementation
class SupraRpcClient {
  constructor(rpcUrl, networkConfig = null) {
    this.rpcUrl = rpcUrl;
    this.networkConfig = networkConfig;
  }

  async submitTransaction(walletSubmitFn, payload) {
    try {
      // Delegate to the wallet connection's universal submit method
      // This method is now injected from useWalletConnection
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
      
      while (attempts < maxAttempts) {
        try {
          const response = await fetch(`${this.rpcUrl}/rpc/v3/transactions/${txHash}`);
          
          if (response.ok) {
            const txData = await response.json();
            
            // Check for immediate success/failure in the response
            if (txData.status === "Success" || txData.vm_status === "Executed successfully") {
              return { success: true, data: txData };
            }
            
            if (txData.status === "Failed" || txData.vm_status === "Execution failed") {
              return { success: false, data: txData };
            }
            
            // Legacy check for success field
            if (txData.success !== undefined) {
              return { success: txData.success, data: txData };
            }
          }
        } catch (e) {
          // Continue polling on error
        }
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        attempts++;
      }
      
      // Assume success if we can't get definitive status
      return { success: true };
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
        explorerUrl = `${this.networkConfig.explorerUrl}/tx/${txHash}`;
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
          console.log('Extracted wallet address from events:', extractedWalletAddress);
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
      
      return { 
        success: waitResult.success, 
        status: waitResult.success ? 'success' : 'failed',
        message: waitResult.success ? 'Transaction confirmed successfully' : 'Transaction failed',
        explorerUrl: explorerUrl,
        data: waitResult.data,
        confirmed: true,
        walletAddress: extractedWalletAddress
      };
      
    } catch (error) {
      let explorerUrl = '';
      if (this.networkConfig && this.networkConfig.explorerUrl) {
        explorerUrl = `${this.networkConfig.explorerUrl}/tx/${txHash}`;
      }
      
      return { 
        success: false, 
        status: 'error',
        error: error.message,
        message: 'Error checking transaction status',
        explorerUrl: explorerUrl,
        confirmed: false 
      };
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

// Helper function to get module addresses for current network
const getModuleAddresses = (networkName = null) => {
  const contracts = getContractAddresses(networkName);
  return {
    MULTISIG_WALLET: `${contracts.MULTISIG_WALLET}::multisig_wallet`,
    MULTISIG_TRANSACTIONS: `${contracts.MULTISIG_TRANSACTIONS}::multisig_transactions`, 
    FEE_MANAGEMENT: `${contracts.FEE_MANAGEMENT}::fee_management`
  };
};

// Transaction status constants
export const TRANSACTION_STATUS = {
  PENDING: 0,
  EXECUTED: 1,
  FAILED: 2,
  CANCELLED: 3
};

// Proposal type constants  
export const PROPOSAL_TYPES = {
  REMOVE_OWNER: 1,
  CHANGE_THRESHOLD: 2,
  ADD_OWNER: 3,
  INCREASE_LIMIT: 4
};

// Error codes
export const ERROR_CODES = {
  E_NOT_OWNER: 1,
  E_INVALID_THRESHOLD: 4,
  E_INSUFFICIENT_CONFIRMATIONS: 6,
  E_INSUFFICIENT_BALANCE: 11,
  E_COOLING_PERIOD_ACTIVE: 15,
  E_TIER_NOT_FOUND: 2
};

// Export constants from config
export const CONSTANTS = SUPRA_CONFIG.CONSTANTS;

class SupraMultiSigAPI {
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
  getModuleAddresses() {
    return getModuleAddresses(this.currentNetwork);
  }

  async createWallet(walletSubmitFn, owners, threshold, transferLimit, seed) {
  this.ensureInitialized();
  try {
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

    // Submit create wallet request to blockchain
    const result = await this.client.submitTransaction(walletSubmitFn, payload);
    
    // Check transaction status immediately for success detection
    const statusResult = await this.checkTransactionStatus(result.hash);
    
    if (statusResult.confirmed && statusResult.success) {
      return { 
        success: true, 
        txHash: result.hash,
        walletAddress: statusResult.walletAddress || result.changes?.[0]?.address
      };
    } else if (statusResult.confirmed && !statusResult.success) {
      return { 
        success: false, 
        error: statusResult.error || statusResult.message || 'Wallet creation failed',
        txHash: result.hash
      };
    } else {
      // If status is not yet confirmed, still return success but caller can check status later
      return { 
        success: true, 
        txHash: result.hash,
        walletAddress: statusResult.walletAddress || result.changes?.[0]?.address
      };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}

  // 2. TRANSACTION FLOW FUNCTIONS

  async submitTransaction(walletSubmitFn, walletAddress, destination, amount, coinType = '0x1::supra_coin::SupraCoin', data = []) {
    this.ensureInitialized();
    try {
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

      // Submit transaction to blockchain
      const result = await this.client.submitTransaction(walletSubmitFn, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { 
          success: true, 
          txHash: result.hash,
          transactionId: result.events?.[0]?.data?.tx_id || statusResult.data?.output?.Move?.events?.find(e => e.data?.tx_id)?.data?.tx_id,
          needsStatusCheck: false // No need for additional status checking
        };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Transaction failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, return with needsStatusCheck flag
        return { 
          success: true, 
          txHash: result.hash,
          transactionId: result.events?.[0]?.data?.tx_id,
          needsStatusCheck: true
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async confirmTransaction(walletSubmitFn, walletAddress, txId) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::confirm_transaction`,
        type_arguments: [],
        arguments: [
          walletAddress,
          txId.toString()
        ]
      };

      const result = await this.client.submitTransaction(walletSubmitFn, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { success: true, txHash: result.hash };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Confirmation failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { success: true, txHash: result.hash };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async revokeConfirmation(owner, walletAddress, txId) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::revoke_confirmation`,
        type_arguments: [],
        arguments: [
          walletAddress,
          txId.toString()
        ]
      };

      const result = await this.client.submitTransaction(owner, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { success: true, txHash: result.hash };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Revoke confirmation failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { success: true, txHash: result.hash };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async executeTransaction(walletSubmitFn, walletAddress, txId, coinType = '0x1::supra_coin::SupraCoin') {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::execute_transaction`,
        type_arguments: [coinType],
        arguments: [
          walletAddress,
          txId.toString()
        ]
      };

      const result = await this.client.submitTransaction(walletSubmitFn, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { success: true, txHash: result.hash };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Transaction execution failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { success: true, txHash: result.hash };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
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

  async proposeAddOwner(proposer, walletAddress, newOwner) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_WALLET}::propose_add_owner`,
        type_arguments: [],
        arguments: [
          walletAddress,
          newOwner
        ]
      };

      const result = await this.client.submitTransaction(proposer, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { 
          success: true, 
          txHash: result.hash,
          proposalId: result.events?.[0]?.data?.proposal_id || statusResult.data?.output?.Move?.events?.find(e => e.data?.proposal_id)?.data?.proposal_id
        };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Add owner proposal failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { 
          success: true, 
          txHash: result.hash,
          proposalId: result.events?.[0]?.data?.proposal_id
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async proposeRemoveOwner(proposer, walletAddress, ownerToRemove) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_WALLET}::propose_remove_owner`,
        type_arguments: [],
        arguments: [
          walletAddress,
          ownerToRemove
        ]
      };

      const result = await this.client.submitTransaction(proposer, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { 
          success: true, 
          txHash: result.hash,
          proposalId: result.events?.[0]?.data?.proposal_id || statusResult.data?.output?.Move?.events?.find(e => e.data?.proposal_id)?.data?.proposal_id
        };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Remove owner proposal failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { 
          success: true, 
          txHash: result.hash,
          proposalId: result.events?.[0]?.data?.proposal_id
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async proposeChangeThreshold(proposer, walletAddress, newThreshold) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_WALLET}::propose_change_threshold`,
        type_arguments: [],
        arguments: [
          walletAddress,
          newThreshold.toString()
        ]
      };

      const result = await this.client.submitTransaction(proposer, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { 
          success: true, 
          txHash: result.hash,
          proposalId: result.events?.[0]?.data?.proposal_id || statusResult.data?.output?.Move?.events?.find(e => e.data?.proposal_id)?.data?.proposal_id
        };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Change threshold proposal failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { 
          success: true, 
          txHash: result.hash,
          proposalId: result.events?.[0]?.data?.proposal_id
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async proposeIncreaseLimit(proposer, walletAddress, newLimit) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_WALLET}::propose_increase_limit`,
        type_arguments: [],
        arguments: [
          walletAddress,
          newLimit.toString()
        ]
      };

      const result = await this.client.submitTransaction(proposer, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { 
          success: true, 
          txHash: result.hash,
          proposalId: result.events?.[0]?.data?.proposal_id || statusResult.data?.output?.Move?.events?.find(e => e.data?.proposal_id)?.data?.proposal_id
        };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Increase limit proposal failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { 
          success: true, 
          txHash: result.hash,
          proposalId: result.events?.[0]?.data?.proposal_id
        };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async voteProposal(voter, walletAddress, proposalId) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_WALLET}::vote_proposal`,
        type_arguments: [],
        arguments: [
          walletAddress,
          proposalId.toString()
        ]
      };

      const result = await this.client.submitTransaction(voter, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { success: true, txHash: result.hash };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Vote proposal failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { success: true, txHash: result.hash };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async executeProposal(executor, walletAddress, proposalId) {
    this.ensureInitialized();
    try {
      const moduleAddresses = this.getModuleAddresses();
      const payload = {
        function: `${moduleAddresses.MULTISIG_WALLET}::execute_proposal`,
        type_arguments: [],
        arguments: [
          walletAddress,
          proposalId.toString()
        ]
      };

      const result = await this.client.submitTransaction(executor, payload);
      
      // Check transaction status immediately for success detection
      const statusResult = await this.checkTransactionStatus(result.hash);
      
      if (statusResult.confirmed && statusResult.success) {
        return { success: true, txHash: result.hash };
      } else if (statusResult.confirmed && !statusResult.success) {
        return { 
          success: false, 
          error: statusResult.error || statusResult.message || 'Proposal execution failed',
          txHash: result.hash
        };
      } else {
        // If status is not yet confirmed, still return success but caller can check status later
        return { success: true, txHash: result.hash };
      }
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
      
      console.log('getThreshold raw API response:', result);
      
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
      
      console.log('getThreshold processed threshold:', threshold);
      
      return { 
        success: true, 
        data: {
          threshold: threshold,
          thresholdText: `${threshold} signatures required`
        }
      };
    } catch (error) {
      console.error('getThreshold error:', error);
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
        const walletInfoObj = result[0];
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
            walletId: parseInt(walletId),
            threshold: parseInt(threshold),
            ownerCount: parseInt(ownerCount),
            transactionCount: parseInt(transactionCount),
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
        function: `${moduleAddresses.MULTISIG_WALLET}::find_my_wallets`,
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
      console.log('getWalletsInfo called with addresses:', walletAddresses);
      const moduleAddresses = this.getModuleAddresses();
      console.log('Using function:', `${moduleAddresses.MULTISIG_WALLET}::get_wallets_info`);
      
      const result = await this.client.view({
        function: `${moduleAddresses.MULTISIG_WALLET}::get_wallets_info`,
        type_arguments: [],
        arguments: [walletAddresses]
      });
      
      console.debug('getWalletsInfo raw result:', result);
      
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
      
      console.debug('Extracted wallet info array:', walletInfoArray);
      
      if (walletInfoArray && Array.isArray(walletInfoArray)) {
        walletsInfo = walletInfoArray.map((walletInfoObj, index) => {
          const walletAddress = walletAddresses[index];
          
          console.debug(`Processing wallet ${index}:`, walletInfoObj);
          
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
      
      console.debug('getWalletsInfo parsed result:', walletsInfo);
      
      return { success: true, data: walletsInfo };
    } catch (error) {
      console.error('getWalletsInfo error:', error);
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
      
      console.debug('getWalletBalance raw result:', result);
      
      let balance = 0;
      
      // Handle response structure: {"result":["500000000"]}
      if (result && result.result && Array.isArray(result.result) && result.result[0] !== undefined) {
        const parsed = parseInt(result.result[0]);
        balance = isNaN(parsed) ? 0 : parsed;
      } else if (result && Array.isArray(result) && result[0] !== undefined && result[0] !== null) {
        const parsed = parseInt(result[0]);
        balance = isNaN(parsed) ? 0 : parsed;
      }
      
      console.debug('getWalletBalance parsed balance:', balance);
      
      return { 
        success: true, 
        data: balance,
        // Also provide formatted version
        formatted: this.formatSupraAmount(balance)
      };
    } catch (error) {
      console.error('getWalletBalance error:', error);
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
      
      console.log('getPendingTransactions raw API response:', result);
      
      // Handle the response structure: { "result": [[ { tx1 }, { tx2 } ]] }
      let transactionsData = null;
      
      if (result && result.result && Array.isArray(result.result)) {
        // Standard response format: { result: [[transactions]] }
        transactionsData = result.result;
      } else if (result && Array.isArray(result)) {
        // Alternative format: [[transactions]]
        transactionsData = result;
      }
      
      console.log('getPendingTransactions processed data:', transactionsData);
      
      return { success: true, data: transactionsData || [] };
    } catch (error) {
      console.error('getPendingTransactions error:', error);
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
      
      console.log('getAllTransactions raw API response:', result);
      
      // Handle the response structure: { "result": [[ { tx1 }, { tx2 } ]] }
      let transactionsData = null;
      
      if (result && result.result && Array.isArray(result.result)) {
        // Standard response format: { result: [[transactions]] }
        transactionsData = result.result;
      } else if (result && Array.isArray(result)) {
        // Alternative format: [[transactions]]
        transactionsData = result;
      }
      
      console.log('getAllTransactions processed data:', transactionsData);
      
      return { success: true, data: transactionsData || [] };
    } catch (error) {
      console.error('getAllTransactions error:', error);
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
      return { success: true, data: result[0] };
    } catch (error) {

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
      
      console.log('getTransferLimitInfo raw API response:', result);
      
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
        
        console.log('getTransferLimitInfo processed data:', parsedData);
        return { success: true, data: parsedData };
      }
      
      return { success: true, data: limitInfoData || {} };
    } catch (error) {
      console.error('getTransferLimitInfo error:', error);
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
    switch (type) {
      case PROPOSAL_TYPES.REMOVE_OWNER: return 'Remove Owner';
      case PROPOSAL_TYPES.CHANGE_THRESHOLD: return 'Change Threshold';
      case PROPOSAL_TYPES.ADD_OWNER: return 'Add Owner';
      case PROPOSAL_TYPES.INCREASE_LIMIT: return 'Increase Limit';
      default: return 'Unknown';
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
    return `${networkConfig.explorerUrl}/tx/${txHash}`;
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
}

// Export singleton instance
export const supraApi = new SupraMultiSigAPI();

// Export commonly used functions for direct access
export const getWalletBalance = (walletAddress, network = null) => supraApi.getWalletBalance(walletAddress);
export const getWalletInfo = (walletAddress, network = null) => supraApi.getWalletInfo(walletAddress);
export const getOwners = (walletAddress, network = null) => supraApi.getOwners(walletAddress);
export const getThreshold = (walletAddress, network = null) => supraApi.getThreshold(walletAddress);
export const formatSupraBalance = (amount) => supraApi.formatSupraBalance(amount);

export default supraApi;