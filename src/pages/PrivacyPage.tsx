import React from 'react';
import { Shield } from 'lucide-react';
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

export const PrivacyPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
  {/* @ts-ignore */}
  <Header currentPage="privacy" onConnectWallet={(typeof window !== 'undefined' && window.mainAppProps && window.mainAppProps.onConnectWallet) || undefined} />

      <div className="max-w-4xl mx-auto px-2 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <div className="text-center mb-8 sm:mb-12">
            <Shield className="w-8 h-8 sm:w-16 sm:h-16 text-[#43AA0B] mx-auto mb-4 sm:mb-6" />
            <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2 sm:mb-4">
              Privacy Policy
            </h1>
            <p className="text-base sm:text-xl text-gray-400">
              Last updated: October 16, 2025
            </p>
          </div>
        </div>

        <Card className="prose prose-invert max-w-none">
          <Section title="1. Introduction">
            <p>
              Ribbit Nova ("we," "our," or "us"), the company behind Ribbit Vault, is committed to protecting your privacy while providing enterprise-grade multi-signature wallet services. This Privacy Policy explains how we collect, use, and safeguard your information when using our platform.
            </p>
          </Section>

          <Section title="2. Information We Collect">
            <h3 className="text-lg font-semibold text-white mt-6 mb-3">Blockchain Data</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Multi-signature wallet addresses and public keys</li>
              <li>Transaction hashes, amounts, and timestamps</li>
              <li>Smart contract interactions and governance votes</li>
              <li>Spending limit configurations and timelock settings</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-white mt-6 mb-3">Platform Usage Data</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Feature usage patterns and preferences</li>
              <li>Emergency pause activations and governance activities</li>
              <li>Device and browser information for security purposes</li>
              <li>IP addresses and access logs for fraud prevention</li>
            </ul>

            <h3 className="text-lg font-semibold text-white mt-6 mb-3">Analytics and Performance</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Anonymized usage statistics</li>
              <li>Performance metrics and error logs</li>
              <li>Feature adoption and user journey analytics</li>
            </ul>
          </Section>

          <Section title="3. How We Use Your Information">
            <p>
              Ribbit Vault uses collected information to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Operate multi-signature wallets and execute transactions securely</li>
              <li>Enforce spending limits, timelocks, and emergency controls</li>
              <li>Maintain governance systems and proposal voting</li>
              <li>Generate audit trails and compliance reports</li>
              <li>Detect suspicious activities and prevent unauthorized access</li>
              <li>Improve platform security and user experience</li>
              <li>Provide customer support and technical assistance</li>
              <li>Comply with regulatory requirements and legal obligations</li>
            </ul>
          </Section>

          <Section title="4. Information Sharing and Third Parties">
            <p>
              Ribbit Nova does not sell or rent your personal information. We may share information only in these limited circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>With your explicit consent or as directed by you</li>
              <li>To comply with legal obligations, court orders, or regulatory requests</li>
              <li>To protect the safety and security of users or the platform</li>
              <li>With auditors and security firms under strict confidentiality agreements</li>
              <li>In case of corporate restructuring, merger, or acquisition (with user notification)</li>
              <li>With Supra blockchain infrastructure providers for technical operations</li>
            </ul>
          </Section>

          <Section title="5. Blockchain Transparency and Immutability">
            <p>
              Important: All transactions on Ribbit Vault are recorded on the Supra blockchain, which is public and immutable. This means:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Transaction amounts, timestamps, and wallet addresses are publicly visible</li>
              <li>Multi-signature approvals and governance votes are permanently recorded</li>
              <li>Emergency pause activations and spending limit changes are traceable</li>
              <li>While addresses are pseudonymous, patterns may be analyzable</li>
              <li>Blockchain data cannot be deleted or modified once confirmed</li>
            </ul>
          </Section>

          <Section title="6. Enterprise-Grade Security Measures">
            <p>
              Ribbit Vault implements military-grade security to protect your information:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>AES-256 encryption for all sensitive data transmission and storage</li>
              <li>TLS 1.3 for secure communication channels</li>
              <li>Hardware Security Module (HSM) integration for key management</li>
              <li>Regular third-party security audits and penetration testing</li>
              <li>Multi-factor authentication with hardware wallet support</li>
              <li>Zero-knowledge architecture where possible</li>
              <li>Automated threat detection and response systems</li>
              <li>Secure backup and disaster recovery procedures</li>
            </ul>
          </Section>

          <Section title="7. Data Retention">
            <p>
              We retain your information for as long as necessary to provide our services and comply with legal obligations. Transaction data may be retained indefinitely due to blockchain immutability and regulatory requirements.
            </p>
          </Section>

          <Section title="8. Your Privacy Rights">
            <p>
              Depending on your jurisdiction, you may have the following rights:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access to your personal information</li>
              <li>Correction of inaccurate data</li>
              <li>Deletion of your personal information (subject to legal requirements)</li>
              <li>Portability of your data</li>
              <li>Objection to processing in certain circumstances</li>
            </ul>
          </Section>

          <Section title="9. Cookies and Tracking">
            <p>
              We use cookies and similar tracking technologies to enhance your experience. You can control cookie settings through your browser preferences, though some features may not function properly if cookies are disabled.
            </p>
          </Section>

          <Section title="10. Third-Party Services">
            <p>
              Our platform may integrate with third-party services (such as wallet providers). These services have their own privacy policies, and we encourage you to review them.
            </p>
          </Section>

          <Section title="11. International Transfers">
            <p>
              Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your information during such transfers.
            </p>
          </Section>

          <Section title="12. Changes to This Privacy Policy">
            <p>
              We may update this Privacy Policy periodically. We will notify you of any material changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
            </p>
          </Section>

          <Section title="13. Contact Information">
            <p>
              For privacy-related questions or concerns about Ribbit Vault:
            </p>
            <ul className="list-none space-y-2">
              <li>Privacy Officer: privacy@ribbitvault.com</li>
              <li>Security Issues: security@ribbitvault.com</li>
              <li>General Support: support@ribbitvault.com</li>
              <li>Data Protection Officer: dpo@ribbitnova.com</li>
            </ul>
            <p className="mt-4">
              For urgent security matters, please use our emergency contact procedures outlined in your wallet documentation.
            </p>
          </Section>
        </Card>
      </div>
      
  <Footer />
    </div>
  );
};