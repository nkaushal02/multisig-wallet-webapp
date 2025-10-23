import { initSdk } from 'ribbit-wallet-connect';
import { ArgumentSerializer } from '../utils/argumentSerializer';

export class RibbitWalletHandler {
    constructor() {
        this.sdk = null;
        this.walletInfo = null;
    }

    async initialize() {
        try {
            const ribbitInstance = initSdk();
            this.sdk = ribbitInstance;

            // Check for existing Ribbit wallet connection
            const existingWallet = ribbitInstance?.getWalletInfo();
            if (existingWallet?.connected && existingWallet?.walletAddress) {
                this.walletInfo = existingWallet;
                return {
                    connected: true,
                    address: existingWallet.walletAddress,
                    walletInfo: existingWallet,
                };
            }

            return { connected: false };
        } catch (error) {
            // Error handled by catch block
            throw error;
        }
    }

    async connect() {
        // Ensure SDK is properly initialized before connection attempt
        if (!this.sdk) {
            try {
                const ribbitInstance = initSdk();
                this.sdk = ribbitInstance;
            } catch (error) {
                throw new Error('Failed to initialize Ribbit SDK: ' + error.message);
            }
        }

        // Clear any previous wallet info to ensure clean state
        this.walletInfo = null;

        // DApp metadata for Ribbit connection
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
        const dappMetadata = {
            name: 'Ribbit Vault Multisig Wallet',
            description: 'A secure multi-signature wallet application built on Supra blockchain',
            logo: `${baseUrl}/logo192.png`,
            url: baseUrl,
        };

        try {
            // Connecting to Ribbit Wallet
            const walletInfo = await this.sdk.connectToWallet(dappMetadata);

            if (walletInfo && walletInfo.connected) {
                this.walletInfo = walletInfo;
                return {
                    address: walletInfo.walletAddress,
                    walletInfo: walletInfo,
                };
            } else {
                throw new Error('Ribbit Wallet connection rejected or failed');
            }
        } catch (error) {
            // If connection fails, reinitialize SDK for next attempt
            try {
                const ribbitInstance = initSdk();
                this.sdk = ribbitInstance;
            } catch (reinitError) {
                // SDK reinit error, will retry on next connect attempt
            }
            throw error;
        }
    }

    async disconnect() {
        // Clear local state first
        this.walletInfo = null;

        // Try to disconnect from SDK if it has a disconnect method
        try {
            if (this.sdk && typeof this.sdk.disconnect === 'function') {
                await this.sdk.disconnect();
            }
        } catch (error) {
            // Note: Ribbit SDK disconnect error
        }

        // Clear the SDK reference
        this.sdk = null;

        // Force reinitialize the SDK to ensure clean state for next connection
        try {
            const ribbitInstance = initSdk();
            this.sdk = ribbitInstance;
        } catch (error) {
            // SDK reinitialize error - will be retried on next connection attempt
        }
    }

    async submitTransaction(payload) {
        try {
            if (!payload || !payload.function || !payload.arguments) {
                throw new Error('Invalid payload: Missing required fields (function, arguments)');
            }

            const functionParts = payload.function.split('::');
            if (functionParts.length !== 3) {
                throw new Error('Invalid function format. Expected: module_address::module_name::function_name');
            }

            const [moduleAddress, moduleName, functionName] = functionParts;

            const chainId = window?.localStorage?.getItem('selectedChainId')
                ? parseInt(window.localStorage.getItem('selectedChainId'), 10)
                : 6;
            const serializedArgs = ArgumentSerializer.serializeArguments(payload.arguments, functionName);

            const transactionPayload = {
                sender: this.walletInfo?.walletAddress,
                moduleAddress: moduleAddress,
                moduleName: moduleName,
                functionName: functionName,
                typeArgs: payload.type_arguments || [],
                args: serializedArgs,
                chainId,
            };
            const rawTransactionBase64 = await this.sdk.createRawTransactionBuffer(transactionPayload);
            console.debug('[RibbitWalletHandler] signing transaction', { moduleAddress, moduleName, functionName, chainId });
            const response = await this.sdk.signAndSendRawTransaction({
                rawTxn: rawTransactionBase64,
                chainId: chainId,
                meta: {
                    description: 'Create Ribbit Vault MultiSig Wallet Transaction',
                },
            });

            console.debug('[RibbitWalletHandler] signAndSendRawTransaction response:', response);

            let txHash = null;
            if (response) {
                // Try different possible hash property names
                txHash = response.txHash || response.hash || response.transactionHash || response.tx_hash;
                
                if (!txHash) {
                    console.error('No transaction hash found in response. Available properties:', Object.keys(response));
                    throw new Error('No transaction hash returned');
                }   
            }

            if (!txHash) {
                throw new Error('No transaction hash returned from Ribbit Wallet');
            }

            return { hash: txHash, events: [], changes: [] };

        } catch (txError) {

            console.error('[RibbitWalletHandler] submitTransaction error:', txError);
            if (txError.message?.includes('FAILED_TO_DESERIALIZE_ARGUMENT')) {
                throw new Error('Argument serialization error. Check argument types.');
            }
            if (txError.message?.includes('SENDING_ACCOUNT_DOES_NOT_EXIST')) {
                throw new Error('Account not found. Fund at: ' + this.getFaucetUrl());
            }
            if (txError.message?.includes('INSUFFICIENT_BALANCE')) {
                throw new Error('Insufficient balance.');
            }

            throw txError;
        }
    }

    getWalletInfo() {
        return this.walletInfo;
    }

    isConnected() {
        return this.walletInfo && this.walletInfo.connected;
    }

    getAddress() {
        return this.walletInfo?.walletAddress;
    }
}