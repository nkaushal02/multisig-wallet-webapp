// Common Types
export interface WalletConnection {
  isConnected: boolean;
  address: string | null;
  network: 'mainnet' | 'testnet';
  balance?: string;
}

export interface NotificationState {
  isVisible: boolean;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: string;
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: number;
  hash?: string;
}

export interface MultisigWallet {
  id: string;
  name: string;
  address: string;
  requiredSignatures: number;
  totalSigners: number;
  balance: string;
  network: 'mainnet' | 'testnet';
  owners: string[];
}

export interface Feature {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
}

export interface NavigationItem {
  label: string;
  path: string;
  icon?: React.ComponentType<any>;
}

// Hook Return Types
export interface UseWalletConnectionReturn {
  isConnected: boolean;
  address: string | null;
  network: 'mainnet' | 'testnet';
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchNetwork: (network: 'mainnet' | 'testnet') => void;
}

export interface UseNotificationReturn {
  showNotification: (message: string, type?: NotificationState['type']) => void;
  hideNotification: () => void;
}

// Component Props
export interface HeaderProps {
  currentPage?: string;
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export interface NetworkSelectorProps {
  network: 'mainnet' | 'testnet';
  onNetworkChange: (network: 'mainnet' | 'testnet') => void;
}

export interface NotificationProps {
  isVisible: boolean;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  onClose: () => void;
}

export interface FeatureCardProps {
  feature: Feature;
}

// Supra API Types
export interface ModuleAddresses {
  MULTISIG_WALLET: string;
  MULTISIG_TRANSACTIONS: string;
  FEE_MANAGEMENT: string;
  RECURRING_TRANSACTIONS: string;
}

export interface WalletInfoResponse {
  wallet_id: string | number;
  threshold: string | number;
  owner_count: string | number;
  transaction_count: string | number;
  transfer_limit: string;
  limit_increase_at: string;
  cooling_period_end: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface TransactionResponse {
  transaction_id: string;
  wallet_address: string;
  to_address: string;
  amount: string;
  status: string;
  created_at: string;
  executed_at?: string;
  confirmations: string[];
}

export interface SubscriptionResponse {
  subscription_id: string;
  wallet_address: string;
  recipient: string;
  amount: string;
  frequency: string;
  next_payment: string;
  status: string;
}