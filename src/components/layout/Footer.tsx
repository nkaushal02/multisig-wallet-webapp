import React from 'react';
interface FooterProps {
  onNavigate?: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
        {/* Animated background gradient */}
        <div className="footer-gradient"></div>
        
        <div className="container">
          <div className="footer-content">
            {/* Brand Section */}
            <div className="footer-section footer-brand">
              <div className="footer-logo">
                <a href="/">
                  <img src="/RibbotVault-Logo.png" alt="Ribbit Vault Logo" />
                </a>
              </div>
              <p className="footer-tagline">Secure Together. Grow Together.</p>
              <p className="footer-description">Join the new wave of on-chain institutions building on Supra</p>
            </div>

            {/* Navigation Sections */}
            <div className="footer-section">
              <h4>Resources</h4>
              <a href="/features">Features</a>
              <a href="/documentation">Documentation</a>
              <a href="/security">Security</a>
            </div>
            <div className="footer-section">
              <h4>Company</h4>
              <a href="/terms">Terms</a>
              <a href="/privacy">Privacy Policy</a>
            </div>
            <div className="footer-section">
              <h4>Support</h4>
              <a href="/faq">FAQ</a>
              <a href="https://discord.com/invite/PQ96y6S9aS">Join Discord</a>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className="footer-bottom">
            <div className="footer-bottom-content">
              <p className="footer-copyright">© {currentYear} Ribbit Nova Inc. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
  );
};