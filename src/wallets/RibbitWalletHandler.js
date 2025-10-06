// Ribbit Wallet Handler
import { supraApi } from '../utils/supraApi';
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
            console.error('🐸 Error initializing Ribbit SDK:', error);
            throw error;
        }
    }

    async connect() {
        if (!this.sdk) {
            throw new Error('Ribbit SDK not initialized');
        }

        // DApp metadata for Ribbit connection
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
        const dappMetadata = {
            name: 'MultiSig Wallet',
            description: 'A secure multi-signature wallet application built on Supra blockchain',
            logo: `${baseUrl}/logo192.png`,
            url: baseUrl,
        };

        console.log('🐸 Connecting to Ribbit Wallet...');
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
    }

    async disconnect() {
        // Clear local state
        this.walletInfo = null;

        // Try to disconnect from SDK if it has a disconnect method
        try {
            if (this.sdk && typeof this.sdk.disconnect === 'function') {
                await this.sdk.disconnect();
            }
        } catch (error) {
            console.log('Note: Ribbit SDK disconnect method error:', error.message);
        }

        // Clear the SDK instance to force re-initialization
        this.sdk = null;
    }

    async submitTransaction(payload) {
        if (!this.sdk || !this.walletInfo) {
            throw new Error('Ribbit SDK not available or wallet not connected');
        }

        try {
            // Parse the function string to get components
            const functionParts = payload.function.split('::');
            
            if (functionParts.length !== 3) {
                throw new Error('Invalid function format. Expected: moduleAddress::moduleName::functionName');
            }
            const chainId = 6
            const [moduleAddress, moduleName, functionName] = functionParts;


            const serializedArgs = ArgumentSerializer.serializeArguments(payload.arguments, functionName);

            const transactionPayload = {
                sender: this.walletInfo?.walletAddress,
                moduleAddress: moduleAddress,
                moduleName: moduleName,
                functionName: functionName,
                typeArgs: [],
                args: serializedArgs,
                chainId,
            };
            const rawTransactionBase64 = await this.sdk.createRawTransactionBuffer(transactionPayload);
            const response =
                await this.sdk.signAndSendRawTransaction({
                    rawTxn: rawTransactionBase64,
                    chainId: chainId,
                    meta: {
                        description: 'Create MultiSig Wallet Transaction',
                    },
                });

            if (!response || !response.hash) {
                throw new Error('No transaction hash returned from Ribbit Wallet');
            }

            return {
                hash: response.hash,
                events: response.events || [],
                changes: response.changes || [],
                success: response.success || true
            };

        } catch (ribbitError) {
            // Handle common Ribbit wallet errors
            if (ribbitError.message?.includes('User rejected') || ribbitError.message?.includes('user rejected')) {
                throw new Error('Transaction rejected by user');
            }
            if (ribbitError.message?.includes('Insufficient funds') || ribbitError.message?.includes('insufficient')) {
                throw new Error('Insufficient balance in Ribbit Wallet');
            }
            if (ribbitError.message?.includes('FAILED_TO_DESERIALIZE_ARGUMENT')) {
                throw new Error('Argument serialization error. Check argument types.');
            }
            if (ribbitError.message?.includes('Invalid chain')) {
                throw new Error('Invalid chain ID. Please check network settings.');
            }

            // Re-throw with more user-friendly message
            throw new Error(`Failed to submit transaction: ${ribbitError.message || 'Unknown error occurred'}`);
        }
    }

    async fallbackTransactionSubmission(payload) {
        try {
            // Parse function details
            const functionParts = payload.function.split('::');
            const [moduleAddress, moduleName, functionName] = functionParts;

            // Get network config
            const networkConfig = supraApi.getCurrentNetworkInfo();
            const chainId = String(networkConfig.chainId);

            // Try a simpler transaction approach
            const simpleRequest = {
                sender: this.walletInfo?.walletAddress,
                moduleAddress,
                moduleName,
                functionName,
                typeArgs: payload.type_arguments || [],
                args: payload.arguments || [],
                chainId,
            };

            // Try direct submission without createRawTransactionBuffer
            const response = await this.sdk.signAndSubmitTransaction({
                transaction: simpleRequest,
                chainId: chainId,
                meta: {
                    description: 'MultiSig Wallet Transaction (Fallback Method)',
                },
            });

            console.log('🐸 Fallback transaction response:', response);

            return {
                hash: response.hash,
                events: response.events || [],
                changes: response.changes || [],
                success: response.success || true
            };

        } catch (fallbackError) {
            console.error('🐸 Fallback transaction also failed:', fallbackError);
            throw new Error(`Both primary and fallback transaction methods failed. Please refresh the page and try again, or use Starkey wallet as an alternative.`);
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