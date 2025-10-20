import { executeTransaction } from '../transactionHandler';

// Minimal multisig helpers extracted from supraApi for readability.
export async function revokeConfirmation({ client, getModuleAddresses, walletSubmitFn, walletAddress, txId, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::revoke_confirmation`,
    type_arguments: [],
    arguments: [walletAddress, txId.toString()]
  };

  return await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
}

export async function executeMultisigTransaction({ client, getModuleAddresses, walletSubmitFn, walletAddress, txId, coinType = '0x1::supra_coin::SupraCoin', onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_TRANSACTIONS}::execute_transaction`,
    type_arguments: [coinType],
    arguments: [walletAddress, txId.toString()]
  };

  const result = await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
  const anyResult: any = result;
  if (anyResult.success && anyResult.transactionHash) {
    anyResult.supraScanUrl = (client && client.networkConfig && client.networkConfig.explorerUrl) ? `${client.networkConfig.explorerUrl}/${anyResult.transactionHash}` : undefined;
  }

  return anyResult;
}

export async function proposeAddOwner({ client, getModuleAddresses, walletSubmitFn, walletAddress, newOwner, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_WALLET}::propose_add_owner`,
    type_arguments: [],
    arguments: [walletAddress, newOwner]
  };

  const result = await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
  const anyResult: any = result;
  if (anyResult.success && anyResult.data?.output?.Move?.events) {
    const events = anyResult.data.output.Move.events;
    const proposalEvent = events.find((e: any) => e.data?.proposal_id);
    if (proposalEvent) anyResult.proposalId = proposalEvent.data.proposal_id;
  }

  return anyResult;
}

export async function proposeRemoveOwner({ client, getModuleAddresses, walletSubmitFn, walletAddress, ownerToRemove, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_WALLET}::propose_remove_owner`,
    type_arguments: [],
    arguments: [walletAddress, ownerToRemove]
  };

  const result = await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
  const anyResult: any = result;
  if (anyResult.success && anyResult.data?.output?.Move?.events) {
    const events = anyResult.data.output.Move.events;
    const proposalEvent = events.find((e: any) => e.data?.proposal_id);
    if (proposalEvent) anyResult.proposalId = proposalEvent.data.proposal_id;
  }

  return anyResult;
}

export async function proposeChangeThreshold({ client, getModuleAddresses, walletSubmitFn, walletAddress, newThreshold, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_WALLET}::propose_change_threshold`,
    type_arguments: [],
    arguments: [walletAddress, newThreshold.toString()]
  };

  const result = await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
  const anyResult: any = result;
  if (anyResult.success && anyResult.data?.output?.Move?.events) {
    const events = anyResult.data.output.Move.events;
    const proposalEvent = events.find((e: any) => e.data?.proposal_id);
    if (proposalEvent) anyResult.proposalId = proposalEvent.data.proposal_id;
  }

  return anyResult;
}

export async function proposeIncreaseLimit({ client, getModuleAddresses, walletSubmitFn, walletAddress, newLimit, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_WALLET}::propose_increase_limit`,
    type_arguments: [],
    arguments: [walletAddress, newLimit.toString()]
  };

  const result = await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
  const anyResult: any = result;
  if (anyResult.success && anyResult.data?.output?.Move?.events) {
    const events = anyResult.data.output.Move.events;
    const proposalEvent = events.find((e: any) => e.data?.proposal_id);
    if (proposalEvent) anyResult.proposalId = proposalEvent.data.proposal_id;
  }

  return anyResult;
}

export async function voteProposal({ client, getModuleAddresses, walletSubmitFn, walletAddress, proposalId, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_WALLET}::vote_proposal`,
    type_arguments: [],
    arguments: [walletAddress, proposalId.toString()]
  };

  return await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
}

export async function executeProposal({ client, getModuleAddresses, walletSubmitFn, walletAddress, proposalId, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_WALLET}::execute_proposal`,
    type_arguments: [],
    arguments: [walletAddress, proposalId.toString()]
  };

  return await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
}

export async function emergencyPause({ client, getModuleAddresses, walletSubmitFn, walletAddress, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_WALLET}::emergency_pause`,
    type_arguments: [],
    arguments: [walletAddress]
  };

  return await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
}

export async function proposeUnpause({ client, getModuleAddresses, walletSubmitFn, walletAddress, onProgressUpdate = null }) {
  const moduleAddresses = getModuleAddresses();
  const payload = {
    function: `${moduleAddresses.MULTISIG_WALLET}::propose_unpause`,
    type_arguments: [],
    arguments: [walletAddress]
  };

  const result = await executeTransaction({ walletSubmitFn, payload, onProgressUpdate, rpcClient: client });
  const anyResult: any = result;
  if (anyResult.success && anyResult.data?.output?.Move?.events) {
    const events = anyResult.data.output.Move.events;
    const proposalEvent = events.find((e: any) => e.data?.proposal_id);
    if (proposalEvent) anyResult.proposalId = proposalEvent.data.proposal_id;
  }

  return anyResult;
}

export async function isPaused({ client, getModuleAddresses, walletAddress }) {
  try {
    const moduleAddresses = getModuleAddresses();
    const result = await client.view({ function: `${moduleAddresses.MULTISIG_WALLET}::is_wallet_paused`, type_arguments: [], arguments: [walletAddress] });

    let paused = false;
    if (result && result.result && Array.isArray(result.result) && result.result[0] !== undefined) {
      paused = result.result[0] === true || result.result[0] === 'true';
    } else if (result && Array.isArray(result) && result[0] !== undefined) {
      paused = result[0] === true || result[0] === 'true';
    } else if (result !== undefined && result !== null) {
      paused = result === true || result === 'true';
    }

    return { success: true, data: { paused, status: paused ? 'Paused' : 'Active' } };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function getOwners({ client, getModuleAddresses, walletAddress }) {
  try {
    const moduleAddresses = getModuleAddresses();
    const result = await client.view({ function: `${moduleAddresses.MULTISIG_WALLET}::get_owners`, type_arguments: [], arguments: [walletAddress] });
    let ownerAddresses = [];
    if (result && Array.isArray(result) && result.length > 0) {
      if (Array.isArray(result[0])) {
        ownerAddresses = result[0];
      } else if (result[0] && Array.isArray(result[0].result)) {
        ownerAddresses = result[0].result[0] || [];
      }
    }
    return { success: true, data: ownerAddresses };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function getWalletInfo({ client, getModuleAddresses, walletAddress }) {
  try {
    const moduleAddresses = getModuleAddresses();
    const result = await client.view({ function: `${moduleAddresses.MULTISIG_WALLET}::get_wallet_info`, type_arguments: [], arguments: [walletAddress] });

    let info = null;
    // Normalize possible response shapes
    if (result && result.result && Array.isArray(result.result) && result.result[0]) {
      info = result.result[0];
    } else if (result && Array.isArray(result) && result[0]) {
      info = result[0];
    } else if (result) {
      info = result;
    }

    if (!info) return { success: true, data: null };

    // Map known fields and coerce to numbers where appropriate
    const mapped = {
      address: walletAddress,
      walletId: parseInt(info.wallet_id || info.walletId || 0),
      threshold: parseInt(info.threshold || 1),
      ownerCount: parseInt(info.owner_count || info.ownerCount || 0),
      transactionCount: parseInt(info.transaction_count || info.transactionCount || 0),
      transferLimit: parseInt(info.transfer_limit || info.transferLimit || 0) || 0,
      limitIncreaseAt: parseInt(info.limit_increase_at || info.limitIncreaseAt || 0) || 0,
      coolingPeriodEnd: parseInt(info.cooling_period_end || info.coolingPeriodEnd || 0) || 0
    };

    return { success: true, data: mapped };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
