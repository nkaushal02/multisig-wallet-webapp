// Global Polling Configuration for TanStack Query
// This file manages all polling intervals and query configurations
// Configuration is now driven by environment variables for production control

// Helper function to get environment variable with fallback
const getEnvNumber = (key, fallback) => {
  const value = process.env[key];
  return value ? parseInt(value, 10) : fallback;
};

const getEnvBoolean = (key, fallback) => {
  const value = process.env[key];
  return value ? value.toLowerCase() === 'true' : fallback;
};

export const POLLING_CONFIG = {
  // Global settings from environment
  GLOBAL: {
    enabled: getEnvBoolean('REACT_APP_POLLING_ENABLED', true),
    refetchOnWindowFocus: getEnvBoolean('REACT_APP_REFETCH_ON_WINDOW_FOCUS', true),
    retryAttempts: getEnvNumber('REACT_APP_RETRY_ATTEMPTS', 3),
    retryDelay: getEnvNumber('REACT_APP_RETRY_DELAY', 1000),
    maxConcurrentQueries: getEnvNumber('REACT_APP_MAX_CONCURRENT_QUERIES', 10),
  },

  // Endpoint-specific polling configurations from environment variables
  ENDPOINTS: {
    WALLET_BALANCE: {
      interval: getEnvNumber('REACT_APP_BALANCE_POLL_INTERVAL', 60 * 1000), // 1 minute default
      staleTime: getEnvNumber('REACT_APP_BALANCE_STALE_TIME', 30 * 1000), // 30 seconds default
      cacheTime: getEnvNumber('REACT_APP_BALANCE_CACHE_TIME', 5 * 60 * 1000), // 5 minutes default
      refetchOnWindowFocus: getEnvBoolean('REACT_APP_REFETCH_ON_WINDOW_FOCUS', true),
      enabled: getEnvBoolean('REACT_APP_POLLING_ENABLED', true),
    },
    WALLET_INFO: {
      interval: getEnvNumber('REACT_APP_WALLET_INFO_POLL_INTERVAL', 2 * 60 * 1000), // 2 minutes default
      staleTime: getEnvNumber('REACT_APP_WALLET_INFO_STALE_TIME', 60 * 1000), // 1 minute default
      cacheTime: getEnvNumber('REACT_APP_WALLET_INFO_CACHE_TIME', 10 * 60 * 1000), // 10 minutes default
      refetchOnWindowFocus: false,
      enabled: getEnvBoolean('REACT_APP_POLLING_ENABLED', true),
    },
    PENDING_TRANSACTIONS: {
      interval: getEnvNumber('REACT_APP_PENDING_TX_POLL_INTERVAL', 30 * 1000), // 30 seconds default
      staleTime: getEnvNumber('REACT_APP_PENDING_TX_STALE_TIME', 15 * 1000), // 15 seconds default
      cacheTime: getEnvNumber('REACT_APP_PENDING_TX_CACHE_TIME', 5 * 60 * 1000), // 5 minutes default
      refetchOnWindowFocus: getEnvBoolean('REACT_APP_REFETCH_ON_WINDOW_FOCUS', true),
      enabled: getEnvBoolean('REACT_APP_POLLING_ENABLED', true),
    },
    OWNERS_DATA: {
      interval: getEnvNumber('REACT_APP_OWNERS_POLL_INTERVAL', 5 * 60 * 1000), // 5 minutes default
      staleTime: getEnvNumber('REACT_APP_OWNERS_STALE_TIME', 2 * 60 * 1000), // 2 minutes default
      cacheTime: getEnvNumber('REACT_APP_OWNERS_CACHE_TIME', 15 * 60 * 1000), // 15 minutes default
      refetchOnWindowFocus: false,
      enabled: getEnvBoolean('REACT_APP_POLLING_ENABLED', true),
    },
    THRESHOLD_DATA: {
      interval: getEnvNumber('REACT_APP_THRESHOLD_POLL_INTERVAL', 5 * 60 * 1000), // 5 minutes default
      staleTime: getEnvNumber('REACT_APP_THRESHOLD_STALE_TIME', 2 * 60 * 1000), // 2 minutes default
      cacheTime: getEnvNumber('REACT_APP_THRESHOLD_CACHE_TIME', 15 * 60 * 1000), // 15 minutes default
      refetchOnWindowFocus: false,
      enabled: getEnvBoolean('REACT_APP_POLLING_ENABLED', true),
    },
    SUPRA_ORACLE: {
      interval: getEnvNumber('REACT_APP_ORACLE_POLL_INTERVAL', 60 * 1000), // 1 minute default
      staleTime: getEnvNumber('REACT_APP_ORACLE_STALE_TIME', 30 * 1000), // 30 seconds default
      cacheTime: getEnvNumber('REACT_APP_ORACLE_CACHE_TIME', 5 * 60 * 1000), // 5 minutes default
      refetchOnWindowFocus: getEnvBoolean('REACT_APP_REFETCH_ON_WINDOW_FOCUS', true),
      enabled: getEnvBoolean('REACT_APP_POLLING_ENABLED', true),
    },
  },

  // Global query defaults
  DEFAULTS: {
    retry: getEnvNumber('REACT_APP_RETRY_ATTEMPTS', 3),
    retryDelay: (attemptIndex) => Math.min(getEnvNumber('REACT_APP_RETRY_DELAY', 1000) * 2 ** attemptIndex, 30000),
    networkMode: 'online',
    refetchOnReconnect: true,
    refetchOnMount: true,
  }
};

/**
 * Get polling configuration for a specific endpoint
 * @param {string} endpoint - The endpoint name (key from ENDPOINTS)
 * @param {object} overrides - Optional overrides for the configuration
 * @returns {object} Complete configuration object
 */
export const getPollingConfig = (endpoint, overrides = {}) => {
  const baseConfig = POLLING_CONFIG.ENDPOINTS[endpoint] || {};
  const defaults = POLLING_CONFIG.DEFAULTS;
  
  return {
    ...defaults,
    ...baseConfig,
    ...overrides,
    refetchInterval: overrides.interval || baseConfig.interval || getEnvNumber('REACT_APP_QUERY_STALE_TIME_DEFAULT', 60 * 1000),
  };
};