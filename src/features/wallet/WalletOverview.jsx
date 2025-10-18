import { DollarSign, Shield, TrendingUp, Users } from 'lucide-react';
import { usePollingBalanceWithUSD } from '../../hooks/usePolling';
import { getCurrentNetwork } from '../../utils/supraConfig';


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
    <div className="stat-card mobile-card-compact">
      <div className="stat-header">
        <Icon className={`stat-icon ${getIconColorClass()}`} />
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-unit">{unit}</div>
    </div>
  );
};

export const WalletOverview = ({ wallet, onNewTransaction, onNewSubscription }) => {
  const network = getCurrentNetwork().toLowerCase();
  
  // Use polling hook for real-time balance with USD conversion
  const { data: balanceData, isLoading: balanceLoading } = usePollingBalanceWithUSD(
    wallet?.address,
    network,
    { enabled: !!wallet?.address }
  );

  // Convert transfer limit to USD using the same price from balance polling
  // Convert raw limit to readable SUPRA amount (divide by 10^8 if it's in raw format)
  const transferLimitSupra = wallet?.limit ? (wallet.limit > 1000000 ? wallet.limit / 100000000 : wallet.limit) : 0;
  
  // Calculate USD value using price from balance data (no additional API call)
  const transferLimitUsd = balanceData?.usd?.price && transferLimitSupra 
    ? balanceData.usd.price * transferLimitSupra
    : 0;
  const transferLimitUsdFormatted = transferLimitUsd > 0 
    ? `$${transferLimitUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '$0.00';

  return (
    <div className="space-y-3 sm:space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        <StatCard 
          icon={DollarSign} 
          label="Balance" 
          value={balanceLoading ? 'Loading...' : (balanceData?.usd?.formatted || '$0.00')} 
          unit={balanceLoading ? '...' : (balanceData?.formatted || wallet.balanceFormatted || '0.00 SUPRA')} 
          color="primary" 
        />
        <StatCard 
          icon={Shield} 
          label="Signatures" 
          value={typeof wallet.threshold === 'number' ? wallet.threshold : (typeof wallet.threshold === 'object' ? wallet.threshold.threshold || 0 : 0)} 
          unit="Required" 
          color="purple" 
        />
        <StatCard 
          icon={TrendingUp} 
          label="Transfer Limit" 
          value={balanceLoading ? 'Loading...' : transferLimitUsdFormatted} 
          unit={`${transferLimitSupra.toLocaleString()} SUPRA`} 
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
    </div>
  );
};