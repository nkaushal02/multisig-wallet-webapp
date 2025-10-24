import React, { useState } from 'react';
import { Modal, FormInput, FormSelect, Button } from '../../components/ui';

export const SubscriptionModal = ({ isOpen, onClose, onSubmit, wallet }) => {
  const [formData, setFormData] = useState({ 
    recipient: '', 
    amount: '', 
    interval: '2592000', // Monthly by default
    maxPayments: '',
    description: '',
    priceCondition: '0', // None by default
    priceThreshold: '',
    priceMin: '', 
    priceMax: '',
    tolerance: '500' // 5% tolerance by default
  });

  const handleSubmit = () => {
    // Validate required fields
    if (!formData.recipient || !formData.amount) {
      alert('Please fill in all required fields');
      return;
    }

    onSubmit(formData);
    setFormData({ 
      recipient: '', 
      amount: '', 
      interval: '2592000',
      maxPayments: '',
      description: '',
      priceCondition: '0',
      priceThreshold: '',
      priceMin: '', 
      priceMax: '',
      tolerance: '500'
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 bg-slate-800 rounded-lg max-w-2xl w-full max-h-[90vh] max-w-[90vw] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">Create New Recurring Payment</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Basic Information</h4>
            
            <FormInput 
              label="Recipient Address *" 
              placeholder="0x..." 
              value={formData.recipient} 
              onChange={(e) => setFormData({...formData, recipient: e.target.value})} 
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormInput 
                label="Amount (SUPRA) *" 
                type="number" 
                step="0.000001"
                placeholder="100.0" 
                value={formData.amount} 
                onChange={(e) => setFormData({...formData, amount: e.target.value})} 
              />
              
              <FormSelect 
                label="Payment Interval" 
                value={formData.interval} 
                onChange={(e) => setFormData({...formData, interval: e.target.value})} 
                options={[
                  { value: '3600', label: 'Hourly (Testing)' },
                  { value: '86400', label: 'Daily' },
                  { value: '604800', label: 'Weekly' },
                  { value: '1209600', label: 'Bi-weekly' },
                  { value: '2592000', label: 'Monthly' },
                  { value: '7776000', label: 'Quarterly' },
                  { value: '31536000', label: 'Yearly' }
                ]} 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormInput 
                label="Max Payments (0 = unlimited)" 
                type="number" 
                placeholder="12" 
                value={formData.maxPayments} 
                onChange={(e) => setFormData({...formData, maxPayments: e.target.value})} 
              />

              <FormInput 
                label="Description" 
                placeholder="Monthly SaaS subscription" 
                value={formData.description} 
                onChange={(e) => setFormData({...formData, description: e.target.value})} 
              />
            </div>
          </div>

          {/* Price Intelligence */}
          <div className="space-y-4 border-t border-slate-600 pt-6">
            <h4 className="text-lg font-semibold text-white">Price Intelligence (Optional)</h4>
            <p className="text-sm text-gray-400">
              Set conditions based on SUPRA token price to optimize payment timing
            </p>
            
            <FormSelect 
              label="Price Condition" 
              value={formData.priceCondition} 
              onChange={(e) => setFormData({...formData, priceCondition: e.target.value})} 
              options={[
                { value: '0', label: 'None - Always execute when due' },
                { value: '1', label: 'Above - Execute when price is above threshold' },
                { value: '2', label: 'Below - Execute when price is below threshold' },
                { value: '3', label: 'Range - Execute when price is within range' }
              ]} 
            />
            
            {formData.priceCondition !== '0' && (
              <div className="space-y-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded">
                {formData.priceCondition === '1' && (
                  <FormInput 
                    label="Price Threshold (USD)" 
                    type="number" 
                    step="0.000001"
                    placeholder="0.50" 
                    value={formData.priceThreshold} 
                    onChange={(e) => setFormData({...formData, priceThreshold: e.target.value})} 
                  />
                )}
                
                {formData.priceCondition === '2' && (
                  <FormInput 
                    label="Price Threshold (USD)" 
                    type="number" 
                    step="0.000001"
                    placeholder="0.45" 
                    value={formData.priceThreshold} 
                    onChange={(e) => setFormData({...formData, priceThreshold: e.target.value})} 
                  />
                )}
                
                {formData.priceCondition === '3' && (
                  <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                      label="Min Price (USD)" 
                      type="number" 
                      step="0.000001"
                      placeholder="0.40" 
                      value={formData.priceMin} 
                      onChange={(e) => setFormData({...formData, priceMin: e.target.value})} 
                    />
                    <FormInput 
                      label="Max Price (USD)" 
                      type="number" 
                      step="0.000001"
                      placeholder="0.60" 
                      value={formData.priceMax} 
                      onChange={(e) => setFormData({...formData, priceMax: e.target.value})} 
                    />
                  </div>
                )}
                
                <FormSelect 
                  label="Price Tolerance" 
                  value={formData.tolerance} 
                  onChange={(e) => setFormData({...formData, tolerance: e.target.value})} 
                  options={[
                    { value: '100', label: '1% - Very strict' },
                    { value: '200', label: '2% - Strict' },
                    { value: '500', label: '5% - Balanced (Recommended)' },
                    { value: '1000', label: '10% - Flexible' }
                  ]} 
                />
              </div>
            )}
          </div>

          {/* Current Wallet Balance Info */}
          {wallet && (
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded">
              <div className="text-sm text-green-400 font-medium">Wallet Balance Check</div>
              <div className="text-sm text-green-300">
                Current Balance: {wallet.balance ? Number(wallet.balance).toFixed(6) : '0.000000'} SUPRA
                <br />
                Recommended: Keep 2-3x payment amount in wallet for reliable execution
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-6 mt-6 border-t border-slate-600">
          <Button onClick={onClose} variant="secondary" className="flex-1">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            disabled={!formData.recipient || !formData.amount}
          >
            Create
          </Button>
        </div>
      </div>
    </Modal>
  );
};