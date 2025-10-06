// Utility to clear network cache and reset to testnet
export const clearNetworkCache = () => {
  console.log('Clearing network cache...');
  
  // Remove any cached network setting
  localStorage.removeItem('supra_network');
  
  // Force set to testnet
  localStorage.setItem('supra_network', 'TESTNET');
  
  console.log('Network cache cleared and reset to TESTNET');
  console.log('Please refresh the page to apply changes');
};

// Auto-clear cache on import if URL contains ?clearCache=true
if (typeof window !== 'undefined' && window.location.search.includes('clearCache=true')) {
  clearNetworkCache();
}