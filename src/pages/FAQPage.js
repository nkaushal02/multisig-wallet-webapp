import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowLeft, HelpCircle } from 'lucide-react';
import { Card } from '../components/ui';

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

export const FAQPage = ({ onBack }) => {
  const [openFAQ, setOpenFAQ] = useState(null);

  const faqs = [
    {
      question: "What is a MultiSig wallet?",
      answer: "A MultiSig (multi-signature) wallet is a cryptocurrency wallet that requires multiple signatures to authorize transactions. Instead of relying on a single private key, it uses multiple keys held by different parties, providing enhanced security and shared control over funds."
    },
    {
      question: "How does the signature threshold work?",
      answer: "The signature threshold determines how many signatures are required to execute a transaction. For example, in a 2-of-3 wallet, any 2 out of 3 owners must sign a transaction for it to be executed. You can customize this threshold when creating your wallet."
    },
    {
      question: "What wallets are supported?",
      answer: "We currently support Starkey Wallet (the official Supra wallet) and Ribbit Wallet. We're working on adding support for more popular wallets to give users more flexibility in their choice of wallet provider."
    },
    {
      question: "How do scheduled payments work?",
      answer: "Scheduled payments allow you to set up recurring transactions that execute automatically based on your chosen interval (daily, weekly, or monthly). You can also set price conditions that must be met for the payment to execute, giving you smart contract-like functionality."
    },
    {
      question: "Can I change wallet owners after creation?",
      answer: "Yes, you can add or remove wallet owners through the governance system. This requires a proposal to be created and approved by the existing owners according to your wallet's signature threshold."
    },
    {
      question: "What happens if I lose access to my wallet?",
      answer: "Since MultiSig wallets require multiple signatures, losing access to one wallet doesn't mean losing your funds. As long as you can meet the signature threshold with the remaining accessible wallets, you can still control the MultiSig wallet and even remove the lost wallet through governance."
    },
    {
      question: "Are there transaction limits?",
      answer: "Yes, each MultiSig wallet has configurable transaction limits that can be set during creation or modified through governance proposals. These limits help prevent large unauthorized transactions and add an extra layer of security."
    },
    {
      question: "How secure is the platform?",
      answer: "Security is our top priority. We use industry-standard practices including encryption, secure key management, audit trails, and integration with hardware wallets. The MultiSig architecture itself provides enhanced security compared to single-signature wallets."
    },
    {
      question: "What are the fees for using the platform?",
      answer: "Our platform charges minimal fees for wallet creation and management. Transaction fees are determined by the Supra network. We're committed to keeping costs low while maintaining the highest security standards."
    },
    {
      question: "Can I use this for business purposes?",
      answer: "Absolutely! MultiSig wallets are perfect for businesses that need shared control over funds, require approval workflows, or want to implement corporate governance for cryptocurrency holdings. Many businesses use MultiSig wallets for treasury management."
    }
  ];

  const handleFAQClick = (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-400 hover:text-white transition mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </button>
          
          <div className="text-center mb-12">
            <HelpCircle className="w-16 h-16 text-[#43AA0B] mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-white mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Find answers to common questions about our MultiSig wallet platform.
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
    </div>
  );
};