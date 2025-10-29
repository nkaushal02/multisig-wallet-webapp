import React, { useState } from 'react';
import { Plus, TrendingUp, Send, Users, Calendar, Settings, Wallet } from 'lucide-react';
import { Button, EmptyState, LoadingState } from '../../components/ui';
import { MobileFloatingActionButton } from '../../components/ui/MobileFloatingActionButton';
import { WalletCard } from './WalletCard';
import { WalletTabs } from './WalletTabs';
import { MobileBottomNav } from '../../components/layout/MobileBottomNav';
import { getCurrentNetwork } from '../../utils/supraConfig';

interface WalletDashboardProps {
  myWallets: any[];
  selectedWallet: any;
  transactions: any[];
  proposals: any[];
  isLoading: boolean;
  connectedAddress: any;
  onSelectWallet: any;
  onCreateWallet: () => void;
  onNewTransaction: () => void;
  onNewSubscription: () => void;
  onConfirmTransaction: any;
  onExecuteTransaction: any;
  onStatusUpdate: (update: any) => void;
  onCreateProposal?: (proposalType: any, proposalData: any) => Promise<void>;
  onVoteProposal?: (proposalId: any) => Promise<void>;
  onExecuteProposal?: (proposalId: any) => Promise<void>;
}

export const WalletDashboard: React.FC<WalletDashboardProps> = ({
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
  onCreateProposal,
  onVoteProposal,
  onExecuteProposal,
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const currentNetwork = getCurrentNetwork().toLowerCase(); // Convert to lowercase for consistency

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'transactions', label: 'Transactions', icon: Send },
    { id: 'governance', label: 'Governance', icon: Users },
    { id: 'subscriptions', label: 'Recurring Payments', icon: Calendar },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <>
      <main className="w-full max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-3 sm:py-8 pb-16 sm:pb-8 overflow-x-hidden">
        <div className="mb-4 sm:mb-8">
          <div className="flex justify-between items-center mb-2 sm:mb-4">
            <h2 className="text-lg sm:text-2xl font-bold text-white">My Wallets</h2>
            {/* Only show Create Wallet button if user already has wallets */}
            {myWallets && myWallets.length > 0 && (
              <Button
                onClick={onCreateWallet}
                className="hidden sm:flex items-center space-x-2 px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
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
            <div className="flex space-x-1 sm:space-x-2 mb-3 sm:mb-6 bg-slate-800/50 p-1 sm:p-2 rounded-lg overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center space-x-0 sm:space-x-2 px-2 sm:px-4 py-1.5 sm:py-3 rounded-lg transition whitespace-nowrap min-w-0 text-xs sm:text-base ${activeTab === tab.id
                      ? 'text-black bg-[#00ffa3]'
                      : 'hover:bg-slate-700/50'
                    }`}
                >
                  <tab.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden sm:inline text-xs sm:text-base ml-2">{tab.label}</span>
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
              onCreateProposal={onCreateProposal}
              onVoteProposal={onVoteProposal}
              onExecuteProposal={onExecuteProposal}
            />
          </>
        )}
      </main>

      {/* Mobile Floating Action Button - always show for wallet creation */}
      {/* Mobile Floating Action Button - changes based on activeTab */}
      {selectedWallet && (
        activeTab === 'overview' ? (
          <MobileFloatingActionButton
            onClick={onCreateWallet}
            ariaLabel="Create Wallet"
          />
        ) : activeTab === 'transactions' ? (
          <MobileFloatingActionButton
            onClick={onNewTransaction}
            ariaLabel="New Transaction"
          />
        ) : activeTab === 'subscriptions' ? (
          <MobileFloatingActionButton
            onClick={onNewSubscription}
            ariaLabel="New Subscription"
          />
        ) : null
      )}

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab === 'overview' ? 'wallets' : activeTab}
        onTabChange={(tab) => {
          if (tab === 'wallets') {
            setActiveTab('overview');
            return;
          }
          if (selectedWallet) {
            setActiveTab(tab);
          }
        }}
        walletConnected={!!selectedWallet}
      />
    </>
  );
};