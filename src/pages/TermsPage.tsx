import React from 'react';
import { FileText } from 'lucide-react';
import { Card } from '../components/ui';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
    <div className="text-gray-300 leading-relaxed space-y-4">
      {children}
    </div>
  </div>
);

export const TermsPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
  {/* @ts-ignore */}
  <Header currentPage="terms" onConnectWallet={(typeof window !== 'undefined' && window.mainAppProps && window.mainAppProps.onConnectWallet) || undefined} />

      <div className="max-w-4xl mx-auto px-2 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <div className="text-center mb-8 sm:mb-12">
            <FileText className="w-8 h-8 sm:w-16 sm:h-16 text-[#43AA0B] mx-auto mb-4 sm:mb-6" />
            <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2 sm:mb-4">
              Terms of Service
            </h1>
            <p className="text-base sm:text-xl text-gray-400">
              Last updated: October 16, 2025
            </p>
          </div>
        </div>

        <Card className="prose prose-invert max-w-none">
          <Section title="1. Acceptance of Terms">
            <p>
              By accessing and using Ribbit Vault ("Platform", "Service"), you accept and agree to be bound by these Terms of Service. Ribbit Vault is an enterprise-grade multi-signature wallet platform built on the Supra blockchain. If you do not agree to these terms, please discontinue use immediately.
            </p>
          </Section>

          <Section title="2. Service Description">
            <p>
              Ribbit Vault provides comprehensive multi-signature wallet solutions with enterprise-grade security features:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>M-of-N multi-signature transaction authorization</li>
              <li>Smart spending limits with automatic daily resets</li>
              <li>24-hour timelock protection for large transactions</li>
              <li>Emergency pause capabilities for immediate threat response</li>
              <li>Democratic governance system for wallet management</li>
              <li>Automated recurring payments with smart conditions</li>
              <li>Complete audit trail and compliance reporting</li>
              <li>Global registry and verification systems</li>
            </ul>
          </Section>

          <Section title="3. User Responsibilities">
            <p>
              As a Ribbit Vault user, you are responsible for:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Securing your wallet private keys and seed phrases</li>
              <li>Properly configuring multi-signature thresholds and security settings</li>
              <li>Participating responsibly in governance decisions</li>
              <li>Compliance with all applicable laws and regulations in your jurisdiction</li>
              <li>Understanding the risks of cryptocurrency transactions and DeFi protocols</li>
              <li>Monitoring your wallets for unauthorized access or suspicious activity</li>
              <li>Using emergency pause features appropriately</li>
            </ul>
          </Section>

          <Section title="4. Security Features and Risk Disclosure">
            <p>
              While Ribbit Vault provides military-grade security features, users must understand inherent risks:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Cryptocurrency transactions on Supra blockchain are irreversible</li>
              <li>Loss of required number of private keys may result in permanent fund loss</li>
              <li>Smart contract vulnerabilities, though audited, may still exist</li>
              <li>Network congestion or outages may delay time-sensitive operations</li>
              <li>Cryptocurrency values are extremely volatile and unpredictable</li>
              <li>Regulatory changes may affect platform availability or functionality</li>
              <li>Emergency pause features require careful coordination among owners</li>
            </ul>
          </Section>

          <Section title="5. Prohibited Activities">
            <p>
              Ribbit Vault may not be used for:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Money laundering, terrorist financing, or sanctions evasion</li>
              <li>Facilitating illegal activities or violating any applicable laws</li>
              <li>Market manipulation, fraud, or deceptive practices</li>
              <li>Circumventing any security measures or access controls</li>
              <li>Creating wallets with false or misleading information</li>
              <li>Interfering with other users' access to the platform</li>
              <li>Reverse engineering or attempting to extract source code</li>
            </ul>
          </Section>

          <Section title="6. Fees and Payment Terms">
            <p>
              Ribbit Vault operates on a transparent volume-based fee structure:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Monthly volume under $10,000: 0.5% transaction fee</li>
              <li>Monthly volume $10,000 - $50,000: 0.4% transaction fee</li>
              <li>Monthly volume $50,000 - $100,000: 0.3% transaction fee</li>
              <li>Monthly volume over $100,000: 0.2% transaction fee</li>
              <li>Wallet creation and basic management: Free</li>
              <li>Supra blockchain gas fees: Standard network rates apply</li>
            </ul>
          </Section>

          <Section title="7. Limitation of Liability">
            <p>
              Ribbit Vault, Ribbit Nova, and affiliates shall not be liable for any direct, indirect, incidental, special, or consequential damages resulting from use of the platform, including but not limited to loss of funds, data, profits, or business opportunities, even if advised of such possibility.
            </p>
          </Section>

          <Section title="8. Data and Privacy">
            <p>
              Ribbit Vault is committed to protecting user privacy while maintaining transparency:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Transaction data is recorded on Supra blockchain for transparency</li>
              <li>Personal information is encrypted and stored securely</li>
              <li>We do not share user data with third parties without consent</li>
              <li>Audit logs are maintained for security and compliance purposes</li>
              <li>Users can export their transaction history at any time</li>
            </ul>
          </Section>

          <Section title="9. Service Availability">
            <p>
              While we strive for maximum uptime, Ribbit Vault availability depends on various factors including Supra blockchain network status, maintenance windows, and unforeseen circumstances. We aim for 99.9% uptime but cannot guarantee uninterrupted service.
            </p>
          </Section>

          <Section title="10. Modifications to Terms">
            <p>
              Ribbit Nova reserves the right to modify these Terms of Service. Material changes will be announced through the platform and via email to registered users at least 30 days before taking effect. Continued use constitutes acceptance of updated terms.
            </p>
          </Section>

          <Section title="11. Governing Law and Disputes">
            <p>
              These Terms are governed by the laws of the jurisdiction where Ribbit Nova operates. Any disputes shall be resolved through binding arbitration. Users waive rights to class action lawsuits and agree to individual dispute resolution.
            </p>
          </Section>

          <Section title="12. Contact Information">
            <p>
              For questions about these Terms of Service, contact us at legal@ribbitvault.com or through our support channels. Emergency security issues should be reported immediately through our designated security contact methods.
            </p>
          </Section>
        </Card>
      </div>
      
  <Footer />
    </div>
  );
};