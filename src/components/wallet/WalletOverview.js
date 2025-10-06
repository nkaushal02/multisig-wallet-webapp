import React from 'react';
import { Shield, Users, TrendingUp, DollarSign } from 'lucide-react';
import { WalletAddress, TransactionHash } from '../../components/ui/AddressDisplay';
import { FaucetButton, FaucetInfo } from '../../components/ui/Faucet';
import { formatCurrency } from '../../utils/helpers';

const StatCard = ({ icon: Icon, label, value, unit, color }) => {
  const colorClasses = {
    green: 'border-green-500/30 bg-green-500/10 text-green-400',
    purple: 'border-purple-500/30 bg-purple-500/10 text-purple-400',
    blue: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
    orange: 'border-orange-500/30 bg-orange-500/10 text-orange-400'
  };

  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
      <div className="flex items-center gap-3">
        <Icon className="w-6 h-6" />
        <div>
          <div className="text-sm opacity-80">{label}</div>
          <div className="text-xl font-bold">
            {value} <span className="text-sm font-normal opacity-70">{unit}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const WalletOverview = ({ wallet, networkName = 'testnet' }) => {
  if (!wallet) {
    return (
      <div className="text-center py-12 text-gray-400">
        Select a wallet to view details
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-800/50 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">
            Wallet #{wallet.walletId || 'Unknown'}
          </h2>
          {wallet.cooling && (
            <span className="px-3 py-1 bg-orange-500/20 text-orange-400 text-sm rounded-full">
              Cooling Period Active
            </span>
          )}
        </div>
        
        <div className="space-y-3">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Wallet Address</label>
            <WalletAddress 
              address={wallet.address}
              className="text-lg"
              showCopy={true}
            />
          </div>
          
          {wallet.transactionHash && (
            <div>
              <label className="text-sm text-gray-400 block mb-1">Creation Transaction</label>
              <TransactionHash 
                hash={wallet.transactionHash}
                networkName={networkName}
              />
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={DollarSign} 
          label="Balance" 
          value={wallet.balanceFormatted || formatCurrency(wallet.balance || 0)} 
          unit="SUPRA" 
          color="green" 
        />
        <StatCard 
          icon={Shield} 
          label="Threshold" 
          value={`${typeof wallet.threshold === 'number' ? wallet.threshold : (typeof wallet.threshold === 'object' ? wallet.threshold.threshold || 0 : 0)}/${wallet.owners?.length || 0}`} 
          unit="Signatures" 
          color="purple" 
        />
        <StatCard 
          icon={TrendingUp} 
          label="Transfer Limit" 
          value={wallet.limitFormatted || formatCurrency(wallet.limit || 0)} 
          unit="SUPRA" 
          color="blue" 
        />
        <StatCard 
          icon={Users} 
          label="Owners" 
          value={wallet.owners?.length || 0} 
          unit="Members" 
          color="orange" 
        />
      </div>

      {/* Faucet Section for Testnet */}
      {networkName === 'testnet' && (
        <div className="bg-slate-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Testnet Tokens</h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <FaucetInfo networkName={networkName} />
            </div>
            
            <div className="flex items-center justify-center">
              <FaucetButton 
                walletAddress={wallet.address}
                networkName={networkName}
                className="w-full max-w-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Owners Section */}
      {wallet.owners && wallet.owners.length > 0 && (
        <div className="bg-slate-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Wallet Owners ({wallet.owners.length})
          </h3>
          
          <div className="space-y-3">
            {wallet.owners.map((owner, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <WalletAddress 
                    address={owner}
                    className="text-white"
                    showCopy={true}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      {wallet.recentTransactions && wallet.recentTransactions.length > 0 && (
        <div className="bg-slate-800/50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Transactions</h3>
          
          <div className="space-y-3">
            {wallet.recentTransactions.slice(0, 5).map((tx, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    tx.status === 'completed' ? 'bg-green-400' :
                    tx.status === 'pending' ? 'bg-yellow-400' : 'bg-red-400'
                  }`} />
                  <div>
                    <div className="text-white font-medium">{tx.type || 'Transfer'}</div>
                    <div className="text-sm text-gray-400">{tx.timestamp}</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-white font-medium">
                    {tx.amount ? `${formatCurrency(tx.amount)} SUPRA` : 'N/A'}
                  </div>
                  {tx.hash && (
                    <TransactionHash 
                      hash={tx.hash}
                      networkName={networkName}
                      className="text-xs"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};