import React from 'react';
import { Plus, Pause, Trash2, Calendar } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';

const SubscriptionItem = ({ recipient, amount, interval, nextPayment, status, priceCondition }) => (
  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
    <div className="flex justify-between items-start mb-3">
      <div>
        <div className="text-white font-medium">{recipient}</div>
        <div className="text-sm text-gray-400">{amount} SUPRA · {interval}</div>
      </div>
      <span className={`px-3 py-1 rounded-full text-xs ${
        status === 'active' 
          ? 'bg-green-500/20 text-green-400' 
          : 'bg-gray-500/20 text-gray-400'
      }`}>
        {status}
      </span>
    </div>
    <div className="grid grid-cols-2 gap-4 text-sm mb-3">
      <div>
        <div className="text-gray-400">Next Payment</div>
        <div className="text-white">{nextPayment}</div>
      </div>
      <div>
        <div className="text-gray-400">Price Condition</div>
        <div className="text-white">{priceCondition}</div>
      </div>
    </div>
    <div className="flex space-x-2">
      <Button 
        variant="secondary" 
        className="flex-1 flex items-center justify-center bg-yellow-600 hover:bg-yellow-700"
      >
        <Pause className="w-4 h-4 mr-1" /> Pause
      </Button>
      <Button 
        variant="danger" 
        className="flex-1 flex items-center justify-center"
      >
        <Trash2 className="w-4 h-4 mr-1" /> Cancel
      </Button>
    </div>
  </div>
);

export const SubscriptionsList = ({ wallet, onNewSubscription }) => {
  // Mock subscriptions - replace with actual data
  const subscriptions = [
    { 
      recipient: 'Cloud Provider', 
      amount: '2000', 
      interval: 'Monthly', 
      nextPayment: '2 days', 
      status: 'active', 
      priceCondition: '$0.40-$0.60' 
    },
    { 
      recipient: 'SaaS Tool', 
      amount: '100', 
      interval: 'Monthly', 
      nextPayment: '15 days', 
      status: 'active', 
      priceCondition: 'None' 
    },
  ];

  return (
    <Card>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white">Recurring Payments</h3>
        <Button
          onClick={onNewSubscription}
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>New</span>
        </Button>
      </div>
      <div className="space-y-4">
        {subscriptions && subscriptions.length > 0 ? (
          subscriptions.map((subscription, idx) => (
            <SubscriptionItem key={idx} {...subscription} />
          ))
        ) : (
          <EmptyState
            icon={Calendar}
            title="No Subscriptions Set"
            description="Set up automated payments to regularly send funds to specific recipients. Perfect for recurring payments and allowances."
            action={() => {/* onNewSubscription logic */}}
            actionLabel="Create Subscription"
          />
        )}
      </div>
    </Card>
  );
};