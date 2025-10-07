import React from 'react';
import { Modal, Button } from '../../components/ui';
import { CheckCircle, Clock, ExternalLink, Loader2 } from 'lucide-react';

export const TransactionProgressModal = ({ 
  isOpen, 
  onClose, 
  stage, // 'submitting', 'confirming', 'success', 'error'
  txHash, 
  error,
  explorerUrl,
  statusInfo // { attempt, maxAttempts, status }
}) => {
  const renderContent = () => {
    switch (stage) {
      case 'submitting':
        return (
          <div className="text-center py-8">
            <Loader2 className="w-16 h-16 text-[#43AA0B] mx-auto mb-4 animate-spin" />
            <h3 className="text-xl font-bold text-white mb-2">Submitting Transaction</h3>
            <p className="text-gray-400 mb-4">Please confirm the transaction in your wallet...</p>
          </div>
        );

      case 'confirming':
        return (
          <div className="text-center py-8">
            <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Confirming Submission</h3>
            <p className="text-gray-400 mb-4">Verifying transaction submission on blockchain...</p>
            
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
            <h3 className="text-xl font-bold text-white mb-2">Transaction Submitted Successfully!</h3>
            <p className="text-gray-400 mb-4">
              Your transaction has been submitted to the MultiSig wallet and is now awaiting signatures from other owners. 
              Check the blockchain explorer to track the confirmation progress.
            </p>
            
            {txHash && (
              <div className="bg-slate-700/50 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-400 mb-2">Transaction Hash:</p>
                <p className="text-sm font-mono text-[#43AA0B] break-all mb-3">{txHash}</p>
                
                {explorerUrl && (
                  <Button 
                    onClick={() => window.open(explorerUrl, '_blank')}
                    variant="secondary"
                    className="flex items-center justify-center gap-2 w-full mb-3"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Track Status on Supra Explorer
                  </Button>
                )}
              </div>
            )}
            
            <div className="text-sm text-gray-500 mb-4 p-3 bg-slate-700/30 rounded-lg">
              💡 <strong>Next Steps:</strong> Other wallet owners need to sign this transaction. 
              Once enough signatures are collected, the transaction will be executed automatically.
            </div>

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
            <h3 className="text-xl font-bold text-white mb-2">Submission Failed</h3>
            <p className="text-gray-400 mb-4">There was an error submitting your transaction to the MultiSig wallet.</p>
            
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
                
                <Button 
                  onClick={() => window.open(explorerUrl, '_blank')}
                  variant="secondary"
                  className="flex items-center justify-center gap-2 w-full"
                >
                  <ExternalLink className="w-4 h-4" />
                  Check Status on Supra Explorer
                </Button>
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
      <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full mx-4 border border-[rgba(67,170,11,0.3)]">
        {renderContent()}
      </div>
    </Modal>
  );
};