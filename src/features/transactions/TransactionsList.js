import React from 'react';
import { Plus, Check, ArrowRightLeft } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';

const TransactionItem = ({ id, destination, amount, confirmations, status }) => (
  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
    <div className="flex justify-between items-start mb-3">
      <div>
        <div className="text-white font-medium">TX #{id}</div>
        <div className="text-sm text-gray-400">To: {destination}</div>
      </div>
      <span className={`px-3 py-1 rounded-full text-xs ${
        status === 'executed' 
          ? 'bg-green-500/20 text-green-400' 
          : 'bg-yellow-500/20 text-yellow-400'
      }`}>
        {status}
      </span>
    </div>
    <div className="flex justify-between items-end">
      <div className="text-white font-bold">{amount} SUPRA</div>
      <div className="text-sm text-[#43AA0B]">Confirmations: {confirmations}</div>
    </div>
    {status === 'pending' && (
      <div className="flex space-x-2 mt-4">
        <Button variant="primary" className="flex-1 flex items-center justify-center">
          <Check className="w-4 h-4 mr-1" /> Confirm
        </Button>
        <Button className="flex-1">Execute</Button>
      </div>
    )}
  </div>
);

export const TransactionsList = ({ wallet, onNewTransaction }) => {
  // Mock transactions - replace with actual data
  const transactions = [
    { id: '1', destination: '0xDEF456...', amount: '500', confirmations: '2/2', status: 'pending' },
    { id: '2', destination: '0xGHI789...', amount: '1000', confirmations: '2/2', status: 'executed' },
  ];

  return (
    <Card>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white">Transactions</h3>
        <Button
          onClick={onNewTransaction}
          variant="primary"
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>New</span>
        </Button>
      </div>
      <div className="space-y-4">
        {transactions && transactions.length > 0 ? (
          transactions.map((tx) => (
            <TransactionItem key={tx.id} {...tx} />
          ))
        ) : (
          <EmptyState
            icon={ArrowRightLeft}
            title="No Transactions Yet"
            description="When you create transactions, they will appear here. Start by submitting your first transaction."
            action={() => {/* onNewTransaction logic */}}
            actionLabel="Create Transaction"
          />
        )}
      </div>
    </Card>
  );
};