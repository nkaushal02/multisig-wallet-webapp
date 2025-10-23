import React from 'react';
import { Shield, Layers, Users, ArrowRight, ArrowDown, Wallet, Repeat, FileText, Globe, CheckCircle, UserPlus, Settings2, Send, ThumbsUp, RefreshCw } from 'lucide-react';
import { Card } from '../components/ui';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

export default function Documentation() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
            <Header currentPage="documentation" />

            {/* Hero Section */}
            <section className="py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-5xl mx-auto text-center mb-12">
                    <div className="inline-flex items-center justify-center bg-gradient-to-r from-[#43AA0B]/20 to-green-500/20 rounded-full p-4 mb-6">
                        <FileText className="w-12 h-12 text-[#43AA0B]" />
                    </div>
                    <h1 className="text-5xl font-bold text-white mb-4">Documentation</h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Everything you need to understand, integrate, and master the Ribbit Vault MultiSig Wallet platform. Explore architecture, user flows, and advanced features—all in one place.
                    </p>
                </div>
            </section>

            {/* Executive Summary Card */}
            <section className="max-w-4xl mx-auto mb-12 px-4">
                <Card className="bg-slate-800/80 border border-[#43AA0B]/30 shadow-xl p-8">
                    <div className="flex items-center gap-4 mb-2">
                        <Shield className="w-8 h-8 text-[#43AA0B]" />
                        <h2 className="text-2xl font-bold text-white">Executive Summary</h2>
                    </div>
                    <p className="text-gray-300 text-lg">
                        Ribbit Vault is an enterprise-grade platform for secure, collaborative digital asset management. It features advanced security, governance, and automation for teams and organizations.
                    </p>
                </Card>
            </section>

            {/* System Architecture Grid */}
            <section className="max-w-5xl mx-auto mb-16 px-4">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <Layers className="w-6 h-6 text-blue-400" /> System Architecture Overview
                </h2>
                <div className="grid md:grid-cols-3 gap-8">
                    <Card className="bg-slate-800/80 border border-slate-700 p-6 flex flex-col items-center">
                        <Wallet className="w-10 h-10 text-[#43AA0B] mb-2" />
                        <div className="font-bold text-white mb-1">User Interface</div>
                        <ul className="text-gray-400 text-sm space-y-1">
                            <li>Dashboard</li>
                            <li>Wallets</li>
                            <li>Transactions</li>
                            <li>Governance</li>
                        </ul>
                    </Card>
                    <Card className="bg-slate-800/80 border border-slate-700 p-6 flex flex-col items-center">
                        <Shield className="w-10 h-10 text-[#43AA0B] mb-2" />
                        <div className="font-bold text-white mb-1">Blockchain Layer</div>
                        <ul className="text-gray-400 text-sm space-y-1">
                            <li>Ribbit Vault</li>
                            <li>Transaction Manager</li>
                            <li>Fee Management</li>
                            <li>Recurring Payments</li>
                        </ul>
                    </Card>
                    <Card className="bg-slate-800/80 border border-slate-700 p-6 flex flex-col items-center">
                        <Globe className="w-10 h-10 text-blue-400 mb-2" />
                        <div className="font-bold text-white mb-1">Supra Blockchain</div>
                        <ul className="text-gray-400 text-sm space-y-1">
                            <li>Global Registry</li>
                            <li>Audit & Compliance</li>
                            <li>Performance</li>
                        </ul>
                    </Card>
                </div>
            </section>

            {/* Security section moved to its own page at /security */}
            <section className="max-w-5xl mx-auto mb-20 px-4">
                <h2 className="text-2xl font-bold text-white mb-10 flex items-center gap-2">
                    <Users className="w-6 h-6 text-pink-400 animate-bounce" /> User Journey Flows
                </h2>
                <div className="space-y-16">
                    {/* Complete User Journey Timeline */}
                    <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700 p-8 shadow-xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <ArrowRight className="w-6 h-6 text-[#43AA0B] animate-pulse" /> Complete User Journey
                        </h3>
                        <div className="flex flex-col md:flex-row md:items-center md:space-x-8 space-y-6 md:space-y-0 justify-center">
                            {/* Step 1 */}
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-[#43AA0B] to-green-500 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <UserPlus className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Landing Page</div>
                                <div className="text-xs text-gray-400">Start your secure journey</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-[#43AA0B] hidden md:block animate-bounce" />
                            {/* Step 2 */}
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <Wallet className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Connect Wallet</div>
                                <div className="text-xs text-gray-400">Authenticate & onboard</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-[#43AA0B] hidden md:block animate-bounce" />
                            {/* Step 3 */}
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-green-500 to-[#43AA0B] p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <Settings2 className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Dashboard</div>
                                <div className="text-xs text-gray-400">Manage wallets & actions</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-[#43AA0B] hidden md:block animate-bounce" />
                            {/* Step 4 */}
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-yellow-400 to-orange-400 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <RefreshCw className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Loop Back</div>
                                <div className="text-xs text-gray-400">All actions return here</div>
                            </div>
                        </div>
                    </Card>

                    {/* Wallet Creation Flow Timeline */}
                    <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700 p-8 shadow-xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <ArrowDown className="w-6 h-6 text-blue-400 animate-pulse" /> Wallet Creation Flow
                        </h3>
                        <div className="flex flex-col md:flex-row md:items-center md:space-x-8 space-y-6 md:space-y-0 justify-center">
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <UserPlus className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Start</div>
                                <div className="text-xs text-gray-400">Initiate wallet creation</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-blue-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-green-500 to-[#43AA0B] p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <Settings2 className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Configure</div>
                                <div className="text-xs text-gray-400">Owners, threshold, limits</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-blue-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-yellow-400 to-orange-400 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <ThumbsUp className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Review & Confirm</div>
                                <div className="text-xs text-gray-400">Preview & pay fee</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-blue-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-green-500 to-[#43AA0B] p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <CheckCircle className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Wallet Created</div>
                                <div className="text-xs text-gray-400">Ready for use</div>
                            </div>
                        </div>
                    </Card>

                    {/* Transaction Submission Timeline */}
                    <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700 p-8 shadow-xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <Repeat className="w-6 h-6 text-yellow-400 animate-pulse" /> Transaction Submission
                        </h3>
                        <div className="flex flex-col md:flex-row md:items-center md:space-x-8 space-y-6 md:space-y-0 justify-center">
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <Send className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">New Transaction</div>
                                <div className="text-xs text-gray-400">Enter details</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-yellow-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-green-500 to-[#43AA0B] p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <Settings2 className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">System Checks</div>
                                <div className="text-xs text-gray-400">Fees, limits, timelocks</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-yellow-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-yellow-400 to-orange-400 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <ThumbsUp className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Preview & Submit</div>
                                <div className="text-xs text-gray-400">Review & send</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-yellow-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-green-500 to-[#43AA0B] p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <CheckCircle className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Pending Signatures</div>
                                <div className="text-xs text-gray-400">Awaiting approvals</div>
                            </div>
                        </div>
                    </Card>

                    {/* Multi-Signature Approval Timeline */}
                    <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700 p-8 shadow-xl">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <CheckCircle className="w-6 h-6 text-green-400 animate-pulse" /> Multi-Signature Approval
                        </h3>
                        <div className="flex flex-col md:flex-row md:items-center md:space-x-8 space-y-6 md:space-y-0 justify-center">
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <Send className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Submitted</div>
                                <div className="text-xs text-gray-400">Transaction sent</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-green-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-yellow-400 to-orange-400 p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <ThumbsUp className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Owners Notified</div>
                                <div className="text-xs text-gray-400">Review & approve</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-green-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-green-500 to-[#43AA0B] p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <CheckCircle className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Ready to Execute</div>
                                <div className="text-xs text-gray-400">Threshold met</div>
                            </div>
                            <ArrowRight className="w-6 h-6 text-green-400 hidden md:block animate-bounce" />
                            <div className="flex flex-col items-center group">
                                <div className="bg-gradient-to-br from-green-500 to-[#43AA0B] p-4 rounded-full shadow-lg mb-2 group-hover:scale-110 transition-transform">
                                    <RefreshCw className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-white font-semibold">Executed</div>
                                <div className="text-xs text-gray-400">Funds transferred</div>
                            </div>
                        </div>
                    </Card>
                </div>
            </section>

            <Footer />
        </div>
    );
}

