import React from 'react';
import { LazyLoader, CardSkeleton, TableSkeleton } from '../../components/ui/LazyLoader';
import { useLazyLoad, useSequentialLoad } from '../../hooks/useLazyLoad';

export const LazyDashboard = ({ 
  walletAddress, 
  supraApi, 
  children 
}) => {
  // Sequential loading for main dashboard sections
  const dashboardSections = [
    {
      id: 'wallet-overview',
      load: async () => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return { loaded: true, section: 'overview' };
      }
    },
    {
      id: 'transactions',
      load: async () => {
        if (supraApi && walletAddress) {
          const transactions = await supraApi.getAllTransactions(walletAddress);
          return { transactions, section: 'transactions' };
        }
        return { transactions: [], section: 'transactions' };
      }
    },
    {
      id: 'proposals',
      load: async () => {
        if (supraApi && walletAddress) {
          const proposals = await supraApi.getProposals(walletAddress);
          return { proposals, section: 'proposals' };
        }
        return { proposals: [], section: 'proposals' };
      }
    }
  ];

  const {
    loadedItems,
    loading: dashboardLoading,
    isLoaded,
    getItemById,
    loadedCount,
    totalItems
  } = useSequentialLoad(dashboardSections, 400);

  // Loading progress indicator
  const LoadingProgress = () => (
    <div className="card mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-white">Loading Dashboard</h3>
        <span className="text-sm text-gray-400">
          {loadedCount}/{totalItems}
        </span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-2">
        <div 
          className="bg-primary h-2 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${(loadedCount / totalItems) * 100}%` }}
        />
      </div>
      <div className="mt-2 text-sm text-gray-400">
        {loadedCount === 0 && 'Initializing...'}
        {loadedCount === 1 && 'Loading wallet overview...'}
        {loadedCount === 2 && 'Loading transactions...'}
        {loadedCount === 3 && 'Loading proposals...'}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Show loading progress */}
      {dashboardLoading && <LoadingProgress />}

      {/* Wallet Overview Section */}
      <LazyLoader
        loading={!isLoaded('wallet-overview')}
        skeleton={() => (
          <div className="space-y-6">
            <div className="grid-4">
              {[...Array(4)].map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
            <CardSkeleton className="h-32" />
            <CardSkeleton className="h-40" />
          </div>
        )}
        fadeIn={true}
      >
        {React.cloneElement(children, { 
          lazyMode: true,
          supraApi,
          walletAddress 
        })}
      </LazyLoader>

      {/* Transactions Section */}
      <LazyLoader
        loading={!isLoaded('transactions')}
        skeleton={() => (
          <div className="card">
            <div className="h-6 bg-slate-600 rounded w-32 mb-4"></div>
            <TableSkeleton rows={5} cols={4} />
          </div>
        )}
        fadeIn={true}
      >
        {isLoaded('transactions') && (
          <TransactionsSection 
            data={getItemById('transactions')?.data?.transactions || []}
          />
        )}
      </LazyLoader>

      {/* Proposals Section */}
      <LazyLoader
        loading={!isLoaded('proposals')}
        skeleton={() => (
          <div className="card">
            <div className="h-6 bg-slate-600 rounded w-24 mb-4"></div>
            <TableSkeleton rows={3} cols={3} />
          </div>
        )}
        fadeIn={true}
      >
        {isLoaded('proposals') && (
          <ProposalsSection 
            data={getItemById('proposals')?.data?.proposals || []}
          />
        )}
      </LazyLoader>
    </div>
  );
};

// Lazy Transactions Section
const TransactionsSection = ({ data }) => {
  const { 
    data: processedTransactions, 
    loading, 
    error 
  } = useLazyLoad(
    async () => {
      // Process transaction data
      await new Promise(resolve => setTimeout(resolve, 300));
      return data.map(tx => ({
        id: tx.id || Math.random(),
        hash: tx.hash,
        amount: tx.amount,
        status: tx.status,
        timestamp: tx.timestamp
      }));
    },
    [data]
  );

  return (
    <div className="card">
      <h3 className="text-lg font-bold text-white mb-4">
        Recent Transactions
        {loading && <span className="loading-dots ml-2"></span>}
      </h3>
      
      <LazyLoader
        loading={loading}
        error={error}
        skeleton={() => <TableSkeleton rows={5} cols={4} />}
      >
        {processedTransactions && processedTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 text-gray-400">Hash</th>
                  <th className="text-left py-3 text-gray-400">Amount</th>
                  <th className="text-left py-3 text-gray-400">Status</th>
                  <th className="text-left py-3 text-gray-400">Time</th>
                </tr>
              </thead>
              <tbody>
                {processedTransactions.map((tx, index) => (
                  <tr 
                    key={tx.id}
                    className="lazy-stagger border-b border-slate-800"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <td className="py-3 text-white font-mono text-sm">
                      {tx.hash ? `${tx.hash.slice(0, 8)}...${tx.hash.slice(-8)}` : 'N/A'}
                    </td>
                    <td className="py-3 text-white">{tx.amount || 'N/A'}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded text-xs ${
                        tx.status === 'confirmed' ? 'bg-green-600/20 text-green-400' :
                        tx.status === 'pending' ? 'bg-yellow-600/20 text-yellow-400' :
                        'bg-red-600/20 text-red-400'
                      }`}>
                        {tx.status || 'Unknown'}
                      </span>
                    </td>
                    <td className="py-3 text-gray-400 text-sm">
                      {tx.timestamp || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8">
            No transactions found
          </div>
        )}
      </LazyLoader>
    </div>
  );
};

// Lazy Proposals Section  
const ProposalsSection = ({ data }) => {
  const { 
    data: processedProposals, 
    loading, 
    error 
  } = useLazyLoad(
    async () => {
      await new Promise(resolve => setTimeout(resolve, 200));
      return data.map(proposal => ({
        id: proposal.id || Math.random(),
        title: proposal.title,
        votes: proposal.votes,
        status: proposal.status
      }));
    },
    [data]
  );

  return (
    <div className="card">
      <h3 className="text-lg font-bold text-white mb-4">
        Active Proposals
        {loading && <span className="loading-dots ml-2"></span>}
      </h3>
      
      <LazyLoader
        loading={loading}
        error={error}
        skeleton={() => <TableSkeleton rows={3} cols={3} />}
      >
        {processedProposals && processedProposals.length > 0 ? (
          <div className="space-y-3">
            {processedProposals.map((proposal, index) => (
              <div 
                key={proposal.id}
                className="lazy-stagger p-4 bg-slate-700/30 rounded-lg"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-white font-medium">{proposal.title || 'Untitled Proposal'}</h4>
                    <p className="text-sm text-gray-400">Votes: {proposal.votes || '0/0'}</p>
                  </div>
                  <span className={`px-3 py-1 rounded text-sm ${
                    proposal.status === 'active' ? 'bg-blue-600/20 text-blue-400' :
                    proposal.status === 'passed' ? 'bg-green-600/20 text-green-400' :
                    'bg-red-600/20 text-red-400'
                  }`}>
                    {proposal.status || 'Unknown'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8">
            No active proposals
          </div>
        )}
      </LazyLoader>
    </div>
  );
};