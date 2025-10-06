// Utility to clear network cache and reset to testnet
export const clearNetworkCache = () => {
  
  // Remove any cached network setting
  localStorage.removeItem('supra_network');
  
  // Force set to testnet
  localStorage.setItem('supra_network', 'TESTNET');
  
};

// Auto-clear cache on import if URL contains ?clearCache=true
if (typeof window !== 'undefined' && window.location.search.includes('clearCache=true')) {
  clearNetworkCache();
}