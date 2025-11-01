import React, { useState } from 'react';
import { Modal, FormInput, FormSelect, FormTextarea, Button } from '../../components/ui';

interface TransactionModalProps {
  isOpen: any;
  onClose: any;
  onSubmit: any;
  selectedWallet: any;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({ isOpen, onClose, onSubmit, selectedWallet }) => {
  const [formData, setFormData] = useState({ 
    destination: '', 
    amount: '', 
    coinType: '0x1::supra_coin::SupraCoin', 
    description: '' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      setFormData({ destination: '', amount: '', coinType: '0x1::supra_coin::SupraCoin', description: '' });
      onClose();
    } catch (error) {
      console.error('Transaction submission failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="bg-slate-800 rounded-2xl p-8 max-w-lg w-full mx-4 border border-[rgba(0,255,163,0.3)] max-w-[90vw]">
        <h2 className="text-2xl font-bold text-white mb-6">New Transaction</h2>
        <div className="space-y-4">
          <FormInput 
            label="Recipient Address" 
            placeholder="0x..." 
            value={formData.destination} 
            onChange={(e) => setFormData({...formData, destination: e.target.value})} 
          />
          <FormInput 
            label="Amount" 
            type="number" 
            placeholder="0.00" 
            value={formData.amount} 
            onChange={(e) => setFormData({...formData, amount: e.target.value})} 
          />
          <FormSelect 
            label="Coin Type" 
            value={formData.coinType} 
            onChange={(e) => setFormData({...formData, coinType: e.target.value})} 
            options={['0x1::supra_coin::SupraCoin']} 
          />
          <FormTextarea 
            label="Description (Optional)" 
            placeholder="Invoice #1234" 
            value={formData.description} 
            onChange={(e) => setFormData({...formData, description: e.target.value})} 
          />
        </div>
        <div className="flex space-x-4 mt-6">
          <Button onClick={onClose} variant="secondary" className="flex-1" disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? 'Processing...' : 'Submit'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};