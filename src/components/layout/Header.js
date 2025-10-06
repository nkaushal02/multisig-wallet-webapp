import React, { useState } from 'react';
import { Shield, Copy, LogOut, Menu, X, Plus, FileText, HelpCircle, Lock, User } from 'lucide-react';
import { Button } from '../ui';
import { NetworkSelector } from '../ui/NetworkSelector';
import { WalletIcon } from '../ui/WalletIcon';
import { formatAddress, copyToClipboard } from '../../utils/helpers';

export const Header = ({ 
  walletConnected, 
  selectedWalletType, 
  connectedAddress, 
  onConnectWallet, 
  onDisconnectWallet,
  onNavigate,
  onNetworkChange,
  onCreateWallet,
  onNewTransaction,
  onNewSubscription,
  onSuccess,
  onError 
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleCopyAddress = async () => {
    const result = await copyToClipboard(connectedAddress);
    if (result.success) {
      onSuccess && onSuccess('Address copied to clipboard!', {
        title: 'Copied Successfully',
        message: 'Wallet address has been copied to your clipboard'
      });
    } else {
      onError && onError('Failed to copy address', {
        title: 'Copy Failed',
        message: 'Unable to copy address to clipboard. Please try again.'
      });
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleNavigation = (page) => {
    onNavigate && onNavigate(page);
    closeMobileMenu();
  };

  const handleAction = (action) => {
    if (action === 'createWallet' && onCreateWallet) onCreateWallet();
    if (action === 'newTransaction' && onNewTransaction) onNewTransaction();
    if (action === 'newSubscription' && onNewSubscription) onNewSubscription();
    closeMobileMenu();
  };

  const menuItems = [
    { 
      category: 'Wallet Actions',
      items: walletConnected ? [
        { icon: Plus, label: 'New Subscription', action: () => handleAction('newSubscription') },
      ] : []
    },
    {
      category: 'Information',
      items: [
        { icon: FileText, label: 'Features', action: () => handleNavigation('features') },
        { icon: HelpCircle, label: 'FAQ', action: () => handleNavigation('faq') },
        { icon: Lock, label: 'Terms & Conditions', action: () => handleNavigation('terms') },
        { icon: User, label: 'Privacy Policy', action: () => handleNavigation('privacy') },
      ]
    }
  ];

  return (
    <header className="bg-black/30 backdrop-blur-lg border-b border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <Shield className="w-8 h-8" style={{ color: '#43AA0B' }} />
            <button 
              onClick={() => handleNavigation('home')} 
              className="text-xl font-bold text-white hover:text-gray-200 transition hidden sm:block"
            >
              MultiSig Wallet
            </button>
            <button 
              onClick={() => handleNavigation('home')} 
              className="text-lg font-bold text-white hover:text-gray-200 transition sm:hidden"
            >
              MultiSig
            </button>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Network Selector */}
            <NetworkSelector onNetworkChange={onNetworkChange} />
            
            {walletConnected ? (
              <>
                {/* Connected Wallet Info */}
                <div 
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg border" 
                  style={{ backgroundColor: 'rgba(67, 170, 11, 0.2)', borderColor: 'rgba(67, 170, 11, 0.3)' }}
                >
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <WalletIcon type={selectedWalletType} className="w-4 h-4" />
                  <span className="text-xs" style={{ color: '#8FD460' }}>
                    {formatAddress(connectedAddress)}
                  </span>
                  <button 
                    onClick={handleCopyAddress} 
                    className="hover:text-white" 
                    style={{ color: '#8FD460' }}
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
                
                <Button
                  onClick={onDisconnectWallet}
                  variant="danger"
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden xl:inline">Disconnect</span>
                </Button>
              </>
            ) : (
              <Button
                onClick={onConnectWallet}
                className="flex items-center space-x-2"
              >
                <Shield className="w-5 h-5" />
                <span>Connect Wallet</span>
              </Button>
            )}
          </div>

          {/* Mobile Navigation */}
          <div className="lg:hidden flex items-center space-x-3">
            {/* Network Selector - Mobile */}
            <div className="hidden sm:block">
              <NetworkSelector onNetworkChange={onNetworkChange} />
            </div>
            
            {/* Connected Wallet - Mobile Compact */}
            {walletConnected && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <WalletIcon type={selectedWalletType} className="w-4 h-4 hidden sm:inline-flex" />
              </div>
            )}
            
            {/* Hamburger Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-white hover:bg-white/10 transition"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
            onClick={closeMobileMenu}
          />
          
          {/* Mobile Menu */}
          <div className="fixed top-16 right-2 w-80 max-w-[calc(100vw-1rem)] max-h-[calc(100vh-5rem)] bg-slate-900/95 backdrop-blur-lg border border-slate-700 rounded-lg shadow-xl z-50 lg:hidden overflow-y-auto">
            <div className="p-4 space-y-6">
              
              {/* Network Selector - Mobile Menu */}
              <div className="sm:hidden">
                <h3 className="text-sm font-medium text-gray-300 mb-2">Network</h3>
                <NetworkSelector onNetworkChange={onNetworkChange} />
              </div>
              
              {/* Wallet Connection Status */}
              {walletConnected ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-300">Connected Wallet</h3>
                  <div 
                    className="flex items-center justify-between p-3 rounded-lg border" 
                    style={{ backgroundColor: 'rgba(67, 170, 11, 0.2)', borderColor: 'rgba(67, 170, 11, 0.3)' }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                      <div className="flex items-center space-x-2">
                        <WalletIcon type={selectedWalletType} className="w-5 h-5" />
                        <div>
                          <div className="text-xs" style={{ color: '#8FD460' }}>
                            {formatAddress(connectedAddress, 15)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={handleCopyAddress} 
                      className="p-2 rounded-lg hover:bg-white/10 transition" 
                      style={{ color: '#8FD460' }}
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <Button
                    onClick={() => {
                      onDisconnectWallet();
                      closeMobileMenu();
                    }}
                    variant="danger"
                    className="w-full flex items-center justify-center space-x-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Disconnect Wallet</span>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-300">Wallet</h3>
                  <Button
                    onClick={() => {
                      onConnectWallet();
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center justify-center space-x-2"
                  >
                    <Shield className="w-5 h-5" />
                    <span>Connect Wallet</span>
                  </Button>
                </div>
              )}

              {/* Menu Categories */}
              {menuItems.map((category, categoryIndex) => (
                category.items.length > 0 && (
                  <div key={categoryIndex} className="space-y-2">
                    <h3 className="text-sm font-medium text-gray-300">{category.category}</h3>
                    <div className="space-y-1">
                      {category.items.map((item, itemIndex) => (
                        <button
                          key={itemIndex}
                          onClick={item.action}
                          className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-white hover:bg-slate-800 transition text-left"
                        >
                          <item.icon className="w-5 h-5" style={{ color: '#43AA0B' }} />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        </>
      )}
    </header>
  );
};