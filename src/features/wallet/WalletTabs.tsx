import React from 'react';
import { MousePointer } from 'lucide-react';
import { EmptyState } from '../../components/ui';
import { WalletOverview } from './WalletOverview';
import { TransactionsList } from '../transactions/TransactionsList';
import { GovernanceList } from '../governance/GovernanceList';
import { SubscriptionsList } from '../subscriptions/SubscriptionsList';
import { WalletSettings } from './WalletSettings';
import { useWalletConnection } from '../../hooks/useWalletConnection';

interface WalletTabsProps {
  activeTab: any;
  selectedWallet: any;
  transactions: any;
  onNewTransaction: any;
  onNewSubscription: any;
  onConfirmTransaction: any;
  onExecuteTransaction: any;
  onCreateProposal?: (proposalType: any, proposalData: any) => Promise<void>;
  onVoteProposal?: (proposalId: any) => Promise<void>;
  onExecuteProposal?: (proposalId: any) => Promise<void>;
}

export const WalletTabs: React.FC<WalletTabsProps> = ({ 
  activeTab, 
  selectedWallet, 
  transactions,
  onNewTransaction, 
  onNewSubscription,
  onConfirmTransaction,
  onExecuteTransaction,
  onCreateProposal,
  onVoteProposal,
  onExecuteProposal
}) => {
  const { connectedAddress } = useWalletConnection();
  
  const renderTabContent = () => {
    // If no wallet is selected, show empty state
    if (!selectedWallet) {
      return (
        <EmptyState
          icon={MousePointer}
          title="Select a Wallet"
          description="Choose a MultiSig wallet from the list above to view its details, transactions, and governance proposals."
          actionLabel=""
          action={undefined}
        />
      );
    }

    switch (activeTab) {
      case 'overview':
        return (
          <WalletOverview
            wallet={selectedWallet}
            onNewTransaction={onNewTransaction}
            onNewSubscription={onNewSubscription}
          />
        );
      case 'transactions':
        return (
          <TransactionsList 
            wallet={selectedWallet} 
            transactions={transactions}
            onNewTransaction={onNewTransaction}
            onConfirm={onConfirmTransaction}
            onExecute={onExecuteTransaction}
            connectedAddress={connectedAddress}
          />
        );
      case 'governance':
        return <GovernanceList wallet={selectedWallet} />;
      case 'subscriptions':
        return <SubscriptionsList wallet={selectedWallet} />; // labelled as Recurring Payments in UI
      case 'settings':
        return <WalletSettings wallet={selectedWallet} />;
      default:
        return null;
    }
  };

  return <div>{renderTabContent()}</div>;
};