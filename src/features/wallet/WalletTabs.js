import React from 'react';
import { MousePointer } from 'lucide-react';
import { EmptyState } from '../../components/ui';
import { WalletOverview } from './WalletOverview';
import { TransactionsList } from '../transactions/TransactionsList';
import { GovernanceList } from '../governance/GovernanceList';
import { SubscriptionsList } from '../subscriptions/SubscriptionsList';
import { WalletSettings } from './WalletSettings';

export const WalletTabs = ({ 
  activeTab, 
  selectedWallet, 
  onNewTransaction, 
  onNewSubscription 
}) => {
  const renderTabContent = () => {
    // If no wallet is selected, show empty state
    if (!selectedWallet) {
      return (
        <EmptyState
          icon={MousePointer}
          title="Select a Wallet"
          description="Choose a MultiSig wallet from the list above to view its details, transactions, and governance proposals."
          actionLabel=""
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
        return <TransactionsList wallet={selectedWallet} onNewTransaction={onNewTransaction} />;
      case 'governance':
        return <GovernanceList wallet={selectedWallet} />;
      case 'subscriptions':
        return <SubscriptionsList wallet={selectedWallet} onNewSubscription={onNewSubscription} />;
      case 'settings':
        return <WalletSettings wallet={selectedWallet} />;
      default:
        return null;
    }
  };

  return <div>{renderTabContent()}</div>;
};