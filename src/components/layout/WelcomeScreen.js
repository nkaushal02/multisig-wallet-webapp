import React from 'react';
import { Shield } from 'lucide-react';
import { Button } from '../ui';

export const WelcomeScreen = ({ onConnectWallet, onNavigate }) => {
  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="text-center">
        <Shield className="w-24 h-24 mx-auto mb-6 text-[#43AA0B]" />
        <h2 className="text-3xl font-bold text-white mb-4">
          Welcome to MultiSig Wallet
        </h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Connect your wallet to create and manage secure multi-signature wallets on Supra blockchain
        </p>
        <div className="space-y-4">
          <Button
            onClick={onConnectWallet}
            className="px-8 py-4 text-white rounded-xl font-bold transition transform hover:scale-105 block mx-auto"
          >
            Connect Wallet to Get Started
          </Button>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
            <button
              onClick={() => onNavigate && onNavigate('features')}
              className="text-[#43AA0B] hover:text-[#378F09] font-medium transition"
            >
              Explore Features
            </button>
            <span className="hidden sm:inline text-gray-600">•</span>
            <button
              onClick={() => onNavigate && onNavigate('faq')}
              className="text-[#43AA0B] hover:text-[#378F09] font-medium transition"
            >
              View FAQ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};