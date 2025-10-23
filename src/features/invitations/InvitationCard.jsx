import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { WalletAddress } from '../../components/ui/AddressDisplay';
import { Modal } from '../../components/ui';
import { TransactionProgressModal } from '../transactions/TransactionProgressModal';
import { supraApi } from '../../utils/supraApi';

export default function InvitationCard({ invite, onAccept, onRevoke, currentAddress, onRefresh }) {
  const { invitee, invited_by, invited_at, expires_at, status, wallet_address } = invite || {};

  const statusText = ['Pending', 'Accepted', 'Revoked', 'Expired'][status] || 'Unknown';
  const isInviteForMe = (currentAddress && invitee && currentAddress.toLowerCase() === invitee.toLowerCase());
  const [showDetails, setShowDetails] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [supraNames, setSupraNames] = useState({});
  const [txModal, setTxModal] = useState({ open: false, stage: 'submitting', txHash: null, error: null });

  React.useEffect(() => {
    let mounted = true;
    const loadNames = async () => {
      try {
        const addresses = [wallet_address, invited_by, invitee].filter(Boolean);
        if (addresses.length === 0) return;
        const names = await supraApi.getSupraNames(addresses);
        if (mounted) setSupraNames(names || {});
      } catch (err) {
        // ignore
      }
    };
    loadNames();
    return () => { mounted = false; };
  }, [wallet_address, invited_by, invitee]);

  // Helper to get SupraScan link
  const getExplorerUrl = (txHash) => txHash ? `https://scan.supra.com/tx/${txHash}` : null;

  // Accept handler with modal
  const handleAcceptTx = async () => {
    setTxModal({ open: true, stage: 'executing', txHash: null, error: null });
    try {
      const tx = await onAccept(invite);
      if (tx && tx.success && tx.txHash) {
        setTxModal({ open: true, stage: 'success', txHash: tx.txHash, error: null });
        if (onRefresh) setTimeout(() => onRefresh(), 500);
      } else {
        setTxModal({ open: true, stage: 'error', txHash: null, error: tx?.error || 'Unknown error' });
      }
    } catch (err) {
      setTxModal({ open: true, stage: 'error', txHash: null, error: err?.message || 'Unknown error' });
    }
  };

  // Revoke handler with modal
  const handleRevokeTx = async () => {
    setTxModal({ open: true, stage: 'executing', txHash: null, error: null });
    try {
      const tx = await onRevoke(invite);
      if (tx && tx.success && tx.txHash) {
        setTxModal({ open: true, stage: 'success', txHash: tx.txHash, error: null });
      } else {
        setTxModal({ open: true, stage: 'error', txHash: null, error: tx?.error || 'Unknown error' });
      }
    } catch (err) {
      setTxModal({ open: true, stage: 'error', txHash: null, error: err?.message || 'Unknown error' });
    }
  };

  return (
    <div className={`relative p-4 sm:p-6 rounded-lg border-2 bg-slate-800/50 border-slate-700`}> 
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-sm text-slate-300 font-medium">Wallet: <span className="font-semibold text-white"><WalletAddress address={wallet_address} className="inline-block text-white" /></span>
            {supraNames[wallet_address] ? <span className="ml-2 text-xs text-slate-400">{supraNames[wallet_address]}</span> : null}
          </div>
          <div className="text-xs text-slate-400 mt-1">Invited by: <span className="text-white">{invited_by ? <WalletAddress address={invited_by} className="inline-block text-white" /> : 'N/A'}</span>
            {supraNames[invited_by] ? <span className="ml-2 text-xs text-slate-400">{supraNames[invited_by]}</span> : null}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={() => setShowModal(true)} aria-label="Show details" className="p-2 rounded bg-slate-800/70 hover:bg-slate-700">
            <Eye className="w-4 h-4 text-slate-200" />
          </button>
        </div>
      </div>

      <TransactionProgressModal
        isOpen={txModal.open}
        onClose={() => setTxModal({ open: false, stage: 'submitting', txHash: null, error: null })}
        stage={txModal.stage}
        txHash={txModal.txHash}
        error={txModal.error}
        explorerUrl={getExplorerUrl(txModal.txHash)}
        operationType="transaction"
        title={txModal.stage === 'executing' ? 'Executing Transaction' : txModal.stage === 'success' ? 'Transaction Complete!' : txModal.stage === 'error' ? 'Transaction Failed' : ''}
        successMessage="Invitation action completed!"
        successDescription="You can view the transaction on SupraScan."
      />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <div className="card-modal p-6 rounded-lg max-w-lg">
          <h3 className="text-lg font-semibold text-white mb-2">Invitation Details</h3>
          <div className="text-base text-slate-300">Wallet:</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="flex-1 break-all text-white text-lg"><WalletAddress address={wallet_address} showFull={true} className="text-white text-lg" /></span>
          </div>
          {supraNames[wallet_address] ? <div className="text-xs text-slate-400 mt-2">{supraNames[wallet_address]}</div> : null}

          <div className="text-base text-slate-400 mt-3">Invited by:</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="flex-1 break-all text-white text-lg"><WalletAddress address={invited_by} showFull={true} className="text-white text-lg" /></span>
          </div>
          {supraNames[invited_by] ? <div className="text-xs text-slate-400 mt-1">{supraNames[invited_by]}</div> : null}

          <div className="text-base text-slate-400 mt-1">Invitee:</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="flex-1 break-all text-white text-lg"><WalletAddress address={invitee} showFull={true} className="text-white text-lg" /></span>
          </div>
          <div className={`text-base mt-2 font-semibold ${status === 1 ? 'text-green-500' : status === 2 ? 'text-red-500' : status === 0 ? 'text-yellow-400' : 'text-gray-400'}`}>Status: {statusText}</div>
          <div className="text-xs text-slate-400 mt-1">Invited at: {invited_at ? new Date(parseInt(invited_at, 10) * 1000).toLocaleString() : 'N/A'}</div>
          <div className="text-xs text-slate-400 mt-1">Expires: {expires_at ? new Date(parseInt(expires_at, 10) * 1000).toLocaleString() : 'N/A'}</div>
          <div className="mt-4 flex items-center space-x-3">
            {isInviteForMe && status === 0 && (
              <button onClick={() => { setShowModal(false); handleAcceptTx(); }} className="px-3 py-2 bg-green-600 text-white rounded text-sm">Accept</button>
            )}
            {status === 0 && (
              <button onClick={() => { setShowModal(false); handleRevokeTx(); }} className="px-3 py-2 bg-red-600 text-white rounded text-sm">Decline</button>
            )}
            <button onClick={() => setShowModal(false)} className="px-3 py-2 bg-slate-600 text-white rounded text-sm hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-400">Close</button>
          </div>
        </div>
      </Modal>

      <div className="pt-3 sm:pt-4 border-t border-slate-700/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full">
        {isInviteForMe && status === 0 ? (
          <button onClick={handleAcceptTx} className="px-3 py-2 bg-green-600 text-white rounded text-sm w-full sm:w-auto">Accept</button>
        ) : <div className="flex-1" />}

        {status === 0 && (
          <button onClick={handleRevokeTx} className="px-3 py-2 bg-red-600 text-white rounded text-sm w-full sm:w-auto">Decline</button>
        )}
      </div>
    </div>
  );
}
