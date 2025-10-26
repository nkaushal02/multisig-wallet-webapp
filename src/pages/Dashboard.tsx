import { useEffect } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

export const Dashboard = () => {
    useEffect(() => {
        const interval = setInterval(() => {
            // Trigger wallet data refresh here (replace with actual refresh function if needed)
            if ((window as any).refreshSelectedWallet) {
                (window as any).refreshSelectedWallet();
            }
        }, 30000); // 30 seconds
        return () => clearInterval(interval);
    }, []);
    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
            {/* @ts-ignore */}
            <Header currentPage="dashboard" onConnectWallet={(typeof window !== 'undefined' && window.mainAppProps && window.mainAppProps.onConnectWallet) || undefined} />
            <main className="flex-1 max-w-4xl mx-auto px-2 sm:px-4 py-6 sm:py-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-white mb-4 sm:mb-6">Dashboard</h1>
                <p className="text-gray-300 text-base sm:text-lg mb-4">Welcome! Your wallet is connected. Here you can manage your MultiSig Vault, view balances, transactions, and governance proposals.</p>
                {/* Add dashboard widgets/components here */}
            </main>
            <Footer />
        </div>
    );
};

export default Dashboard;
