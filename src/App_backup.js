import React, { useState } from 'react';
import { Header } from './components/layout/Header';
import { WelcomeScreen } from './components/layout/WelcomeScreen';
import { WalletDashboard } from './features/wallet/WalletDashboard';
import { WalletConnectModal } from './features/wallet/WalletConnectModal';
import { CreateWalletModal } from './features/wallet/CreateWalletModal';
import { TransactionModal } from './features/transactions/TransactionModal';
import { SubscriptionModal } from './features/subscriptions/SubscriptionModal';
import { useWalletConnection } from './hooks/useWalletConnection';
import { useMultiSigWallet } from './hooks/useMultiSigWallet';

const App = () => {
  // Wallet connection state
  const {
    walletConnected,
    connectedAddress,
    selectedWalletType,
    isConnecting,
    connectWallet,
    disconnectWallet,
  } = useWalletConnection();

  // MultiSig wallet state
  const {
    myWallets,
    selectedWallet,
    isLoading,
    setSelectedWallet,
    createWallet,
  } = useMultiSigWallet(connectedAddress);

  // Modal states
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showCreateWallet, setShowCreateWallet] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  // Event handlers
  const handleConnectWallet = () => setShowWalletModal(true);
  const handleDisconnectWallet = () => {
    disconnectWallet();
    setSelectedWallet(null);
  };

  const handleCreateWallet = async (walletData) => {
    const result = await createWallet(walletData);
    if (result.success) {
      // TODO: Add success notification
      console.log('Wallet created successfully:', result.wallet);
    } else {
      // TODO: Add error notification
      alert(`Failed to create wallet: ${result.error}`);
    }
  };

  const handleNewTransaction = (transactionData) => {
    // TODO: Implement transaction creation
    console.log('New transaction:', transactionData);
  };

  const handleNewSubscription = (subscriptionData) => {
    // TODO: Implement subscription creation
    console.log('New subscription:', subscriptionData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
      <Header
        walletConnected={walletConnected}
        selectedWalletType={selectedWalletType}
        connectedAddress={connectedAddress}
        onConnectWallet={handleConnectWallet}
        onDisconnectWallet={handleDisconnectWallet}
      />

      {walletConnected ? (
        <WalletDashboard
          myWallets={myWallets}
          selectedWallet={selectedWallet}
          onSelectWallet={setSelectedWallet}
          onCreateWallet={() => setShowCreateWallet(true)}
          onNewTransaction={() => setShowTransactionModal(true)}
          onNewSubscription={() => setShowSubscriptionModal(true)}
        />
      ) : (
        <WelcomeScreen onConnectWallet={handleConnectWallet} />
      )}

      {/* Modals */}
      <WalletConnectModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        onConnect={connectWallet}
        isConnecting={isConnecting}
      />

      <CreateWalletModal
        isOpen={showCreateWallet}
        onClose={() => setShowCreateWallet(false)}
        onSubmit={handleCreateWallet}
      />

      <TransactionModal
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
        onSubmit={handleNewTransaction}
      />

      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        onSubmit={handleNewSubscription}
      />
    </div>
  );
};
<button
  key={idx}
  onClick={() => setSelectedWallet(wallet)}
  className={`p-6 rounded-xl border-2 transition text-left ${selectedWallet?.address === wallet.address
      ? 'border-slate-700 hover:border-opacity-50'
      : 'bg-slate-800/50 border-slate-700'
    }`}
  style={selectedWallet?.address === wallet.address ? {
    backgroundColor: 'rgba(67, 170, 11, 0.2)',
    borderColor: '#43AA0B'
  } : {}}
  onMouseEnter={(e) => {
    if (selectedWallet?.address !== wallet.address) {
      e.currentTarget.style.borderColor = 'rgba(67, 170, 11, 0.5)';
    }
  }}
  onMouseLeave={(e) => {
    if (selectedWallet?.address !== wallet.address) {
      e.currentTarget.style.borderColor = 'rgb(51, 65, 85)';
    }
  }}
>
  <div className="flex items-center justify-between mb-4">
    <span className="text-sm text-gray-400">Wallet #{wallet.walletId}</span>
    {wallet.cooling && (
      <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs rounded">Cooling</span>
    )}
  </div>
  <div className="text-lg font-mono text-white mb-4">{formatAddress(wallet.address)}</div>
  <div className="flex items-center justify-between text-sm">
    <div>
      <div className="text-gray-400">Balance</div>
      <div className="text-white font-bold">{wallet.balance.toLocaleString()} SUPRA</div>
    </div>
    <div className="text-right">
      <div className="text-gray-400">Threshold</div>
      <div className="text-white font-bold">{wallet.threshold}/{wallet.owners.length}</div>
    </div>
  </div>
</button>
              ))}
            </div >
          </div >

  { selectedWallet && (
    <>
      <div className="flex space-x-2 mb-6 bg-slate-800/50 p-2 rounded-lg overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview', icon: TrendingUp },
          { id: 'transactions', label: 'Transactions', icon: Send },
          { id: 'governance', label: 'Governance', icon: Users },
          { id: 'subscriptions', label: 'Subscriptions', icon: Calendar },
          { id: 'settings', label: 'Settings', icon: Settings }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition whitespace-nowrap ${activeTab === tab.id
                ? 'text-white'
                : 'text-gray-400 hover:text-white hover:bg-slate-700/50'
              }`}
            style={activeTab === tab.id ? { backgroundColor: '#43AA0B' } : {}}
          >
            <tab.icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={DollarSign} label="Balance" value={selectedWallet.balance.toLocaleString()} unit="SUPRA" color="green" />
            <StatCard icon={Shield} label="Threshold" value={`${selectedWallet.threshold}/${selectedWallet.owners.length}`} unit="Signatures" color="purple" />
            <StatCard icon={TrendingUp} label="Transfer Limit" value={selectedWallet.limit.toLocaleString()} unit="SUPRA" color="blue" />
            <StatCard icon={Users} label="Owners" value={selectedWallet.owners.length} unit="Members" color="orange" />
          </div>

          <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ActionButton icon={Send} label="New Transaction" onClick={() => setShowTransactionModal(true)} color="purple" />
              <ActionButton icon={Users} label="Create Proposal" onClick={() => { }} color="blue" />
              <ActionButton icon={Calendar} label="New Subscription" onClick={() => setShowSubscriptionModal(true)} color="green" />
            </div>
          </div>

          <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <ActivityItem type="transaction" description="Payment to vendor" amount="500 SUPRA" time="2 hours ago" />
              <ActivityItem type="proposal" description="Add new owner" amount="2/2 votes" time="1 day ago" />
              <ActivityItem type="subscription" description="Cloud Provider payment" amount="2,000 SUPRA" time="3 days ago" />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white">Transactions</h3>
            <button
              onClick={() => setShowTransactionModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>New</span>
            </button>
          </div>
          <div className="space-y-4">
            <TransactionItem id="1" destination="0xDEF456..." amount="500" confirmations="2/2" status="pending" />
            <TransactionItem id="2" destination="0xGHI789..." amount="1000" confirmations="2/2" status="executed" />
          </div>
        </div>
      )}

      {activeTab === 'governance' && (
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white">Proposals</h3>
            <button className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition">
              <Plus className="w-4 h-4" />
              <span>New</span>
            </button>
          </div>
          <div className="space-y-4">
            <ProposalItem type="Add Owner" description="Add 0xJKL012... as owner" votes="1/2" status="pending" />
            <ProposalItem type="Increase Limit" description="Increase to 10,000 SUPRA" votes="2/2" status="ready" />
          </div>
        </div>
      )}

      {activeTab === 'subscriptions' && (
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white">Recurring Payments</h3>
            <button
              onClick={() => setShowSubscriptionModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>New</span>
            </button>
          </div>
          <div className="space-y-4">
            <SubscriptionItem recipient="Cloud Provider" amount="2000" interval="Monthly" nextPayment="2 days" status="active" priceCondition="$0.40-$0.60" />
            <SubscriptionItem recipient="SaaS Tool" amount="100" interval="Monthly" nextPayment="15 days" status="active" priceCondition="None" />
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
          <h3 className="text-xl font-bold text-white mb-6">Wallet Settings</h3>
          <div className="space-y-6">
            <SettingSection title="Owners" description={`${selectedWallet.owners.length} members`} />
            <SettingSection title="Threshold" description={`${selectedWallet.threshold} of ${selectedWallet.owners.length} required`} />
            <SettingSection title="Transfer Limit" description={`${selectedWallet.limit.toLocaleString()} SUPRA per transaction`} />
          </div>
        </div>
      )}
    </>
  )}
        </main >
      ) : (
  <div className="flex items-center justify-center min-h-[80vh]">
    <div className="text-center">
      <Shield className="w-24 h-24 mx-auto mb-6" style={{ color: '#43AA0B' }} />
      <h2 className="text-3xl font-bold text-white mb-4">Welcome to MultiSig Wallet</h2>
      <p className="text-gray-400 mb-8 max-w-md mx-auto">
        Connect your wallet to create and manage secure multi-signature wallets on Supra blockchain
      </p>
      <button
        onClick={() => setShowWalletModal(true)}
        className="px-8 py-4 text-white rounded-xl font-bold transition transform hover:scale-105"
        style={{ backgroundColor: '#43AA0B' }}
        onMouseEnter={(e) => e.target.style.backgroundColor = '#378F09'}
        onMouseLeave={(e) => e.target.style.backgroundColor = '#43AA0B'}
      >
        Connect Wallet to Get Started
      </button>
    </div>
  </div>
)}

{ showTransactionModal && <TransactionModal onClose={() => setShowTransactionModal(false)} /> }
{ showSubscriptionModal && <SubscriptionModal onClose={() => setShowSubscriptionModal(false)} /> }
{ showCreateWallet && <CreateWalletModal onClose={() => setShowCreateWallet(false)} /> }
    </div >
  );
};

const StatCard = ({ icon: Icon, label, value, unit, color }) => {
  const colors = {
    green: '#43AA0B',
    blue: '#3B82F6',
    orange: '#F97316'
  };

  return (
    <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
      <div className="flex items-center space-x-3 mb-2">
        <Icon className="w-5 h-5" style={{ color: colors[color] || '#43AA0B' }} />
        <span className="text-gray-400">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-sm text-gray-400">{unit}</div>
    </div>
  );
};

const ActionButton = ({ icon: Icon, label, onClick, color }) => {
  const colors = {
    green: { bg: '#43AA0B', hover: '#378F09' },
    blue: { bg: '#3B82F6', hover: '#2563EB' },
    purple: { bg: '#43AA0B', hover: '#378F09' }
  };

  const colorScheme = colors[color] || colors.green;

  return (
    <button
      onClick={onClick}
      className="p-4 rounded-lg text-white flex items-center justify-center space-x-2 transition"
      style={{ backgroundColor: colorScheme.bg }}
      onMouseEnter={(e) => e.target.style.backgroundColor = colorScheme.hover}
      onMouseLeave={(e) => e.target.style.backgroundColor = colorScheme.bg}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );
};

const ActivityItem = ({ type, description, amount, time }) => {
  const getIcon = () => {
    if (type === 'transaction') return <Send className="w-5 h-5" style={{ color: '#43AA0B' }} />;
    if (type === 'proposal') return <Users className="w-5 h-5 text-blue-400" />;
    if (type === 'subscription') return <Calendar className="w-5 h-5" style={{ color: '#43AA0B' }} />;
  };

  return (
    <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
      <div className="flex items-center space-x-3">
        {getIcon()}
        <div>
          <div className="text-white font-medium">{description}</div>
          <div className="text-sm text-gray-400">{time}</div>
        </div>
      </div>
      <div className="text-white font-bold">{amount}</div>
    </div>
  );
};

const TransactionItem = ({ id, destination, amount, confirmations, status }) => (
  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
    <div className="flex justify-between items-start mb-3">
      <div>
        <div className="text-white font-medium">TX #{id}</div>
        <div className="text-sm text-gray-400">To: {destination}</div>
      </div>
      <span className={`px-3 py-1 rounded-full text-xs ${status === 'executed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
        {status}
      </span>
    </div>
    <div className="flex justify-between items-end">
      <div className="text-white font-bold">{amount} SUPRA</div>
      <div className="text-sm" style={{ color: '#43AA0B' }}>Confirmations: {confirmations}</div>
    </div>
    {status === 'pending' && (
      <div className="flex space-x-2 mt-4">
        <button
          className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
        >
          <Check className="w-4 h-4 inline mr-1" /> Confirm
        </button>
        <button
          className="flex-1 px-3 py-2 text-white rounded text-sm transition"
          style={{ backgroundColor: '#43AA0B' }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#378F09'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#43AA0B'}
        >
          Execute
        </button>
      </div>
    )}
  </div>
);

const ProposalItem = ({ type, description, votes, status }) => (
  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
    <div className="flex justify-between items-start mb-3">
      <div>
        <div className="text-purple-400 font-medium">{type}</div>
        <div className="text-sm text-gray-400">{description}</div>
      </div>
      <span className={`px-3 py-1 rounded-full text-xs ${status === 'ready' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
        {status}
      </span>
    </div>
    <div className="flex justify-between">
      <div className="text-sm text-gray-400">Votes: <span className="text-white font-bold">{votes}</span></div>
      {status === 'ready' && <button className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm">Execute</button>}
    </div>
  </div>
);

const SubscriptionItem = ({ recipient, amount, interval, nextPayment, status, priceCondition }) => (
  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600">
    <div className="flex justify-between items-start mb-3">
      <div>
        <div className="text-white font-medium">{recipient}</div>
        <div className="text-sm text-gray-400">{amount} SUPRA · {interval}</div>
      </div>
      <span className={`px-3 py-1 rounded-full text-xs ${status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
        {status}
      </span>
    </div>
    <div className="grid grid-cols-2 gap-4 text-sm mb-3">
      <div>
        <div className="text-gray-400">Next Payment</div>
        <div className="text-white">{nextPayment}</div>
      </div>
      <div>
        <div className="text-gray-400">Price Condition</div>
        <div className="text-white">{priceCondition}</div>
      </div>
    </div>
    <div className="flex space-x-2">
      <button className="flex-1 px-3 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded text-sm flex items-center justify-center">
        <Pause className="w-4 h-4 mr-1" /> Pause
      </button>
      <button className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm flex items-center justify-center">
        <Trash2 className="w-4 h-4 mr-1" /> Cancel
      </button>
    </div>
  </div>
);

const SettingSection = ({ title, description }) => (
  <div className="flex justify-between items-center p-4 bg-slate-700/30 rounded-lg">
    <div>
      <div className="text-white font-medium">{title}</div>
      <div className="text-sm text-gray-400">{description}</div>
    </div>
    <button
      className="px-4 py-2 text-white rounded text-sm transition"
      style={{ backgroundColor: '#43AA0B' }}
      onMouseEnter={(e) => e.target.style.backgroundColor = '#378F09'}
      onMouseLeave={(e) => e.target.style.backgroundColor = '#43AA0B'}
    >
      Edit
    </button>
  </div>
);

const TransactionModal = ({ onClose }) => {
  const [formData, setFormData] = useState({ destination: '', amount: '', coinType: '0x1::supra_coin::SupraCoin', description: '' });

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-lg w-full mx-4 border" style={{ borderColor: 'rgba(67, 170, 11, 0.3)' }}>
        <h2 className="text-2xl font-bold text-white mb-6">New Transaction</h2>
        <div className="space-y-4">
          <FormInput label="Recipient Address" placeholder="0x..." value={formData.destination} onChange={(e) => setFormData({ ...formData, destination: e.target.value })} />
          <FormInput label="Amount" type="number" placeholder="0.00" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} />
          <FormSelect label="Coin Type" value={formData.coinType} onChange={(e) => setFormData({ ...formData, coinType: e.target.value })} options={['0x1::supra_coin::SupraCoin', 'USDT', 'USDC']} />
          <FormTextarea label="Description (Optional)" placeholder="Invoice #1234" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
        </div>
        <div className="flex space-x-4 mt-6">
          <button onClick={onClose} className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg">Cancel</button>
          <button
            className="flex-1 px-4 py-3 text-white rounded-lg transition"
            style={{ backgroundColor: '#43AA0B' }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#378F09'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#43AA0B'}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

const SubscriptionModal = ({ onClose }) => {
  const [formData, setFormData] = useState({ recipient: '', amount: '', interval: '2592000', priceCondition: 'none', priceMin: '', priceMax: '' });

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-lg w-full mx-4 border max-h-[90vh] overflow-y-auto" style={{ borderColor: 'rgba(67, 170, 11, 0.3)' }}>
        <h2 className="text-2xl font-bold text-white mb-6">New Subscription</h2>
        <div className="space-y-4">
          <FormInput label="Recipient" placeholder="0x..." value={formData.recipient} onChange={(e) => setFormData({ ...formData, recipient: e.target.value })} />
          <FormInput label="Amount" type="number" placeholder="100" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} />
          <FormSelect label="Interval" value={formData.interval} onChange={(e) => setFormData({ ...formData, interval: e.target.value })} options={[
            { value: '86400', label: 'Daily' },
            { value: '604800', label: 'Weekly' },
            { value: '2592000', label: 'Monthly' }
          ]} />
          <FormSelect label="Price Condition" value={formData.priceCondition} onChange={(e) => setFormData({ ...formData, priceCondition: e.target.value })} options={[
            { value: 'none', label: 'None' },
            { value: 'above', label: 'Above' },
            { value: 'below', label: 'Below' },
            { value: 'range', label: 'Range' }
          ]} />
          {formData.priceCondition !== 'none' && (
            <div className="grid grid-cols-2 gap-4">
              <FormInput label="Min Price (USD)" type="number" placeholder="0.40" value={formData.priceMin} onChange={(e) => setFormData({ ...formData, priceMin: e.target.value })} />
              {formData.priceCondition === 'range' && (
                <FormInput label="Max Price (USD)" type="number" placeholder="0.60" value={formData.priceMax} onChange={(e) => setFormData({ ...formData, priceMax: e.target.value })} />
              )}
            </div>
          )}
        </div>
        <div className="flex space-x-4 mt-6">
          <button onClick={onClose} className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg">Cancel</button>
          <button
            className="flex-1 px-4 py-3 text-white rounded-lg transition"
            style={{ backgroundColor: '#43AA0B' }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#378F09'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#43AA0B'}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

const CreateWalletModal = ({ onClose }) => {
  const [formData, setFormData] = useState({ owners: [''], threshold: '2', transferLimit: '5000', seed: '' });

  const addOwner = () => {
    setFormData({ ...formData, owners: [...formData.owners, ''] });
  };

  const updateOwner = (index, value) => {
    const newOwners = [...formData.owners];
    newOwners[index] = value;
    setFormData({ ...formData, owners: newOwners });
  };

  const removeOwner = (index) => {
    const newOwners = formData.owners.filter((_, i) => i !== index);
    setFormData({ ...formData, owners: newOwners });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-2xl p-8 max-w-2xl w-full mx-4 border max-h-[90vh] overflow-y-auto" style={{ borderColor: 'rgba(67, 170, 11, 0.3)' }}>
        <h2 className="text-2xl font-bold text-white mb-6">Create MultiSig Wallet</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Wallet Owners</label>
            {formData.owners.map((owner, index) => (
              <div key={index} className="flex space-x-2 mb-2">
                <input
                  type="text"
                  placeholder={`Owner ${index + 1} address (0x...)`}
                  className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none"
                  style={{ focusBorderColor: '#43AA0B' }}
                  value={owner}
                  onChange={(e) => updateOwner(index, e.target.value)}
                  onFocus={(e) => e.target.style.borderColor = '#43AA0B'}
                  onBlur={(e) => e.target.style.borderColor = 'rgb(71, 85, 105)'}
                />
                {formData.owners.length > 1 && (
                  <button
                    onClick={() => removeOwner(index)}
                    className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={addOwner}
              className="w-full px-4 py-2 text-white border rounded-lg transition flex items-center justify-center space-x-2"
              style={{ backgroundColor: 'rgba(67, 170, 11, 0.2)', borderColor: 'rgba(67, 170, 11, 0.3)', color: '#43AA0B' }}
              onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(67, 170, 11, 0.3)'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(67, 170, 11, 0.2)'}
            >
              <Plus className="w-4 h-4" />
              <span>Add Owner</span>
            </button>
          </div>

          <FormInput
            label={`Signature Threshold (1-${formData.owners.length})`}
            type="number"
            placeholder="2"
            value={formData.threshold}
            onChange={(e) => setFormData({ ...formData, threshold: e.target.value })}
          />

          <FormInput
            label="Transfer Limit (SUPRA)"
            type="number"
            placeholder="5000"
            value={formData.transferLimit}
            onChange={(e) => setFormData({ ...formData, transferLimit: e.target.value })}
          />

          <FormInput
            label="Unique Seed"
            placeholder="my_company_treasury"
            value={formData.seed}
            onChange={(e) => setFormData({ ...formData, seed: e.target.value })}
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
          <button onClick={onClose} className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg">
            Cancel
          </button>
          <button
            className="flex-1 px-4 py-3 text-white rounded-lg font-bold transition"
            style={{ backgroundColor: '#43AA0B' }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#378F09'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#43AA0B'}
          >
            Create Wallet
          </button>
        </div>
      </div>
    </div>
  );
};

const FormInput = ({ label, type = 'text', placeholder, value, onChange }) => (
  <div>
    <label className="block text-sm text-gray-400 mb-2">{label}</label>
    <input
      type={type}
      placeholder={placeholder}
      className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none"
      value={value}
      onChange={onChange}
      onFocus={(e) => e.target.style.borderColor = '#43AA0B'}
      onBlur={(e) => e.target.style.borderColor = 'rgb(71, 85, 105)'}
    />
  </div>
);

const FormSelect = ({ label, value, onChange, options }) => (
  <div>
    <label className="block text-sm text-gray-400 mb-2">{label}</label>
    <select
      className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none"
      value={value}
      onChange={onChange}
      onFocus={(e) => e.target.style.borderColor = '#43AA0B'}
      onBlur={(e) => e.target.style.borderColor = 'rgb(71, 85, 105)'}
    >
      {options.map((option) => (
        <option key={typeof option === 'string' ? option : option.value} value={typeof option === 'string' ? option : option.value}>
          {typeof option === 'string' ? option : option.label}
        </option>
      ))}
    </select>
  </div>
);

const FormTextarea = ({ label, placeholder, value, onChange }) => (
  <div>
    <label className="block text-sm text-gray-400 mb-2">{label}</label>
    <textarea
      placeholder={placeholder}
      className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none"
      rows="3"
      value={value}
      onChange={onChange}
      onFocus={(e) => e.target.style.borderColor = '#43AA0B'}
      onBlur={(e) => e.target.style.borderColor = 'rgb(71, 85, 105)'}
    />
  </div>
);

export default App;