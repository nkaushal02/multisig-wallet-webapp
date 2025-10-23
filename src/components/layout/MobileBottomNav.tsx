import React from 'react';
import { Wallet, Send, Calendar, Settings, Users } from 'lucide-react';

export const MobileBottomNav = ({ activeTab, onTabChange, walletConnected }) => {
  const tabs = [
    { id: 'wallets', icon: Wallet, label: 'Wallets', alwaysShow: true },
    { id: 'transactions', icon: Send, label: 'Txns', requiresWallet: true },
    { id: 'governance', icon: Users, label: 'Gov', requiresWallet: true },
  { id: 'subscriptions', icon: Calendar, label: 'Recurring', requiresWallet: true },
    { id: 'settings', icon: Settings, label: 'Settings', requiresWallet: true },
  ];

  // Show wallets tab always, others only when wallet is connected
  const visibleTabs = tabs.filter(tab => 
    tab.alwaysShow || (tab.requiresWallet && walletConnected)
  );

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-900/98 backdrop-blur-lg border-t border-slate-700 z-40 sm:hidden max-w-full overflow-hidden">
      <div className="flex items-center justify-between px-0.5 py-1 w-full">
        {visibleTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center justify-center p-1 rounded-md transition min-w-0 flex-1 mx-0.5 ${
              activeTab === tab.id
                ? 'text-[#43AA0B] bg-[#43AA0B]/10'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5 mb-0.5" />
            <span className="text-xs truncate leading-tight max-w-full">{tab.label}</span>
          </button>
        ))}
      </div>
      {/* Safe area for devices with home indicator */}
      <div className="h-safe-area-inset-bottom bg-slate-900/98"></div>
    </div>
  );
};