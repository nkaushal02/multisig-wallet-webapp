import React from 'react';
import { formatThresholdDisplay } from '../../utils/walletHelpers';
import { WalletAddress } from '../../components/ui/AddressDisplay';
import { FaucetButton } from '../../components/ui/Faucet';

export const WalletCard = ({ wallet, isSelected, onClick, network = 'testnet' }) => {
  // Note: Balance polling removed - now showing transfer limit instead
  
  const handleCardClick = (e) => {
    // Prevent card click when interacting with faucet button
    if (e.target.closest('.faucet-button')) {
      e.stopPropagation();
      return;
    }
    
    if (onClick && typeof onClick === 'function') {
      onClick();
    } else {
      console.log('WalletCard clicked but no valid onClick handler');
    }
  };

  return (
    <div
      className={`p-6 rounded-xl border-2 transition cursor-pointer w-full ${
        isSelected
          ? 'border-[#43AA0B] bg-[rgba(67,170,11,0.2)]'
          : 'bg-slate-800/50 border-slate-700 hover:border-[rgba(67,170,11,0.5)]'
      }`}
      onClick={handleCardClick}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-400">Wallet #{wallet.walletId || 'Unknown'}</span>
        {wallet.cooling && (
          <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs rounded">
            Cooling
          </span>
        )}
      </div>
      
      <div className="mb-4">
        <WalletAddress 
          address={wallet.address}
          className="text-lg text-white"
        />
      </div>
      
      <div className="flex items-center justify-between text-sm">
        <div>
          <div className="text-gray-400">Transfer Limit</div>
          <div className="text-white font-bold">
            {wallet.transferLimitFormatted || '0.000000 Supra'}
          </div>
        </div>
        <div className="text-right">
          <div className="text-gray-400">Threshold</div>
          <div className="text-white font-bold">
            {formatThresholdDisplay(wallet.threshold, wallet.owners?.length || 0)}
          </div>
        </div>
      </div>
      
      {/* Faucet button for testnet */}
      <div className="mt-4 pt-4 border-t border-slate-700/50">
        <FaucetButton 
          walletAddress={wallet.address}
          networkName="testnet"
          variant="secondary"
          className="faucet-button w-full"
        />
      </div>
    </div>
  );
};