/* eslint-disable no-undef */
// BigInt is a built-in JavaScript feature (ES2020+)

import { supraApi } from '../utils/supraApi';
import { ArgumentSerializer } from '../utils/argumentSerializer';

export class StarkeyWalletHandler {
    constructor() {
        this.provider = null;
        this.lastConnectedAddress = null;
    }

    getProvider() {
        if ('starkey' in window) {
            const provider = window.starkey?.supra;
            if (provider) {
                this.provider = provider;
                return provider;
            }
        }
        return null;
    }

    async checkAccountExists(address) {
        try {
            const networkConfig = supraApi.getCurrentNetworkInfo();
            const response = await fetch(`${networkConfig.rpcUrl}/rpc/v1/accounts/${address}`);

            if (response.ok) {
                const accountData = await response.json();
                return accountData && accountData.sequence_number !== undefined;
            } else if (response.status === 404) {
                return false;
            }
            return false;
        } catch (error) {
            // Warning handled silently
            return true;
        }
    }

    getFaucetUrl() {
        const networkConfig = supraApi.getCurrentNetworkInfo();
        return networkConfig.name === 'testnet' ? 'https://faucet.supra.com/' : 'Exchange or other source';
    }

    async ensureCorrectNetwork() {
        try {
            const appNetwork = supraApi.getCurrentNetworkInfo();
            const walletNetwork = await this.provider.getChainId();

            const appChainId = String(appNetwork.chainId);
            const walletChainId = String(walletNetwork?.chainId || walletNetwork);

            if (walletChainId !== appChainId) {
                await this.provider.changeNetwork({ chainId: appChainId });
            }
        } catch (error) {
            // Error handled by catch block
        }
    }

    async validateNetwork() {
        const walletNetwork = await this.provider.getChainId();
        const appNetwork = supraApi.getCurrentNetworkInfo();

        const appChainId = String(appNetwork.chainId);
        const walletChainId = String(walletNetwork?.chainId || walletNetwork);

        if (walletChainId !== appChainId) {
            throw new Error(`Network mismatch. Expected: ${appChainId}, Got: ${walletChainId}`);
        }
    }

    async connect() {
        let provider = this.getProvider();

        if (!provider) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            provider = this.getProvider();
        }

        if (!provider) {
            if (!window.starkey) {
                window.open('https://starkey.app/', '_blank');
                throw new Error('Starkey Wallet not installed.');
            }
            throw new Error('Starkey provider not available.');
        }

        const accounts = await provider.connect();
        if (!accounts?.length) {
            throw new Error('No accounts returned from Starkey Wallet');
        }

        await this.ensureCorrectNetwork();

        this.lastConnectedAddress = accounts[0];

        return {
            address: accounts[0],
            provider: provider,
        };
    }

    async disconnect() {

        if (this.provider) {
            try {
                await this.provider.disconnect();
            } catch (error) {
            }
        }

        // Clear cached state
        this.provider = null;
        this.lastConnectedAddress = null;

    }

    setupAccountChangeListener(onAccountChange) {
        if (this.provider) {
            this.provider.on('accountChanged', onAccountChange);
        }
    }

    async submitTransaction(payload, connectedAddress) {
        if (!this.provider) {
            throw new Error('Starkey provider not available');
        }

        const accounts = await this.provider.account();
        if (!accounts?.includes(connectedAddress)) {
            throw new Error('Account not found');
        }

        const networkData = await this.provider.getChainId();
        await this.validateNetwork();

        const accountExists = await this.checkAccountExists(connectedAddress);
        if (!accountExists) {
            throw new Error(
                'Account not initialized. Fund your account at: ' + this.getFaucetUrl()
            );
        }

        const functionParts = payload.function.split('::');
        if (functionParts.length !== 3) {
            throw new Error('Invalid function format');
        }

        const [moduleAddress, moduleName, functionName] = functionParts;
        // Use Starkey serialization logic
        const serializedArgs = ArgumentSerializer.serializeArguments(payload.arguments, functionName);
        const serializedTypeArgs = (payload.type_arguments || []).map(String);

        const rawTxPayload = [
            connectedAddress,
            0,
            moduleAddress,
            moduleName,
            functionName,
            serializedTypeArgs,
            serializedArgs,
            { txExpiryTime: Math.ceil(Date.now() / 1000) + 60 }
        ];

        const rawTxData = await this.provider.createRawTransactionData(rawTxPayload);
        const appNetwork = supraApi.getCurrentNetworkInfo();

        const txParams = {
            data: rawTxData,
            from: connectedAddress,
            to: moduleAddress,
            chainId: networkData?.chainId || appNetwork.chainId || '6',
            value: ""
        };


        try {
            const txHash = await this.provider.sendTransaction(txParams);

            if (!txHash) {
                throw new Error('No transaction hash returned');
            }


            return { hash: txHash, events: [], changes: [] };
        } catch (txError) {
            // Error handled by catch block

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


}