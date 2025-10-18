// Supra Oracle API Integration for Price Data

const SUPRA_ORACLE_CONFIG = {
  baseUrl: 'https://prod-kline-rest.supra.com',
  apiKey: '3eadd8a56a392db906249a7b464d6f80b2efb9f3db8b8c0abfd566c33a3aab9c',
  endpoints: {
    latest: '/latest'
  },
  tradingPairs: {
    SUPRA_USDT: 'supra_usdt',
    USDT_USD: 'usdt_usd'
  }
};

interface PriceData {
  price: number;
  high24h: number;
  low24h: number;
  change24h: number;
  timestamp: any;
  rawTime: any;
}

interface CalculatedPriceData {
  price: number;
  calculatedFrom: string;
  timestamp: string;
}

interface ParsedInstruments {
  supra_usdt: PriceData | null;
  usdt_usd: PriceData | null;
  supra_usd: CalculatedPriceData | null;
}

class SupraOracleAPI {
  cachedPrices: any;
  lastFetch: number | null;
  cacheTimeout: number;

  constructor() {
    this.cachedPrices = null;
    this.lastFetch = null;
    this.cacheTimeout = 30 * 1000; // 30 seconds cache
  }

  /**
   * Fetch latest price data from Supra Oracle
   * @returns {Promise<Object>} Price data with SUPRA/USDT and USDT/USD rates
   */
  async getLatestPrices() {
    try {
      // Check cache first
      if (this.cachedPrices && this.lastFetch && (Date.now() - this.lastFetch < this.cacheTimeout)) {
        return { success: true, data: this.cachedPrices, cached: true };
      }

      const tradingPairs = `${SUPRA_ORACLE_CONFIG.tradingPairs.SUPRA_USDT},${SUPRA_ORACLE_CONFIG.tradingPairs.USDT_USD}`;
      const url = `${SUPRA_ORACLE_CONFIG.baseUrl}${SUPRA_ORACLE_CONFIG.endpoints.latest}?trading_pair=${tradingPairs}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-api-key': SUPRA_ORACLE_CONFIG.apiKey,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Oracle API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.instruments || !Array.isArray(data.instruments)) {
        throw new Error('Invalid response format from oracle');
      }

      // Parse the instruments data
      const priceData = this.parseInstruments(data.instruments);
      
      // Cache the result
      this.cachedPrices = priceData;
      this.lastFetch = Date.now();
      
      return { success: true, data: priceData, cached: false };
      
    } catch (error) {
      console.error('Supra Oracle API error:', error);
      return { 
        success: false, 
        error: (error as Error).message,
        // Return cached data if available during error
        data: this.cachedPrices 
      };
    }
  }

  /**
   * Parse instruments array into structured price data
   * @param {Array} instruments - Array of price instruments from API
   * @returns {Object} Structured price data
   */
  parseInstruments(instruments: any[]): ParsedInstruments {
    const result: ParsedInstruments = {
      supra_usdt: null,
      usdt_usd: null,
      supra_usd: null
    };

    instruments.forEach((instrument: any) => {
      if (instrument.tradingPair === SUPRA_ORACLE_CONFIG.tradingPairs.SUPRA_USDT) {
        result.supra_usdt = {
          price: parseFloat(instrument.currentPrice),
          high24h: parseFloat(instrument['24h_high']),
          low24h: parseFloat(instrument['24h_low']),
          change24h: parseFloat(instrument['24h_change']),
          timestamp: instrument.timestamp,
          rawTime: instrument.time
        };
      } else if (instrument.tradingPair === SUPRA_ORACLE_CONFIG.tradingPairs.USDT_USD) {
        result.usdt_usd = {
          price: parseFloat(instrument.currentPrice),
          high24h: parseFloat(instrument['24h_high']),
          low24h: parseFloat(instrument['24h_low']),
          change24h: parseFloat(instrument['24h_change']),
          timestamp: instrument.timestamp,
          rawTime: instrument.time
        };
      }
    });

    // Calculate SUPRA/USD rate
    if (result.supra_usdt && result.usdt_usd) {
      result.supra_usd = {
        price: result.supra_usdt.price * result.usdt_usd.price,
        calculatedFrom: 'supra_usdt × usdt_usd',
        timestamp: new Date().toISOString()
      };
    }

    return result;
  }

  /**
   * Get current SUPRA price in USD
   * @returns {Promise<number>} SUPRA price in USD
   */
  async getSupraUSDPrice() {
    try {
      const pricesResult = await this.getLatestPrices();
      
      if (!pricesResult.success) {
        throw new Error(pricesResult.error || 'Failed to fetch prices');
      }

      if (!pricesResult.data.supra_usd) {
        throw new Error('SUPRA/USD price calculation failed');
      }

      return {
        success: true,
        price: pricesResult.data.supra_usd.price,
        data: pricesResult.data,
        cached: pricesResult.cached
      };
    } catch (error) {
      console.error('Failed to get SUPRA USD price:', error);
      return { 
        success: false, 
        error: (error as Error).message,
        price: 0 
      };
    }
  }

  /**
   * Convert SUPRA amount to USD value
   * @param {number} suprAmount - Amount in SUPRA tokens
   * @returns {Promise<Object>} USD value and conversion details
   */
  async convertSupraToUSD(suprAmount: number) {
    try {
      if (!suprAmount || suprAmount === 0) {
        return {
          success: true,
          suprAmount: 0,
          usdValue: 0,
          formattedUSD: '$0.00',
          price: 0
        };
      }

      const priceResult = await this.getSupraUSDPrice();
      
      if (!priceResult.success) {
        return {
          success: false,
          error: priceResult.error,
          suprAmount,
          usdValue: 0,
          formattedUSD: '$0.00'
        };
      }

      const usdValue = suprAmount * priceResult.price;
      
      return {
        success: true,
        suprAmount,
        usdValue,
        formattedUSD: this.formatUSD(usdValue),
        price: priceResult.price,
        cached: priceResult.cached,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('SUPRA to USD conversion error:', error);
      return {
        success: false,
        error: (error as Error).message,
        suprAmount,
        usdValue: 0,
        formattedUSD: '$0.00'
      };
    }
  }

  /**
   * Format USD amount for display
   * @param {number} usdAmount - USD amount to format
   * @returns {string} Formatted USD string
   */
  formatUSD(usdAmount: number) {
    if (!usdAmount || isNaN(usdAmount)) return '$0.00';
    
    // For very small amounts, show more decimal places
    if (usdAmount < 0.01) {
      return `$${usdAmount.toFixed(6)}`;
    }
    
    // For normal amounts, show 2 decimal places
    return `$${usdAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  /**
   * Get price change indicator (up/down/neutral)
   * @param {Object} priceData - Price data object
   * @returns {Object} Change indicator with color and symbol
   */
  getPriceChangeIndicator(priceData: any) {
    if (!priceData || !priceData.supra_usdt) {
      return { symbol: '→', color: 'gray', text: 'No change' };
    }

    const change = priceData.supra_usdt.change24h;
    
    if (change > 0) {
      return { symbol: '↗', color: 'green', text: `+${change.toFixed(2)}%` };
    } else if (change < 0) {
      return { symbol: '↘', color: 'red', text: `${change.toFixed(2)}%` };
    } else {
      return { symbol: '→', color: 'gray', text: '0.00%' };
    }
  }
}

// Export singleton instance
export const supraOracle = new SupraOracleAPI();

// Export commonly used functions
export const getSupraUSDPrice = () => supraOracle.getSupraUSDPrice();
export const convertSupraToUSD = (amount: number) => supraOracle.convertSupraToUSD(amount);
export const getLatestPrices = () => supraOracle.getLatestPrices();
export const formatUSD = (amount: number) => supraOracle.formatUSD(amount);

export default supraOracle;