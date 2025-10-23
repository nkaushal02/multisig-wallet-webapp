import React, { useEffect, useState } from 'react';
import { supraApi } from '../../utils/supraApi';
import InvitationCard from './InvitationCard';
import { useWalletConnection } from '../../hooks/useWalletConnection';
import { Eye, ChevronDown, ChevronUp } from 'lucide-react';

export default function InvitationsCollapsed({ className = '' }) {
  const { connectedAddress, submitTransaction } = useWalletConnection();
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const loadInvitations = async () => {
    setLoading(true);
    try {
      if (!supraApi.isInitialized) await supraApi.initialize();
      const res = await supraApi.getMyInvitations(connectedAddress);
      if (res && res.success) setInvitations(res.data || []);
    } catch (err) {
      console.error('Failed to load my invitations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    if (!connectedAddress) return;
    loadInvitations();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectedAddress]);

  if (!connectedAddress) return null;

  const pending = Array.isArray(invitations) ? invitations.filter(i => i.status === 0) : [];
  if (pending.length === 0) return null;

  const handleAccept = async (invite) => {
    if (!connectedAddress || !submitTransaction) return;
    try {
      const tx = await supraApi.acceptOwnershipInvitation(submitTransaction, connectedAddress, invite.wallet_address);
      if (tx && tx.success) await loadInvitations();
    } catch (err) {
      console.error('accept failed', err);
    }
  };

  const handleRevoke = async (invite) => {
    if (!connectedAddress || !submitTransaction) return;
    try {
      const tx = await supraApi.revokeInvitation(submitTransaction, connectedAddress, invite.wallet_address, invite.invitee);
      if (tx && tx.success) await loadInvitations();
    } catch (err) {
      console.error('revoke failed', err);
    }
  };

  return (
  <div id="invitations" className={`w-full max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-4 ${className}`}> 
      <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-white">You have {pending.length} pending invitation{pending.length !== 1 ? 's' : ''}</div>
            <div className="text-xs text-slate-400">Respond to invitations to complete wallet setups</div>
          </div>
          <div className="flex items-center space-x-2 ml-auto sm:ml-0">
            <button onClick={() => { setOpen(!open); if (!open) loadInvitations(); }} aria-label={open ? 'Collapse invitations' : 'Expand invitations'} className="expand-button p-2 bg-[#0f766e] hover:bg-[#0b6a60] text-white rounded">
              {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              <div className="text-slate-400">Loading...</div>
            ) : invitations.length === 0 ? (
              <div className="text-slate-400">No pending invitations</div>
            ) : (
              invitations.map((inv, idx) => (
                <InvitationCard key={`${(inv && inv.wallet_address) || idx}-${idx}`} invite={Array.isArray(inv) ? inv[0] : inv} onAccept={handleAccept} onRevoke={handleRevoke} currentAddress={connectedAddress} onRefresh={loadInvitations} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
