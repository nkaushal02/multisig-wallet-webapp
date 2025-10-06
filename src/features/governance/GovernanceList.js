import React from 'react';
import { Plus, Vote } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';

const ProposalItem = ({ type, description, votes, status }) => (
  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
    <div className="flex justify-between items-start mb-3">
      <div>
        <div className="text-purple-400 font-medium">{type}</div>
        <div className="text-sm text-gray-400">{description}</div>
      </div>
      <span className={`px-3 py-1 rounded-full text-xs ${
        status === 'ready' 
          ? 'bg-green-500/20 text-green-400' 
          : 'bg-yellow-500/20 text-yellow-400'
      }`}>
        {status}
      </span>
    </div>
    <div className="flex justify-between">
      <div className="text-sm text-gray-400">
        Votes: <span className="text-white font-bold">{votes}</span>
      </div>
      {status === 'ready' && (
        <Button className="px-3 py-1 text-sm bg-green-600 hover:bg-green-700">
          Execute
        </Button>
      )}
    </div>
  </div>
);

export const GovernanceList = ({ wallet }) => {
  // Mock proposals - replace with actual data
  const proposals = [
    { 
      type: 'Add Owner', 
      description: 'Add 0xJKL012... as owner', 
      votes: '1/2', 
      status: 'pending' 
    },
    { 
      type: 'Increase Limit', 
      description: 'Increase to 10,000 SUPRA', 
      votes: '2/2', 
      status: 'ready' 
    },
  ];

  return (
    <Card>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white">Proposals</h3>
        <Button className="flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>New</span>
        </Button>
      </div>
      <div className="space-y-4">
        {proposals && proposals.length > 0 ? (
          proposals.map((proposal, idx) => (
            <ProposalItem key={idx} {...proposal} />
          ))
        ) : (
          <EmptyState
            icon={Vote}
            title="No Proposals Yet"
            description="Governance proposals for wallet changes will appear here. Create proposals to modify owners, thresholds, or limits."
            action={() => {/* onNewProposal logic */}}
            actionLabel="Create Proposal"
          />
        )}
      </div>
    </Card>
  );
};