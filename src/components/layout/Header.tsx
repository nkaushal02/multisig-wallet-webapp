import React, { useState, useRef, useEffect, act } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Shield, Copy, LogOut, Menu, X, FileText, HelpCircle, Lock, User } from 'lucide-react';
import { Button } from '../ui';
import { NetworkSelector } from '../ui/NetworkSelector';
import { WalletIcon } from '../ui/WalletIcon';
import { formatAddress, copyToClipboard } from '../../utils/helpers';
import { useWalletConnection } from '../../hooks/useWalletConnection';
import { useNotification } from '../ui/NotificationProvider';

interface HeaderProps {
  walletConnected?: boolean;
  selectedWalletType?: string;
  connectedAddress?: string;
  refreshHeader?: boolean;
  onNavigate?: (page: string) => void;
  onNetworkChange?: (networkKey: string) => Promise<void>;
  onConnectWallet?: () => void;
  onDisconnectWallet?: () => void;
  onCreateWallet?: () => void;
  onNewTransaction?: () => void;
  onNewSubscription?: () => void;
  onSuccess?: (message: string, details?: any) => void;
  onError?: (message: string, details?: any) => void;
  currentPage?: string | null;
}

export const Header: React.FC<HeaderProps> = ({ 
  walletConnected,
  selectedWalletType,
  connectedAddress,
  refreshHeader,
  onNavigate,
  onNetworkChange,
  onConnectWallet,
  onDisconnectWallet,
  onSuccess,
  onError,
  currentPage = null
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  // Use props directly for wallet state
  const effectiveWalletConnected = walletConnected;
  const effectiveConnectedAddress = connectedAddress;
  const effectiveSelectedWalletType = selectedWalletType;
  
  const { success, error } = useNotification();

  // invitations moved to main screen; header no longer shows invites

  const handleCopyAddress = async () => {
    const result = await copyToClipboard(effectiveConnectedAddress);
    if (result.success) {
      const successFn = onSuccess || success;
      successFn('Address copied to clipboard!', {
        title: 'Copied Successfully',
        message: 'Wallet address has been copied to your clipboard'
      });
    } else {
      const errorFn = onError || error;
      errorFn('Failed to copy address', {
        title: 'Copy Failed',
        message: 'Unable to copy address to clipboard. Please try again.'
      });
    }
  };

  const handleConnectWallet = async () => {
    // Prefer parent handler if provided (keeps MainApp behaviour)
    if (onConnectWallet) {
      onConnectWallet();
      return;
    }
    // If no handler, do nothing (should always be provided by MainApp)
  };

  const handleDisconnectWallet = async () => {
    if (onDisconnectWallet) {
      onDisconnectWallet();
      return;
    }
    // If no handler, do nothing (should always be provided by MainApp)
  };

  const handleNetworkChange = async (networkKey: string) => {
    if (onNetworkChange) {
      onNetworkChange(networkKey);
    } else {
      try {
        // Import supraApi dynamically to avoid issues
        const { supraApi } = await import('../../utils/supraApi');
        
        // Switch the API to the new network
        await supraApi.switchNetwork(networkKey);
        
        // Show success notification and refresh page
        const successFn = onSuccess || success;
        successFn('Network switched! Refreshing page...', {
          title: 'Network Changed',
          message: `Switching to ${networkKey === 'TESTNET' ? 'Supra Testnet' : 'Supra Mainnet'}`
        });
        
        // Refresh the page to apply network changes
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch (err) {
        console.error('Network switch error:', err);
        const errorFn = onError || error;
        errorFn('Failed to switch network', {
          title: 'Network Switch Failed',
          message: 'Please try again or refresh the page'
        });
      }
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Focus management for mobile menu (basic focus trap behavior)
  const menuRef = useRef<HTMLDivElement | null>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isMobileMenuOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement | null;
      // Move focus into the menu for accessibility
      setTimeout(() => {
        if (menuRef.current) {
          const firstFocusable = menuRef.current.querySelector<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          (firstFocusable || menuRef.current).focus();
        }
      }, 0);

      const onKey = (e: KeyboardEvent) => {
        // Close on Escape
        if (e.key === 'Escape') {
          closeMobileMenu();
          return;
        }

        // Basic focus trap: keep Tab focus inside the mobile menu
        if (e.key === 'Tab' && menuRef.current) {
          const focusable = menuRef.current.querySelectorAll<HTMLElement>('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
          const focusableArr = Array.from(focusable).filter((el) => !el.hasAttribute('disabled'));
          if (focusableArr.length === 0) return;
          const first = focusableArr[0];
          const last = focusableArr[focusableArr.length - 1];
          const active = document.activeElement as HTMLElement;

          if (!e.shiftKey && active === last) {
            // Tab from last element -> move to first
            e.preventDefault();
            first.focus();
          } else if (e.shiftKey && (active === first || active === menuRef.current)) {
            // Shift+Tab from first element -> move to last
            e.preventDefault();
            last.focus();
          }
        }
      };

      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('keydown', onKey);
      };
    } else {
      // restore focus
      if (previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    }
  }, [isMobileMenuOpen]);

  const handleNavigation = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
    } else {
      // Use react-router navigation to keep SPA behavior
      try {
        if (page === 'home') navigate('/');
        else navigate(`/${page}`);
        return;
      } catch (e) {
        // fallback to full-page navigation if navigate throws for any reason
        if (page === 'home') {
          window.location.href = '/';
        } else {
          window.location.href = `/${page}`;
        }
      }
    }
    closeMobileMenu();
  };

  const menuItems = [
    {
      category: 'Information',
      items: [
        { icon: FileText, label: 'Features', action: () => handleNavigation('features') },
        { icon: Shield, label: 'Security', action: () => handleNavigation('security') },
        { icon: HelpCircle, label: 'FAQ', action: () => handleNavigation('faq') },
        { icon: Lock, label: 'Terms & Conditions', action: () => handleNavigation('terms') },
        { icon: User, label: 'Privacy Policy', action: () => handleNavigation('privacy') },
        { icon: HelpCircle, label: 'Help Center', action: () => window.open('https://discord.com/invite/PQ96y6S9aS', '_blank') }
      ]
    }
  ];

  return (
  <header role="navigation" className="bg-black/30 backdrop-blur-lg border-b border-white/10 relative">
      <div className="w-full max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 overflow-x-hidden">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button 
              onClick={() => handleNavigation('home')} 
              className="text-xl font-bold text-white hover:text-gray-200 transition hidden sm:block"
            >
              <img
                src="/RibbotVault-Logo.png"
                alt="RibbotVault Logo"
                className="h-8 w-auto inline-block align-middle mr-2"
              />
            </button>
            <button 
              onClick={() => handleNavigation('home')} 
              className="text-base font-bold text-white hover:text-gray-200 transition sm:hidden"
            >
              <img
              src="/RibbotVault-Logo.png"
              alt="RibbotVault Logo"
              className="h-8 w-auto inline-block align-middle mr-2"
              />
            </button>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Network Selector */}
            <NetworkSelector onNetworkChange={handleNetworkChange} />
            
            {effectiveWalletConnected ? (
              <>
                {/* Connected Wallet Info */}
                <div className="flex items-center space-x-2 px-3 py-2 rounded-lg border rv-header-wallet">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <WalletIcon type={effectiveSelectedWalletType} className="w-4 h-4" />
                  <span className="text-xs rv-wallet-address">
                    {formatAddress(effectiveConnectedAddress)}
                  </span>
                  <button onClick={handleCopyAddress} className="hover:text-white hidden xs:inline-flex rv-wallet-address">
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
                
                <Button
                  onClick={handleDisconnectWallet}
                  variant="danger"
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden xl:inline">Disconnect</span>
                </Button>
                {/* Invitations moved to main screen */}
              </>
            ) : (
              <Button
                onClick={handleConnectWallet}
                className="flex items-center space-x-2"
              >
                <Shield className="w-5 h-5" />
                <span>Connect Wallet</span>
              </Button>
            )}
          </div>

          {/* Mobile Navigation */}
          <div className="lg:hidden flex items-center space-x-1 sm:space-x-3">
            {/* Network Selector - Mobile */}
            <div className="hidden sm:block">
              <NetworkSelector onNetworkChange={handleNetworkChange} />
            </div>
            
            {/* Connected Wallet - Mobile Compact */}
            {effectiveWalletConnected && (
              <div className="flex items-center space-x-1 sm:space-x-2 px-2 py-1 rounded-md rv-header-wallet-compact">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full animate-pulse"></div>
                <WalletIcon type={effectiveSelectedWalletType} className="w-3 h-3 sm:w-4 sm:h-4 hidden sm:inline-flex" />
                <span className="text-xs text-green-400 sm:hidden">●</span>
              </div>
            )}
            
            {/* Hamburger Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 sm:p-2 rounded-lg text-white hover:bg-white/10 transition"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay (portal to body to escape stacking contexts) */}
      {isMobileMenuOpen && (() => {
        const portalTarget = (typeof document !== 'undefined' && document.body) ? document.body : null;
        return portalTarget ? createPortal(
        (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/50 z-[9998] lg:hidden" 
              onClick={closeMobileMenu}
            />
            
            {/* Mobile Menu */}
            <div ref={menuRef} role="dialog" aria-modal="true" aria-label="Mobile menu" tabIndex={-1} className="fixed top-0 right-2 w-80 max-w-[calc(100vw-1rem)] h-[calc(100vh-1rem)] bg-slate-900/95 backdrop-blur-lg border border-slate-700 rounded-lg shadow-xl z-[9999] lg:hidden overflow-y-auto">
              {/* Close button inside the menu (always visible) */}
              <button
                aria-label="Close menu"
                onClick={closeMobileMenu}
                className="absolute top-2 right-2 p-2 rounded-md text-white hover:bg-white/10 transition z-[10000]"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="p-3 sm:p-4 pt-6 space-y-4 sm:space-y-6">
                {/* Network Selector - Mobile Menu */}
                <div className="sm:hidden">
                  <h3 className="text-sm font-medium text-gray-300 mb-2">Network</h3>
                  <NetworkSelector onNetworkChange={handleNetworkChange} />
                </div>

                {/* Wallet Connection Status */}
                {effectiveWalletConnected ? (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-gray-300">Connected Wallet</h3>
                    <div className="flex items-center justify-between p-3 rounded-lg border rv-header-wallet">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                        <div className="flex items-center space-x-2">
                          <WalletIcon type={effectiveSelectedWalletType} className="w-5 h-5" />
                          <div>
                            <div className="text-xs rv-wallet-address">
                              {formatAddress(effectiveConnectedAddress)}
                            </div>
                          </div>
                        </div>
                      </div>
                      <button onClick={handleCopyAddress} className="p-2 rounded-lg hover:bg-white/10 transition sm:inline-flex hidden rv-wallet-address">
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <Button
                      onClick={() => {
                        handleDisconnectWallet();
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
                        handleConnectWallet();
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
        ), portalTarget) : null;
      })()}
    </header>
  );
};