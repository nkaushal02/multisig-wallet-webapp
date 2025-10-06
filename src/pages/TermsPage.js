import React from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { Card } from '../components/ui';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
    <div className="text-gray-300 leading-relaxed space-y-4">
      {children}
    </div>
  </div>
);

export const TermsPage = ({ onBack }) => {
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
            <FileText className="w-16 h-16 text-[#43AA0B] mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-white mb-4">
              Terms and Conditions
            </h1>
            <p className="text-xl text-gray-400">
              Last updated: October 5, 2025
            </p>
          </div>
        </div>

        <Card className="prose prose-invert max-w-none">
          <Section title="1. Acceptance of Terms">
            <p>
              By accessing and using the MultiSig Wallet platform ("Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
            </p>
          </Section>

          <Section title="2. Description of Service">
            <p>
              Our Service provides multi-signature wallet functionality on the Supra blockchain, enabling users to create and manage collaborative cryptocurrency wallets with enhanced security features including:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Multi-signature transaction authorization</li>
              <li>Governance and proposal systems</li>
              <li>Scheduled and recurring payments</li>
              <li>Wallet management and administration tools</li>
            </ul>
          </Section>

          <Section title="3. User Responsibilities">
            <p>
              You are responsible for:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Maintaining the confidentiality of your wallet credentials and private keys</li>
              <li>All activities that occur under your account</li>
              <li>Ensuring compliance with applicable laws and regulations</li>
              <li>Understanding the risks associated with cryptocurrency transactions</li>
            </ul>
          </Section>

          <Section title="4. Security and Risk Disclosure">
            <p>
              Cryptocurrency transactions are irreversible. While our MultiSig technology enhances security, users should understand that:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Loss of private keys may result in permanent loss of funds</li>
              <li>Smart contract interactions carry inherent risks</li>
              <li>Network congestion may affect transaction timing</li>
              <li>Cryptocurrency values are highly volatile</li>
            </ul>
          </Section>

          <Section title="5. Prohibited Uses">
            <p>
              You may not use our Service for:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Any unlawful purpose or to solicit unlawful acts</li>
              <li>Violating any international, federal, provincial, or state regulations, rules, or laws</li>
              <li>Money laundering, terrorist financing, or other illegal financial activities</li>
              <li>Infringing upon intellectual property rights</li>
            </ul>
          </Section>

          <Section title="6. Limitation of Liability">
            <p>
              In no event shall MultiSig Wallet, its officers, directors, employees, or agents, be liable to you for any direct, indirect, incidental, special, punitive, or consequential damages whatsoever resulting from any loss of use, data, or profits.
            </p>
          </Section>

          <Section title="7. Indemnification">
            <p>
              You agree to defend, indemnify, and hold harmless MultiSig Wallet and its licensee and licensors from and against any and all claims, damages, obligations, losses, liabilities, costs, and expenses.
            </p>
          </Section>

          <Section title="8. Termination">
            <p>
              We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever including but not limited to breach of the Terms.
            </p>
          </Section>

          <Section title="9. Changes to Terms">
            <p>
              We reserve the right to modify these terms at any time. We will notify users of any changes by posting the new Terms and Conditions on this page. Changes are effective immediately upon posting.
            </p>
          </Section>

          <Section title="10. Governing Law">
            <p>
              These Terms shall be interpreted and governed by the laws of the jurisdiction in which MultiSig Wallet operates, without regard to conflict of law provisions.
            </p>
          </Section>

          <Section title="11. Contact Information">
            <p>
              Questions about the Terms and Conditions should be sent to us at legal@multisigwallet.com.
            </p>
          </Section>
        </Card>
      </div>
    </div>
  );
};