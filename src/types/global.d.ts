// Global type declarations for wallet integrations
declare global {
  interface Window {
    starkey?: {
      supra?: {
        connect?: () => Promise<any>;
        isConnected?: () => boolean;
        getAccount?: () => Promise<any>;
        signAndSubmitTransaction?: (transaction: any) => Promise<any>;
        on?: (event: string, callback: Function) => void;
        removeListener?: (event: string, callback: Function) => void;
        disconnect?: () => Promise<void>;
      };
    };
    ethereum?: {
      isRibbit?: boolean;
      request?: (args: { method: string; params?: any[] }) => Promise<any>;
    };
    ribbitWallet?: any;
    ribbit?: any;
  }
}

export {};