import React, { useState } from 'react';
import { Modal, FormInput, FormSelect, Button } from '../../components/ui';

export const SubscriptionModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({ 
    recipient: '', 
    amount: '', 
    interval: '2592000', 
    priceCondition: 'none', 
    priceMin: '', 
    priceMax: '' 
  });

  const handleSubmit = () => {
    onSubmit(formData);
    setFormData({ 
      recipient: '', 
      amount: '', 
      interval: '2592000', 
      priceCondition: 'none', 
      priceMin: '', 
      priceMax: '' 
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="bg-slate-800 rounded-2xl p-8 max-w-lg w-full mx-4 border border-[rgba(67,170,11,0.3)] max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-white mb-6">New Subscription</h2>
        <div className="space-y-4">
          <FormInput 
            label="Recipient" 
            placeholder="0x..." 
            value={formData.recipient} 
            onChange={(e) => setFormData({...formData, recipient: e.target.value})} 
          />
          <FormInput 
            label="Amount" 
            type="number" 
            placeholder="100" 
            value={formData.amount} 
            onChange={(e) => setFormData({...formData, amount: e.target.value})} 
          />
          <FormSelect 
            label="Interval" 
            value={formData.interval} 
            onChange={(e) => setFormData({...formData, interval: e.target.value})} 
            options={[
              { value: '86400', label: 'Daily' },
              { value: '604800', label: 'Weekly' },
              { value: '2592000', label: 'Monthly' }
            ]} 
          />
          <FormSelect 
            label="Price Condition" 
            value={formData.priceCondition} 
            onChange={(e) => setFormData({...formData, priceCondition: e.target.value})} 
            options={[
              { value: 'none', label: 'None' },
              { value: 'above', label: 'Above' },
              { value: 'below', label: 'Below' },
              { value: 'range', label: 'Range' }
            ]} 
          />
          {formData.priceCondition !== 'none' && (
            <div className="grid grid-cols-2 gap-4">
              <FormInput 
                label="Min Price (USD)" 
                type="number" 
                placeholder="0.40" 
                value={formData.priceMin} 
                onChange={(e) => setFormData({...formData, priceMin: e.target.value})} 
              />
              {formData.priceCondition === 'range' && (
                <FormInput 
                  label="Max Price (USD)" 
                  type="number" 
                  placeholder="0.60" 
                  value={formData.priceMax} 
                  onChange={(e) => setFormData({...formData, priceMax: e.target.value})} 
                />
              )}
            </div>
          )}
        </div>
        <div className="flex space-x-4 mt-6">
          <Button onClick={onClose} variant="secondary" className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="flex-1">
            Create
          </Button>
        </div>
      </div>
    </Modal>
  );
};