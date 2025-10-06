import React from 'react';
import { DollarSign, Shield, TrendingUp, Users, Send, Calendar } from 'lucide-react';
import { Card, Button } from '../../components/ui';


const StatCard = ({ icon: Icon, label, value, unit, color = '#43AA0B' }) => (
  <Card>
    <div className="flex items-center space-x-3 mb-2">
      <Icon className="w-5 h-5" style={{ color }} />
      <span className="text-gray-400">{label}</span>
    </div>
    <div className="text-2xl font-bold text-white">{value}</div>
    <div className="text-sm text-gray-400">{unit}</div>
  </Card>
);

const ActionButton = ({ icon: Icon, label, onClick, color = '#43AA0B' }) => (
  <Button
    onClick={onClick}
    className="p-4 rounded-lg text-white flex items-center justify-center space-x-2 transition w-full"
    style={{ backgroundColor: color }}
  >
    <Icon className="w-5 h-5" />
    <span>{label}</span>
  </Button>
);

const ActivityItem = ({ type, description, amount, time }) => {
  const getIcon = () => {
    if (type === 'transaction') return <Send className="w-5 h-5 text-[#43AA0B]" />;
    if (type === 'proposal') return <Users className="w-5 h-5 text-blue-400" />;
    if (type === 'subscription') return <Calendar className="w-5 h-5 text-[#43AA0B]" />;
  };
  
  return (
    <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
      <div className="flex items-center space-x-3">
        {getIcon()}
        <div>
          <div className="text-white font-medium">{description}</div>
          <div className="text-sm text-gray-400">{time}</div>
        </div>
      </div>
      <div className="text-white font-bold">{amount}</div>
    </div>
  );
};

export const WalletOverview = ({ wallet, onNewTransaction, onNewSubscription }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={DollarSign} 
          label="Balance" 
          value={(wallet.balance || 0).toLocaleString()} 
          unit="SUPRA" 
          color="#43AA0B" 
        />
        <StatCard 
          icon={Shield} 
          label="Threshold" 
          value={`${wallet.threshold || 0}/${wallet.owners?.length || 0}`} 
          unit="Signatures" 
          color="#8B5CF6" 
        />
        <StatCard 
          icon={TrendingUp} 
          label="Transfer Limit" 
          value={(wallet.limit || 0).toLocaleString()} 
          unit="SUPRA" 
          color="#3B82F6" 
        />
        <StatCard 
          icon={Users} 
          label="Owners" 
          value={wallet.owners?.length || 0} 
          unit="Members" 
          color="#F97316" 
        />
      </div>

      <Card>
        <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ActionButton 
            icon={Send} 
            label="New Transaction" 
            onClick={onNewTransaction} 
            color="#8B5CF6" 
          />
          <ActionButton 
            icon={Users} 
            label="Create Proposal" 
            onClick={() => {}} 
            color="#3B82F6" 
          />
          <ActionButton 
            icon={Calendar} 
            label="New Subscription" 
            onClick={onNewSubscription} 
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