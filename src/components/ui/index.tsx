import React from 'react';
import { theme } from '../../styles/theme';
import { ButtonProps } from '../../types';

// Address Display Components
export { AddressDisplay, WalletAddress, TransactionHash } from './AddressDisplay';

// Faucet Components
export { FaucetButton, FaucetLink, FaucetInfo } from './Faucet';

interface FormInputProps {
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

export const FormInput: React.FC<FormInputProps> = ({ label, type = 'text', placeholder, value, onChange, className = '' }) => (
  <div>
    <label className="block text-sm text-gray-400 mb-2">{label}</label>
    <input
      type={type}
      placeholder={placeholder}
      className={`${theme.components.input} ${className}`}
      value={value}
      onChange={onChange}
    />
  </div>
);

interface SelectOption {
  value: string;
  label: string;
}

interface FormSelectProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: (string | SelectOption)[];
  className?: string;
}

export const FormSelect: React.FC<FormSelectProps> = ({ label, value, onChange, options, className = '' }) => (
  <div>
    <label className="block text-sm text-gray-400 mb-2">{label}</label>
    <select
      className={`${theme.components.input} ${className}`}
      value={value}
      onChange={onChange}
    >
      {options.map((option) => (
        <option key={typeof option === 'string' ? option : option.value} value={typeof option === 'string' ? option : option.value}>
          {typeof option === 'string' ? option : option.label}
        </option>
      ))}
    </select>
  </div>
);

interface FormTextareaProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  className?: string;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({ label, placeholder, value, onChange, rows = 3, className = '' }) => (
  <div>
    <label className="block text-sm text-gray-400 mb-2">{label}</label>
    <textarea
      placeholder={placeholder}
      className={`${theme.components.input} ${className}`}
      rows={rows}
      value={value}
      onChange={onChange}
    />
  </div>
);

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  className = '',
  ...props 
}) => {
  const variants = {
    primary: theme.components.button.primary,
    secondary: theme.components.button.secondary,
    danger: theme.components.button.danger,
    outline: 'bg-transparent border-2 border-[#43AA0B] text-[#43AA0B] hover:bg-[#43AA0B] hover:text-white',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg',
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick && typeof onClick === 'function') {
      onClick(e);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => (
  <div className={`${theme.components.card} ${className}`} {...props}>
    {children}
  </div>
);

interface ModalProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
}

export const Modal: React.FC<ModalProps> = ({ children, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className={theme.components.modal} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
};

export { EmptyState } from './EmptyState';
export { LoadingState } from './LoadingState';
export { NetworkSelector } from './NetworkSelector';
export { WalletIcon } from './WalletIcon';