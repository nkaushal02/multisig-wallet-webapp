/**
 * Utility functions for wallet data handling
 */

/**
 * Safely extracts the threshold number from various threshold formats
 * @param {number|object} threshold - The threshold value or object
 * @returns {number} The threshold as a number
 */
export const extractThreshold = (threshold: any): number => {
  if (typeof threshold === 'number') {
    return threshold;
  }
  if (typeof threshold === 'object' && threshold !== null) {
    return threshold.threshold || 0;
  }
  return 0;
};

/**
 * Formats threshold display string
 * @param {number|object} threshold - The threshold value or object
 * @param {number} totalOwners - Total number of wallet owners
 * @returns {string} Formatted threshold display (e.g., "2/5")
 */
export const formatThresholdDisplay = (threshold: any, totalOwners = 0): string => {
  const thresholdNum = extractThreshold(threshold);
  return `${thresholdNum}/${totalOwners}`;
};