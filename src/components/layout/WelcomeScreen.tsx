import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Zap,
  Clock,
  Users,
  Lock,
  Repeat,
  BarChart3,
  CheckCircle,
  ArrowRight,
  Building2,
  DollarSign,
  Globe,
  Heart,
  TrendingUp,
  Gamepad2
} from 'lucide-react';
import { Button } from '../ui';
import { Card } from '../ui';

const FeatureCard = ({ icon: Icon, title, description, details }) => (
  <Card className="h-full text-center p-3 sm:p-4 hover:border-[#43AA0B]/50 transition-all duration-300 hover:transform hover:scale-[1.02] bg-slate-800/40 backdrop-blur-sm">
    <div className="mb-2">
      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#43AA0B]/20 rounded-lg flex items-center justify-center mx-auto mb-2">
        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#43AA0B]" />
      </div>
    </div>
    <h3 className="text-base sm:text-lg font-bold text-white mb-1">{title}</h3>
    <p className="text-gray-400 mb-3 text-sm leading-relaxed">{description}</p>
    <ul className="text-xs sm:text-sm text-gray-300 space-y-1">
      {details.map((detail, idx) => (
        <li key={idx} className="flex items-center justify-center space-x-2">
          <CheckCircle className="w-3 h-3 text-[#43AA0B] flex-shrink-0" />
          <span className="text-center">{detail}</span>
        </li>
      ))}
    </ul>
  </Card>
);

const UseCaseCard = ({ icon: Icon, title, description }) => (
  <Card className="p-3 sm:p-4 text-center hover:border-[#43AA0B]/50 transition-all duration-300 hover:transform hover:scale-[1.02] bg-slate-800/40 backdrop-blur-sm">
    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#43AA0B]/20 rounded-lg flex items-center justify-center mx-auto mb-3">
      <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#43AA0B]" />
    </div>
    <h3 className="text-base sm:text-lg font-bold text-white mb-1">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
    <button className="text-[#43AA0B] hover:text-[#378F09] text-sm font-medium transition hover:underline">
      Case Study →
    </button>
  </Card>
);

export const WelcomeScreen = ({ onConnectWallet, onNavigate }) => {
  const [activeSecurityDemo, setActiveSecurityDemo] = useState(null);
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

  const features = [
    {
      icon: Lock,
      title: "Multi-Sig Security",
      description: "Enhanced security through multiple signature requirements.",
      details: ["2-of-3, 3-of-5 or any combo", "Owner management system", "Transaction approval workflow", "Emergency cooling periods"]
    },
    {
      icon: Zap,
      title: "Instant Controls",
      description: "Lightning-fast emergency controls and transaction management.",
      details: ["Emergency pause by owner", "Instant TX cancellation", "Real-time notifications", "Mobile-first design"]
    },
    {
      icon: DollarSign,
      title: "Progressive Fees",
      description: "Fair and transparent fee structure that scales with usage.",
      details: ["0.2% - 0.5% TX fees", "Volume discounts", "No hidden costs", "Pay-per-use model"]
    },
    {
      icon: Clock,
      title: "Timelock Protection",
      description: "Time-based security controls for high-value transactions.",
      details: ["24h delay for large amounts", "Configurable time windows", "Scheduled transactions", "Cooling-off periods"]
    },
    {
      icon: Repeat,
      title: "Recurring Payments",
      description: "Automated recurring payment management.",
      details: ["Automated recurring payments", "Price-based triggers", "Flexible scheduling", "Team approvals required"]
    },
    {
      icon: Users,
      title: "Accept & Decline Invitations",
      description: "Easily accept or decline wallet ownership invitations.",
      details: [
        "Accepting an invitation adds the wallet to your dashboard and grants you access as an owner.",
        "Declining an invitation keeps your account secure and removes the pending invite.",
        "You are always in control of which wallets you join."
      ]
    }
  ];

  const useCases = [
    {
      icon: Users,
      title: "DAOs",
      description: "Transparent treasury management with community oversight"
    },
    {
      icon: Building2,
      title: "Startups",
      description: "Shared company treasury with founder checks and balances"
    },
    {
      icon: Globe,
      title: "Agencies",
      description: "Client fund management with secure escrow"
    },
    {
      icon: Heart,
      title: "Families",
      description: "Secure family wealth with multiple keyholders"
    },
    {
      icon: TrendingUp,
      title: "Investment Clubs",
      description: "Pool funds with democratic decision-making"
    },
    {
      icon: Gamepad2,
      title: "Gaming Guilds",
      description: "Shared treasury management for gaming communities"
    }
  ];

  const securityFeatures = [
    { id: 'limits', label: '🔐 Daily Limits', description: 'Configurable spending limits' },
    { id: 'timelocks', label: '⏰ Timelocks', description: '24h delays for large transactions' },
    { id: 'pause', label: '🛑 Emergency Pause', description: 'Instant transaction freezing' },
    { id: 'confirmations', label: '🔄 Confirmations', description: 'Multi-party approvals' }
  ];

  return (
    <div className="space-y-4 sm:space-y-8">
      {/* Hero Section */}
      <section className="relative py-6 sm:py-20 px-4 overflow-hidden">
        {/* Background element removed — using overlay/gradients for hero */}
        {/* Stronger overlay for improved contrast */}
        <div aria-hidden className="rv-hero-overlay" />
        <div className="max-w-7xl mx-auto flex items-center min-h-[60vh] relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="order-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-bold text-white mb-4 leading-snug">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#43AA0B] to-green-400">Ribbit Vault</span> - Enterprise
                <span className="text-white"> MultiSig Platform</span>
              </h1>

              <p className="text-lg sm:text-xl text-gray-300 mb-2 font-medium">
                Secure, Transparent, and Built for Collaboration
              </p>

              <p className="text-base sm:text-lg text-gray-400 mb-4 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Ribbit Vault provides military-grade security for your team's crypto assets.
                M-of-N signatures, daily limits, timelock protection, and complete
                transparency—all in one secure platform.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-4 justify-center">
                <Button
                  onClick={onConnectWallet}
                  className="px-8 py-4 bg-gradient-to-r from-[#43AA0B] to-green-600 hover:from-[#378F09] hover:to-green-700 text-white rounded-xl font-bold transition transform hover:scale-105 shadow-lg shadow-[#43AA0B]/25"
                >
                  Start with Ribbit Vault
                </Button>
                <Button
                  onClick={() => onNavigate && onNavigate('features')}
                  variant="secondary"
                  className="px-6 py-3 rounded-lg"
                >
                  Learn More
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-8 text-sm text-gray-400">
                <span className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-[#43AA0B]" />
                  <span>Setup in 2 minutes</span>
                </span>
              </div>
            </div>

            {/* Right demo column removed per redesign - hero now takes full width */}
          </div>
          {/* Decorative futuristic shapes (desktop only) */}
          <div aria-hidden className="pointer-events-none hidden md:block">
            <div ref={shape1Ref} className="absolute -top-20 -right-10 w-64 h-64 rounded-full bg-gradient-to-r from-[#43AA0B]/30 to-[#06b6d4]/10 blur-xl opacity-60 animate-pulse will-change-transform" />
            <div ref={shape2Ref} className="absolute -bottom-12 left-6 w-56 h-28 rounded-xl bg-gradient-to-r from-sky-400/10 to-indigo-500/10 blur-lg opacity-50 transform rotate-6 animate-bounce will-change-transform" />
          </div>
        </div>
      </section>

      {/* Key Features Grid */}
      <section className="py-6 sm:py-20 px-4 bg-gradient-to-br from-slate-900/50 to-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-4 sm:py-6">
            <div className="inline-flex items-center space-x-2 bg-[#43AA0B]/20 text-[#43AA0B] px-4 py-2 rounded-full text-sm font-medium mb-2">
              <Zap className="w-4 h-4" />
              <span>Key Features</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3">
              Why Teams Choose
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#43AA0B] to-green-400"> Ribbit Vault</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-3xl mx-auto">
              Built for modern teams who need enterprise-grade security without sacrificing usability
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
            {features.map((feature, idx) => (
              <FeatureCard key={idx} {...feature} />
            ))}
          </div>

          <div className="text-center py-6 sm:py-8">
            <button
              onClick={() => onNavigate && onNavigate('features')}
              className="inline-flex items-center space-x-2 text-[#43AA0B] hover:text-[#378F09] font-medium transition hover:underline text-lg"
            >
              <span>View All Features</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-6 sm:py-20 px-4 bg-gradient-to-b from-transparent to-black/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-4 sm:mb-6">
            <div className="inline-flex items-center space-x-2 bg-[#43AA0B]/20 text-[#43AA0B] px-4 py-2 rounded-full text-sm font-medium mb-2">
              <Clock className="w-4 h-4" />
              <span>Simple Process</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3">
              Get Started in
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#43AA0B] to-green-400"> 3 Simple Steps</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              From wallet connection to full team management in under 2 minutes
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 lg:gap-6">
            <div className="text-center relative">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-[#43AA0B]/30 to-[#43AA0B]/10 rounded-xl flex items-center justify-center mx-auto mb-4 border border-[#43AA0B]/30 shadow-lg shadow-[#43AA0B]/20">
                <span className="text-xl sm:text-2xl font-bold text-[#43AA0B]">1</span>
              </div>
              <div className="hidden md:block absolute top-8 -right-6 text-[#43AA0B]/30">
                <ArrowRight className="w-6 h-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-3">Connect Wallet</h3>
              <p className="text-gray-400 text-sm sm:text-base leading-relaxed">Link your existing wallet in seconds. Compatible with all major wallets.</p>
            </div>

            <div className="text-center relative">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-[#43AA0B]/30 to-[#43AA0B]/10 rounded-xl flex items-center justify-center mx-auto mb-4 border border-[#43AA0B]/30 shadow-lg shadow-[#43AA0B]/20">
                <span className="text-xl sm:text-2xl font-bold text-[#43AA0B]">2</span>
              </div>
              <div className="hidden md:block absolute top-8 -right-6 text-[#43AA0B]/30">
                <ArrowRight className="w-6 h-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-3">Configure Settings</h3>
              <p className="text-gray-400 text-sm sm:text-base leading-relaxed">Add team members, set signature thresholds, and configure daily spending limits.</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-[#43AA0B]/30 to-[#43AA0B]/10 rounded-xl flex items-center justify-center mx-auto mb-4 border border-[#43AA0B]/30 shadow-lg shadow-[#43AA0B]/20">
                <span className="text-xl sm:text-2xl font-bold text-[#43AA0B]">3</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-3">Start Managing</h3>
              <p className="text-gray-400 text-sm sm:text-base leading-relaxed">Submit transactions, collect approvals, and execute with full transparency.</p>
            </div>
          </div>

          <div className="text-center mt-6 sm:mt-8">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 sm:p-4 inline-block border border-white/10 mb-4">
              <p className="text-gray-300 mb-1 font-medium">⚡ Average setup time</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#43AA0B]">2 minutes</p>
            </div>
            <div className="block">
              <Button
                onClick={onConnectWallet}
                className="px-10 py-4 bg-gradient-to-r from-[#43AA0B] to-green-600 hover:from-[#378F09] hover:to-green-700 text-white rounded-xl font-bold transition transform hover:scale-105 shadow-lg shadow-[#43AA0B]/25 text-lg"
              >
                Start Now
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Security Showcase */}
      <section className="py-6 sm:py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-4 sm:mb-6">
            <div className="inline-flex items-center space-x-2 bg-[#43AA0B]/20 text-[#43AA0B] px-4 py-2 rounded-full text-sm font-medium mb-2">
              <Shield className="w-4 h-4" />
              <span>Enterprise Security</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3">
              🛡️ Security That Exceeds
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#43AA0B] to-green-400"> Industry Standards</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-3xl mx-auto">
              Military-grade protection with user-friendly controls designed for modern teams
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-8">Interactive Security Demo</h3>
              <p className="text-gray-400 mb-8 text-lg">Click to see security features in action:</p>

              <div className="space-y-4">
                {securityFeatures.map((feature) => (
                  <button
                    key={feature.id}
                    onClick={() => setActiveSecurityDemo(feature.id)}
                    className={`w-full text-left p-6 rounded-xl border transition-all duration-300 hover:transform hover:scale-[1.02] ${activeSecurityDemo === feature.id
                        ? 'bg-gradient-to-r from-[#43AA0B]/20 to-green-500/10 border-[#43AA0B] shadow-lg shadow-[#43AA0B]/25'
                        : 'bg-slate-800/50 backdrop-blur-sm border-slate-700/50 hover:border-[#43AA0B]/50'
                      }`}
                  >
                    <div className="font-semibold text-white text-lg mb-2">{feature.label}</div>
                    <div className="text-gray-400">{feature.description}</div>
                  </button>
                ))}
              </div>

              <div className="mt-8 p-6 bg-slate-800/50 backdrop-blur-sm rounded-xl border border-white/10">
                <p className="text-gray-300 text-center font-medium">
                  🔒 See how it protects your assets in real-time
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-8">🔒 5 Layers of Security</h3>
              <div className="space-y-6">
                <div className="flex items-start space-x-4 p-4 bg-slate-800/30 backdrop-blur-sm rounded-xl border border-white/10 hover:border-[#43AA0B]/30 transition-all">
                  <div className="w-8 h-8 bg-[#43AA0B]/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-[#43AA0B]" />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-lg mb-1">Multi-Signature Access Control</div>
                    <div className="text-gray-400">M-of-N signature requirements with customizable thresholds</div>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-slate-800/30 backdrop-blur-sm rounded-xl border border-white/10 hover:border-[#43AA0B]/30 transition-all">
                  <div className="w-8 h-8 bg-[#43AA0B]/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-[#43AA0B]" />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-lg mb-1">Financial Controls</div>
                    <div className="text-gray-400">Daily spending limits with automatic cooling periods</div>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-slate-800/30 backdrop-blur-sm rounded-xl border border-white/10 hover:border-[#43AA0B]/30 transition-all">
                  <div className="w-8 h-8 bg-[#43AA0B]/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-[#43AA0B]" />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-lg mb-1">Time-Based Security</div>
                    <div className="text-gray-400">24-hour timelocks for large transactions</div>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-slate-800/30 backdrop-blur-sm rounded-xl border border-white/10 hover:border-[#43AA0B]/30 transition-all">
                  <div className="w-8 h-8 bg-[#43AA0B]/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-[#43AA0B]" />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-lg mb-1">Emergency Controls</div>
                    <div className="text-gray-400">Instant pause and transaction cancellation</div>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-slate-800/30 backdrop-blur-sm rounded-xl border border-white/10 hover:border-[#43AA0B]/30 transition-all">
                  <div className="w-8 h-8 bg-[#43AA0B]/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-[#43AA0B]" />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-lg mb-1">Complete Audit Trail</div>
                    <div className="text-gray-400">Comprehensive event logging and reporting</div>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-6 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 backdrop-blur-sm rounded-xl border border-yellow-500/30">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🏆</div>
                  <div>
                    <p className="text-yellow-400 font-semibold">Security Certified</p>
                    <p className="text-gray-300 text-sm">Audited by leading security firms • $1M Bug Bounty Program</p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <button className="text-[#43AA0B] hover:text-[#378F09] font-semibold transition hover:underline text-lg">
                  Read Security Whitepaper →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-6 sm:py-20 px-4 bg-gradient-to-br from-black/30 to-slate-900/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-4 sm:mb-6">
            <div className="inline-flex items-center space-x-2 bg-[#43AA0B]/20 text-[#43AA0B] px-4 py-2 rounded-full text-sm font-medium mb-2">
              <Users className="w-4 h-4" />
              <span>Use Cases</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
              Perfect For
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#43AA0B] to-green-400"> Every Team</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              From startups to enterprises, secure your organization's digital assets
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
            {useCases.map((useCase, idx) => (
              <UseCaseCard key={idx} {...useCase} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};