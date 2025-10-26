import { useEffect } from 'react';
import { Shield, Layers, Users, ArrowRight, Wallet, Repeat, FileText, Globe, CheckCircle, UserPlus, Settings2, Send, ThumbsUp } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

export default function Documentation() {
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
        <div className="min-h-screen bg-fixed bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
            {/* @ts-ignore */}
            <Header currentPage="documentation" onConnectWallet={(typeof window !== 'undefined' && window.mainAppProps && window.mainAppProps.onConnectWallet) || undefined} />

            {/* Hero Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
                <div className="max-w-4xl w-full text-center mb-16 bg-slate-900/80 rounded-2xl shadow-xl p-8 border border-green-900 backdrop-blur-md">
                    <div className="inline-flex items-center justify-center bg-gradient-to-r from-[#43AA0B]/20 to-green-500/20 rounded-full p-4 mb-6">
                        <FileText className="w-12 h-12 text-[#43AA0B]" />
                    </div>
                    <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight">Documentation</h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Everything you need to understand, integrate, and master the Ribbit Vault MultiSig Wallet platform. Explore architecture, user flows, and advanced features—all in one place.
                    </p>
                </div>
            </section>

            {/* Website Architecture Diagram */}
            <section className="max-w-5xl mx-auto mb-20 px-4">
                <h2 className="text-3xl font-bold text-white mb-10 flex items-center gap-3 tracking-tight">
                    <Layers className="w-7 h-7 text-green-400" /> Website Architecture Diagram
                </h2>
                <div className="flex flex-col md:flex-row items-center justify-center gap-12">
                    <div className="flex flex-col items-center bg-green-950 rounded-xl p-6 shadow-lg w-full md:w-1/3">
                        <Wallet className="w-12 h-12 text-green-400 mb-2" />
                        <div className="font-bold text-white mb-1 text-lg">User Interface</div>
                        <div className="text-green-200 text-sm text-center">Dashboard, Wallets, Transactions, Governance</div>
                    </div>
                    <ArrowRight className="w-8 h-8 text-green-400 mx-4" />
                    <div className="flex flex-col items-center bg-green-900 rounded-xl p-6 shadow-lg w-full md:w-1/3">
                        <Shield className="w-12 h-12 text-green-300 mb-2" />
                        <div className="font-bold text-white mb-1 text-lg">Blockchain Layer</div>
                        <div className="text-green-100 text-sm text-center">Vault, Transaction Manager, Fee, Recurring Payments</div>
                    </div>
                    <ArrowRight className="w-8 h-8 text-green-400 mx-4" />
                    <div className="flex flex-col items-center bg-green-800 rounded-xl p-6 shadow-lg w-full md:w-1/3">
                        <Globe className="w-12 h-12 text-green-200 mb-2" />
                        <div className="font-bold text-white mb-1 text-lg">Supra Blockchain</div>
                        <div className="text-green-100 text-sm text-center">Global Registry, Audit, Performance</div>
                    </div>
                </div>
            </section>

            {/* User Journey Flow Diagram & Governance Actions */}
            <section className="max-w-6xl mx-auto mb-20 px-2 md:px-4">
                <h2 className="text-2xl font-bold text-slate-200 mb-10 flex items-center gap-2">
                    <Users className="w-7 h-7 text-green-400" /> User & Governance Swimlane Chart
                </h2>
                <div className="overflow-x-auto">
                    <div className="grid grid-cols-3 gap-0 rounded-xl border border-green-500">
                        {/* Swimlane headers */}
                        <div className="p-4 border-b border-r border-green-500 text-center text-lg font-bold text-green-500 bg-green-950 rounded-tl-xl">Owner</div>
                        <div className="p-4 border-b border-r border-green-500 text-center text-lg font-bold text-green-400 bg-green-900">System</div>
                        <div className="p-4 border-b text-center text-lg font-bold text-green-300 bg-green-800 rounded-tr-xl">Wallet</div>
                        {/* Swimlane steps: Wallet Creation & Invitation */}
                        <div className="p-5 border-r border-green-500 flex flex-col items-center bg-green-950 rounded-bl-xl">
                            <UserPlus className="w-8 h-8 mb-2 text-green-500" />
                            <div className="font-semibold text-white">Create Wallet</div>
                            <div className="text-xs text-green-300">Set owners, threshold, limits</div>
                        </div>
                        <div className="p-5 border-r border-green-500 flex flex-col items-center bg-green-900">
                            <Settings2 className="w-8 h-8 mb-2 text-green-400" />
                            <div className="font-semibold text-white">System Config</div>
                            <div className="text-xs text-green-200">Initialize vault, registry</div>
                        </div>
                        <div className="p-5 flex flex-col items-center bg-green-800 rounded-br-xl">
                            <Wallet className="w-8 h-8 mb-2 text-green-300" />
                            <div className="font-semibold text-white">Wallet Ready</div>
                            <div className="text-xs text-green-100">Dashboard available</div>
                        </div>
                        {/* Swimlane steps: Invitation & Acceptance */}
                        <div className="p-5 border-t border-r border-green-500 flex flex-col items-center bg-green-950">
                            <UserPlus className="w-8 h-8 mb-2 text-green-500" />
                            <div className="font-semibold text-white">Invite Owner</div>
                            <div className="text-xs text-green-300">Send invitation</div>
                        </div>
                        <div className="p-5 border-t border-r border-green-500 flex flex-col items-center bg-green-900">
                            <ThumbsUp className="w-8 h-8 mb-2 text-green-400" />
                            <div className="font-semibold text-white">Accept Invite</div>
                            <div className="text-xs text-green-200">Owner joins wallet</div>
                        </div>
                        <div className="p-5 border-t flex flex-col items-center bg-green-800">
                            <CheckCircle className="w-8 h-8 mb-2 text-green-300" />
                            <div className="font-semibold text-white">Wallet Updated</div>
                            <div className="text-xs text-green-100">New owner added</div>
                        </div>
                        {/* Swimlane steps: Transaction Submission & Approval */}
                        <div className="p-5 border-t border-r border-green-500 flex flex-col items-center bg-green-950">
                            <Send className="w-8 h-8 mb-2 text-green-500" />
                            <div className="font-semibold text-white">Submit Tx</div>
                            <div className="text-xs text-green-300">Enter details</div>
                        </div>
                        <div className="p-5 border-t border-r border-green-500 flex flex-col items-center bg-green-900">
                            <ThumbsUp className="w-8 h-8 mb-2 text-green-400" />
                            <div className="font-semibold text-white">Notify Owners</div>
                            <div className="text-xs text-green-200">Review & approve</div>
                        </div>
                        <div className="p-5 border-t flex flex-col items-center bg-green-800">
                            <CheckCircle className="w-8 h-8 mb-2 text-green-300" />
                            <div className="font-semibold text-white">Execute Tx</div>
                            <div className="text-xs text-green-100">Threshold met, funds transferred</div>
                        </div>
                        {/* Swimlane steps: Governance Actions */}
                        <div className="p-5 border-t border-r border-green-500 flex flex-col items-center bg-green-950 rounded-bl-xl">
                            <UserPlus className="w-8 h-8 mb-2 text-green-500" />
                            <div className="font-semibold text-white">Add Owner</div>
                            <div className="text-xs text-green-300">Propose new owner</div>
                        </div>
                        <div className="p-5 border-t border-r border-green-500 flex flex-col items-center bg-green-900">
                            <Settings2 className="w-8 h-8 mb-2 text-green-400" />
                            <div className="font-semibold text-white">Change Limit</div>
                            <div className="text-xs text-green-200">Update spending limit</div>
                        </div>
                        <div className="p-5 border-t flex flex-col items-center bg-green-800 rounded-br-xl">
                            <Repeat className="w-8 h-8 mb-2 text-green-300" />
                            <div className="font-semibold text-white">Pause/Unpause</div>
                            <div className="text-xs text-green-100">Control wallet state</div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}

