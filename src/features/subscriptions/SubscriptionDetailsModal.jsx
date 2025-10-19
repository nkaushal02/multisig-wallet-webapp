import React from 'react';
import { X, Clock, DollarSign, User, Settings, TrendingUp } from 'lucide-react';
import { Button } from '../../components/ui';
import { formatSupraBalance } from '../../utils/supraApi';

export const SubscriptionDetailsModal = ({ subscription, isOpen, onClose }) => {
  if (!isOpen || !subscription) return null;

  // Status mapping
  const getStatusInfo = (status) => {
    switch (parseInt(status)) {
      case 0: return { label: 'Active', color: 'text-green-400', bg: 'bg-green-500/20' };
      case 1: return { label: 'Paused', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
      case 2: return { label: 'Cancelled', color: 'text-red-400', bg: 'bg-red-500/20' };
      default: return { label: 'Unknown', color: 'text-gray-400', bg: 'bg-gray-500/20' };
    }
  };

  // Price condition mapping
  const getPriceConditionInfo = (condition) => {
    switch (parseInt(condition)) {
      case 0: return { label: 'None', description: 'Always execute when due' };
      case 1: return { label: 'Above Threshold', description: 'Execute when price is above threshold' };
      case 2: return { label: 'Below Threshold', description: 'Execute when price is below threshold' };
      case 3: return { label: 'Within Range', description: 'Execute when price is within range' };
      default: return { label: 'Unknown', description: 'Unknown price condition' };
    }
  };

  // Format interval to human readable
  const formatInterval = (seconds) => {
    const intervals = [
      { seconds: 31536000, label: 'year' },
      { seconds: 7776000, label: 'quarter' },
      { seconds: 2592000, label: 'month' },
      { seconds: 1209600, label: '2 weeks' },
      { seconds: 604800, label: 'week' },
      { seconds: 86400, label: 'day' },
      { seconds: 3600, label: 'hour' }
    ];

    for (const interval of intervals) {
      if (seconds >= interval.seconds) {
        const count = Math.floor(seconds / interval.seconds);
        return `${count} ${interval.label}${count > 1 ? 's' : ''}`;
      }
    }
    return `${seconds} seconds`;
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    if (!timestamp || timestamp === '0') return 'Not set';
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString();
  };

  // Format address for display
  const formatAddress = (address) => {
    if (!address || address === '0x') return 'Not set';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Decode description from hex
  const decodeDescription = (hexDescription) => {
    if (!hexDescription || hexDescription === '0x') return 'No description';
    try {
      // Remove 0x prefix and convert hex to string
      const hex = hexDescription.replace('0x', '');
      let str = '';
      for (let i = 0; i < hex.length; i += 2) {
        const hexChar = hex.substr(i, 2);
        const charCode = parseInt(hexChar, 16);
        if (charCode > 0) { // Skip null bytes
          str += String.fromCharCode(charCode);
        }
      }
      return str || 'No description';
    } catch (error) {
      return 'No description';
    }
  };

  const statusInfo = getStatusInfo(subscription.status);
  const priceConditionInfo = getPriceConditionInfo(subscription.price_condition_type);
  const formattedAmount = formatSupraBalance(parseInt(subscription.amount || 0));

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg border border-slate-600 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-600">
          <div>
            <h2 className="text-xl font-semibold text-white">Subscription Details</h2>
            <p className="text-slate-400 mt-1">ID: {subscription.subscription_id}</p>
            <p className="text-slate-400 mt-1">Created: {formatTimestamp(subscription.created_at)}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.bg} ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-400" />
                Payment Details
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Amount per payment:</span>
                  <span className="text-white font-medium">{formattedAmount} SUPRA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment interval:</span>
                  <span className="text-white">{formatInterval(parseInt(subscription.interval_seconds))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Max payments:</span>
                  <span className="text-white">
                    {subscription.max_payments === '0' ? 'Unlimited' : subscription.max_payments}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payments made:</span>
                  <span className="text-white">{subscription.total_payments_made}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <User className="w-5 h-5 text-green-400" />
                Participants
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Wallet:</span>
                  <span className="text-white font-mono text-sm">{formatAddress(subscription.wallet_address)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Recipient:</span>
                  <span className="text-white font-mono text-sm">{formatAddress(subscription.recipient)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Created by:</span>
                  <span className="text-white font-mono text-sm">{formatAddress(subscription.created_by)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timing Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-400" />
              Timing Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <div className="text-slate-400 text-sm">Created At</div>
                <div className="text-white font-medium">{formatTimestamp(subscription.created_at)}</div>
              </div>
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <div className="text-slate-400 text-sm">Next Payment Due</div>
                <div className="text-white font-medium">{formatTimestamp(subscription.next_payment_due)}</div>
              </div>
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <div className="text-slate-400 text-sm">Last Payment</div>
                <div className="text-white font-medium">{formatTimestamp(subscription.last_payment_at)}</div>
              </div>
            </div>
          </div>

          {/* Price Intelligence */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-400" />
              Price Intelligence
            </h3>
            
            <div className="bg-slate-700/30 p-4 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-slate-400 text-sm">Price Condition</div>
                  <div className="text-white font-medium">{priceConditionInfo.label}</div>
                  <div className="text-slate-400 text-xs mt-1">{priceConditionInfo.description}</div>
                </div>
                {subscription.enable_price_condition && (
                  <>
                    <div>
                      <div className="text-slate-400 text-sm">Tolerance</div>
                      <div className="text-white font-medium">
                        {(parseInt(subscription.price_tolerance_percent) / 100).toFixed(2)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-sm">Min Threshold</div>
                      <div className="text-white font-medium">
                        ${(parseInt(subscription.price_threshold_min) / 1000000).toFixed(6)}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-sm">Max Threshold</div>
                      <div className="text-white font-medium">
                        ${(parseInt(subscription.price_threshold_max) / 1000000).toFixed(6)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Approvals */}
          {subscription.approved_by && subscription.approved_by.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-cyan-400" />
                Approvals ({subscription.approved_by.length})
              </h3>
              
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <div className="space-y-2">
                  {subscription.approved_by.map((approver, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-white font-mono text-sm">{formatAddress(approver)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Description</h3>
            <div className="bg-slate-700/30 p-4 rounded-lg">
              <p className="text-slate-300">{decodeDescription(subscription.description)}</p>
            </div>
          </div>

          {/* Technical Details */}
          <details className="group">
            <summary className="cursor-pointer text-white font-medium hover:text-blue-400 transition-colors">
              Technical Details
            </summary>
            <div className="mt-4 bg-slate-900/50 p-4 rounded-lg font-mono text-sm">
              <pre className="text-slate-300 whitespace-pre-wrap">
                {JSON.stringify(subscription, null, 2)}
              </pre>
            </div>
          </details>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-slate-600">
          <Button
            variant="secondary"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};