import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Check, Clock, ArrowRightLeft, Eye } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';
import { MobileFloatingActionButton } from '../../components/ui/MobileFloatingActionButton';
import { supraApi } from '../../utils/supraApi';
import { TransactionDetailsModal } from './TransactionDetailsModal';

const TransactionItem = ({ 
  tx_id, 
  destination, 
  amount, 
  confirmation_count, 
  executed, 
  coin_type,
  created_at,
  created_by,
  executed_at,
  transaction_hash,
  execution_hash,
  hash,
  onConfirm,
  onExecute,
  onViewDetails,
  wallet,
  threshold,
  connectedAddress
}) => {
  // Format amount from Wei to SUPRA (divide by 10^8)
  const formattedAmount = supraApi.formatSupraAmount(amount);
  

  // Determine status based on executed flag and confirmation count
  const getStatus = () => {
    if (executed) return 'executed';
    if (parseInt(confirmation_count) >= threshold) return 'ready';
    return 'pending';
  };

  const currentStatus = getStatus();
  const confirmationText = `${confirmation_count}/${threshold}`;

  // Format timestamp
  const formatTime = (timestamp) => {
    if (!timestamp || timestamp === '0') return 'Unknown';
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString();
  };

  // (supraScanUrl not used in the compact list view)

  return (
    <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="text-white font-medium">TX #{tx_id}</div>
            <span className={`px-2 py-1 rounded-full text-xs ${
              currentStatus === 'executed' 
                ? 'bg-green-500/20 text-green-400' 
                : currentStatus === 'ready'
                ? 'bg-blue-500/20 text-blue-400'
                : 'bg-yellow-500/20 text-yellow-400'
            }`}>
              {currentStatus}
            </span>
          </div>
          <div className="text-sm text-gray-400 mb-1">To: {destination ? `${destination.slice(0, 10)}...${destination.slice(-6)}` : 'Unknown'}</div>
          <div className="text-xs text-gray-500 mb-2">{formatTime(created_at)}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
        <div>
          <div className="text-gray-400">Amount</div>
          <div className="text-white font-medium">{formattedAmount}</div>
        </div>
        <div>
          <div className="text-gray-400">Confirmations</div>
          <div className="text-white">{confirmationText}</div>
        </div>
        <div>
          <div className="text-gray-400">Executed</div>
          <div className={`text-white ${executed ? 'text-green-400' : ''}`}>{executed ? formatTime(executed_at) : 'No'}</div>
        </div>
        <div>
          <div className="text-gray-400">Hash</div>
          <div className="text-white font-mono text-sm">{transaction_hash || execution_hash || hash || '—'}</div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <Button
          onClick={() => onViewDetails && onViewDetails({ tx_id, destination, amount, confirmation_count, executed, coin_type, created_at, created_by, executed_at, transaction_hash, execution_hash, hash })}
          variant="secondary"
          className="flex items-center px-3 py-1 text-sm"
        >
          <Eye className="w-4 h-4 mr-1" /> Details
        </Button>

        <div className="flex gap-2">
          {currentStatus === 'pending' && (
            connectedAddress?.toLowerCase() === created_by?.toLowerCase() ? (
              <Button 
                variant="secondary" 
                className="flex items-center px-3 py-1 text-sm opacity-70 cursor-not-allowed"
                disabled
              >
                <Clock className="w-4 h-4 mr-1" /> Waiting
              </Button>
            ) : (
              <Button 
                variant="primary" 
                className="flex items-center px-3 py-1 text-sm"
                onClick={() => onConfirm && onConfirm(tx_id)}
              >
                <Check className="w-4 h-4 mr-1" /> Confirm
              </Button>
            )
          )}

          {currentStatus === 'ready' && (
            <Button 
              className="flex items-center px-3 py-1 text-sm"
              onClick={() => onExecute && onExecute(tx_id, coin_type)}
            >
              Execute
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export const TransactionsList = ({ transactions = [], wallet, onConfirm, onExecute, onNewTransaction, connectedAddress }) => {
  const [activeTab, setActiveTab] = useState('pending');
  // Remove unused pendingRefreshKey
  // Add state and fetch function for pending transactions
  const [pendingTransactions, setPendingTransactions] = useState([]);
  const fetchPendingTransactions = useCallback(async () => {
    if (!wallet?.address) return;
    const result = await supraApi.getPendingTransactions(wallet.address);
    if (result.success) {
      setPendingTransactions(result.data);
    } else {
      setPendingTransactions([]);
    }
  }, [wallet?.address]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsTransaction, setDetailsTransaction] = useState(null);
  const [allTransactions, setAllTransactions] = useState([]);
  const [currentPage, setCurrentPage] = useState(0); // 0-based pagination
  const [pageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);

  // const parseTransactions = (transactionsData) => {
  //   if (!transactionsData) {
  //     return [];
  //   }
  //   
  //   // Handle direct array of transactions
  //   if (Array.isArray(transactionsData)) {
  //     const flattenedTransactions = [];
  //     
  //     transactionsData.forEach((item) => {
  //       // Handle nested array structure like: [[{tx1}, {tx2}]]
  //       if (Array.isArray(item)) {
  //         item.forEach((transaction) => {
  //           if (transaction && typeof transaction === 'object') {
  //             flattenedTransactions.push(transaction);
  //           }
  //         });
  //       }
  //       // Handle direct transaction objects: [{tx1}, {tx2}]
  //       else if (item && typeof item === 'object') {
  //         flattenedTransactions.push(item);
  //       }
  //     });
  //     
  //     return flattenedTransactions;
  //   }
  //   
  //   return [];
  // };

  // Load all transactions with pagination
  const loadAllTransactions = useCallback(async (page = 0) => {
    if (!wallet?.address) return;
    setIsLoading(true);
    try {
      const result = await supraApi.getAllTransactionsPaginated(wallet.address, page, pageSize);
      if (result.success && result.data) {
        setAllTransactions(result.data.transactions || []);
        setHasNextPage(result.data.hasNextPage || false);
      }
    } catch (error) {
      setAllTransactions([]);
      setHasNextPage(false);
    } finally {
      setIsLoading(false);
    }
  }, [wallet?.address, pageSize]);

  // Load all transactions when switching to "All" tab or changing page
  useEffect(() => {
    if (activeTab === 'all') {
      loadAllTransactions(currentPage);
    }
  }, [activeTab, currentPage, wallet?.address, loadAllTransactions]);

  // Reset page when switching tabs
  useEffect(() => {
    setCurrentPage(0); // Reset to 0-based page
  }, [activeTab]);

  // Re-parse transactions when refresh key changes
  
  // Filter transactions: only show pending transactions (executed: false)
  const displayPendingTransactions = pendingTransactions.filter(transaction => {
    // Only show transactions that are not executed
    return !transaction.executed;
  });

  // Get current display transactions based on active tab
  const getCurrentTransactions = () => {
    if (activeTab === 'pending') {
      return displayPendingTransactions;
    }
    return allTransactions;
  };

  const displayTransactions = getCurrentTransactions();
  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-bold text-white">Transactions</h3>
          <Button 
            onClick={() => { if (onNewTransaction) onNewTransaction(); }}
            className="hidden sm:flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>New Transaction</span>
          </Button>
        </div>

        {/* Filter Tabs (match subscription style) */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'all', label: 'All' },
            { key: 'pending', label: 'Pending' }
          ].map(({ key, label }) => (
            <Button
              key={key}
              onClick={async () => {
                setActiveTab(key);
                if (key === 'pending') {
                  await fetchPendingTransactions();
                }
              }}
              variant={activeTab === key ? 'primary' : 'secondary'}
              className="px-4 py-2 text-sm"
            >
              {label}
            </Button>
          ))}
        </div>

        {isLoading && activeTab === 'all' ? (
          <Card className="p-8">
            <div className="text-center text-gray-400">Loading transactions...</div>
          </Card>
        ) : (
          <div className="space-y-4">
            {displayTransactions && displayTransactions.length > 0 ? (
              displayTransactions.map((transaction, index) => (
                <TransactionItem 
                  key={transaction.tx_id || index} 
                  {...transaction}
                  wallet={wallet}
                  threshold={wallet?.threshold}
                  onConfirm={onConfirm}
                  onExecute={onExecute}
                  connectedAddress={connectedAddress}
                  onViewDetails={(tx) => { setDetailsTransaction(tx); setDetailsOpen(true); }}
                />
              ))
            ) : (
              <EmptyState
                icon={ArrowRightLeft}
                title={activeTab === 'pending' ? "No Pending Transactions" : "No Transactions"}
                description={
                  activeTab === 'pending' 
                    ? "No pending transactions found for this wallet. All transactions have been executed or there are no transactions yet."
                    : "No transactions found for this wallet. Create your first transaction to get started."
                }
              />
            )}

            {activeTab === 'all' && (
              <div className="flex items-center justify-between mt-4">
                <div>
                  <Button onClick={() => { if (currentPage > 0) setCurrentPage(p => Math.max(0, p - 1)); }} variant="secondary" className="px-3 py-1 mr-2" disabled={currentPage === 0}>
                    Previous
                  </Button>
                  <Button onClick={() => { setCurrentPage(p => p + 1); }} variant="secondary" className="px-3 py-1" disabled={!hasNextPage}>
                    Next
                  </Button>
                </div>
                <div className="text-sm text-gray-400">Page {currentPage + 1}</div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Mobile Floating Action Button */}
      <MobileFloatingActionButton onClick={() => onNewTransaction && onNewTransaction()} ariaLabel="New Transaction" />
      <TransactionDetailsModal transaction={detailsTransaction} isOpen={detailsOpen} onClose={() => setDetailsOpen(false)} />
    </>
  );
};