import React, { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import { convertSupraToUSD } from '../../utils/supraOracle';
import { CONSTANTS } from '../../utils/supraConfig';
import { getWalletBalance } from '../../utils/supraApi';

const WalletBalanceCard = ({ wallet }) => {
  const [usdValue, setUsdValue] = useState(null);
  const [usdLoading, setUsdLoading] = useState(false);
  const [usdError, setUsdError] = useState(null);
  const [balanceData, setBalanceData] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);

  const colorClasses = 'border-green-500/30 bg-green-500/10 text-green-400';
  
  useEffect(() => {
    const fetchBalanceAndUSD = async () => {
      if (!wallet?.address) {
        setBalanceData(null);
        setUsdValue({ formatted: '$0.00' });
        return;
      }
      
      setBalanceLoading(true);
      setUsdLoading(true);
      setUsdError(null);
      
      try {
        // Fetch fresh balance from API
        console.log('Fetching balance for wallet:', wallet.address);
        const balanceResult = await getWalletBalance(wallet.address);
        console.log('Fresh balance result:', balanceResult);
        
        if (balanceResult.success) {
          setBalanceData({
            raw: balanceResult.data,
            formatted: balanceResult.formatted
          });
          
          // Convert raw balance to SUPRA units for USD conversion
          const suprAmount = balanceResult.data / Math.pow(10, CONSTANTS.SUPRA_DECIMALS);
          
          if (balanceResult.data > 0) {
            console.log('Converting SUPRA to USD:', { rawBalance: balanceResult.data, suprAmount });
            const usdResult = await convertSupraToUSD(suprAmount);
            console.log('USD conversion result:', usdResult);
            
            if (usdResult.success) {
              setUsdValue({
                value: usdResult.usdValue,
                formatted: usdResult.formattedUSD,
                price: usdResult.price,
                cached: usdResult.cached
              });
            } else {
              setUsdError(usdResult.error);
              setUsdValue({ formatted: '$0.00', error: usdResult.error });
            }
          } else {
            setUsdValue({ formatted: '$0.00' });
          }
        } else {
          console.error('Failed to fetch balance:', balanceResult.error);
          setBalanceData(null);
          setUsdValue({ formatted: '$0.00' });
        }
      } catch (error) {
        console.error('Balance and USD fetch error:', error);
        setBalanceData(null);
        setUsdError(error.message);
        setUsdValue({ formatted: '$0.00', error: error.message });
      } finally {
        setBalanceLoading(false);
        setUsdLoading(false);
      }
    };

    fetchBalanceAndUSD();
    
    // Refresh balance and USD value every 60 seconds
    const interval = setInterval(fetchBalanceAndUSD, 60000);
    return () => clearInterval(interval);
  }, [wallet?.address]);

  console.log('WalletBalanceCard:', {
    wallet: wallet?.address,
    balanceData,
    balanceLoading,
    usdValue,
    usdLoading,
    usdError
  });

  return (
    <div className={`p-4 rounded-lg border ${colorClasses}`}>
      <div className="flex items-center gap-3">
        <DollarSign className="w-6 h-6" />
        <div className="flex-1">
          <div className="text-sm opacity-80 flex items-center gap-1">
            Balance
            {(balanceLoading || usdLoading) && (
              <div className="w-3 h-3 border border-green-400 border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>
          <div className="text-xl font-bold">
            <div>
              {balanceLoading ? (
                'Loading...'
              ) : balanceData ? (
                balanceData.formatted
              ) : (
                '0.000000 Supra'
              )}
            </div>
            <div className="text-sm font-normal opacity-70 mt-1">
              {usdError ? (
                <span className="text-red-400">USD Error</span>
              ) : usdValue ? (
                <>
                  {usdValue.formatted}
                  {usdValue.cached && (
                    <span className="text-xs ml-1">(cached)</span>
                  )}
                </>
              ) : (
                'Loading USD...'
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletBalanceCard;