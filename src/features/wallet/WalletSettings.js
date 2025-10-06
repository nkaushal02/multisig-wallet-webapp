import React from 'react';
import { Card, Button } from '../../components/ui';

const SettingSection = ({ title, description }) => (
  <div className="flex justify-between items-center p-4 bg-slate-700/30 rounded-lg">
    <div>
      <div className="text-white font-medium">{title}</div>
      <div className="text-sm text-gray-400">{description}</div>
    </div>
    <Button className="px-4 py-2 text-sm">
      Edit
    </Button>
  </div>
);

export const WalletSettings = ({ wallet }) => {
  return (
    <Card>
      <h3 className="text-xl font-bold text-white mb-6">Wallet Settings</h3>
      <div className="space-y-6">
        <SettingSection 
          title="Owners" 
          description={`${wallet.owners.length} members`} 
        />
        <SettingSection 
          title="Threshold" 
          description={`${typeof wallet.threshold === 'number' ? wallet.threshold : (typeof wallet.threshold === 'object' ? wallet.threshold.threshold || 0 : 0)} of ${wallet.owners.length} required`} 
        />
        <SettingSection 
          title="Transfer Limit" 
          description={`${wallet.limit.toLocaleString()} SUPRA per transaction`} 
        />
      </div>
    </Card>
  );
};