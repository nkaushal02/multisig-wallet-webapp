import React, { useState, useEffect } from 'react';
import { supraApi } from '../utils/supraApi';
import { useWalletConnection } from '../hooks/useWalletConnection';

const EmergencySettings = ({ walletAddress, userAddress, onStatusUpdate }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [pendingProposals, setPendingProposals] = useState([]);
  const [loadingProposals, setLoadingProposals] = useState(false);
  
  const { submitTransaction: walletSubmit } = useWalletConnection();

  useEffect(() => {
    checkPauseStatus();
    loadPendingProposals();
  }, [walletAddress]);

  const checkPauseStatus = async () => {
    if (!walletAddress) return;
    
    try {
      setCheckingStatus(true);
      const result = await supraApi.isPaused(walletAddress);
      if (result.success) {
        setIsPaused(result.data.paused);
      }
    } catch (error) {
      console.error('Error checking pause status:', error);
    } finally {
      setCheckingStatus(false);
    }
  };

  const loadPendingProposals = async () => {
    if (!walletAddress) return;
    
    try {
      setLoadingProposals(true);
      const result = await supraApi.getPendingProposals(walletAddress);
      if (result.success && result.data) {
        // Filter for unpause proposals - handle both string and number types
        const unpauseProposals = result.data.filter(proposal => {
          const proposalType = parseInt(proposal.proposal_type);
          
          return (
            proposal.proposal_type === 'UNPAUSE' || 
            proposal.description?.includes('unpause') ||
            proposalType === 5 || // UNPAUSE type as number
            proposal.proposal_type === '5' // UNPAUSE type as string
          );
        });
        
        setPendingProposals(unpauseProposals);
      }
    } catch (error) {
      console.error('Error loading proposals:', error);
    } finally {
      setLoadingProposals(false);
    }
  };

  const handleEmergencyPause = async () => {
    if (!walletAddress || !userAddress || !walletSubmit) return;

    try {
      setLoading(true);
      
      const result = await supraApi.emergencyPause(
        walletSubmit,
        walletAddress,
        (update) => {
          if (onStatusUpdate) {
            onStatusUpdate({
              type: 'emergency_pause',
              status: update.status,
              message: update.message || 'Pausing wallet...',
              data: update
            });
          }
        }
      );

      if (result.success) {
        setIsPaused(true);
        if (onStatusUpdate) {
          onStatusUpdate({
            type: 'emergency_pause',
            status: 'success',
            message: 'Wallet has been emergency paused!',
            data: result
          });
        }
      } else {
        throw new Error(result.error || 'Failed to pause wallet');
      }
    } catch (error) {
      console.error('Emergency pause failed:', error);
      if (onStatusUpdate) {
        onStatusUpdate({
          type: 'emergency_pause',
          status: 'error',
          message: error.message || 'Failed to pause wallet',
          error: error
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProposeUnpause = async () => {
    if (!walletAddress || !userAddress || !walletSubmit) return;

    try {
      setLoading(true);
      
      const result = await supraApi.proposeUnpause(
        walletSubmit,
        walletAddress,
        (update) => {
          if (onStatusUpdate) {
            onStatusUpdate({
              type: 'propose_unpause',
              status: update.status,
              message: update.message || 'Proposing to unpause wallet...',
              data: update
            });
          }
        }
      );

      if (result.success) {
        await loadPendingProposals(); // Refresh proposals
        if (onStatusUpdate) {
          onStatusUpdate({
            type: 'propose_unpause',
            status: 'success',
            message: `Unpause proposal created! Proposal ID: ${result.proposalId || 'Unknown'}`,
            data: result
          });
        }
      } else {
        throw new Error(result.error || 'Failed to create unpause proposal');
      }
    } catch (error) {
      console.error('Propose unpause failed:', error);
      if (onStatusUpdate) {
        onStatusUpdate({
          type: 'propose_unpause',
          status: 'error',
          message: error.message || 'Failed to create unpause proposal',
          error: error
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVoteProposal = async (proposalId, support = true) => {
    if (!walletAddress || !userAddress || !walletSubmit) return;

    try {
      setLoading(true);
      
      const result = await supraApi.voteProposal(
        walletSubmit,
        walletAddress,
        proposalId,
        (update) => {
          if (onStatusUpdate) {
            onStatusUpdate({
              type: 'vote_proposal',
              status: update.status,
              message: update.message || `Voting on proposal ${proposalId}...`,
              data: update
            });
          }
        }
      );

      if (result.success) {
        await loadPendingProposals(); // Refresh proposals
        if (onStatusUpdate) {
          onStatusUpdate({
            type: 'vote_proposal',
            status: 'success',
            message: `Vote cast successfully on proposal ${proposalId}!`,
            data: result
          });
        }
      } else {
        throw new Error(result.error || 'Failed to vote on proposal');
      }
    } catch (error) {
      console.error('Vote proposal failed:', error);
      if (onStatusUpdate) {
        onStatusUpdate({
          type: 'vote_proposal',
          status: 'error',
          message: error.message || 'Failed to vote on proposal',
          error: error
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteProposal = async (proposalId) => {
    if (!walletAddress || !userAddress || !walletSubmit) return;

    try {
      setLoading(true);
      
      const result = await supraApi.executeProposal(
        walletSubmit,
        walletAddress,
        proposalId,
        (update) => {
          if (onStatusUpdate) {
            onStatusUpdate({
              type: 'execute_proposal',
              status: update.status,
              message: update.message || `Executing proposal ${proposalId}...`,
              data: update
            });
          }
        }
      );

      if (result.success) {
        setIsPaused(false); // Assume successful unpause execution
        await loadPendingProposals(); // Refresh proposals
        await checkPauseStatus(); // Refresh pause status
        if (onStatusUpdate) {
          onStatusUpdate({
            type: 'execute_proposal',
            status: 'success',
            message: `Proposal ${proposalId} executed successfully! Wallet unpaused.`,
            data: result
          });
        }
      } else {
        throw new Error(result.error || 'Failed to execute proposal');
      }
    } catch (error) {
      console.error('Execute proposal failed:', error);
      if (onStatusUpdate) {
        onStatusUpdate({
          type: 'execute_proposal',
          status: 'error',
          message: error.message || 'Failed to execute proposal',
          error: error
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          Emergency Controls
        </h3>
        
        {checkingStatus ? (
          <div className="w-6 h-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
        ) : (
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            isPaused 
              ? 'bg-red-100 text-red-800 border border-red-200' 
              : 'bg-green-100 text-green-800 border border-green-200'
          }`}>
            {isPaused ? 'PAUSED' : 'ACTIVE'}
          </div>
        )}
      </div>

      {/* Current Status & Primary Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {!isPaused ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="font-medium text-red-900 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Emergency Pause
            </h4>
            <p className="text-red-700 text-sm mb-3">
              Instantly pause all wallet operations. Any owner can trigger this in case of suspected hack or security breach.
            </p>
            <button
              onClick={handleEmergencyPause}
              disabled={loading}
              className="w-full px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Pausing...' : 'Emergency Pause Wallet'}
            </button>
          </div>
        ) : (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h4 className="font-medium text-orange-900 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m6-10V5a2 2 0 00-2-2H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V10l-6-6z" />
              </svg>
              Propose Unpause
            </h4>
            <p className="text-orange-700 text-sm mb-3">
              Create a proposal to unpause the wallet. Requires governance voting to execute.
            </p>
            <button
              onClick={handleProposeUnpause}
              disabled={loading}
              className="w-full px-4 py-2 bg-orange-600 text-white font-medium rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating Proposal...' : 'Propose Unpause'}
            </button>
          </div>
        )}

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">How it works</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>\u2022 Emergency pause: Instant action by any owner</li>
            <li>\u2022 Unpause: Requires governance proposal + voting</li>
            <li>\u2022 Blocked operations when paused: transfers, proposals</li>
            <li>\u2022 Always allowed: viewing data, voting on proposals</li>
          </ul>
        </div>
      </div>

      {/* Pending Unpause Proposals */}
      {isPaused && (
        <div className="border-t border-gray-200 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-900">Pending Unpause Proposals</h4>
            <button
              onClick={loadPendingProposals}
              disabled={loadingProposals}
              className="text-sm text-blue-600 hover:text-blue-700 disabled:opacity-50"
            >
              {loadingProposals ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {loadingProposals ? (
            <div className="text-center py-4">
              <div className="w-6 h-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 mx-auto"></div>
              <p className="text-gray-500 text-sm mt-2">Loading proposals...</p>
            </div>
          ) : pendingProposals.length > 0 ? (
            <div className="space-y-3">
              {pendingProposals.map((proposal, index) => (
                <div key={proposal.proposal_id || index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-blue-900">
                      Proposal #{proposal.proposal_id || index + 1} - {supraApi.getProposalTypeText(proposal.proposal_type)}
                    </span>
                    <span className="text-sm text-blue-700">
                      Votes: {proposal.votes?.length || 0}
                    </span>
                  </div>
                  
                  <div className="text-xs text-blue-600 mb-2">
                    Created by: {proposal.created_by ? supraApi.formatAddress(proposal.created_by) : 'Unknown'}
                  </div>
                  
                  <p className="text-sm text-blue-800 mb-3">
                    {proposal.description || `Proposal to ${supraApi.getProposalTypeText(proposal.proposal_type).toLowerCase()}`}
                  </p>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleVoteProposal(proposal.proposal_id)}
                      disabled={loading || (proposal.votes && proposal.votes.includes(userAddress))}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                      {proposal.votes && proposal.votes.includes(userAddress) ? 'Already Voted' : 'Vote Yes'}
                    </button>
                    
                    {!proposal.executed && (
                      <button
                        onClick={() => handleExecuteProposal(proposal.proposal_id)}
                        disabled={loading}
                        className="flex-1 px-3 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 disabled:opacity-50"
                      >
                        Execute
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              <svg className="w-12 h-12 mx-auto text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-sm">No pending unpause proposals</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmergencySettings;
