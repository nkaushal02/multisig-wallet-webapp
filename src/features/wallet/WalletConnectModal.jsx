import React, { useState } from 'react';
import TermsModalContent from './TermsModalContent';
import { ExternalLink, CheckCircle } from 'lucide-react';
import { Modal, Button } from '../../components/ui';
import { WalletIcon } from '../../components/ui/WalletIcon';
import { useWalletDetection } from '../../hooks/useWalletDetection';

export const WalletConnectModal = ({ isOpen, onClose, onConnect, isConnecting, onSuccess, onError, forceReconnect }) => {
  // State for terms modal
  const [showTerms, setShowTerms] = useState(false);
  const { installedWallets, isDetecting, refreshDetection } = useWalletDetection();

  const handleConnect = async (walletType, isForceReconnect = false) => {
    const connectFunction = isForceReconnect && forceReconnect ? forceReconnect : onConnect;
    const result = await connectFunction(walletType);

    if (result.success) {
      onClose();
      onSuccess && onSuccess('Wallet connected successfully!', {
        title: 'Connection Successful',
        message: `${walletType} wallet connected successfully`
      });
    } else {
      onError && onError(`Failed to connect wallet: ${result.error}`, {
        title: 'Connection Failed',
        message: `Unable to connect ${walletType} wallet. Please try again.`,
        walletType,
        showForceReconnect: true
      });
    }
  };

  const handleInstall = (wallet) => {
    window.open(wallet.installUrl, '_blank');
    // Refresh detection after a delay (user might install and return)
    setTimeout(() => {
      refreshDetection();
    }, 2000);
  };

  if (isDetecting) {
    return (
      <Modal isOpen={isOpen} onClose={onClose}>
        <div className="bg-gradient-to-br via-green-900 to-slate-900 rounded-2xl p-8 max-w-md w-full mx-4 border border-[rgba(0,255,163,0.3)] shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">Connect Wallet</h2>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#43AA0B]"></div>
            <span className="ml-3 text-gray-400">Detecting wallets...</span>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="bg-black rounded-2xl p-8 max-w-md w-full mx-4 border border-[rgba(0,255,163,0.3)] shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-6">Connect Wallet</h2>
        <p className="text-gray-400 mb-6">Choose your preferred wallet to connect</p>

        <div className="space-y-4">
          {installedWallets.filter(w => w.isInstalled).map((wallet) => (
            <button
              key={wallet.id}
              onClick={() => handleConnect(wallet.id)}
              disabled={isConnecting}
              className={`w-full p-6 rounded-xl text-white flex items-center justify-between transition transform hover:scale-105 disabled:opacity-50 border shadow-lg ${wallet.id === 'starkey'
                ? 'bg-gradient-to-r from-[#f64ccc] to-[#f8a762] border-[#43AA0B]/30 hover:border-[#43AA0B]/50'
                : 'bg-gradient-to-r via-slate-800 to-black border-slate-600 hover:border-slate-500'
                }`}
            >
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center ${wallet.id === 'starkey'
                  ? 'bg-white/20'
                  : 'bg-slate-700/50 border border-slate-600'
                  }`}>
                  <img
                    src={wallet.logo}
                    alt={wallet.name}
                    className="w-8 h-8 rounded-lg object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <WalletIcon type={wallet.id} className="w-8 h-8 hidden" />
                </div>
                <div className="text-left">
                  <div className="font-bold text-lg">{wallet.name}</div>
                  <div className={`text-sm ${wallet.id === 'starkey' ? 'text-green-100' : 'text-gray-300'
                    }`}>{wallet.description}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {isConnecting ? (
                  <span className="text-sm">Connecting...</span>
                ) : (
                  <CheckCircle className={`w-5 h-5 ${wallet.id === 'starkey' ? 'text-green-200' : 'text-slate-400'
                    }`} />
                )}
              </div>
            </button>
          ))}
        </div>

        {installedWallets.filter(w => !w.isInstalled).length > 0 && (
          <div className="mt-6">
            <p className="text-sm text-gray-400 mb-4">Available Wallets</p>
            <div className="space-y-3">
              {installedWallets.filter(w => !w.isInstalled).map((wallet) => (
                <button
                  key={wallet.id}
                  onClick={() => handleInstall(wallet)}
                  className={`w-full p-4 rounded-xl border transition-all duration-200 group opacity-60 hover:opacity-100 ${wallet.id === 'starkey'
                    ? 'bg-gradient-to-r from-[#43AA0B]/20 to-[#2E7D07]/20 border-[#43AA0B]/30 hover:border-[#43AA0B]/50'
                    : 'bg-gradient-to-r from-slate-800/50 to-slate-900/50 border-slate-600 hover:border-slate-500'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center ${wallet.id === 'starkey'
                        ? 'bg-[#43AA0B]/30 border border-[#43AA0B]/40'
                        : 'bg-slate-600/50 border border-slate-600'
                        }`}>
                        <img
                          src={wallet.logo}
                          alt={wallet.name}
                          className="w-8 h-8 rounded-lg object-contain opacity-70"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                        <WalletIcon type={wallet.id} className="w-8 h-8 opacity-70 hidden" />
                      </div>
                      <div className="text-left">
                        <div className={`font-semibold ${wallet.id === 'starkey' ? 'text-green-300' : 'text-gray-300'
                          }`}>{wallet.name}</div>
                        <div className={`text-xs ${wallet.id === 'starkey' ? 'text-green-400' : 'text-gray-500'
                          }`}>Click to install</div>
                      </div>
                    </div>
                    <ExternalLink className={`w-4 h-4 ${wallet.id === 'starkey' ? 'text-green-400' : 'text-gray-400'
                      }`} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="mt-6 text-center">
          <button
            type="button"
            className="text-xs text-gray-400 underline hover:text-green-300 transition focus:outline-none"
            onClick={() => setShowTerms(true)}
          >
            Read Terms and Conditions
          </button>
        </div>
        {/* Terms Modal */}
        {typeof window !== 'undefined' && (
          <Modal isOpen={showTerms} onClose={() => setShowTerms(false)}>
            <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="max-w-2xl mx-auto px-2 sm:px-6 lg:px-8 py-2 sm:py-4">
                <TermsModalContent />
              </div>
            </div>
            <div className="flex justify-center mt-4">
              <Button onClick={() => setShowTerms(false)} className="w-32 text-sm px-4 py-2">Close</Button>
            </div>
          </Modal>
        )
        }

        <Button
          onClick={onClose}
          variant="secondary"
          className="w-full mt-6"
          disabled={isConnecting}
        >
          Cancel
        </Button>
      </div >
    </Modal >
  );
};