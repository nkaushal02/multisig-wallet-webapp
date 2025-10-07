import { DollarSign, Shield, TrendingUp, Users, Send, Calendar } from 'lucide-react';
import { Card } from '../../components/ui';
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

  const handleClick = () => {
    if (onClick && typeof onClick === 'function') {
      onClick();
    } else {
      console.log('ActionButton clicked:', label);
    }
  };

  return (
    <button onClick={handleClick} className={getButtonClass()}>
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
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
            onClick={() => {
              console.log('Create Proposal clicked - feature coming soon');
            }} 
            variant="proposal" 
          />
          <ActionButton 
            icon={Calendar} 
            label="New Subscription" 
            onClick={onNewSubscription}
            variant="subscription" 
            color="#43AA0B" 
          />
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-bold text-white mb-4">Recent Activity</h3>
        <div className="space-y-3">
          <ActivityItem 
            type="transaction" 
            description="Payment to vendor" 
            amount="500 SUPRA" 
            time="2 hours ago" 
          />
          <ActivityItem 
            type="proposal" 
            description="Add new owner" 
            amount="2/2 votes" 
            time="1 day ago" 
          />
          <ActivityItem 
            type="subscription" 
            description="Cloud Provider payment" 
            amount="2,000 SUPRA" 
            time="3 days ago" 
          />
        </div>
      </Card>
    </div>
  );
};