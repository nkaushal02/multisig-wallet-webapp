import React from 'react';
import { Shield, Users, Clock, Lock, Zap, Globe, ArrowLeft } from 'lucide-react';
import { Card } from '../components/ui';

const FeatureCard = ({ icon: Icon, title, description, highlights }) => (
  <Card className="h-full">
    <div className="flex items-center space-x-3 mb-4">
      <div className="p-3 rounded-lg bg-[rgba(67,170,11,0.2)]">
        <Icon className="w-6 h-6 text-[#43AA0B]" />
      </div>
      <h3 className="text-xl font-bold text-white">{title}</h3>
    </div>
    <p className="text-gray-400 mb-4">{description}</p>
    <ul className="space-y-2">
      {highlights.map((highlight, idx) => (
        <li key={idx} className="flex items-center space-x-2 text-sm text-gray-300">
          <div className="w-1.5 h-1.5 bg-[#43AA0B] rounded-full"></div>
          <span>{highlight}</span>
        </li>
      ))}
    </ul>
  </Card>
);

export const FeaturesPage = ({ onBack }) => {
  const features = [
    {
      icon: Shield,
      title: "Multi-Signature Security",
      description: "Enhanced security through multiple signature requirements for transactions.",
      highlights: [
        "Customizable signature thresholds",
        "Owner management system",
        "Transaction approval workflow",
        "Emergency cooling periods"
      ]
    },
    {
      icon: Users,
      title: "Collaborative Governance",
      description: "Democratic decision-making for wallet management and policy changes.",
      highlights: [
        "Proposal creation and voting",
        "Owner addition/removal votes",
        "Policy change proposals",
        "Transparent voting history"
      ]
    },
    {
      icon: Clock,
      title: "Scheduled Payments",
      description: "Automate recurring payments with advanced scheduling options.",
      highlights: [
        "Daily, weekly, monthly intervals",
        "Price condition triggers",
        "Automatic execution",
        "Pause and resume functionality"
      ]
    },
    {
      icon: Lock,
      title: "Advanced Security",
      description: "Bank-grade security with multiple layers of protection.",
      highlights: [
        "Hardware wallet integration",
        "Transaction limits",
        "Time-locked transactions",
        "Audit trail logging"
      ]
    },
    {
      icon: Zap,
      title: "Fast & Efficient",
      description: "Optimized for the Supra blockchain with lightning-fast transactions.",
      highlights: [
        "Low transaction fees",
        "Quick confirmation times",
        "Batch transaction support",
        "Gas optimization"
      ]
    },
    {
      icon: Globe,
      title: "Multi-Chain Ready",
      description: "Built for future expansion across multiple blockchain networks.",
      highlights: [
        "Supra blockchain native",
        "Cross-chain compatibility",
        "Multiple token support",
        "Future network integration"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-400 hover:text-white transition mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </button>
          
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">
              Powerful Features for Secure Multi-Signature Wallets
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Discover the comprehensive features that make our MultiSig wallet the most secure 
              and user-friendly solution for collaborative fund management.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {features.map((feature, idx) => (
            <FeatureCard key={idx} {...feature} />
          ))}
        </div>

        <div className="text-center">
          <Card className="max-w-4xl mx-auto">
            <div className="text-center">
              <Shield className="w-16 h-16 text-[#43AA0B] mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-white mb-4">
                Ready to Secure Your Funds?
              </h2>
              <p className="text-gray-400 mb-6">
                Join thousands of users who trust our MultiSig wallet for their collaborative fund management needs.
              </p>
              <button
                onClick={onBack}
                className="px-8 py-3 bg-[#43AA0B] hover:bg-[#378F09] text-white rounded-lg font-bold transition"
              >
                Get Started Now
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};