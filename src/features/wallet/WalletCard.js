import React from 'react';
import { formatAddress, formatCurrency } from '../../utils/helpers';

export const WalletCard = ({ wallet, isSelected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`p-6 rounded-xl border-2 transition text-left w-full ${
        isSelected
          ? 'border-[#43AA0B] bg-[rgba(67,170,11,0.2)]'
          : 'bg-slate-800/50 border-slate-700 hover:border-[rgba(67,170,11,0.5)]'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-400">Wallet #{wallet.walletId || 'Unknown'}</span>
        {wallet.cooling && (
          <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs rounded">
            Cooling
          </span>
        )}
      </div>
      
      <div className="text-lg font-mono text-white mb-4">
        {formatAddress(wallet.address)}
      </div>
      
      <div className="flex items-center justify-between text-sm">
        <div>
          <div className="text-gray-400">Balance</div>
          <div className="text-white font-bold">
            {wallet.balanceFormatted || formatCurrency(wallet.balance)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-gray-400">Threshold</div>
          <div className="text-white font-bold">
            {wallet.threshold}/{wallet.owners?.length || 0}
          </div>
        </div>
      </div>
    </button>
  );
};