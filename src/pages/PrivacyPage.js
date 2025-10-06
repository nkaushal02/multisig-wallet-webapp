import React from 'react';
import { ArrowLeft, Shield } from 'lucide-react';
import { Card } from '../components/ui';

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
    <div className="text-gray-300 leading-relaxed space-y-4">
      {children}
    </div>
  </div>
);

export const PrivacyPage = ({ onBack }) => {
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
            <Shield className="w-16 h-16 text-[#43AA0B] mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-white mb-4">
              Privacy Policy
            </h1>
            <p className="text-xl text-gray-400">
              Last updated: October 5, 2025
            </p>
          </div>
        </div>

        <Card className="prose prose-invert max-w-none">
          <Section title="1. Introduction">
            <p>
              MultiSig Wallet ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our multi-signature wallet service.
            </p>
          </Section>

          <Section title="2. Information We Collect">
            <h3 className="text-lg font-semibold text-white mt-6 mb-3">Personal Information</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Wallet addresses and public keys</li>
              <li>Transaction history and metadata</li>
              <li>Usage patterns and preferences</li>
              <li>Device and browser information</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-white mt-6 mb-3">Non-Personal Information</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Anonymized analytics data</li>
              <li>Performance metrics</li>
              <li>Error logs and debugging information</li>
            </ul>
          </Section>

          <Section title="3. How We Use Your Information">
            <p>
              We use the information we collect to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide and maintain our wallet services</li>
              <li>Process and execute transactions</li>
              <li>Improve user experience and platform functionality</li>
              <li>Detect and prevent fraudulent or unauthorized activities</li>
              <li>Comply with legal obligations and regulatory requirements</li>
              <li>Communicate important updates and security notices</li>
            </ul>
          </Section>

          <Section title="4. Information Sharing and Disclosure">
            <p>
              We do not sell, trade, or otherwise transfer your personal information to third parties except in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>With your explicit consent</li>
              <li>To comply with legal obligations or court orders</li>
              <li>To protect our rights, property, or safety</li>
              <li>With service providers who assist in our operations (under strict confidentiality agreements)</li>
              <li>In connection with a merger, acquisition, or sale of assets</li>
            </ul>
          </Section>

          <Section title="5. Blockchain Transparency">
            <p>
              Please note that blockchain transactions are publicly visible on the Supra network. While wallet addresses are pseudonymous, transaction details including amounts, timestamps, and counterparties may be publicly accessible.
            </p>
          </Section>

          <Section title="6. Data Security">
            <p>
              We implement industry-standard security measures to protect your information:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>End-to-end encryption for sensitive data</li>
              <li>Secure socket layer (SSL) technology</li>
              <li>Regular security audits and penetration testing</li>
              <li>Multi-factor authentication options</li>
              <li>Hardware security module (HSM) integration</li>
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

          <Section title="13. Contact Us">
            <p>
              If you have any questions about this Privacy Policy, please contact us at:
            </p>
            <ul className="list-none space-y-2">
              <li>Email: privacy@multisigwallet.com</li>
              <li>Address: [Company Address]</li>
              <li>Phone: [Contact Number]</li>
            </ul>
          </Section>
        </Card>
      </div>
    </div>
  );
};