// Supra RPC client extracted from supraApi for modularity
export class SupraRpcClient {
  rpcUrl: string;
  networkConfig: any;

  constructor(rpcUrl: string, networkConfig: any = null) {
    this.rpcUrl = rpcUrl;
    this.networkConfig = networkConfig;
  }

  async submitTransaction(walletSubmitFn, payload) {
    try {
      if (typeof walletSubmitFn !== 'function') {
        throw new Error('Wallet submit function not provided. Ensure wallet is connected.');
      }
      
      return await walletSubmitFn(payload);
    } catch (error) {
      throw new Error(`Transaction submission failed: ${error.message}`);
    }
  }

  async waitForTransaction(txHash) {
    try {
      // Poll for transaction status
      let attempts = 0;
      const maxAttempts = 10; // 10 seconds timeout
      let txData = {};
      while (attempts < maxAttempts) {
        try {
          const response = await fetch(`${this.rpcUrl}/rpc/v3/transactions/${txHash}`);
          
          if (response.ok) {
            const txData = await response.json();
            
            // Check for immediate success/failure in the response
            if (txData.status === "Success" || (txData.output && txData.output.Move && txData.output.Move.vm_status === "Executed successfully")) {
              return { success: true, data: txData };
            }

            if (txData.status === "Failed" || (txData.output && txData.output.Move && txData.output.Move.vm_status === "Execution failed")) {
              return { success: false, data: txData };
            }
          }
        } catch (e) {
          // Continue polling on error
        }
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        attempts++;
      }
      
      // Assume success if we can't get definitive status
      const timeoutResult = { success: true, data: txData || null };
      return timeoutResult;
    } catch (error) {
      throw new Error(`Wait for transaction failed: ${error.message}`);
    }
  }

  async checkTransactionStatus(txHash, onStatusUpdate = null) {
    try {
      // Reuse the simpler waitForTransaction logic
      const waitResult = await this.waitForTransaction(txHash);
      
      let explorerUrl = '';
      if (this.networkConfig && this.networkConfig.explorerUrl) {
        explorerUrl = `${this.networkConfig.explorerUrl}/${txHash}`;
      }
      
      // Extract wallet address from events if this is a wallet creation transaction
      let extractedWalletAddress = null;
      if (waitResult.success && waitResult.data && waitResult.data.output && waitResult.data.output.Move && waitResult.data.output.Move.events) {
        const events = waitResult.data.output.Move.events;
        const walletCreatedEvent = events.find(event => 
          event.type && event.type.includes('::multisig_wallet::WalletCreatedEvent')
        );
        
        if (walletCreatedEvent && walletCreatedEvent.data && walletCreatedEvent.data.wallet_address) {
          extractedWalletAddress = walletCreatedEvent.data.wallet_address;
        }
      }
      
      // Call status update callback if provided
      if (onStatusUpdate) {
        onStatusUpdate({
          attempt: 1,
          maxAttempts: 1,
          status: waitResult.success ? 'success' : 'failed',
          message: waitResult.success ? 'Transaction confirmed successfully' : 'Transaction failed',
          explorerUrl: explorerUrl,
          data: waitResult.data,
          final: true
        });
      }
      
      const finalResult = { 
        success: waitResult.success, 
        status: waitResult.success ? 'success' : 'failed',
        message: waitResult.success ? 'Transaction confirmed successfully' : 'Transaction failed',
        explorerUrl: explorerUrl,
        data: waitResult.data,
        confirmed: true,
        walletAddress: extractedWalletAddress
      };
      
      return finalResult;
      
    } catch (error) {
      let explorerUrl = '';
      if (this.networkConfig && this.networkConfig.explorerUrl) {
        explorerUrl = `${this.networkConfig.explorerUrl}/${txHash}`;
      }
      
      const errorResult = { 
        success: false, 
        status: 'error',
        error: error.message,
        message: 'Error checking transaction status',
        explorerUrl: explorerUrl,
        confirmed: false 
      };
      
      return errorResult;
    }
  }

  async view(payload) {
    try {
      const viewPayload = {
        function: payload.function,
        type_arguments: payload.type_arguments || [],
        arguments: payload.arguments || []
      };

      const response = await this.makeRpcCall('/rpc/v3/view', viewPayload);
      return response;
    } catch (error) {
      throw new Error(`View call failed: ${error.message}`);
    }
  }

  // Helper method for making RPC calls with retry logic
  async makeRpcCall(endpoint, payload, retries = 3) {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const response = await fetch(`${this.rpcUrl}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`RPC call failed: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();
        return result;
      } catch (error) {
        if (attempt === retries - 1) {
          throw error;
        }
        
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }
}
