import { useState, useEffect, useRef } from 'react';
import { useWalletConnection } from '../../hooks/useWalletConnection';
import { useNavigate } from 'react-router-dom';

export const WelcomeScreen = ({ onConnectWallet, onNavigate }) => {
  const { walletConnected } = useWalletConnection();
  const navigate = useNavigate();
  const shape1Ref = useRef<HTMLDivElement | null>(null);
  const shape2Ref = useRef<HTMLDivElement | null>(null);

  // Parallax effect for decorative shapes
  useEffect(() => {
    let rafId = 0;
    let pending = false;
    // store mouse-derived targets and scroll offset
    let mouseTarget = { x1: 0, y1: 0, x2: 0, y2: 0 };
    let scrollOffset = 0;
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // If user prefers reduced motion, pause CSS animations for shapes and skip JS-driven parallax
    if (prefersReducedMotion) {
      if (shape1Ref.current) {
        shape1Ref.current.style.animationPlayState = 'paused';
        shape1Ref.current.style.transition = 'transform 0.3s ease-out';
        shape1Ref.current.style.transform = '';
      }
      if (shape2Ref.current) {
        shape2Ref.current.style.animationPlayState = 'paused';
        shape2Ref.current.style.transition = 'transform 0.3s ease-out';
        shape2Ref.current.style.transform = '';
      }
      return;
    }

    const scheduleFrame = () => {
      if (!pending) {
        pending = true;
        rafId = requestAnimationFrame(update);
      }
    };

    const onMove = (e: MouseEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const x = (e.clientX - w / 2) / (w / 2);
      const y = (e.clientY - h / 2) / (h / 2);

      // store targets; do not write styles here
      mouseTarget.x1 = -x * 12;
      mouseTarget.y1 = -y * 8;
      mouseTarget.x2 = x * 8;
      mouseTarget.y2 = y * 6;

      scheduleFrame();
    };

    const onScroll = () => {
      const sc = window.scrollY;
      scrollOffset = -(sc / 1200) * 30;
      scheduleFrame();
    };

    const update = () => {
      pending = false;
      // write transforms once per frame
      if (shape1Ref.current) {
        const tx = mouseTarget.x1 || 0;
        const ty = (mouseTarget.y1 || 0) + (scrollOffset || 0);
        // GPU-friendly transform
        shape1Ref.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.02)`;
      }
      if (shape2Ref.current) {
        const tx2 = mouseTarget.x2 || 0;
        const ty2 = mouseTarget.y2 || 0;
        shape2Ref.current.style.transform = `translate3d(${tx2}px, ${ty2}px, 0) rotate(3deg)`;
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background"></div>
        
        {/* Animated Grid Overlay */}
        <div className="hero-grid"></div>
        
        {/* Floating Particles */}
        <div className="hero-particles">
          <div className="particle particle-1"></div>
          <div className="particle particle-2"></div>
          <div className="particle particle-3"></div>
          <div className="particle particle-4"></div>
          <div className="particle particle-5"></div>
          <div className="particle particle-6"></div>
        </div>
        
        {/* Animated Lines */}
        <div className="hero-lines">
          <div className="line line-1"></div>
          <div className="line line-2"></div>
          <div className="line line-3"></div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="scroll-indicator">
          <div className="scroll-line"></div>
          <span>Scroll to explore</span>
        </div>
        
        <div className="container">
          <div className="hero-content">
            <p className="hero-label">Meet Ribbit Vault</p>
            <h1 className="hero-title">
              Vault smart accounts to<br />
              own your <span className="highlight">digital future.</span>
            </h1>
            <p className="hero-subtitle">
              Ribbit Vault brings multi-signature safety and AutoFi yield to DAOs, startups,<br />
              and institutions.
            </p>
            <div className="hero-buttons">
              <button
                className="btn-primary"
                onClick={() => {
                  if (walletConnected) {
                    navigate('/dashboard');
                  } else {
                    onConnectWallet();
                  }
                }}
              >
                Launch App
              </button>
              <button className="btn-secondary" onClick={() => onNavigate && onNavigate('features')}>Learn More</button>
            </div>
          </div>
        </div>
      </section>
      <section className="features">
      <div className="container">
        <div className="section-header">
          <h2>Shared control.<br />Uncompromised security.</h2>
          <p>Vault is a next-gen smart account system built to give you full control without any compromises.</p>
        </div>
        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3>Multi-sig approvals</h3>
            <p>Enhanced security through multiple signature requirements.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4" strokeWidth="2"/>
              </svg>
            </div>
            <h3>Smart Daily Spending Limits</h3>
            <p>Lightning-fast emergency controls and transaction management.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeWidth="2"/>
              </svg>
            </div>
            <h3>Role-based permissions</h3>
            <p>Easily accept or decline wallet ownership invitations.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2"/>
              </svg>
            </div>
            <h3>Transparent activity logs</h3>
            <p>Transparent and accountable org framework.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeWidth="2"/>
              </svg>
            </div>
            <h3>Timelock Protection</h3>
            <p>Time-based security controls for high-value transactions.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" strokeWidth="2"/>
              </svg>
            </div>
            <h3>Ribbit Wallet & Web access</h3>
            <p>Lightning-fast emergency controls and transaction management.</p>
          </div>
        </div>
      </div>
    </section>

    {/* Treasuries Section */}
    <section className="treasuries">
      <div className="treasuries-background"></div>
      
      {/* Animated Glow Orbs */}
      <div className="treasuries-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>
      
      {/* Floating Lines */}
      <div className="treasuries-lines">
        <div className="t-line t-line-1"></div>
        <div className="t-line t-line-2"></div>
      </div>
      
      <div className="container">
        <div className="treasuries-content">
          <div className="treasuries-text">
            <h2>Treasuries are the new<br />bank accounts.</h2>
            <p>Ribbit Vault gives every organization a way to govern capital collectively, without sacrificing security or liquidity.</p>
            <blockquote>
              <span className="quote-icon">💬</span>
              "If wallets are the new banks, Vaults are the new boardrooms."
            </blockquote>
          </div>
          <div className="treasuries-visual">
            {/* 3D Rotating Ring */}
            <div className="vault-ring"></div>
            
            {/* Vault Image with glow */}
            <div className="vault-container">
              <img src="/home/real-vault.png" alt="Vault" className="vault-image" />
              <div className="vault-glow"></div>
            </div>
            
            {/* Orbiting Elements */}
            <div className="orbit-container">
              <div className="orbit-item orbit-item-1">
                <svg viewBox="0 0 24 24" fill="currentColor" className="orbit-icon">
                  <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                </svg>
              </div>
              <div className="orbit-item orbit-item-2">
                <svg viewBox="0 0 24 24" fill="currentColor" className="orbit-icon">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div className="orbit-item orbit-item-3">
                <svg viewBox="0 0 24 24" fill="currentColor" className="orbit-icon">
                  <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    {/* Process Section */}
      <section className="process">
        <div className="container">
          <h2>We made it easier</h2>
          <p className="section-subtitle">From wallet connection to full team management in under 2 minutes</p>
          <div className="process-grid-large">
            <div className="process-card-large">
              <div className="process-number">1</div>
              <h3>Connect your wallet</h3>
              <p>Link your wallet anywhere. It works with all major wallets.</p>
            </div>
            <div className="process-card-large">
                <img src="/home/wallet-selection.png" alt="Wallet Selection" className="wallet-selection-image" />
            </div>
          </div>
          <div className="process-grid">
            <div className="process-card">
              <div className="process-number">2</div>
              <h3>Set up your vault</h3>
              <p>Add wallet signers, and define approval quorum and define spending limits.</p>
            </div>
            <div className="process-card">
              <div className="process-number">3</div>
              <h3>Deposit & Manage Assets</h3>
              <p>Send tokens and NFTs to choose governance NFT, Deposit governance NFT to vote.</p>
            </div>
            <div className="process-card">
              <div className="process-number">4</div>
              <h3>Automate & Track</h3>
              <p>Turn your finance team into power users with real-time transaction monitoring and insights.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Chains Section */}
      <section className="chains">
        <div className="container">
          <h2>Our supported chains <span className="chain-icon">🔗</span></h2>
          <div className="chain-grid">
            {/* SUPRA */}
            <div className="chain-card">
              <img src="/home/supra.png" alt="SUPRA" />
              <p>World's highest-performing, fully<br />vertically integrated L1 blockchain</p>
            </div>
            {/* Ethereum */}
            <div className="chain-card">
              <span className="coming-soon-badge">Coming Soon</span>
              <img src="/home/ethereum.png" alt="Ethereum"/>
              <p>Decentralized blockchain with smart<br />contract functionality</p>
            </div>
            {/* Solana (Coming Soon) */}
            <div className="chain-card" style={{ position: 'relative' }}>
              <span className="coming-soon-badge">Coming Soon</span>
              <img src="/home/solana.png" alt="Solana" />
              <p>Public blockchain platform that uses a<br />proof-of-stake consensus mechanism</p>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="use-cases">
        <div className="container">
          <h2>A vault for everyone.</h2>
          <p className="section-subtitle">From startups to enterprises, secure your organization's digital assets</p>
          <div className="use-case-grid">
            <div className="use-case-card">
              <div className="use-case-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
              </div>
              <h3>DAOs</h3>
              <p>Transparent treasury management with community oversight.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                </svg>
              </div>
              <h3>Startups</h3>
              <p>Shared company treasury with founder and CFO checks and balances.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                </svg>
              </div>
              <h3>Agencies</h3>
              <p>Client fund management with secure escrow and rule-based fund releases.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <h3>Investor Syndicates</h3>
              <p>Transparent pooling and management for group investments.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
              </div>
              <h3>Community Funds</h3>
              <p>Track disbursements and spending transparently.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
                </svg>
              </div>
              <h3>Families</h3>
              <p>Securely manage and grow family wealth with multiple keyholders.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
              </div>
              <h3>Investment Clubs</h3>
              <p>Pool funds and make decisions democratically with full transparency.</p>
            </div>
            <div className="use-case-card">
              <div className="use-case-icon">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/>
                  <path d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/>
                </svg>
              </div>
              <h3>Gaming Guilds</h3>
              <p>Shared treasury management for gaming communities.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Ecosystem Section */}
      <section className="ecosystem">
        <div className="container">
          <div className="ecosystem-visual">
            <svg viewBox="0 0 400 400" className="circle-graphic">
              <defs>
                <radialGradient id="circleGradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(0, 255, 163, 0.1)" />
                  <stop offset="100%" stopColor="rgba(0, 255, 163, 0)" />
                </radialGradient>
              </defs>
              
              {/* Outer rings */}
              <circle cx="200" cy="200" r="180" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1" />
              <circle cx="200" cy="200" r="150" fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />
              <circle cx="200" cy="200" r="120" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
              
              {/* Center circle with gradient */}
              <circle cx="200" cy="200" r="90" fill="url(#circleGradient)" />
              <circle cx="200" cy="200" r="90" fill="none" stroke="rgba(0, 255, 163, 0.2)" strokeWidth="2" />
              
              {/* Inner core */}
              <circle cx="200" cy="200" r="30" fill="none" stroke="rgba(0, 255, 163, 0.3)" strokeWidth="1.5" />
              <circle cx="200" cy="200" r="15" fill="rgba(0, 255, 163, 0.1)" stroke="rgba(0, 255, 163, 0.4)" strokeWidth="1" />
              
              {/* Radiating lines */}
              <line x1="200" y1="20" x2="200" y2="110" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />
              <line x1="200" y1="290" x2="200" y2="380" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />
              <line x1="20" y1="200" x2="110" y2="200" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />
              <line x1="290" y1="200" x2="380" y2="200" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />
              
              {/* Diagonal lines */}
              <line x1="70" y1="70" x2="130" y2="130" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="1" />
              <line x1="330" y1="330" x2="270" y2="270" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="1" />
              <line x1="330" y1="70" x2="270" y2="130" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="1" />
              <line x1="70" y1="330" x2="130" y2="270" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="1" />
              
              {/* Small accent dots */}
              <circle cx="200" cy="20" r="3" fill="rgba(0, 255, 163, 0.3)" />
              <circle cx="200" cy="380" r="3" fill="rgba(0, 255, 163, 0.3)" />
              <circle cx="20" cy="200" r="3" fill="rgba(0, 255, 163, 0.3)" />
              <circle cx="380" cy="200" r="3" fill="rgba(0, 255, 163, 0.3)" />
            </svg>
          </div>
          <h2>One ecosystem. Endless utility.</h2>
          <p className="ecosystem-description">Your Vault connects to Ribbit Wallet for instant transfers, SNS tagging signers and AI-powered portfolio insights via Ribbit's Finance Agent.</p>
          {!walletConnected ? (
            <button className="btn-primary" onClick={onConnectWallet}>Connect Wallet</button>
          ) : (
            <button className="btn-primary" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
          )}
        </div>
    </section>
    </>
  );
};