import { useState, useEffect, useCallback } from 'react';
import { Calendar, Play, Pause, Square, Plus, Eye } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';
import { MobileFloatingActionButton } from '../../components/ui/MobileFloatingActionButton';
import { supraApi } from '../../utils/supraApi';
import { useWalletConnection } from '../../hooks/useWalletConnection';
import { TransactionProgressModal } from '../transactions/TransactionProgressModal';
import { SubscriptionModal } from './SubscriptionModal';
import { SubscriptionDetailsModal } from './SubscriptionDetailsModal';

const SubscriptionItem = ({
  subscription_id,
  recipient,
  amount,
  interval_seconds,
  next_payment_due,
  total_payments_made,
  max_payments,
  status,
  price_condition,
  description,
  connectedAddress,
  approved_by,
  executed,
  threshold,
  is_automated,
  automation_registered,
  onPause,
  onResume,
  onCancel,
  onApprove,
  onExecutePayment,
  onViewDetails,
}) => {
  // Status mapping
  const getStatusInfo = (status) => {
    switch (parseInt(status)) {
      case 0: return { label: 'Pending', color: 'bg-purple-500/20 text-purple-400' };
      case 1: return { label: 'Active', color: 'bg-green-500/20 text-green-400' };
      case 2: return { label: 'Paused', color: 'bg-yellow-500/20 text-yellow-400' };
      case 3: return { label: 'Cancelled', color: 'bg-red-500/20 text-red-400' };
      default: return { label: 'Unknown', color: 'bg-gray-500/20 text-gray-400' };
    }
  };

  // Price condition mapping
  const getPriceConditionInfo = (condition) => {
    switch (parseInt(condition)) {
      case 0: return { label: 'None', description: 'Always execute when due' };
      case 1: return { label: 'Above', description: 'Execute when price is above threshold' };
      case 2: return { label: 'Below', description: 'Execute when price is below threshold' };
      case 3: return { label: 'Range', description: 'Execute when price is within range' };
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
  const formatTime = (timestamp) => {
    if (!timestamp || timestamp === '0') return 'Unknown';
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  // Check if payment is due
  const isPaymentDue = () => {
    const now = Math.floor(Date.now() / 1000);
    return parseInt(next_payment_due) <= now;
  };

  // Check if subscription is at max payments
  const isAtMaxPayments = () => {
    if (!max_payments || parseInt(max_payments) === 0) return false;
    return parseInt(total_payments_made) >= parseInt(max_payments);
  };

  const statusInfo = getStatusInfo(status);
  const priceConditionInfo = getPriceConditionInfo(price_condition);
  const formattedAmount = supraApi.formatSupraAmount(parseInt(amount || 0));
  const isPending = parseInt(status) === 0;
  const isActive = parseInt(status) === 1;
  const isPaused = parseInt(status) === 2;
  const isCancelled = parseInt(status) === 3;
  // Check if connectedAddress already approved this subscription
  const isApprovedByUser = connectedAddress && Array.isArray(approved_by) && approved_by.some(a => a && a.toLowerCase() === connectedAddress.toLowerCase());

  // Approval counts
  const approvalsCount = Array.isArray(approved_by) ? approved_by.length : 0;

  // Whether this subscription's payment has been executed for the current cycle
  const isExecuted = !!executed;

  const isAutomationRegistered = typeof automation_registered !== 'undefined' ? automation_registered : false;


  return (
    <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="text-purple-400 font-medium">
              Recurring Payment #{subscription_id}
            </div>
            <span className={`px-2 py-1 rounded-full text-xs ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
          </div>
          <div className="text-sm text-gray-400 mb-1">
            {description || 'No description'}
          </div>
          <div className="text-xs text-gray-500 mb-2">
            To: {recipient ? `${recipient.slice(0, 10)}...${recipient.slice(-6)}` : 'Unknown'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
        <div>
          <div className="text-gray-400">Amount</div>
          <div className="text-white font-medium">{formattedAmount}</div>
        </div>
        <div>
          <div className="text-gray-400">Interval</div>
          <div className="text-white">{formatInterval(parseInt(interval_seconds))}</div>
        </div>
        <div>
          <div className="text-gray-400">Next Payment</div>
          <div className={`text-white ${isPaymentDue() && isActive ? 'text-yellow-400' : ''}`}>
            {formatTime(next_payment_due)}
            {isPaymentDue() && isActive && <span className="ml-1 text-yellow-400">⚠ Due</span>}
          </div>
        </div>
        <div>
          <div className="text-gray-400">Payments Made</div>
          <div className="text-white">
            {total_payments_made || 0}
            {max_payments && parseInt(max_payments) > 0 && ` / ${max_payments}`}
          </div>
        </div>
      </div>

      {parseInt(price_condition) !== 0 && (
        <div className="mb-3 p-2 bg-blue-500/10 border border-blue-500/20 rounded">
          <div className="text-xs text-blue-400 font-medium">Price Condition</div>
          <div className="text-xs text-blue-300">{priceConditionInfo.description}</div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <Button
          onClick={() => onViewDetails && onViewDetails(subscription_id)}
          variant="secondary"
          className="flex items-center px-3 py-1 text-sm w-full sm:w-auto"
        >
          <Eye className="w-4 h-4 mr-1" /> Details
        </Button>

        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          {/* Pending (0): show Approve -> Waiting -> Execute based on approvals */}
          {isPending && onApprove && !isApprovedByUser && (
            <Button
              onClick={() => onApprove(subscription_id)}
              className="flex items-center px-3 py-1 text-sm bg-cyan-600 hover:bg-cyan-700"
            >
              <Play className="w-4 h-4 mr-1" /> Approve
            </Button>
          )}

          {/* Waiting indicator: if user approved but approvals < threshold (pending state) */}
          {isPending && isApprovedByUser && typeof threshold !== 'undefined' && approvalsCount < parseInt(threshold || 0) && (
            <div className="flex items-center px-3 py-1 text-sm text-yellow-300 bg-yellow-900/10 rounded">
              <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3"></path></svg>
              Waiting for others to approve ({approvalsCount}/{threshold})
            </div>
          )}

          {/* Pending state does not allow direct Execute; must be ACTIVE to execute per Move spec */}

          {/* Active (1): Execute when due or approvals met, plus Pause and Cancel */}
          {isActive && (
            <>
              {!isAtMaxPayments() && onExecutePayment && !isExecuted && (
                <Button
                  className="flex items-center px-3 py-1 text-sm bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                >
                  <Play className="w-4 h-4 mr-1" /> Automate Payment (Coming Soon)
                </Button>
              )}
              
              {/* Show Execute when subscription is ACTIVE, not automated, and not yet executed for the current cycle */}
              {!isAtMaxPayments() && onExecutePayment && !isAutomationRegistered && (
                <Button
                  onClick={() => onExecutePayment(subscription_id)}
                  className="flex items-center px-3 py-1 text-sm bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                >
                  <Play className="w-4 h-4 mr-1" /> Execute Payment
                </Button>
              )}

              <Button
                onClick={() => onPause && onPause(subscription_id)}
                variant="secondary"
                className="flex items-center px-3 py-1 text-sm w-full sm:w-auto"
              >
                <Pause className="w-4 h-4 mr-1" /> Pause
              </Button>

              <Button
                onClick={() => onCancel && onCancel(subscription_id)}
                className="flex items-center px-3 py-1 text-sm bg-red-600 hover:bg-red-700 w-full sm:w-auto"
              >
                <Square className="w-4 h-4 mr-1" /> Cancel
              </Button>
            </>
          )}

          {isPaused && (
            <>
              <Button
                onClick={() => onResume && onResume(subscription_id)}
                className="flex items-center px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 mr-2"
              >
                <Play className="w-4 h-4 mr-1" /> Resume
              </Button>
              <Button
                onClick={() => onCancel && onCancel(subscription_id)}
                className="flex items-center px-3 py-1 text-sm bg-red-600 hover:bg-red-700"
              >
                <Square className="w-4 h-4 mr-1" /> Cancel
              </Button>
            </>
          )}

          {isCancelled && (
            <div className="text-sm text-gray-400">Cancelled</div>
          )}
        </div>
      </div>
    </div>
  );
};

export const SubscriptionsList = ({ wallet }) => {
  const [threshold, setThreshold] = useState(null);
  const [page, setPage] = useState(0);
  const pageSize = 10;
  // Approve subscription handler
  const handleApproveSubscription = async (subscriptionId) => {
    try {
      setTransactionProgress({
        isOpen: true,
        stage: 'approving',
        txHash: null,
        error: null,
        statusInfo: null,
        operationType: 'subscription',
        successMessage: 'Subscription approved successfully!',
        successDescription: 'The subscription has been approved and will execute according to its schedule.'
      });

      const result = await supraApi.approveSubscription(
        walletSubmit,
        wallet.address,
        subscriptionId,
        (progressUpdate) => {
          const mapped = { ...progressUpdate };
          if (mapped.stage === 'submitting') mapped.stage = 'approving';
          setTransactionProgress(prev => ({
            ...prev,
            ...mapped
          }));
        }
      );

      if (result.success) {
        setTimeout(() => {
          loadSubscriptions();
        }, 2000);
      }
    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, paused, cancelled
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [transactionProgress, setTransactionProgress] = useState({
    isOpen: false,
    stage: null,
    txHash: null,
    error: null,
    statusInfo: null,
    explorerUrl: null
  });

  const { submitTransaction: walletSubmit, connectedAddress } = useWalletConnection();

  // Parse subscriptions from API response
  const parseSubscriptions = (subscriptionsData) => {
    if (!subscriptionsData) {
      return [];
    }

    // Handle direct array of subscriptions
    if (Array.isArray(subscriptionsData)) {
      const flattenedSubscriptions = [];

      subscriptionsData.forEach((item) => {
        // Handle nested array structure like: [[{subscription1}, {subscription2}]]
        if (Array.isArray(item)) {
          item.forEach((subscription) => {
            if (subscription && typeof subscription === 'object') {
              flattenedSubscriptions.push(subscription);
            }
          });
        }
        // Handle direct subscription objects: [{subscription1}, {subscription2}]
        else if (item && typeof item === 'object') {
          flattenedSubscriptions.push(item);
        }
      });

      return flattenedSubscriptions;
    }

    return [];
  };

  // Load subscriptions from blockchain
  const loadSubscriptions = useCallback(async () => {
    if (!wallet?.address) return;

    try {
      setLoading(true);
      const offset = page * pageSize;
      const result = await supraApi.getAllSubscriptions(wallet.address, offset, pageSize);
      if (result.success) {
        const parsedSubscriptions = parseSubscriptions(result.data);
        setSubscriptions(parsedSubscriptions);
      } else {
        console.error('Error loading subscriptions:', result.error);
        setSubscriptions([]);
      }
      // Threshold is fetched separately in its own effect to avoid repeated calls during pagination
    } catch (error) {
      console.error('Error loading subscriptions:', error);
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  }, [wallet?.address, page, pageSize]);

  useEffect(() => {
    // when pageSize changes, reset to first page
    setPage(0);
  }, [pageSize]);

  // Fetch wallet threshold once when wallet.address changes
  useEffect(() => {
    const fetchThreshold = async () => {
      if (!wallet?.address) return;
      try {
        const th = await supraApi.getThreshold(wallet.address);
        if (th && th.success) {
          setThreshold(th.data.threshold);
        }
      } catch (e) {
        // ignore
      }
    };
    fetchThreshold();
  }, [wallet?.address]);

  useEffect(() => {
    loadSubscriptions();
  }, [loadSubscriptions]);

  // Handle subscription actions
  const handlePauseSubscription = async (subscriptionId) => {
    try {
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });

      const result = await supraApi.pauseSubscription(
        walletSubmit,
        wallet.address,
        subscriptionId,
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      if (result.success) {
        setTimeout(() => {
          loadSubscriptions();
        }, 2000);
      }
    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleResumeSubscription = async (subscriptionId) => {
    try {
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });

      const result = await supraApi.resumeSubscription(
        walletSubmit,
        wallet.address,
        subscriptionId,
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      if (result.success) {
        setTimeout(() => {
          loadSubscriptions();
        }, 2000);
      }
    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleCancelSubscription = async (subscriptionId) => {
    try {
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });

      const result = await supraApi.cancelSubscription(
        walletSubmit,
        wallet.address,
        subscriptionId,
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      if (result.success) {
        setTimeout(() => {
          loadSubscriptions();
        }, 2000);
      }
    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleExecutePayment = async (subscriptionId) => {
    try {
      setTransactionProgress({
        isOpen: true,
        stage: 'executing_payment',
        operationType: 'subscription',
        txHash: null,
        error: null,
        statusInfo: null
      });

      const result = await supraApi.executePayment(
        walletSubmit,
        wallet.address,
        subscriptionId,
        (progressUpdate) => {
          // Map generic 'submitting' stage to 'executing_payment' for subscription execute flows
          const mapped = { ...progressUpdate };
          if (mapped.stage === 'submitting') mapped.stage = 'executing_payment';
          setTransactionProgress(prev => ({
            ...prev,
            ...mapped
          }));
        }
      );

      if (result.success) {
        setTimeout(() => {
          loadSubscriptions();
        }, 2000);
      }
    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  const handleViewDetails = (subscriptionId) => {
    const subscription = subscriptions.find(s => s.subscription_id === subscriptionId);
    setSelectedSubscription(subscription);
    setShowDetailsModal(true);
  };

  const handleCreateSubscription = async (formData) => {
    try {
      setTransactionProgress({
        isOpen: true,
        stage: 'submitting',
        txHash: null,
        error: null,
        statusInfo: null
      });

      // Convert form data to API format
      const amount = supraApi.parseSupraAmount(parseFloat(formData.amount));
      const intervalSeconds = parseInt(formData.interval);
      const maxPayments = parseInt(formData.maxPayments || 0);

      // Parse price settings
      const priceSettings = {
        condition: parseInt(formData.priceCondition),
        threshold: formData.priceThreshold ? supraApi.parsePriceToDecimals(formData.priceThreshold) : 0,
        minThreshold: formData.priceMin ? supraApi.parsePriceToDecimals(formData.priceMin) : 0,
        maxThreshold: formData.priceMax ? supraApi.parsePriceToDecimals(formData.priceMax) : 0,
        tolerance: parseInt(formData.tolerance || 500) // Default 5% tolerance
      };

      const result = await supraApi.createSubscription(
        walletSubmit,
        wallet.address,
        formData.recipient,
        amount,
        intervalSeconds,
        maxPayments,
        formData.description || '',
        priceSettings,
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      if (result.success) {
        setShowCreateModal(false);
        setTimeout(() => {
          loadSubscriptions();
        }, 2000);
      }
    } catch (error) {
      setTransactionProgress(prev => ({
        ...prev,
        stage: 'error',
        error: error.message || 'An unexpected error occurred'
      }));
    }
  };

  // Filter subscriptions
  const filteredSubscriptions = subscriptions.filter(subscription => {
    if (filter === 'all') return true;
    if (filter === 'active') return parseInt(subscription.status) === 1;
    if (filter === 'paused') return parseInt(subscription.status) === 2;
    if (filter === 'cancelled') return parseInt(subscription.status) === 3;
    return true;
  });

  const handleCloseProgress = () => {
    setTransactionProgress(prev => ({ ...prev, isOpen: false }));

    if (transactionProgress.stage === 'success') {
      setTimeout(() => {
        loadSubscriptions();
      }, 1000);
    }
  };

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-bold text-white">Recurring Payments</h3>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="hidden sm:flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>New Recurring Payment</span>
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'all', label: 'All' },
            { key: 'active', label: 'Active' },
            { key: 'paused', label: 'Paused' },
            { key: 'cancelled', label: 'Cancelled' }
          ].map(({ key, label }) => (
            <Button
              key={key}
              onClick={() => setFilter(key)}
              variant={filter === key ? 'primary' : 'secondary'}
              className="px-4 py-2 text-sm"
            >
              {label}
            </Button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="text-gray-400">Loading subscriptions...</div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubscriptions.length > 0 ? (
              filteredSubscriptions.map((subscription) => (
                <SubscriptionItem
                  key={subscription.subscription_id}
                  {...subscription}
                  wallet={wallet}
                  connectedAddress={connectedAddress}
                  threshold={threshold}
                  onPause={handlePauseSubscription}
                  onResume={handleResumeSubscription}
                  onCancel={handleCancelSubscription}
                  onApprove={handleApproveSubscription}
                  onExecutePayment={handleExecutePayment}
                  onViewDetails={handleViewDetails}
                />
              ))
            ) : (
              <EmptyState
                icon={Calendar}
                title="No Reccuring Payments"
                description={
                  filter === 'all'
                    ? "No recurring payments found. Create your first recurring payment to automate payments."
                    : `No ${filter} recurring payments found.`
                }
              />
            )}
            <div className="flex items-center justify-between mt-4">
              <div>
                <Button onClick={() => { if (page > 0) { setPage(p => p - 1); } }} variant="secondary" className="px-3 py-1 mr-2" disabled={page === 0}>
                  Previous
                </Button>
                <Button onClick={() => { setPage(p => p + 1); }} variant="secondary" className="px-3 py-1" disabled={filteredSubscriptions.length < pageSize}>
                  Next
                </Button>
              </div>
              <div className="text-sm text-gray-400">Page {page + 1}</div>
            </div>
          </div>
        )}
      </Card>

      {/* Create Subscription Modal */}
      <SubscriptionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateSubscription}
        wallet={wallet}
      />

      {/* Subscription Details Modal */}
      <SubscriptionDetailsModal
        subscription={selectedSubscription}
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedSubscription(null);
        }}
      />

      {/* Mobile Floating Action Button */}
      <MobileFloatingActionButton
        onClick={() => setShowCreateModal(true)}
        ariaLabel="New Recurring Payment"
      />

      {/* Transaction Progress Modal */}
      <TransactionProgressModal
        isOpen={transactionProgress.isOpen}
        onClose={handleCloseProgress}
        stage={transactionProgress.stage}
        txHash={transactionProgress.txHash}
        error={transactionProgress.error}
        statusInfo={transactionProgress.statusInfo}
        explorerUrl={transactionProgress.explorerUrl}
        operationType={transactionProgress.operationType || 'subscription'}
      />
    </>
  );
};