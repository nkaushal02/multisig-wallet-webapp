import { useQuery, useQueries } from '@tanstack/react-query';
import { QueryKeys } from '../config/queryClient';
import { getPollingConfig } from '../config/pollingConfig';
import { 
  getWalletBalance, 
  getWalletInfo, 
  getOwners, 
  getThreshold,
  formatSupraBalance 
} from '../utils/supraApi';
import { convertSupraToUSD } from '../utils/supraOracle';

/**
 * Global polling hook for wallet balance with configurable intervals
 * @param {string} walletAddress - Wallet address to query
 * @param {string} network - Network (testnet/mainnet)
 * @param {object} options - Override options for polling
 */
export const usePollingBalance = (walletAddress, network, options = {}) => {
  const config = getPollingConfig('WALLET_BALANCE', options);
  
  return useQuery({
    queryKey: QueryKeys.walletBalance(walletAddress, network),
    queryFn: async () => {
      if (!walletAddress) return null;
      
      const balanceResult = await getWalletBalance(walletAddress, network);
      
      // Handle API response structure
      if (!balanceResult.success) {
        throw new Error(balanceResult.error || 'Failed to fetch balance');
      }
      
      const numericBalance = balanceResult.data;
      const formattedBalance = formatSupraBalance(numericBalance);
      
      return {
        raw: numericBalance,
        formatted: formattedBalance,
        address: walletAddress,
        network,
        timestamp: Date.now(),
        fullResponse: balanceResult, // Keep full response for debugging
      };
    },
    enabled: config.enabled && !!walletAddress,
    refetchInterval: config.refetchInterval,
    staleTime: config.staleTime,
    cacheTime: config.cacheTime,
    refetchOnWindowFocus: config.refetchOnWindowFocus,
    retry: config.retry,
    retryDelay: config.retryDelay,
    onError: (error) => {
      console.error('Balance polling error:', error);
    },
  });
};

/**
 * Global polling hook for wallet info
 */
export const usePollingWalletInfo = (walletAddress, network, options = {}) => {
  const config = getPollingConfig('WALLET_INFO', options);
  
  return useQuery({
    queryKey: QueryKeys.walletInfo(walletAddress, network),
    queryFn: async () => {
      if (!walletAddress) return null;
      
      const info = await getWalletInfo(walletAddress, network);
      return {
        ...info,
        address: walletAddress,
        network,
        timestamp: Date.now(),
      };
    },
    enabled: config.enabled && !!walletAddress,
    refetchInterval: config.refetchInterval,
    staleTime: config.staleTime,
    cacheTime: config.cacheTime,
    refetchOnWindowFocus: config.refetchOnWindowFocus,
    retry: config.retry,
    retryDelay: config.retryDelay,
  });
};

/**
 * Global polling hook for wallet owners
 */
export const usePollingOwners = (walletAddress, network, options = {}) => {
  const config = getPollingConfig('OWNERS_DATA', options);
  
  return useQuery({
    queryKey: QueryKeys.walletOwners(walletAddress, network),
    queryFn: async () => {
      if (!walletAddress) return null;
      
      const owners = await getOwners(walletAddress, network);
      return {
        ...owners,
        address: walletAddress,
        network,
        timestamp: Date.now(),
      };
    },
    enabled: config.enabled && !!walletAddress,
    refetchInterval: config.refetchInterval,
    staleTime: config.staleTime,
    cacheTime: config.cacheTime,
    refetchOnWindowFocus: config.refetchOnWindowFocus,
    retry: config.retry,
    retryDelay: config.retryDelay,
  });
};

/**
 * Global polling hook for wallet threshold
 */
export const usePollingThreshold = (walletAddress, network, options = {}) => {
  const config = getPollingConfig('THRESHOLD_DATA', options);
  
  return useQuery({
    queryKey: QueryKeys.walletThreshold(walletAddress, network),
    queryFn: async () => {
      if (!walletAddress) return null;
      
      const threshold = await getThreshold(walletAddress, network);
      return {
        ...threshold,
        address: walletAddress,
        network,
        timestamp: Date.now(),
      };
    },
    enabled: config.enabled && !!walletAddress,
    refetchInterval: config.refetchInterval,
    staleTime: config.staleTime,
    cacheTime: config.cacheTime,
    refetchOnWindowFocus: config.refetchOnWindowFocus,
    retry: config.retry,
    retryDelay: config.retryDelay,
  });
};

/**
 * Global polling hook for wallet balance with USD conversion
 */
export const usePollingBalanceWithUSD = (walletAddress, network, options = {}) => {
  const config = getPollingConfig('WALLET_BALANCE', options);
  
  return useQuery({
    queryKey: [...QueryKeys.walletBalance(walletAddress, network), 'with-usd'],
    queryFn: async () => {
      if (!walletAddress) return null;
      
      // Get balance
      const balanceResult = await getWalletBalance(walletAddress, network);
      
      if (!balanceResult.success) {
        throw new Error(balanceResult.error || 'Failed to fetch balance');
      }
      
      const numericBalance = balanceResult.data;
      const formattedBalance = formatSupraBalance(numericBalance);
      
      // Convert to human-readable SUPRA amount for USD calculation
      const suprAmount = numericBalance / Math.pow(10, 8); // Convert from raw to SUPRA units
      
      // Get USD value
      const usdResult = await convertSupraToUSD(suprAmount);
      
      return {
        raw: numericBalance,
        suprAmount,
        formatted: formattedBalance,
        usd: usdResult.success ? {
          value: usdResult.usdValue,
          formatted: usdResult.formattedUSD,
          price: usdResult.price,
          cached: usdResult.cached
        } : {
          value: 0,
          formatted: '$0.00',
          price: 0,
          error: usdResult.error,
          cached: false
        },
        address: walletAddress,
        network,
        timestamp: Date.now(),
        fullResponse: balanceResult,
      };
    },
    enabled: config.enabled && !!walletAddress,
    refetchInterval: config.refetchInterval,
    staleTime: config.staleTime,
    cacheTime: config.cacheTime,
    refetchOnWindowFocus: config.refetchOnWindowFocus,
    retry: config.retry,
    retryDelay: config.retryDelay,
    onError: (error) => {
      console.error('Balance with USD polling error:', error);
    },
  });
};

/**
 * Hook to convert SUPRA amount to USD (for transfer limits, etc.)
 */
export const useSupraToUSD = (suprAmount, options = {}) => {
  const config = getPollingConfig('PRICE_DATA', options);
  
  return useQuery({
    queryKey: ['supra-usd-conversion', suprAmount],
    queryFn: async () => {
      if (!suprAmount || suprAmount === 0) {
        return {
          suprAmount: 0,
          usdValue: 0,
          formatted: '$0.00'
        };
      }
      
      const usdResult = await convertSupraToUSD(suprAmount);
      
      return {
        suprAmount,
        usd: usdResult.success ? {
          value: usdResult.usdValue,
          formatted: usdResult.formattedUSD,
          price: usdResult.price,
          cached: usdResult.cached
        } : {
          value: 0,
          formatted: '$0.00',
          price: 0,
          error: usdResult.error,
          cached: false
        },
        timestamp: Date.now(),
      };
    },
    enabled: config.enabled && suprAmount > 0,
    refetchInterval: config.refetchInterval,
    staleTime: config.staleTime,
    cacheTime: config.cacheTime,
    refetchOnWindowFocus: config.refetchOnWindowFocus,
    retry: config.retry,
    retryDelay: config.retryDelay,
  });
};

/**
 * Combined polling hook for all wallet data
 * Useful when you need all wallet information with synchronized polling
 */
export const usePollingWalletData = (walletAddress, network, options = {}) => {
  const queries = [
    {
      queryKey: QueryKeys.walletBalance(walletAddress, network),
      queryFn: async () => {
        if (!walletAddress) return null;
        const balanceResult = await getWalletBalance(walletAddress, network);
        
        if (!balanceResult.success) {
          throw new Error(balanceResult.error || 'Failed to fetch balance');
        }
        
        const numericBalance = balanceResult.data;
        return {
          raw: numericBalance,
          formatted: formatSupraBalance(numericBalance),
          address: walletAddress,
          network,
          timestamp: Date.now(),
        };
      },
      ...getPollingConfig('WALLET_BALANCE', options),
      enabled: !!walletAddress,
    },
    {
      queryKey: QueryKeys.walletInfo(walletAddress, network),
      queryFn: async () => {
        if (!walletAddress) return null;
        const info = await getWalletInfo(walletAddress, network);
        return { ...info, address: walletAddress, network, timestamp: Date.now() };
      },
      ...getPollingConfig('WALLET_INFO', options),
      enabled: !!walletAddress,
    },
    {
      queryKey: QueryKeys.walletOwners(walletAddress, network),
      queryFn: async () => {
        if (!walletAddress) return null;
        const owners = await getOwners(walletAddress, network);
        return { ...owners, address: walletAddress, network, timestamp: Date.now() };
      },
      ...getPollingConfig('OWNERS_DATA', options),
      enabled: !!walletAddress,
    },
    {
      queryKey: QueryKeys.walletThreshold(walletAddress, network),
      queryFn: async () => {
        if (!walletAddress) return null;
        const threshold = await getThreshold(walletAddress, network);
        return { ...threshold, address: walletAddress, network, timestamp: Date.now() };
      },
      ...getPollingConfig('THRESHOLD_DATA', options),
      enabled: !!walletAddress,
    },
  ];

  const results = useQueries({ queries });
  
  return {
    balance: results[0],
    info: results[1],
    owners: results[2],
    threshold: results[3],
    isLoading: results.some(result => result.isLoading),
    isError: results.some(result => result.isError),
    error: results.find(result => result.error)?.error,
  };
};

/**
 * Polling hook for wallet transactions with configurable intervals
 * @param {string} walletAddress - Wallet address to query
 * @param {object} options - Override options for polling
 */
export const usePollingTransactions = (walletAddress, options = {}) => {
  const config = getPollingConfig('PENDING_TRANSACTIONS', options);
  
  return useQuery({
    queryKey: QueryKeys.pendingTransactions(walletAddress, 'testnet'),
    queryFn: async () => {
      if (!walletAddress) return [];
      
      // Import supraApi here to avoid circular imports
      const { supraApi } = await import('../utils/supraApi');
      const result = await supraApi.getAllTransactions(walletAddress);
      
      if (!result.success) {
        console.error('Failed to fetch transactions:', result.error);
        return [];
      }
      
      return result.data || [];
    },
    enabled: config.enabled && !!walletAddress,
    refetchInterval: config.refetchInterval,
    staleTime: config.staleTime,
    cacheTime: config.cacheTime,
    refetchOnWindowFocus: config.refetchOnWindowFocus,
    retry: 2,
  });
};

