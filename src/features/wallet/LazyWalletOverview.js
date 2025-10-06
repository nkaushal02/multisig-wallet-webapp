import React, { useEffect, useState } from 'react';
import { DollarSign, Shield, TrendingUp, Users, Send, Calendar } from 'lucide-react';
import { Card } from '../../components/ui';
import { LazyLoader, CardSkeleton, ListSkeleton, ProgressiveLoader } from '../../components/ui/LazyLoader';
import { useLazyLoad, useSequentialLoad } from '../../hooks/useLazyLoad';

const StatCard = ({ icon: Icon, label, value, unit, color = 'primary' }) => {
  const getIconColorClass = () => {
    switch (color) {
      case 'purple': return 'icon-purple';
      case 'blue': return 'icon-blue';
      case 'orange': return 'icon-orange';
      case 'red': return 'icon-red';
      case 'yellow': return 'icon-yellow';
      default: return 'icon-primary';
    }
  };

  return (
    <div className="stat-card">
      <div className="stat-header">
        <Icon className={`stat-icon ${getIconColorClass()}`} />
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-unit">{unit}</div>
    </div>
  );
};

const ActionButton = ({ icon: Icon, label, onClick, variant = 'transaction' }) => {
  const getButtonClass = () => {
    switch (variant) {
      case 'proposal': return 'action-btn action-btn-proposal';
      case 'subscription': return 'action-btn action-btn-subscription';
      default: return 'action-btn action-btn-transaction';
    }
  };

  return (
    <button onClick={onClick} className={getButtonClass()}>
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );
};

const ActivityItem = ({ type, description, amount, time }) => {
  const getIcon = () => {
    if (type === 'transaction') return <Send className="w-5 h-5 icon-primary" />;
    if (type === 'proposal') return <Users className="w-5 h-5 icon-blue-400" />;
    if (type === 'subscription') return <Calendar className="w-5 h-5 icon-primary" />;
    return null;
  };

  return (
    <div className="activity-item">
      <div className="activity-info">
        {getIcon()}
        <div>
          <div className="activity-description">{description}</div>
          <div className="activity-time">{time}</div>
        </div>
      </div>
      <div className="activity-amount">{amount}</div>
    </div>
  );
};

export const LazyWalletOverview = ({ 
  wallet, 
  onNewTransaction, 
  onNewSubscription,
  supraApi 
}) => {
  // Lazy load wallet stats sequentially
  const walletLoadFunctions = [
    {
      id: 'balance',
      load: async () => {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 300));
        return {
          icon: DollarSign,
          label: "Balance",
          value: (wallet.balance || 0).toLocaleString(),
          unit: "SUPRA",
          color: "primary"
        };
      }
    },
    {
      id: 'threshold',
      load: async () => {
        await new Promise(resolve => setTimeout(resolve, 200));
        return {
          icon: Shield,
          label: "Threshold",
          value: `${typeof wallet.threshold === 'number' ? wallet.threshold : (typeof wallet.threshold === 'object' ? wallet.threshold.threshold || 0 : 0)}/${wallet.owners?.length || 0}`,
          unit: "Signatures",
          color: "purple"
        };
      }
    },
    {
      id: 'limit',
      load: async () => {
        await new Promise(resolve => setTimeout(resolve, 250));
        return {
          icon: TrendingUp,
          label: "Transfer Limit",
          value: (wallet.limit || 0).toLocaleString(),
          unit: "SUPRA",
          color: "blue"
        };
      }
    },
    {
      id: 'owners',
      load: async () => {
        await new Promise(resolve => setTimeout(resolve, 150));
        return {
          icon: Users,
          label: "Owners",
          value: wallet.owners?.length || 0,
          unit: "Members",
          color: "orange"
        };
      }
    }
  ];

  const {
    loadedItems: statsItems,
    loading: statsLoading,
    isLoaded: isStatLoaded
  } = useSequentialLoad(walletLoadFunctions, 300);

  // Lazy load recent activity
  const { 
    data: activities, 
    loading: activitiesLoading, 
    error: activitiesError 
  } = useLazyLoad(
    async () => {
      // Simulate loading recent transactions
      await new Promise(resolve => setTimeout(resolve, 800));
      
      if (supraApi && wallet.address) {
        try {
          const transactions = await supraApi.getAllTransactions(wallet.address);
          return transactions.slice(0, 5); // Show only recent 5
        } catch (error) {
          return []; // Return empty array on error
        }
      }
      
      // Mock data for demo
      return [
        {
          type: 'transaction',
          description: 'Payment to 0x1234...5678',
          amount: '+1,250 SUPRA',
          time: '2 hours ago'
        },
        {
          type: 'proposal',
          description: 'Add new owner proposal',
          amount: '3/4 votes',
          time: '1 day ago'
        },
        {
          type: 'subscription',
          description: 'Monthly payment setup',
          amount: '-500 SUPRA',
          time: '3 days ago'
        }
      ];
    },
    [wallet.address]
  );

  return (
    <div className="space-y-6">
      {/* Statistics Cards with Progressive Loading */}
      <div className="grid-4">
        {walletLoadFunctions.map((_, index) => {
          const statItem = statsItems[index];
          const isLoaded = isStatLoaded(walletLoadFunctions[index].id);
          
          return (
            <LazyLoader
              key={walletLoadFunctions[index].id}
              loading={!isLoaded}
              skeleton={CardSkeleton}
              fadeIn={true}
            >
              {statItem && (
                <StatCard
                  icon={statItem.data.icon}
                  label={statItem.data.label}
                  value={statItem.data.value}
                  unit={statItem.data.unit}
                  color={statItem.data.color}
                />
              )}
            </LazyLoader>
          );
        })}
      </div>

      {/* Quick Actions - Load after stats */}
      <LazyLoader
        loading={statsLoading}
        skeleton={() => <CardSkeleton className="h-32" />}
        fadeIn={true}
      >
        <Card>
          <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ActionButton 
              icon={Send} 
              label="New Transaction" 
              onClick={onNewTransaction} 
              variant="proposal" 
            />
            <ActionButton 
              icon={Users} 
              label="Create Proposal" 
              onClick={() => {}} 
              variant="proposal" 
            />
            <ActionButton 
              icon={Calendar} 
              label="New Subscription" 
              onClick={onNewSubscription}
              variant="subscription" 
            />
          </div>
        </Card>
      </LazyLoader>

      {/* Recent Activity with Lazy Loading */}
      <Card>
        <h3 className="text-lg font-bold text-white mb-4">
          Recent Activity
          {activitiesLoading && <span className="loading-dots ml-2"></span>}
        </h3>
        
        <LazyLoader
          loading={activitiesLoading}
          error={activitiesError}
          skeleton={() => <ListSkeleton items={3} />}
          fadeIn={true}
        >
          {activities && activities.length > 0 ? (
            <ProgressiveLoader
              items={activities.map((activity, index) => ({
                id: index,
                loaded: true,
                data: activity
              }))}
              renderItem={(activity) => (
                <ActivityItem
                  type={activity.type}
                  description={activity.description}
                  amount={activity.amount}
                  time={activity.time}
                />
              )}
              className="space-y-3"
              staggerDelay={150}
            />
          ) : (
            <div className="text-center text-gray-400 py-8">
              No recent activity
            </div>
          )}
        </LazyLoader>
      </Card>
    </div>
  );
};