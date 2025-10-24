import React, { useState, useEffect } from 'react';
import { Plus, X, AlertCircle } from 'lucide-react';
import { Modal, FormInput, Button } from '../../components/ui';

export const CreateWalletModal = ({ isOpen, onClose, onSubmit, connectedAddress }) => {
  const [formData, setFormData] = useState({ 
    owners: [''], 
    threshold: '2', 
    transferLimit: '5000', 
    seed: '' 
  });

  // Pre-populate the first owner with connected wallet address
  useEffect(() => {
    if (connectedAddress && isOpen) {
      setFormData(prev => ({
        ...prev,
        owners: [connectedAddress, ...prev.owners.slice(1)]
      }));
    }
  }, [connectedAddress, isOpen]);

  const addOwner = () => {
    setFormData({...formData, owners: [...formData.owners, '']});
  };
  
  const updateOwner = (index, value) => {
    const newOwners = [...formData.owners];
    newOwners[index] = value;
    setFormData({...formData, owners: newOwners});
  };
  
  const removeOwner = (index) => {
    const newOwners = formData.owners.filter((_, i) => i !== index);
    setFormData({...formData, owners: newOwners});
  };

  const handleSubmit = () => {
    onSubmit(formData);
    // Reset form with connected address as first owner
    const initialOwners = connectedAddress ? [connectedAddress] : [''];
    setFormData({ owners: initialOwners, threshold: '2', transferLimit: '5000', seed: '' });
    onClose();
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="bg-slate-800 rounded-2xl p-8 max-w-2xl w-full mx-4 border border-[rgba(67,170,11,0.3)] max-h-[90vh] max-w-[90vw] overflow-y-auto">
        <h2 className="text-2xl font-bold text-white mb-6">Create MultiSig Wallet</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Wallet Owners</label>
            {formData.owners.map((owner, index) => (
              <div key={index} className="flex space-x-2 mb-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder={index === 0 ? "Connected wallet (auto-filled)" : `Owner ${index + 1} address (0x...)`}
                    className={`w-full px-4 py-3 border rounded-lg text-white focus:outline-none ${
                      index === 0 && connectedAddress 
                        ? 'bg-slate-600 border-slate-500 cursor-not-allowed' 
                        : 'bg-slate-700 border-slate-600 focus:border-[#43AA0B]'
                    }`}
                    value={owner}
                    onChange={(e) => updateOwner(index, e.target.value)}
                    readOnly={index === 0 && connectedAddress}
                  />
                  {index === 0 && connectedAddress && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-green-400 font-medium">
                      Connected Wallet
                    </div>
                  )}
                </div>
                {formData.owners.length > 1 && index > 0 && (
                  <Button
                    onClick={() => removeOwner(index)}
                    variant="danger"
                    className="px-3 py-2"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                )}
              </div>
            ))}
            <button
              onClick={addOwner}
              className="w-full px-4 py-2 text-[#43AA0B] bg-[rgba(67,170,11,0.2)] border border-[rgba(67,170,11,0.3)] rounded-lg transition flex items-center justify-center space-x-2 hover:bg-[rgba(67,170,11,0.3)]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Owner</span>
            </button>
          </div>

          <FormInput 
            label={`Signatures Required (1-${formData.owners.length})`} 
            type="number" 
            placeholder="2" 
            value={formData.threshold} 
            onChange={(e) => setFormData({...formData, threshold: e.target.value})} 
          />
          
          <FormInput 
            label="Transfer Limit (SUPRA)" 
            type="number" 
            placeholder="5000" 
            value={formData.transferLimit} 
            onChange={(e) => setFormData({...formData, transferLimit: e.target.value})} 
          />
          
          <FormInput 
            label="Unique ID" 
            placeholder="my_company_treasury" 
            value={formData.seed} 
            onChange={(e) => setFormData({...formData, seed: e.target.value})} 
          />

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5" />
              <div className="text-sm text-blue-300">
                <div className="font-bold mb-1">Important</div>
                <div>A new wallet address will be created. Make sure to save the wallet address after creation.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-4 mt-6">
          <Button onClick={onClose} variant="secondary" className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="flex-1 font-bold">
            Create Wallet
          </Button>
        </div>
      </div>
    </Modal>
  );
};