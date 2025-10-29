import React from 'react';
import { Modal, Button } from '../../components/ui';
import { CheckCircle, ExternalLink, Loader2 } from 'lucide-react';

const OPERATION_CONFIG = {
  transaction: {
    submitting: {
      title: "Submitting Transaction",
      description: "Please confirm the transaction in your wallet..."
    },
    confirming: {
      title: "Confirming Transaction",
      description: "Please confirm the transaction in your wallet..."
    },
    executing: {
      title: "Executing Transaction",
      description: "Executing the transaction on the blockchain. Please wait..."
    },
    success: {
      title: "Transaction Complete!",
      description: "Your transaction has been confirmed and executed. You can track the status on the blockchain explorer.",
      nextSteps: "Other wallet owners may need to sign this transaction. Once enough signatures are collected, the transaction will be executed automatically."
    },
    error: {
      title: "Transaction Failed",
      description: "There was an error processing your transaction."
    }
  },
  proposal: {
    submitting: {
      title: "Creating Proposal",
      description: "Please confirm the proposal creation in your wallet..."
    },
    voting: {
      title: "Vote on Proposal",
      description: "Please confirm your vote in your wallet..."
    },
    executing: {
      title: "Executing Proposal",
      description: "Please confirm the proposal execution in your wallet..."
    },
    confirming: {
      title: "Confirming Proposal",
      description: "Verifying proposal submission on blockchain..."
    },
    success: {
      title: "Proposal Action Successful!",
      description: "Your action on the proposal has been processed. You can track the status on the blockchain explorer.",
      nextSteps: "Other wallet owners can now vote or execute this proposal as required."
    },
    error: {
      title: "Proposal Action Failed",
      description: "There was an error processing your action on the proposal."
    }
  },
  emergency_pause: {
    submitting: {
      title: "Emergency Pause",
      description: "Please confirm the emergency pause in your wallet..."
    },
    confirming: {
      title: "Processing Emergency Pause",
      description: "Executing emergency pause on blockchain..."
    },
    success: {
      title: "Wallet Emergency Paused!",
      description: "The wallet has been successfully paused. All transactions and operations are now blocked until the wallet is unpaused through governance.",
      nextSteps: "To unpause the wallet, create an unpause proposal through governance that other owners must approve."
    },
    error: {
      title: "Emergency Pause Failed",
      description: "There was an error pausing the wallet."
    }
  },
  propose_unpause: {
    submitting: {
      title: "Creating Unpause Proposal",
      description: "Please confirm the unpause proposal in your wallet..."
    },
    voting: {
      title: "Vote on Unpause Proposal",
      description: "Please confirm your vote to unpause in your wallet..."
    },
    executing: {
      title: "Execute Unpause Proposal",
      description: "Please confirm the execution of the unpause proposal in your wallet..."
    },
    confirming: {
      title: "Submitting Unpause Proposal",
      description: "Creating governance proposal to unpause wallet..."
    },
    success: {
      title: "Unpause Proposal Created!",
      description: "Your unpause proposal has been submitted and is now ready for voting by other wallet owners.",
      nextSteps: "Other wallet owners must vote to approve this unpause proposal. Once approved, the wallet will be restored to normal operation."
    },
    error: {
      title: "Unpause Proposal Failed",
      description: "There was an error creating the unpause proposal."
    }
  },
  owner_management: {
    submitting: {
      title: "Owner Management Proposal",
      description: "Please confirm the owner management proposal in your wallet..."
    },
    voting: {
      title: "Vote on Owner Proposal",
      description: "Please confirm your vote on the owner management proposal in your wallet..."
    },
    executing: {
      title: "Execute Owner Proposal",
      description: "Please confirm the execution of the owner management proposal in your wallet..."
    },
    confirming: {
      title: "Confirming Owner Proposal",
      description: "Submitting owner management proposal to blockchain..."
    },
    success: {
      title: "Owner Management Proposal Created!",
      description: "Your owner management proposal has been submitted and requires approval from other wallet owners.",
      nextSteps: "Other wallet owners need to vote on this proposal. Once approved, the ownership changes will take effect."
    },
    error: {
      title: "Owner Proposal Failed",
      description: "There was an error creating the owner management proposal."
    }
  },
  // ...existing code...
  // ...existing code...
  // ...existing code...
  subscription: {
    submitting: {
      title: "Creating Subscription",
      description: "Please confirm the subscription setup in your wallet..."
    },
    confirming: {
      title: "Setting Up Subscription",
      description: "Creating recurring payment subscription on blockchain..."
    },
      approving: {
        title: "Approve Subscription",
        description: "Please confirm the subscription approval in your wallet..."
      },
      executing_payment: {
        title: "Execute Subscription Payment",
        description: "Please confirm the payment execution for this subscription in your wallet..."
      },
    success: {
      title: "Subscription Created Successfully!",
      description: "Your recurring payment subscription has been set up and will execute automatically according to the schedule.",
      nextSteps: "The subscription will run automatically. You can manage or cancel it from the Subscriptions section."
    },
    error: {
      title: "Subscription Setup Failed",
      description: "There was an error setting up the subscription."
    }
  }
};

interface TransactionProgressModalProps {
  isOpen: any;
  onClose: any;
  stage: any;
  txHash: any;
  error: any;
  explorerUrl: any;
  statusInfo: any;
  operationType?: string;
  title: any;
  successMessage: any;
  successDescription: any;
}

export const TransactionProgressModal: React.FC<TransactionProgressModalProps> = ({ 
  isOpen, 
  onClose, 
  stage, // 'submitting', 'confirming', 'success', 'error'
  txHash, 
  error,
  explorerUrl,
  statusInfo, // { attempt, maxAttempts, status }
  operationType = 'transaction', // 'transaction', 'proposal', 'emergency_pause', 'propose_unpause', 'owner_management', 'subscription'
  title, // Custom title override
  successMessage, // Custom success message override
  successDescription // Custom success description override
}) => {
  const getContent = (stage) => {
    const config = OPERATION_CONFIG[operationType] || OPERATION_CONFIG.transaction;
    return config[stage] || OPERATION_CONFIG.transaction[stage];
  };

  const renderContent = () => {
    const content = getContent(stage);
    
    switch (stage) {
      case 'submitting':
        return (
          <div className="text-center py-8">
            <Loader2 className="w-16 h-16 text-[#43AA0B] mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-bold text-white mb-2">{title || content.title}</h3>
            <p className="text-gray-400 mb-4">{content.description}</p>
          </div>
        );

      case 'voting':
        return (
          <div className="text-center py-8">
            <Loader2 className="w-16 h-16 text-[#43AA0B] mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-bold text-white mb-2">{title || content.title}</h3>
            <p className="text-gray-400 mb-4">{content.description}</p>
          </div>
        );

      case 'executing':
        return (
          <div className="text-center py-8">
            <Loader2 className="w-16 h-16 text-[#43AA0B] mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-bold text-white mb-2">{title || content.title}</h3>
            <p className="text-gray-400 mb-4">{content.description}</p>
          </div>
        );
        case 'approving':
          return (
            <div className="text-center py-8">
              <Loader2 className="w-16 h-16 text-[#43AA0B] mx-auto mb-4 animate-spin" />
              <h3 className="text-xl font-bold text-white mb-2">{title || content.title}</h3>
              <p className="text-gray-400 mb-4">{content.description}</p>
            </div>
          );
        case 'executing_payment':
          return (
            <div className="text-center py-8">
              <Loader2 className="w-16 h-16 text-[#43AA0B] mx-auto mb-4 animate-spin" />
              <h3 className="text-xl font-bold text-white mb-2">{title || content.title}</h3>
              <p className="text-gray-400 mb-4">{content.description}</p>
            </div>
          );

      case 'confirming':
        return (
          <div className="text-center py-8">
            <Loader2 className="w-16 h-16 text-[#43AA0B] mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-bold text-white mb-2">{content.title}</h3>
            <p className="text-gray-400 mb-4">{content.description}</p>
            
            {statusInfo && (
              <div className="mb-4">
                <div className="bg-slate-700/50 rounded-lg p-3 mb-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Status Check:</span>
                    <span className="text-[#43AA0B]">{statusInfo.attempt}/{statusInfo.maxAttempts}</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-2 mt-2">
                    <div 
                      className="bg-[#43AA0B] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(statusInfo.attempt / statusInfo.maxAttempts) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
            
            {txHash && (
              <div className="bg-slate-700/50 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-400 mb-2">Transaction Hash:</p>
                <p className="text-sm font-mono text-[#43AA0B] break-all">{txHash}</p>
              </div>
            )}
          </div>
        );

      case 'success':
        return (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {successMessage || title || content.title}
            </h3>
            <p className="text-gray-400 mb-4">
              {successDescription || content.description}
            </p>
            
            {txHash && (
              <div className="bg-slate-700/50 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-400 mb-2">Transaction Hash:</p>
                <p className="text-sm font-mono text-[#43AA0B] break-all mb-3">{txHash}</p>
                
                {explorerUrl && txHash && (() => {
                  const targetUrl = explorerUrl.includes(txHash) ? explorerUrl : `${explorerUrl}/${txHash}`;
                  return (
                    <Button 
                      onClick={() => window.open(targetUrl, '_blank')}
                      variant="secondary"
                      className="flex items-center justify-center gap-2 w-full mb-3"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Track Status on Supra Explorer
                    </Button>
                  );
                })()}
              </div>
            )}
            
            {content.nextSteps && (
              <div className="text-sm text-gray-500 mb-4 p-3 bg-slate-700/30 rounded-lg">
                💡 <strong>Next Steps:</strong> {content.nextSteps}
              </div>
            )}

            <Button onClick={onClose} className="w-full">
              Continue to Wallet
            </Button>
          </div>
        );

      case 'error':
        return (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-500 text-2xl">✕</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{content.title}</h3>
            <p className="text-gray-400 mb-4">{content.description}</p>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-4">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Show explorer link even for failed/timeout transactions */}
            {txHash && explorerUrl && (
              <div className="bg-slate-700/50 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-400 mb-2">Transaction Hash:</p>
                <p className="text-sm font-mono text-[#43AA0B] break-all mb-3">{txHash}</p>
                {(() => {
                  const targetUrl = explorerUrl.includes(txHash) ? explorerUrl : `${explorerUrl}/${txHash}`;
                  return (
                    <Button 
                      onClick={() => window.open(targetUrl, '_blank')}
                      variant="secondary"
                      className="flex items-center justify-center gap-2 w-full"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Check Status on Supra Explorer
                    </Button>
                  );
                })()}
              </div>
            )}

            <Button onClick={onClose} variant="secondary" className="w-full">
              Try Again
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={stage === 'success' || stage === 'error' ? onClose : undefined}>
      <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full mx-4 border border-[rgba(0,255,163,0.3)]">
        {renderContent()}
      </div>
    </Modal>
  );
};