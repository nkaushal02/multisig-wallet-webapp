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
      MULTISIG_WALLET: '0x5d1978352cec043ae3e102b70c47fc9b290722baea6d1385db9865a0b41c8d84',
      MULTISIG_TRANSACTIONS: '0x5d1978352cec043ae3e102b70c47fc9b290722baea6d1385db9865a0b41c8d84',
      FEE_MANAGEMENT: '0x5d1978352cec043ae3e102b70c47fc9b290722baea6d1385db9865a0b41c8d84'
    },
    MAINNET: {
      MULTISIG_WALLET: '0x5d1978352cec043ae3e102b70c47fc9b290722baea6d1385db9865a0b41c8d84',
      MULTISIG_TRANSACTIONS: '0x5d1978352cec043ae3e102b70c47fc9b290722baea6d1385db9865a0b41c8d84',
      FEE_MANAGEMENT: '0x5d1978352cec043ae3e102b70c47fc9b290722baea6d1385db9865a0b41c8d84'
    }
  },

  // Transaction settings
  TX_CONFIG: {
    GAS_LIMIT: 10000,
    GAS_PRICE: 100,
    TIMEOUT_MS: 30000, // 30 seconds
    RETRY_ATTEMPTS: 3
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