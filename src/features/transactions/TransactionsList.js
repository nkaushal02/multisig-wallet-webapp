import React, { useState, useEffect } from 'react';
import { Plus, Check, Clock, ArrowRightLeft, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';
import { MobileFloatingActionButton } from '../../components/ui/MobileFloatingActionButton';
import { supraApi } from '../../utils/supraApi';

const TransactionItem = ({ 
  tx_id, 
  destination, 
  amount, 
  confirmation_count, 
  confirmations, 
  status, 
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
  wallet,
  threshold,
  connectedAddress
}) => {
  // Format amount from Wei to SUPRA (divide by 10^8)
  const formattedAmount = supraApi.formatSupraAmount(amount);
  
  // Format destination address
  const formatAddress = (addr) => {
    if (!addr) return 'Unknown';
    return addr.length > 20 ? `${addr.slice(0, 10)}...${addr.slice(-6)}` : addr;
  };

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

  // Generate SupraScan URL for transactions
  const getSupraScanUrl = () => {
    // Check if we have a transaction hash from execution or other sources
    const txHash = execution_hash || transaction_hash || hash;
    
    if (txHash) {
      return supraApi.getTransactionExplorerUrl(txHash);
    }
    
    // For executed transactions without explicit hash, create a search link using tx_id
    if (executed) {
      return supraApi.getSupraScanSearchUrl(tx_id);
    }
    
    return null;
  };

  const supraScanUrl = getSupraScanUrl();

  return (
    <div className="p-3 sm:p-4 bg-slate-700/30 rounded-lg border border-slate-600">
      <div className="flex justify-between items-start mb-2 sm:mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <div className="text-white font-medium text-sm sm:text-base">TX #{tx_id}</div>
            {supraScanUrl && (
              <a
                href={supraScanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#43AA0B] hover:text-[#5BC20F] transition-colors flex items-center space-x-1 group"
                title={`View ${executed ? 'transaction' : 'search'} on SupraScan`}
              >
                <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4 group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline text-xs opacity-70 group-hover:opacity-100">
                  {executed ? 'View' : 'Search'}
                </span>
              </a>
            )}
          </div>
          <div className="text-xs sm:text-sm text-gray-400">To: {formatAddress(destination)}</div>
          <div className="text-xs text-gray-500 mt-1">{formatTime(created_at)}</div>
          {executed && executed_at && (
            <div className="text-xs text-green-400 mt-1">Executed: {formatTime(executed_at)}</div>
          )}
          {supraScanUrl && (
            <div className="text-xs text-[#43AA0B] mt-1">
              <a 
                href={supraScanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {executed ? '📄 View Transaction' : '🔍 Search Transaction'}
              </a>
            </div>
          )}
        </div>
        <span className={`px-2 py-1 sm:px-3 rounded-full text-xs ${
          currentStatus === 'executed' 
            ? 'bg-green-500/20 text-green-400' 
            : currentStatus === 'ready'
            ? 'bg-blue-500/20 text-blue-400'
            : 'bg-yellow-500/20 text-yellow-400'
        }`}>
          {currentStatus}
        </span>
      </div>
      <div className="flex justify-between items-end">
        <div className="text-white font-bold text-sm sm:text-base">{formattedAmount}</div>
        <div className="text-xs sm:text-sm text-[#43AA0B]">Confirmations: {confirmationText}</div>
      </div>
      {!executed && (
        <div className="flex space-x-2 mt-3 sm:mt-4">
          {currentStatus === 'pending' && (
            // Check if connected wallet is the same as created_by
            connectedAddress?.toLowerCase() === created_by?.toLowerCase() ? (
              <Button 
                variant="secondary" 
                className="flex-1 flex items-center justify-center opacity-70 cursor-not-allowed text-xs sm:text-sm py-2"
                disabled
              >
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> 
                <span className="hidden sm:inline">Waiting for other approval</span>
                <span className="sm:hidden">Waiting</span>
              </Button>
            ) : (
              <Button 
                variant="primary" 
                className="flex-1 flex items-center justify-center text-xs sm:text-sm py-2"
                onClick={() => {
                  if (onConfirm && typeof onConfirm === 'function') {
                    onConfirm(tx_id);
                  }
                }}
              >
                <Check className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> 
                <span>Confirm</span>
              </Button>
            )
          )}
          {currentStatus === 'ready' && (
            <Button 
              className="flex-1 text-xs sm:text-sm py-2"
              onClick={() => {
                if (onExecute && typeof onExecute === 'function') {
                  onExecute(tx_id, coin_type);
                }
              }}
            >
              Execute
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export const TransactionsList = ({ transactions = [], wallet, onConfirm, onExecute, onNewTransaction, connectedAddress }) => {
  const [activeTab, setActiveTab] = useState('pending');
  const [allTransactions, setAllTransactions] = useState([]);
  const [currentPage, setCurrentPage] = useState(0); // 0-based pagination
  const [pageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const parseTransactions = (transactionsData) => {
    if (!transactionsData) {
      return [];
    }
    
    // Handle direct array of transactions
    if (Array.isArray(transactionsData)) {
      const flattenedTransactions = [];
      
      transactionsData.forEach((item) => {
        // Handle nested array structure like: [[{tx1}, {tx2}]]
        if (Array.isArray(item)) {
          item.forEach((transaction) => {
            if (transaction && typeof transaction === 'object') {
              flattenedTransactions.push(transaction);
            }
          });
        }
        // Handle direct transaction objects: [{tx1}, {tx2}]
        else if (item && typeof item === 'object') {
          flattenedTransactions.push(item);
        }
      });
      
      return flattenedTransactions;
    }
    
    return [];
  };

  // Load all transactions with pagination
  const loadAllTransactions = async (page = 0) => {
    if (!wallet?.address) return;
    
    setIsLoading(true);
    try {
      const result = await supraApi.getAllTransactionsPaginated(wallet.address, page, pageSize);
      if (result.success && result.data) {
        setAllTransactions(result.data.transactions || []);
        setHasNextPage(result.data.hasNextPage || false);
        setTotalCount(result.data.totalCount || 0);
      }
    } catch (error) {
      console.error('Error loading all transactions:', error);
      setAllTransactions([]);
      setHasNextPage(false);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  // Load all transactions when switching to "All" tab or changing page
  useEffect(() => {
    if (activeTab === 'all') {
      loadAllTransactions(currentPage);
    }
  }, [activeTab, currentPage, wallet?.address]);

  // Reset page when switching tabs
  useEffect(() => {
    setCurrentPage(0); // Reset to 0-based page
  }, [activeTab]);

  const pendingTransactions = parseTransactions(transactions);
  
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
    <div className="space-y-4 sm:space-y-6">
      {/* Header with New Transaction button */}
      <div className="flex justify-between items-center">
        <h2 className="text-lg sm:text-xl font-bold text-white">Transactions</h2>
        <Button 
          variant="primary" 
          className="hidden sm:flex items-center space-x-2 px-4 py-2"
          onClick={() => {
            if (onNewTransaction && typeof onNewTransaction === 'function') {
              onNewTransaction();
            }
          }}
        >
          <Plus className="w-4 h-4" />
          <span>New Transaction</span>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-800/50 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'pending'
              ? 'bg-[#43AA0B] text-white'
              : 'text-gray-400 hover:text-white hover:bg-slate-700'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'all'
              ? 'bg-[#43AA0B] text-white'
              : 'text-gray-400 hover:text-white hover:bg-slate-700'
          }`}
        >
          All
        </button>
      </div>

      {/* Loading state */}
      {isLoading && activeTab === 'all' && (
        <Card className="p-8">
          <div className="text-center text-gray-400">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#43AA0B] mx-auto mb-4"></div>
            Loading transactions...
          </div>
        </Card>
      )}

      {/* Transaction list or empty state */}
      {!isLoading && (!displayTransactions || displayTransactions.length === 0) ? (
        <Card className="p-8">
          <EmptyState
            icon={ArrowRightLeft}
            title={activeTab === 'pending' ? "No Pending Transactions" : "No Transactions"}
            description={
              activeTab === 'pending' 
                ? "No pending transactions found for this wallet. All transactions have been executed or there are no transactions yet."
                : "No transactions found for this wallet. Create your first transaction to get started."
            }
          />
        </Card>
      ) : !isLoading && (
        <div className="space-y-4">
          {displayTransactions.map((transaction, index) => (
            <TransactionItem 
              key={transaction.tx_id || index} 
              {...transaction}
              wallet={wallet}
              threshold={wallet?.threshold}
              onConfirm={onConfirm}
              onExecute={onExecute}
              connectedAddress={connectedAddress}
            />
          ))}
        </div>
      )}

      {/* Pagination for All tab */}
      {activeTab === 'all' && !isLoading && (displayTransactions.length > 0 || totalCount > 0) && (
        <div className="flex justify-between items-center mt-6">
          <div className="text-gray-400 text-sm">
            {totalCount > 0 && (
              <>Showing {displayTransactions.length} of {totalCount} transactions</>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
              disabled={currentPage === 0}
              className="flex items-center space-x-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </Button>
            
            <span className="text-gray-400 text-sm">
              Page {currentPage + 1}
            </span>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => prev + 1)}
              disabled={!hasNextPage}
              className="flex items-center space-x-1"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
    
    {/* Mobile Floating Action Button */}
    <MobileFloatingActionButton 
      onClick={() => {
        if (onNewTransaction && typeof onNewTransaction === 'function') {
          onNewTransaction();
        }
      }}
      ariaLabel="New Transaction"
    />
    </>
  );
};