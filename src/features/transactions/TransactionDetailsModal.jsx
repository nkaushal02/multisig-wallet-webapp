import React from 'react';
import { X, Clock, ExternalLink, FileText, User } from 'lucide-react';
import { Button } from '../../components/ui';
import { supraApi } from '../../utils/supraApi';

export const TransactionDetailsModal = ({ transaction, isOpen, onClose }) => {
  if (!isOpen || !transaction) return null;

  const formatTime = (timestamp) => {
    if (!timestamp || timestamp === '0') return 'Unknown';
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString();
  };

  const formatAddress = (addr) => {
    if (!addr || addr === '0x') return 'Not set';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formattedAmount = supraApi.formatSupraAmount(transaction.amount);
  const supraScanUrl = transaction.execution_hash || transaction.transaction_hash || transaction.hash
    ? supraApi.getTransactionExplorerUrl(transaction.execution_hash || transaction.transaction_hash || transaction.hash)
    : (transaction.executed ? supraApi.getSupraScanSearchUrl(transaction.tx_id) : null);

  const statusLabel = transaction.executed ? 'Executed' : (parseInt(transaction.confirmation_count || '0') >= (transaction.threshold || 0) ? 'Ready' : 'Pending');
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg border border-slate-600 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-600">
          <div>
            <h2 className="text-xl font-semibold text-white">Transaction Details</h2>
            <p className="text-slate-400 mt-1">TX #{transaction.tx_id || transaction.id || '—'}</p>
            <p className="text-slate-400 mt-1">Created: {formatTime(transaction.created_at)}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${transaction.executed ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
              {statusLabel}
            </span>
            <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                Details
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Amount:</span>
                  <span className="text-white font-medium">{formattedAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Destination:</span>
                  <span className="text-white font-mono text-sm">{formatAddress(transaction.destination)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Confirmations:</span>
                  <span className="text-white">{transaction.confirmation_count || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Created by:</span>
                  <span className="text-white font-mono text-sm">{formatAddress(transaction.created_by)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <User className="w-5 h-5 text-green-400" />
                Network
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-400">Coin Type:</span>
                  <span className="text-white">{transaction.coin_type || 'SUPRA'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction Hash:</span>
                  <span className="text-white font-mono text-sm">{transaction.transaction_hash || transaction.execution_hash || transaction.hash || '—'}</span>
                </div>
                {supraScanUrl && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Explorer:</span>
                    <a href={supraScanUrl} target="_blank" rel="noopener noreferrer" className="text-[#00d68f] hover:underline flex items-center gap-2">
                      <ExternalLink className="w-4 h-4" />
                      <span className="text-sm">View on SupraScan</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-400" />
              Timing
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <div className="text-slate-400 text-sm">Created At</div>
                <div className="text-white font-medium">{formatTime(transaction.created_at)}</div>
              </div>
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <div className="text-slate-400 text-sm">Executed At</div>
                <div className="text-white font-medium">{formatTime(transaction.executed_at)}</div>
              </div>
              <div className="bg-slate-700/30 p-4 rounded-lg">
                <div className="text-slate-400 text-sm">Last Update</div>
                <div className="text-white font-medium">{formatTime(transaction.updated_at || transaction.executed_at || transaction.created_at)}</div>
              </div>
            </div>
          </div>

          <details className="group">
            <summary className="cursor-pointer text-white font-medium hover:text-blue-400 transition-colors">Technical Details</summary>
            <div className="mt-4 bg-slate-900/50 p-4 rounded-lg font-mono text-sm">
              <pre className="text-slate-300 whitespace-pre-wrap">{JSON.stringify(transaction, null, 2)}</pre>
            </div>
          </details>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t border-slate-600">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
};

export default TransactionDetailsModal;
