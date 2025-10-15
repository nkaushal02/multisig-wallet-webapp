// Supra Network Configuration

export const SUPRA_CONFIG = {
  // Network endpoints
  NETWORKS: {
    TESTNET: {
      name: 'Supra Testnet',
      rpcUrl: 'https://rpc-testnet.supra.com',
      chainId: '6', // Starkey expects numeric chain ID
      explorerUrl: 'https://testnet.suprascan.io/tx'
    },
    MAINNET: {
      name: 'Supra Mainnet',
      rpcUrl: 'https://rpc-mainnet.supra.com',
      chainId: '8', // Supra mainnet chain ID
      explorerUrl: 'https://mainnet.suprascan.io/tx'
    },
    LOCAL: {
      name: 'Supra Testnet',
      rpcUrl: 'https://rpc-testnet.supra.com',
      chainId: '6', // Starkey expects numeric chain ID
      explorerUrl: 'https://testnet.suprascan.io/tx'
    }
  },

  // Default network for the application
  DEFAULT_NETWORK: 'TESTNET',

  // Contract addresses per network (update with your deployed contract addresses)
  CONTRACTS: {
    TESTNET: {
      MULTISIG_WALLET: '0x263b2129e584e9b99eff093f71a2b4a53f406c090016f8fd0f6cb1868245d7b2',
      MULTISIG_TRANSACTIONS: '0x263b2129e584e9b99eff093f71a2b4a53f406c090016f8fd0f6cb1868245d7b2',
      FEE_MANAGEMENT: '0x263b2129e584e9b99eff093f71a2b4a53f406c090016f8fd0f6cb1868245d7b2',
      RECURRING_TRANSACTIONS: '0x263b2129e584e9b99eff093f71a2b4a53f406c090016f8fd0f6cb1868245d7b2'
    },
    MAINNET: {
      MULTISIG_WALLET: '0x263b2129e584e9b99eff093f71a2b4a53f406c090016f8fd0f6cb1868245d7b2',
      MULTISIG_TRANSACTIONS: '0x263b2129e584e9b99eff093f71a2b4a53f406c090016f8fd0f6cb1868245d7b2',
      FEE_MANAGEMENT: '0x263b2129e584e9b99eff093f71a2b4a53f406c090016f8fd0f6cb1868245d7b2',
      RECURRING_TRANSACTIONS: '0x263b2129e584e9b99eff093f71a2b4a53f406c090016f8fd0f6cb1868245d7b2'
    }
  },

  // Transaction settings
  TX_CONFIG: {
    GAS_LIMIT: 10000,
    GAS_PRICE: 100,
    TIMEOUT_MS: 30000, // 30 seconds
    RETRY_ATTEMPTS: 3
  },

  // Module configuration - defines the structure of module addresses
  MODULES: {
    MULTISIG_WALLET: {
      name: 'multisig_wallet',
      functions: [
        'create_wallet',
        'get_owners', 
        'get_threshold',
        'get_wallet_info',
        'find_my_wallets_global',
        'get_wallets_info',
        'propose_add_owner',
        'propose_remove_owner', 
        'propose_change_threshold',
        'propose_increase_limit',
        'vote_proposal',
        'execute_proposal',
        'get_proposals',
        'get_pending_proposals',
        'is_in_cooling_period',
        'get_transfer_limit_info',
        'initialize_subscriptions',
        'emergency_pause',
        'propose_unpause',
        'is_walletpaused'
      ]
    },
    MULTISIG_TRANSACTIONS: {
      name: 'multisig_transactions',
      functions: [
        'submit_transaction',
        'confirm_transaction', 
        'execute_transaction',
        'revoke_confirmation',
        'get_transaction',
        'get_pending_transactions_detailed',
        'get_all_transactions_detailed',
        'get_confirmations',
        'get_wallet_balance'
      ]
    },
    FEE_MANAGEMENT: {
      name: 'fee_management',
      functions: [
        'calculate_fee',
        'set_fee_tier'
      ]
    },
    RECURRING_TRANSACTIONS: {
      name: 'recurring_transactions',
      functions: [
        'create_subscription',
        'approve_subscription',
        'execute_payment', 
        'pause_subscription',
        'resume_subscription',
        'cancel_subscription',
        'get_subscription',
        'get_active_subscriptions',
        'get_all_subscriptions',
        'get_price_feed'
      ]
    }
  },

  // Transaction status constants
  TRANSACTION_STATUS: {
    PENDING: 0,
    EXECUTED: 1,
    FAILED: 2,
    CANCELLED: 3
  },

  // Proposal type constants  
  PROPOSAL_TYPES: {
    REMOVE_OWNER: 1,
    CHANGE_THRESHOLD: 2,
    ADD_OWNER: 3,
    INCREASE_LIMIT: 4,
    UNPAUSE: 5
  },

  // Error codes
  ERROR_CODES: {
    E_NOT_OWNER: 1,
    E_INVALID_THRESHOLD: 4,
    E_INSUFFICIENT_CONFIRMATIONS: 6,
    E_INSUFFICIENT_BALANCE: 11,
    E_COOLING_PERIOD_ACTIVE: 15,
    E_TIER_NOT_FOUND: 2
  },

  // Application constants
  CONSTANTS: {
    COOLING_PERIOD: 14400, // 4 hours in seconds
    FEE_BASIS_POINTS: 10000, // 100%
    SUPRA_DECIMALS: 8, // Supra uses 8 decimal places (100,000,000)
    MIN_THRESHOLD: 1,
    MAX_OWNERS: 50
  }
};

// Helper functions
export const getNetworkConfig = (networkName = SUPRA_CONFIG.DEFAULT_NETWORK) => {
  return SUPRA_CONFIG.NETWORKS[networkName] || SUPRA_CONFIG.NETWORKS[SUPRA_CONFIG.DEFAULT_NETWORK];
};

export const getCurrentNetwork = () => {
  // Check localStorage for user's preferred network
  const savedNetwork = localStorage.getItem('supra_network');
  const currentNetwork = savedNetwork || SUPRA_CONFIG.DEFAULT_NETWORK;
  return currentNetwork;
};

export const setCurrentNetwork = (networkName) => {
  if (SUPRA_CONFIG.NETWORKS[networkName]) {
    localStorage.setItem('supra_network', networkName);
    return true;
  }
  return false;
};

export const getExplorerUrl = (txHash, networkName) => {
  const network = getNetworkConfig(networkName);
  return `${network.explorerUrl}/tx/${txHash}`;
};

export const getContractAddresses = (networkName) => {
  const currentNetworkName = networkName || getCurrentNetwork();
  return SUPRA_CONFIG.CONTRACTS[currentNetworkName] || SUPRA_CONFIG.CONTRACTS[SUPRA_CONFIG.DEFAULT_NETWORK];
};

// Helper function to get module addresses for current network
export const getModuleAddresses = (networkName = null) => {
  const contracts = getContractAddresses(networkName);
  const moduleAddresses = {};
  
  // Build module addresses based on the MODULES configuration
  Object.keys(SUPRA_CONFIG.MODULES).forEach(moduleKey => {
    const contractAddress = contracts[moduleKey];
    const moduleName = SUPRA_CONFIG.MODULES[moduleKey].name;
    
    if (contractAddress && moduleName) {
      moduleAddresses[moduleKey] = `${contractAddress}::${moduleName}`;
    }
  });
  
  return moduleAddresses;
};