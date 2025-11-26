import React, { useState, useEffect, useCallback } from 'react';
import { Vote, Check, Clock, ExternalLink } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';
import { supraApi } from '../../utils/supraApi';
import { useWalletConnection } from '../../hooks/useWalletConnection';
import { TransactionProgressModal } from '../transactions/TransactionProgressModal';

const ProposalItem = ({ 
  proposal_id, 
  proposal_type, 
  created_by, 
  target_address, 
  new_value, 
  votes, 
  executed, 
  created_at, 
  wallet,
  connectedAddress,
  currentThreshold,
  onVote,
  onExecute 
}) => {
  // Map proposal types to readable names
  const getProposalTypeName = (type) => {
    switch (parseInt(type)) {
      case 1: return 'Remove Owner';
      case 2: return 'Change Threshold';
      case 3: return 'Add Owner';
      case 4: return 'Increase Transfer Limit';
      case 5: return 'Unpause Wallet';
      default: return 'Unknown Proposal';
    }
  };

  // Get proposal description based on type
  const getProposalDescription = (type, targetAddress, newValue) => {
    switch (parseInt(type)) {
      case 1: // Remove Owner
        return `Remove owner: ${targetAddress ? `${targetAddress.slice(0, 10)}...${targetAddress.slice(-6)}` : 'Unknown'}`;
      case 2: // Change Threshold
        return `Change threshold to: ${newValue} signatures`;
      case 3: // Add Owner
        return `Add owner: ${targetAddress ? `${targetAddress.slice(0, 10)}...${targetAddress.slice(-6)}` : 'Unknown'}`;
      case 4: // Increase Transfer Limit
        const formattedAmount = supraApi.formatSupraAmount(parseInt(newValue || 0));
        return `Increase transfer limit to: ${formattedAmount}`;
      case 5: // Unpause Wallet
        return 'Resume normal wallet operations (unpause)';
      default:
        return 'Unknown proposal type';
    }
  };

  // Check if connected wallet has already voted
  const hasUserVoted = votes && Array.isArray(votes) && connectedAddress && 
    votes.some(voterAddress => voterAddress.toLowerCase() === connectedAddress.toLowerCase());

  // Check if this is the proposal creator (for future use)
  // const isCreator = connectedAddress && created_by && 
  //   connectedAddress.toLowerCase() === created_by.toLowerCase();

  // Determine button state
  const getButtonState = () => {
    if (executed) {
      return { type: 'executed', label: 'Executed', disabled: true };
    }
    
    // Check if proposal has enough votes to execute (priority over voting status)
    const voteCount = votes ? votes.length : 0;
    const threshold = currentThreshold || wallet?.threshold || 1;
    
    if (voteCount >= threshold) {
      return { type: 'execute', label: 'Execute', disabled: false };
    }
    
    if (hasUserVoted) {
      return { type: 'waiting', label: 'Waiting for Other Votes', disabled: true };
    }
    
    return { type: 'vote', label: 'Vote', disabled: false };
  };

  const buttonState = getButtonState();
  const voteCount = votes ? votes.length : 0;
  const threshold = currentThreshold || wallet?.threshold || 1;
  
  // Format timestamp
  const formatTime = (timestamp) => {
    if (!timestamp || timestamp === '0') return 'Unknown';
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString();
  };

  return (
    <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="text-purple-400 font-medium mb-1">
            {getProposalTypeName(proposal_type)} #{proposal_id}
          </div>
          <div className="text-sm text-gray-400 mb-1">
            {getProposalDescription(proposal_type, target_address, new_value)}
          </div>
          <div className="text-xs text-gray-500">
            Created: {formatTime(created_at)} by {created_by ? `${created_by.slice(0, 10)}...${created_by.slice(-6)}` : 'Unknown'}
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs ${
          executed
            ? 'bg-green-500/20 text-green-400'
            : voteCount >= threshold
            ? 'bg-blue-500/20 text-blue-400'
            : 'bg-yellow-500/20 text-yellow-400'
        }`}>
          {executed ? 'executed' : voteCount >= threshold ? 'ready' : 'pending'}
        </span>
      </div>
      
      <div className="flex justify-between items-end">
        <div className="text-sm text-[#00d68f]">
          Votes: {voteCount}/{threshold}
        </div>
        
        <div className="flex space-x-2">
          {buttonState.type === 'vote' && (
            <Button 
              variant="primary" 
              className="flex items-center justify-center px-3 py-1 text-sm"
              onClick={() => onVote && onVote(proposal_id)}
              disabled={buttonState.disabled}
            >
              <Check className="w-4 h-4 mr-1" /> {buttonState.label}
            </Button>
          )}
          
          {buttonState.type === 'execute' && (
            <Button 
              className="flex items-center justify-center px-3 py-1 text-sm bg-green-600 hover:bg-green-700"
              onClick={() => onExecute && onExecute(proposal_id)}
              disabled={buttonState.disabled}
            >
              <ExternalLink className="w-4 h-4 mr-1" /> {buttonState.label}
            </Button>
          )}
          
          {buttonState.type === 'waiting' && (
            <Button 
              variant="secondary" 
              className="flex items-center justify-center px-3 py-1 text-sm opacity-70 cursor-not-allowed"
              disabled
            >
              <Clock className="w-4 h-4 mr-1" /> {buttonState.label}
            </Button>
          )}
          
          {buttonState.type === 'executed' && (
            <Button 
              variant="secondary" 
              className="flex items-center justify-center px-3 py-1 text-sm opacity-70 cursor-not-allowed"
              disabled
            >
              <Check className="w-4 h-4 mr-1" /> {buttonState.label}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export const GovernanceList = ({ wallet }) => {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentThreshold, setCurrentThreshold] = useState(null);
  const [transactionProgress, setTransactionProgress] = useState({
    isOpen: false,
    stage: null,
    txHash: null,
    error: null,
    statusInfo: null,
    explorerUrl: null
  });

  const { submitTransaction: walletSubmit, connectedAddress } = useWalletConnection();

  // Parse the nested array structure from get_pending_proposals API
  const parseProposals = (proposalsData) => {
    if (!proposalsData) {
      return [];
    }
    
    // Handle direct array of proposals
    if (Array.isArray(proposalsData)) {
      const flattenedProposals = [];
      
      proposalsData.forEach((item) => {
        // Handle nested array structure like: [[{proposal1}, {proposal2}]]
        if (Array.isArray(item)) {
          item.forEach((proposal) => {
            if (proposal && typeof proposal === 'object') {
              flattenedProposals.push(proposal);
            }
          });
        }
        // Handle direct proposal objects: [{proposal1}, {proposal2}]
        else if (item && typeof item === 'object') {
          flattenedProposals.push(item);
        }
      });
      return flattenedProposals;
    }
    return [];
  };

  // Load proposals from blockchain
  const loadProposals = useCallback(async () => {
    if (!wallet?.address) return;
    
    try {
      setLoading(true);
      
      // Get both pending proposals and current threshold from blockchain
      const [proposalsResult, thresholdResult] = await Promise.all([
        supraApi.getPendingProposals(wallet.address),
        supraApi.getThreshold(wallet.address)
      ]);
      
      // Handle proposals
      if (proposalsResult.success) {
        const parsedProposals = parseProposals(proposalsResult.data);
        setProposals(parsedProposals);
      } else {
        console.error('Error loading proposals:', proposalsResult.error);
        setProposals([]);
      }
      
      // Handle threshold - use fresh blockchain data
      if (thresholdResult.success && thresholdResult.data?.threshold) {
        setCurrentThreshold(thresholdResult.data.threshold);
      } else {
        console.error('Error loading threshold:', thresholdResult.error);
        // Fallback to wallet threshold
        setCurrentThreshold(wallet?.threshold || 1);
      }
    } catch (error) {
      console.error('Error loading proposals data:', error);
      setProposals([]);
      setCurrentThreshold(wallet?.threshold || 1);
    } finally {
      setLoading(false);
    }
  }, [wallet?.address, wallet?.threshold]);

  // Load proposals when wallet changes
  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  // Handle voting on a proposal
  const handleVoteProposal = async (proposalId) => {
    try {
      // Force-close modal before opening for new action
      setTransactionProgress(prev => ({ ...prev, isOpen: false }));
      setTimeout(() => {
        setTransactionProgress({
          isOpen: true,
          stage: 'voting',
          txHash: null,
          error: null,
          statusInfo: null,
          operationType: 'proposal'
        });
      }, 50);

      // Use unified transaction handling
      const result = await supraApi.voteProposal(
        walletSubmit, 
        wallet.address, 
        proposalId,
        // Progress update callback
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      // Refresh proposals list if successful
      if (result.success) {
        setTimeout(() => {
          loadProposals();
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

  // Handle executing a proposal
  const handleExecuteProposal = async (proposalId) => {
    try {
      // Force-close modal before opening for new action
      setTransactionProgress(prev => ({ ...prev, isOpen: false }));
      setTimeout(() => {
        setTransactionProgress({
          isOpen: true,
          stage: 'executing',
          txHash: null,
          error: null,
          statusInfo: null,
          operationType: 'proposal'
        });
      }, 50);

      // Use unified transaction handling
      const result = await supraApi.executeProposal(
        walletSubmit, 
        wallet.address, 
        proposalId,
        // Progress update callback
        (progressUpdate) => {
          setTransactionProgress(prev => ({
            ...prev,
            ...progressUpdate
          }));
        }
      );

      // Refresh proposals list if successful
      if (result.success) {
        setTimeout(() => {
          loadProposals();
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

  // Close progress modal
  const handleCloseProgress = () => {
    setTransactionProgress(prev => ({ ...prev, isOpen: false }));
    
    // Refresh proposals after successful transaction
    if (transactionProgress.stage === 'success') {
      setTimeout(() => {
        loadProposals();
      }, 1000);
    }
  };

  const displayProposals = parseProposals(proposals);

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-bold text-white">Governance Proposals</h3>
          {/* Removed New button as requested */}
        </div>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="text-gray-400">Loading proposals...</div>
          </div>
        ) : (
          <div className="space-y-4">
            {displayProposals && displayProposals.length > 0 ? (
              displayProposals.map((proposal) => (
                <ProposalItem 
                  key={proposal.proposal_id} 
                  {...proposal}
                  wallet={wallet}
                  connectedAddress={connectedAddress}
                  currentThreshold={currentThreshold}
                  onVote={handleVoteProposal}
                  onExecute={handleExecuteProposal}
                />
              ))
            ) : (
              <EmptyState
                icon={Vote}
                title="No Proposals"
                description="No governance proposals found for this wallet. Proposals for adding/removing owners, changing thresholds, or increasing limits will appear here."
              />
            )}
          </div>
        )}
      </Card>

      {/* Transaction Progress Modal */}
      <TransactionProgressModal
        isOpen={transactionProgress.isOpen}
        onClose={handleCloseProgress}
        stage={transactionProgress.stage}
        txHash={transactionProgress.txHash}
        error={transactionProgress.error}
        statusInfo={transactionProgress.statusInfo}
        explorerUrl={transactionProgress.explorerUrl}
        operationType={transactionProgress.operationType || 'proposal'}
      />
    </>
  );
};