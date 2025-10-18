import { QueryClient } from '@tanstack/react-query';
import { POLLING_CONFIG } from '../config/pollingConfig';

/**
 * Global QueryClient instance for TanStack Query
 * Configured with default settings for the multisig wallet application
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      ...POLLING_CONFIG.DEFAULTS,
      // Global defaults for all queries
      staleTime: 30 * 1000, // 30 seconds
      cacheTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
    mutations: {
      retry: 2,
      networkMode: 'online',
    },
  },
});

/**
 * Query Keys Factory
 * Centralized location for all query keys used in the application
 */
export const QueryKeys = {
  // Wallet-related queries
  walletBalance: (address, network) => ['wallet', 'balance', address, network],
  walletInfo: (address, network) => ['wallet', 'info', address, network],
  walletOwners: (address, network) => ['wallet', 'owners', address, network],
  walletThreshold: (address, network) => ['wallet', 'threshold', address, network],
  
  // Batch queries
  walletsInfo: (addresses, network) => ['wallets', 'info', addresses, network],
  walletBalances: (addresses, network) => ['wallets', 'balances', addresses, network],
  
  // Transaction queries
  pendingTransactions: (address, network) => ['transactions', 'pending', address, network],
  transactionHistory: (address, network) => ['transactions', 'history', address, network],
  
  // Network queries
  networkInfo: (network) => ['network', 'info', network],
  
  // User-specific queries
  userWallets: (userAddress) => ['user', 'wallets', userAddress],
};

/**
 * Invalidate related queries when data changes
 */
export const invalidateQueries = {
  walletData: (address, network) => {
    queryClient.invalidateQueries({ queryKey: ['wallet', address, network] });
  },
  
  allWallets: (network) => {
    queryClient.invalidateQueries({ queryKey: ['wallet'] });
    queryClient.invalidateQueries({ queryKey: ['wallets'] });
  },
  
  transactions: (address, network) => {
    queryClient.invalidateQueries({ queryKey: ['transactions', address, network] });
  },
  
  everything: () => {
    queryClient.invalidateQueries();
  },
};

/**
 * Prefetch commonly used data
 */
export const prefetchQueries = {
  walletBalance: async (address, network) => {
    await queryClient.prefetchQuery({
      queryKey: QueryKeys.walletBalance(address, network),
      staleTime: 30 * 1000,
    });
  },
};