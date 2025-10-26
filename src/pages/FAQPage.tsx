import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { Card } from '../components/ui';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

const FAQItem = ({ question, answer, isOpen, onClick }) => (
  <Card className="cursor-pointer transition-all hover:border-[rgba(67,170,11,0.5)]">
    <div onClick={onClick} className="flex items-center justify-between">
      <h3 className="text-lg font-semibold text-white pr-4">{question}</h3>
      {isOpen ? (
        <ChevronUp className="w-5 h-5 text-[#43AA0B] flex-shrink-0" />
      ) : (
        <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
      )}
    </div>
    {isOpen && (
      <div className="mt-4 pt-4 border-t border-slate-700">
        <p className="text-gray-300 leading-relaxed">{answer}</p>
      </div>
    )}
  </Card>
);

export const FAQPage = () => {
  const [openFAQ, setOpenFAQ] = useState(null);

  const faqs = [
    {
      question: "What is Ribbit Vault?",
      answer: "Ribbit Vault is an enterprise-grade multi-signature wallet platform built on the Supra blockchain. It provides advanced security features including M-of-N signature requirements, smart spending limits, 24-hour timelocks, emergency pause controls, and democratic governance for teams and organizations managing crypto assets."
    },
    {
      question: "How do multi-signature wallets work?",
      answer: "Multi-signature wallets require multiple signatures from different owners to authorize transactions. For example, in a 2-of-3 setup, any 2 out of 3 owners must approve a transaction. This eliminates single points of failure and ensures no individual can unilaterally move funds, making it perfect for teams, DAOs, and corporate treasuries."
    },
    {
      question: "What are smart spending limits?",
      answer: "Smart spending limits are daily caps that automatically reset every 24 hours. Transactions under the limit can be executed immediately, while larger amounts require the full multi-signature process and optional timelock delays. This provides convenience for routine operations while maintaining security for significant transfers."
    },
    {
      question: "How do 24-hour timelocks work?",
      answer: "For transactions above configurable thresholds, Ribbit Vault automatically enforces a 24-hour delay before execution. During this window, all wallet owners are notified and can cancel the transaction if needed. This cooling-off period prevents hasty decisions and provides time to detect unauthorized access attempts."
    },
    {
      question: "What is the emergency pause feature?",
      answer: "Any wallet owner can instantly freeze all transactions when suspicious activity is detected. This immediate response capability allows teams to react in seconds rather than hours to protect assets. The pause can only be lifted through the normal governance process, ensuring security while maintaining democratic control."
    },
    {
      question: "Which wallets are supported?",
      answer: "Ribbit Vault supports all major Supra-compatible wallets including Starkey Wallet (official Supra wallet), Petra, Martian, and other popular options. We're continuously expanding wallet support to provide maximum flexibility for our users across the Supra ecosystem."
    },
    {
      question: "How does democratic governance work?",
      answer: "All major wallet changes (adding/removing owners, changing thresholds, modifying limits) go through a proposal-based voting system. Owners can create proposals, discuss changes, and vote according to the wallet's governance rules. This ensures transparency and shared decision-making for critical wallet modifications."
    },
    {
      question: "Can I recover access if I lose my wallet?",
  answer: "Yes! The beauty of multi-signature wallets is redundancy. If you lose access to one wallet, you can still control the MultiSig vault with the remaining wallets (as long as you meet the signature requirement). Lost or compromised wallets can be removed and replaced through the governance system."
    },
    {
      question: "What are the transaction fees?",
  answer: "Ribbit Vault uses a transparent, volume-based fee structure: 0.5% for monthly volumes under $10K, scaling down to 0.2% for volumes over $100K. Wallet creation is free, and all blockchain fees are standard Supra network costs. No hidden fees, no recurring payment costs - you only pay when you transact."
    },
    {
      question: "Is Ribbit Vault suitable for businesses?",
      answer: "Absolutely! Ribbit Vault is specifically designed for enterprise use. Features like spending limits, timelocks, governance systems, audit trails, and emergency controls make it perfect for corporate treasuries, DAO management, investment funds, family offices, and any organization requiring secure, collaborative fund management."
    },
    {
      question: "How secure is the platform?",
      answer: "Ribbit Vault employs military-grade security: multi-signature architecture, hardware wallet integration, encrypted communication, immutable audit logs, and smart contract-based controls. Built on the high-performance Supra blockchain, it provides enterprise-level security with lightning-fast execution."
    },
    {
      question: "Can I set up recurring payments?",
      answer: "Yes! Ribbit Vault supports automated recurring payments with configurable schedules and smart conditions. You can set up subscriptions, salary payments, or investment schedules with price-based triggers and automatic approval workflows, all secured by the multi-signature system."
    }
  ];

  const handleFAQClick = (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
  {/* @ts-ignore */}
  <Header currentPage="faq" onConnectWallet={(typeof window !== 'undefined' && window.mainAppProps && window.mainAppProps.onConnectWallet) || undefined} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="text-center mb-12">
            <HelpCircle className="w-12 h-12 sm:w-16 sm:h-16 text-[#43AA0B] mx-auto mb-6" />
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto">
              Everything you need to know about Ribbit Vault's enterprise multi-signature platform.
            </p>
          </div>
        </div>

        <div className="space-y-4 mb-12">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openFAQ === index}
              onClick={() => handleFAQClick(index)}
            />
          ))}
        </div>

        <Card className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Still Have Questions?</h2>
          <p className="text-gray-400 mb-6">
            Can't find what you're looking for? Our support team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-6 py-3 bg-[#43AA0B] hover:bg-[#378F09] text-white rounded-lg font-medium transition">
              Contact Support
            </button>
            <button className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition">
              View Documentation
            </button>
          </div>
        </Card>
      </div>
      
  <Footer />
    </div>
  );
};