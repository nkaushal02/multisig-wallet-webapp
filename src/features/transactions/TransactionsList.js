import React from 'react';
import { Plus, Check, Clock, ArrowRightLeft } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';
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

  return (
    <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="text-white font-medium">TX #{tx_id}</div>
          <div className="text-sm text-gray-400">To: {formatAddress(destination)}</div>
          <div className="text-xs text-gray-500 mt-1">{formatTime(created_at)}</div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs ${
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
        <div className="text-white font-bold">{formattedAmount}</div>
        <div className="text-sm text-[#43AA0B]">Confirmations: {confirmationText}</div>
      </div>
      {!executed && (
        <div className="flex space-x-2 mt-4">
          {currentStatus === 'pending' && (
            // Check if connected wallet is the same as created_by
            connectedAddress?.toLowerCase() === created_by?.toLowerCase() ? (
              <Button 
                variant="secondary" 
                className="flex-1 flex items-center justify-center opacity-70 cursor-not-allowed"
                disabled
              >
                <Clock className="w-4 h-4 mr-1" /> Waiting for other approval
              </Button>
            ) : (
              <Button 
                variant="primary" 
                className="flex-1 flex items-center justify-center"
                onClick={() => {
                  if (onConfirm && typeof onConfirm === 'function') {
                    onConfirm(tx_id);
                  }
                }}
              >
                <Check className="w-4 h-4 mr-1" /> Confirm
              </Button>
            )
          )}
          {currentStatus === 'ready' && (
            <Button 
              className="flex-1"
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
  // Parse the nested array structure from get_all_transactions_detailed API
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

  const allTransactions = parseTransactions(transactions);
  
  // Filter transactions: only show pending transactions (executed: false)
  const displayTransactions = allTransactions.filter(transaction => {
    // Only show transactions that are not executed
    return !transaction.executed;
  });

  return (
    <div className="space-y-6">
      {/* Header with New Transaction button */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-white">Transactions</h2>
        <Button 
          variant="primary" 
          className="flex items-center"
          onClick={() => {
            if (onNewTransaction && typeof onNewTransaction === 'function') {
              onNewTransaction();
            }
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          New Transaction
        </Button>
      </div>

      {/* Transaction list or empty state */}
      {!displayTransactions || displayTransactions.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={ArrowRightLeft}
            title="No Transactions"
            description="No transactions found for this wallet. Create your first transaction to get started."
          />
        </Card>
      ) : (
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
    </div>
  );
};