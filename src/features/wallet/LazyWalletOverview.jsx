import React, { useEffect, useState } from 'react';
import { DollarSign, Shield, TrendingUp, Users } from 'lucide-react';
import { Card } from '../../components/ui';
import { LazyLoader, CardSkeleton } from '../../components/ui/LazyLoader';
import { useSequentialLoad } from '../../hooks/useLazyLoad';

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

export const LazyWalletOverview = ({ 
  wallet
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
          label: "Signatures",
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
    </div>
  );
};