import React from 'react';
import { Modal, Button } from '../../components/ui';
import { CheckCircle, Clock, ExternalLink, Loader2, Wallet, Coins, Shield, Users } from 'lucide-react';

export const WalletCreationProgressModal = ({ 
  isOpen, 
  onClose, 
  stage, // 'submitting', 'confirming', 'success', 'error'
  txHash, 
  error,
  explorerUrl,
  statusInfo, // { attempt, maxAttempts, status }
  walletAddress
}) => {
  const renderCelebrationAnimation = () => {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Floating coins animation */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-bounce"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.2}s`,
              animationDuration: `${2 + Math.random()}s`
            }}
          >
            <Coins className="w-6 h-6 text-yellow-400 opacity-70" />
          </div>
        ))}
        
        {/* Floating shields animation */}
        {[...Array(4)].map((_, i) => (
          <div
            key={`shield-${i}`}
            className="absolute animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${1.5 + Math.random()}s`
            }}
          >
            <Shield className="w-5 h-5 text-[#43AA0B] opacity-60" />
          </div>
        ))}

        {/* Sparkle effect */}
        {[...Array(12)].map((_, i) => (
          <div
            key={`sparkle-${i}`}
            className="absolute w-2 h-2 bg-gradient-to-r from-[#43AA0B] to-yellow-400 rounded-full animate-ping"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.1}s`,
              animationDuration: `${1 + Math.random()}s`
            }}
          />
        ))}
      </div>
    );
  };

  const renderContent = () => {
    switch (stage) {
      case 'submitting':
        return (
          <div className="text-center py-4 sm:py-6 lg:py-8">
            <Loader2 className="w-12 h-12 sm:w-16 sm:h-16 text-[#43AA0B] mx-auto mb-4 animate-spin" />
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Creating MultiSig Wallet</h3>
            <p className="text-sm sm:text-base text-gray-400 mb-4 px-2">Please confirm the wallet creation in your wallet...</p>
          </div>
        );

      case 'confirming':
        return (
          <div className="text-center py-4 sm:py-6 lg:py-8">
            <Clock className="w-12 h-12 sm:w-16 sm:h-16 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Confirming Creation</h3>
            <p className="text-sm sm:text-base text-gray-400 mb-4 px-2">Verifying wallet creation on blockchain...</p>
            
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
              <div className="bg-slate-700/50 rounded-lg p-3 sm:p-4 mb-4">
                <p className="text-xs sm:text-sm text-gray-400 mb-2">Transaction Hash:</p>
                <p className="text-xs sm:text-sm font-mono text-[#43AA0B] break-all">{txHash}</p>
              </div>
            )}
          </div>
        );

      case 'success':
        return (
          <div className="text-center py-4 sm:py-6 lg:py-8 relative">
            {/* Celebration Animation */}
            {renderCelebrationAnimation()}
            
            <div className="relative z-10">
              <div className="relative mb-4">
                <Wallet className="w-16 h-16 sm:w-20 sm:h-20 text-[#43AA0B] mx-auto animate-pulse" />
                <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-500 absolute -top-1 -right-1 sm:-top-2 sm:-right-2 animate-bounce" />
              </div>
              
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-2 flex items-center justify-center gap-1 sm:gap-2 px-2">
                <span className="text-base sm:text-xl lg:text-2xl">🎉</span>
                <span className="text-center">Wallet Created Successfully!</span>
                <span className="text-base sm:text-xl lg:text-2xl">🎉</span>
              </h3>
              <p className="text-sm sm:text-base text-gray-400 mb-4 px-2">
                Your MultiSig wallet has been successfully created and deployed on the Supra blockchain!
              </p>

              {/* Wallet Details */}
              <div className="bg-gradient-to-r from-[#43AA0B]/10 to-green-500/10 border border-[#43AA0B]/30 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#43AA0B]" />
                  <span className="text-sm sm:text-base text-white font-medium">MultiSig Wallet Ready</span>
                </div>
                
                {walletAddress && (
                  <div className="mb-3">
                    <p className="text-xs sm:text-sm text-gray-400 mb-1">Wallet Address:</p>
                    <p className="text-xs sm:text-sm font-mono text-[#43AA0B] break-all">{walletAddress}</p>
                  </div>
                )}

                <div className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  ✅ Secure multi-signature protection<br/>
                  ✅ Configurable signature threshold<br/>
                  ✅ Built-in transfer limits<br/>
                  ✅ Governance proposals support
                </div>
              </div>

              {/* Transaction Details */}
              {txHash && (
                <div className="bg-slate-700/50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                  <p className="text-xs sm:text-sm text-gray-400 mb-2">Creation Transaction:</p>
                  <p className="text-xs sm:text-sm font-mono text-[#43AA0B] break-all mb-3">{txHash}</p>
                  
                  {explorerUrl && txHash && (
                    <Button 
                      onClick={() => window.open(`${explorerUrl}/${txHash}`, '_blank')}
                      variant="secondary"
                      className="flex items-center justify-center gap-2 w-full mb-3 text-sm sm:text-base py-2 sm:py-3"
                    >
                      <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">View Creation on Supra Explorer</span>
                      <span className="sm:hidden">View on Explorer</span>
                    </Button>
                  )}
                </div>
              )}
              
              <div className="text-xs sm:text-sm text-gray-500 mb-4 p-3 bg-slate-700/30 rounded-lg">
                <span className="text-sm sm:text-base">🚀</span> <strong>What's Next?</strong><br/>
                <span className="leading-relaxed">Your wallet is ready to use! You can now send transactions, manage owners, 
                and configure governance settings.</span>
              </div>

              <Button onClick={onClose} className="w-full text-sm sm:text-base py-2 sm:py-3">
                Start Using Wallet
              </Button>
            </div>
          </div>
        );

      case 'error':
        return (
          <div className="text-center py-4 sm:py-6 lg:py-8">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-500 text-xl sm:text-2xl">✕</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Wallet Creation Failed</h3>
            <p className="text-sm sm:text-base text-gray-400 mb-4 px-2">There was an error creating your MultiSig wallet.</p>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 sm:p-4 mb-4">
                <p className="text-xs sm:text-sm text-red-400 break-words">{error}</p>
              </div>
            )}

            {/* Show explorer link even for failed/timeout transactions */}
            {txHash && explorerUrl && (
              <div className="bg-slate-700/50 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                <p className="text-xs sm:text-sm text-gray-400 mb-2">Transaction Hash:</p>
                <p className="text-xs sm:text-sm font-mono text-[#43AA0B] break-all mb-3">{txHash}</p>
                
                <Button 
                  onClick={() => window.open(`${explorerUrl}/${txHash}`, '_blank')}
                  variant="secondary"
                  className="flex items-center justify-center gap-2 w-full text-sm sm:text-base py-2 sm:py-3"
                >
                  <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Check Status on Supra Explorer</span>
                  <span className="sm:hidden">Check Status</span>
                </Button>
              </div>
            )}

            <Button onClick={onClose} variant="secondary" className="w-full text-sm sm:text-base py-2 sm:py-3">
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
      <div className="bg-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 max-w-xs sm:max-w-md lg:max-w-lg w-full mx-4 border border-[rgba(0,255,163,0.3)] relative overflow-hidden">
        {renderContent()}
      </div>
    </Modal>
  );
};