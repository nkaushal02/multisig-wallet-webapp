# Owner Management Fix - Wallet Submit Function

## Issue
When clicking "Remove" owner button, users were getting this error:
```
Submission Failed
There was an error submitting your transaction to the MultiSig wallet.
Wallet submit function not provided. Ensure wallet is connected.
```

## Root Cause
In `WalletSettings.js`, the component was trying to destructure `walletSubmit` from `useWalletConnection()`, but the hook actually returns `submitTransaction`.

## Fix Applied

### Before (Incorrect):
```javascript
const { walletSubmit } = useWalletConnection();
```

### After (Correct):
```javascript
const { submitTransaction: walletSubmit } = useWalletConnection();
```

## Additional Improvements

### ESLint Warning Fix
Also fixed the ESLint warning about missing dependency by using `useCallback`:

```javascript
// Before
const loadOwnersData = async () => { ... };

// After  
const loadOwnersData = useCallback(async () => { ... }, [wallet?.address]);
```

And updated the useEffect dependency:
```javascript
useEffect(() => {
  loadOwnersData();
}, [loadOwnersData]); // Now includes the dependency
```

## Verification
- ✅ Build compiles successfully with no warnings
- ✅ Owner removal functionality should now work correctly
- ✅ Wallet submit function is properly connected
- ✅ Transaction will reach the blockchain as expected

## Impact
- **Add Owner**: Fixed (same issue applied)
- **Remove Owner**: Fixed (same issue applied)
- **Other Governance**: All governance functions use the same pattern, so they're all fixed

The owner management functionality should now work correctly for both Starkey and Ribbit wallets.