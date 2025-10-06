import React from 'react';
import { Shield, Github, Twitter, Mail } from 'lucide-react';

export const Footer = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black/30 backdrop-blur-lg border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <Shield className="w-8 h-8 text-[#43AA0B]" />
              <span className="text-xl font-bold text-white">MultiSig Wallet</span>
            </div>
            <p className="text-gray-400 text-sm">
              Secure collaborative cryptocurrency management on the Supra blockchain.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-white font-semibold mb-4">Product</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button 
                  onClick={() => onNavigate('features')} 
                  className="text-gray-400 hover:text-white transition"
                >
                  Features
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('faq')} 
                  className="text-gray-400 hover:text-white transition"
                >
                  FAQ
                </button>
              </li>
              <li>
                <a href="https://docs.supra.com" className="text-gray-400 hover:text-white transition">
                  Documentation
                </a>
              </li>
              <li>
                <a href="https://api.supra.com" className="text-gray-400 hover:text-white transition">
                  API Reference
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="https://support.supra.com" className="text-gray-400 hover:text-white transition">
                  Help Center
                </a>
              </li>
              <li>
                <a href="mailto:support@supra.com" className="text-gray-400 hover:text-white transition">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="https://status.supra.com" className="text-gray-400 hover:text-white transition">
                  Status
                </a>
              </li>
              <li>
                <a href="https://security.supra.com" className="text-gray-400 hover:text-white transition">
                  Security
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button 
                  onClick={() => onNavigate('privacy')} 
                  className="text-gray-400 hover:text-white transition"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('terms')} 
                  className="text-gray-400 hover:text-white transition"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('cookie-policy')} 
                  className="text-gray-400 hover:text-white transition"
                >
                  Cookie Policy
                </button>
              </li>
              <li>
                <a href="https://compliance.supra.com" className="text-gray-400 hover:text-white transition">
                  Compliance
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {currentYear} MultiSig Wallet. All rights reserved.
            </p>
            
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <a href="https://github.com/supra-oracles" className="text-gray-400 hover:text-white transition">
                <Github className="w-5 h-5" />
              </a>
              <a href="https://twitter.com/supra_oracles" className="text-gray-400 hover:text-white transition">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="mailto:info@supra.com" className="text-gray-400 hover:text-white transition">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};