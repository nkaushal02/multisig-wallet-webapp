# Unified Transaction Handling System

## Overview

This refactoring introduces a unified transaction handling system that provides consistent transaction submission, confirmation, and progress tracking across all wallet operations (Starkey and Ribbit).

## Key Changes

### 1. New Transaction Handler (`src/utils/transactionHandler.js`)

The `executeTransaction` function provides a unified interface for:
- Transaction submission through any wallet provider
- Automated confirmation waiting using the existing `waitForTransaction` logic  
- Progress callbacks for UI updates
- Consistent error handling and success detection

### 2. Refactored API Functions

All governance and transaction functions now use the unified handler:
- `createWallet()`
- `submitTransaction()`
- `confirmTransaction()`
- `revokeConfirmation()`
- `executeMultisigTransaction()` (renamed from `executeTransaction`)
- `proposeAddOwner()`
- `proposeRemoveOwner()`
- `proposeChangeThreshold()`
- `proposeIncreaseLimit()`
- `voteProposal()`
- `executeProposal()`

### 3. Progress Callback Pattern

All functions now accept an optional `onProgressUpdate` callback:

```javascript
const result = await supraApi.proposeAddOwner(
  walletSubmitFn, 
  walletAddress, 
  newOwnerAddress,
  (progressUpdate) => {
    setTransactionProgress(prev => ({
      ...prev,
      ...progressUpdate
    }));
  }
);
```

### 4. Consistent Transaction Flow

Every transaction now follows the same pattern:
1. **Submitting**: User confirms transaction in wallet
2. **Confirming**: Blockchain confirmation with progress tracking
3. **Success/Error**: Final status with explorer links

## Benefits

1. **Unified Experience**: Same modal and progress tracking for all transactions
2. **Code Reusability**: Single transaction handler eliminates duplication
3. **Consistent Error Handling**: Standardized error messages and recovery
4. **Better UX**: Real-time progress updates and status tracking
5. **Maintainability**: Centralized transaction logic is easier to debug and extend

## Usage Example

### Before (Manual handling):
```javascript
const result = await supraApi.proposeAddOwner(walletSubmit, wallet.address, owner);
if (result.success) {
  setProgress('confirming');
  const status = await supraApi.checkTransactionStatus(result.txHash);
  // Handle status manually...
}
```

### After (Unified handling):
```javascript
const result = await supraApi.proposeAddOwner(
  walletSubmit, 
  wallet.address, 
  owner,
  (progress) => setTransactionProgress(prev => ({ ...prev, ...progress }))
);
// Progress modal automatically updated through callback
```

## Transaction Progress States

- `submitting`: Wallet confirmation in progress
- `confirming`: Blockchain confirmation with progress tracking
- `success`: Transaction confirmed successfully
- `error`: Transaction failed with error details

## Backward Compatibility

The refactoring maintains backward compatibility - existing code continues to work, but new code can leverage the unified progress callbacks for better UX.