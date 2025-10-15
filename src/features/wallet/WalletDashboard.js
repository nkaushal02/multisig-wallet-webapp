import React, { useState } from 'react';
import { Plus, TrendingUp, Send, Users, Calendar, Settings, Wallet } from 'lucide-react';
import { Button, EmptyState, LoadingState } from '../../components/ui';
import { WalletCard } from './WalletCard';
import { WalletTabs } from './WalletTabs';
import { getCurrentNetwork } from '../../utils/supraConfig';

export const WalletDashboard = ({ 
  myWallets, 
  selectedWallet, 
  transactions,
  isLoading,
  connectedAddress,
  onSelectWallet, 
  onCreateWallet,
  onNewTransaction,
  onNewSubscription,
  onConfirmTransaction,
  onExecuteTransaction,
  onStatusUpdate,
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const currentNetwork = getCurrentNetwork().toLowerCase(); // Convert to lowercase for consistency

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'transactions', label: 'Transactions', icon: Send },
    { id: 'governance', label: 'Governance', icon: Users },
    { id: 'subscriptions', label: 'Subscriptions', icon: Calendar },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">My Wallets</h2>
          {/* Only show Create Wallet button if user already has wallets */}
          {myWallets && myWallets.length > 0 && (
            <Button
              onClick={onCreateWallet}
              className="flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Create Wallet</span>
            </Button>
          )}
        </div>

        {isLoading ? (
          <LoadingState
            title="Loading Wallets"
            description="Fetching your MultiSig wallets from the blockchain..."
          />
        ) : myWallets && myWallets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myWallets.map((wallet, idx) => (
              <WalletCard
                key={idx}
                wallet={wallet}
                network={currentNetwork}
                isSelected={selectedWallet?.address === wallet.address}
                onClick={() => onSelectWallet(wallet)}
                userAddress={connectedAddress}
                onStatusUpdate={onStatusUpdate}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Wallet}
            title="No MultiSig Wallets Yet"
            description="Create your first MultiSig wallet to start managing digital assets with enhanced security and shared control."
            action={onCreateWallet}
            actionLabel="Create Your First Wallet"
          />
        )}
      </div>

      {selectedWallet && (
        <>
          <div className="flex space-x-2 mb-6 bg-slate-800/50 p-2 rounded-lg overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-white bg-[#43AA0B]'
                    : 'text-gray-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <WalletTabs 
            activeTab={activeTab}
            selectedWallet={selectedWallet}
            transactions={transactions}
            onNewTransaction={onNewTransaction}
            onNewSubscription={onNewSubscription}
            onConfirmTransaction={onConfirmTransaction}
            onExecuteTransaction={onExecuteTransaction}
          />
        </>
      )}
    </main>
  );
};