import React, { useEffect, useState } from 'react';
import { supraApi } from '../../utils/supraApi';
import { useMultiSigWallet } from '../../hooks/useMultiSigWallet';
import { useWalletConnection } from '../../hooks/useWalletConnection';
import InvitationCard from './InvitationCard';

export default function PendingInvitations() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [multisigAddress, setMultisigAddress] = useState('');
  const { connectedAddress, submitTransaction } = useWalletConnection();
  // Get wallet refresh function from hook
  const { loadUserWallets } = useMultiSigWallet(connectedAddress);

  // Load my invitations when connected
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!connectedAddress) return;
      setLoading(true);
      try {
        if (!supraApi.isInitialized) await supraApi.initialize();
        const res = await supraApi.getMyInvitations(connectedAddress);
        if (res && res.success && mounted) setInvitations(res.data || []);
      } catch (err) {
        console.error('Failed to load my invitations', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [connectedAddress]);

  const handleAccept = async (invite) => {
    if (!connectedAddress || !submitTransaction) return;
    try {
      const tx = await supraApi.acceptOwnershipInvitation(submitTransaction, connectedAddress, invite.wallet_address);
      if (tx && tx.success) {
        // refresh invitations
        const res = await supraApi.getMyInvitations(connectedAddress);
        if (res && res.success) setInvitations(res.data || []);
        // refresh wallets
        if (typeof loadUserWallets === 'function') await loadUserWallets();
      }
    } catch (err) {
      console.error('accept failed', err);
    }
  };

  const handleRevoke = async (invite) => {
    if (!connectedAddress || !submitTransaction) return;
    try {
      const tx = await supraApi.revokeInvitation(submitTransaction, connectedAddress, invite.wallet_address, invite.invitee);
      if (tx && tx.success) {
        const res = await supraApi.getMyInvitations(connectedAddress);
        if (res && res.success) setInvitations(res.data || []);
      }
    } catch (err) {
      console.error('revoke failed', err);
    }
  };

  const handleFetchForMultisig = async () => {
    if (!multisigAddress) return;
    setLoading(true);
    try {
      if (!supraApi.isInitialized) await supraApi.initialize();
      const res = await supraApi.getPendingInvitations(multisigAddress);
      if (res && res.success) setInvitations(res.data || []);
    } catch (err) {
      console.error('fetch pending invitations failed', err);
    } finally {
      setLoading(false);
    }
  };

  const renderInvite = (invite, idx) => {
    const inv = Array.isArray(invite) && invite.length > 0 ? invite[0] : invite;
    return (
      <InvitationCard key={`${inv.wallet_address}-${idx}`} invite={inv} onAccept={handleAccept} onRevoke={handleRevoke} currentAddress={connectedAddress} />
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Pending Invitations</h1>
          <p className="text-sm text-slate-400 mt-1">Manage ownership invitations for your MultiSig wallets. Accept or revoke invites directly from the cards below.</p>
        </div>
        <div className="flex items-center space-x-2">
          <input value={multisigAddress} onChange={(e) => setMultisigAddress(e.target.value)} placeholder="Search by MultiSig address (0x...)" className="px-3 py-2 rounded bg-slate-800 border border-slate-700 text-sm w-72" />
          <button onClick={handleFetchForMultisig} className="px-4 py-2 bg-[#0f766e] hover:bg-[#0b6a60] text-white rounded shadow">Fetch</button>
          <a href="/invitations" className="px-4 py-2 bg-slate-700/60 hover:bg-slate-700 text-slate-100 rounded border border-slate-600 text-sm">Refresh</a>
        </div>
      </div>

      {loading ? (
        <div className="text-slate-400">Loading...</div>
      ) : invitations.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 text-slate-400">No pending invitations</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {invitations.map((inv, idx) => renderInvite(inv, idx))}
        </div>
      )}
    </div>
  );
}
