import React, { useState, useEffect } from 'react';
import { 
  Shield, Users, Clock, Lock, Zap, Globe, AlertCircle, DollarSign, 
  Repeat, Vote, Activity, Code, FileText, CheckCircle,
  ArrowRight, Play, Pause, TrendingUp
} from 'lucide-react';
import { Card } from '../components/ui';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

// Hero Statistics Component with Animation
interface StatCounterProps {
  value: string;
  suffix?: string;
  duration?: number;
}

const StatCounter: React.FC<StatCounterProps> = ({ value, suffix = "", duration = 2000 }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let start = 0;
    const end = parseInt(value);
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  
  return <span>{count}{suffix}</span>;
};

// Interactive Signature Counter Component
const SignatureCounter = ({ required, current }) => {
  const [animatedCurrent, setAnimatedCurrent] = useState(0);
  
  useEffect(() => {
    const timer = setTimeout(() => setAnimatedCurrent(current), 500);
    return () => clearTimeout(timer);
  }, [current]);

  return (
    <div className="flex items-center space-x-2">
      {Array.from({ length: required }, (_, i) => (
        <div
          key={i}
          className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
            i < animatedCurrent
              ? 'border-green-500 bg-green-500/20 text-green-400'
              : 'border-gray-600 bg-gray-800 text-gray-400'
          }`}
        >
          {i < animatedCurrent ? <CheckCircle className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
        </div>
      ))}
      <div className="text-white font-bold ml-4">
        {animatedCurrent}/{required} Signatures
      </div>
    </div>
  );
};

// Progress Bar Component for Spending Limits
const SpendingProgressBar = ({ used, limit }) => {
  const percentage = Math.min((used / limit) * 100, 100);
  const isNearLimit = percentage > 80;
  const isAtLimit = percentage >= 100;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">Daily Spending</span>
        <span className={`font-bold ${isAtLimit ? 'text-red-400' : isNearLimit ? 'text-orange-400' : 'text-green-400'}`}>
          ${used.toLocaleString()} / ${limit.toLocaleString()}
        </span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-3">
        <div
          className={`h-3 rounded-full transition-all duration-1000 ${
            isAtLimit ? 'bg-red-500' : isNearLimit ? 'bg-orange-500' : 'bg-green-500'
          }`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <div className="text-xs text-gray-500">
        Resets in {24 - new Date().getHours()} hours
      </div>
    </div>
  );
};

// Timelock Countdown Component
const TimelockCountdown = ({ hoursLeft }) => {
  const [timeLeft, setTimeLeft] = useState(hoursLeft * 3600);
  
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  
  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;
  
  return (
    <div className="flex items-center space-x-4 p-4 bg-[#43AA0B]/10 rounded-lg border border-[#43AA0B]/30">
      <Clock className="w-8 h-8 text-[#43AA0B]" />
      <div>
        <div className="text-2xl font-mono text-white">
          {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
        <div className="text-sm text-[#43AA0B]">Time remaining until execution</div>
      </div>
    </div>
  );
};

// Emergency Pause Toggle Component
const EmergencyToggle = ({ isPaused, onToggle }) => {
  return (
    <div className="flex items-center space-x-4 p-4 bg-red-500/10 rounded-lg border border-red-500/30">
      <AlertCircle className="w-8 h-8 text-red-400" />
      <div className="flex-1">
        <div className="text-lg font-bold text-white">Emergency Status</div>
        <div className="text-sm text-gray-400">
          {isPaused ? 'All transactions are paused' : 'Normal operations active'}
        </div>
      </div>
      <button
        onClick={onToggle}
        className={`relative w-16 h-8 rounded-full transition-colors ${
          isPaused ? 'bg-red-500' : 'bg-green-500'
        }`}
      >
        <div
          className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
            isPaused ? 'translate-x-0' : 'translate-x-8'
          }`}
        />
      </button>
    </div>
  );
};

// Fee Calculator Component
const FeeCalculator = () => {
  const [volume, setVolume] = useState(25000);
  
  const calculateFee = (vol) => {
    if (vol <= 10000) return vol * 0.005;
    if (vol <= 50000) return vol * 0.004;
    if (vol <= 100000) return vol * 0.003;
    return vol * 0.002;
  };
  
  const fee = calculateFee(volume);
  const percentage = volume <= 10000 ? 0.5 : volume <= 50000 ? 0.4 : volume <= 100000 ? 0.3 : 0.2;
  
  return (
    <div className="bg-slate-800/40 backdrop-blur-sm p-6 rounded-lg">
      <h4 className="text-lg font-bold text-white mb-4">Fee Calculator</h4>
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-2">Monthly Volume ($)</label>
          <input
            type="range"
            min="0"
            max="200000"
            step="1000"
            value={volume}
            onChange={(e) => setVolume(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <div className="text-center text-white font-bold mt-2">
            ${volume.toLocaleString()}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-[#43AA0B]">{percentage}%</div>
            <div className="text-sm text-gray-400">Fee Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">${fee.toLocaleString()}</div>
            <div className="text-sm text-gray-400">Monthly Fee</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Feature Card Component
const FeatureCard = ({ icon: Icon, title, description, gradient = "from-[#43AA0B] to-green-600" }) => (
  <Card className="h-full hover:scale-105 transition-transform duration-300 cursor-pointer group">
    <div className="flex items-center space-x-3 mb-4">
      <div className={`p-3 rounded-lg bg-gradient-to-r ${gradient} bg-opacity-20`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-xl font-bold text-white group-hover:text-[#43AA0B] transition-colors">{title}</h3>
    </div>
    <p className="text-gray-400 mb-4">{description}</p>
    <div className="flex items-center text-[#43AA0B] opacity-0 group-hover:opacity-100 transition-opacity">
      <span className="text-sm mr-2">Learn more</span>
      <ArrowRight className="w-4 h-4" />
    </div>
  </Card>
);

export const FeaturesPage = () => {
  const [selectedSignatures, setSelectedSignatures] = useState(2);
  const [isPaused, setIsPaused] = useState(false);
  
  const featureCards = [
    { icon: Shield, title: "Multi-Signature Security", description: "M-of-N signature requirements with zero trust architecture", gradient: "from-[#43AA0B] to-green-600" },
    { icon: Users, title: "Accept & Decline Invitations", description: "Easily accept or decline wallet ownership invitations. Accepting adds the wallet to your dashboard; declining keeps your account secure and invitation-free.", gradient: "from-blue-500 to-green-400" },
    { icon: Clock, title: "Smart Spending Limits", description: "Auto-resetting daily caps with real-time tracking", gradient: "from-[#43AA0B] to-green-500" },
    { icon: Lock, title: "24-Hour Timelocks", description: "Automatic delays for large transactions with review windows", gradient: "from-[#43AA0B] to-green-700" },
    { icon: AlertCircle, title: "Emergency Pause", description: "Instant freeze capabilities for suspicious activities", gradient: "from-red-500 to-orange-600" },
    { icon: DollarSign, title: "Fair Fee Structure", description: "Volume-based pricing that rewards higher usage", gradient: "from-yellow-500 to-green-500" },
    { icon: Repeat, title: "Recurring Payments", description: "Automated recurring payments with smart price conditions", gradient: "from-green-500 to-[#43AA0B]" },
    { icon: Vote, title: "Democratic Governance", description: "Proposal-based decision making for wallet changes", gradient: "from-[#43AA0B] to-green-500" },
    { icon: Activity, title: "Transaction Tracking", description: "Complete visibility and audit trail for every transaction", gradient: "from-green-500 to-teal-500" },
    { icon: Globe, title: "Global Registry", description: "Platform-wide wallet tracking and verification", gradient: "from-green-400 to-[#43AA0B]" },
    { icon: Code, title: "Developer API", description: "REST API, webhooks, and SDK for seamless integration", gradient: "from-gray-500 to-gray-700" },
    { icon: Zap, title: "Performance", description: "Lightning-fast execution on Supra blockchain", gradient: "from-green-600 to-[#43AA0B]" },
  ];

  // Accept onConnectWallet from props (injected by MainApp)
  // @ts-ignore
  const { onConnectWallet } = (typeof window !== 'undefined' && (window as any).mainAppProps) || {};
  const globalConnectedAddress = typeof window !== 'undefined' ? (window as any).connectedAddress : null;
  const globalWalletConnected = Boolean(globalConnectedAddress);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900">
      <Header currentPage="features" walletConnected={globalWalletConnected} connectedAddress={globalConnectedAddress} onConnectWallet={onConnectWallet} />

      {/* Hero Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
              Enterprise-Grade Features for
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#43AA0B] to-green-400"> Ultimate Security</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-4xl mx-auto mb-12">
              Comprehensive security and collaboration features designed for teams, DAOs, and organizations 
              who demand the highest levels of protection and control over their digital assets.
            </p>
            
            {/* Hero Statistics */}
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-4xl font-bold text-[#43AA0B] mb-2">
                  <StatCounter value="5" />
                </div>
                <div className="text-gray-400">Security Layers</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-[#43AA0B] mb-2">
                  <StatCounter value="12" />+
                </div>
                <div className="text-gray-400">Core Features</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">
                  <StatCounter value="99" suffix=".9%" />
                </div>
                <div className="text-gray-400">Uptime</div>
              </div>
            </div>
            
            {/* Feature Preview Grid */}
            <div className="mt-16 bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
              <div className="grid md:grid-cols-4 gap-6 text-sm">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-[#43AA0B]" />
                  <span className="text-gray-300">Multi-Sig Security</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-[#43AA0B]" />
                  <span className="text-gray-300">Smart Timelocks</span>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <span className="text-gray-300">Spending Limits</span>
                </div>
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <span className="text-gray-300">Emergency Controls</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Signature Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-900/50 to-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Multi-Signature Access Control</h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Eliminate single points of failure with our M-of-N signature system. Configure flexible 
              thresholds like 2-of-3, 3-of-5, or any combination that fits your security needs.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="bg-slate-800/40 backdrop-blur-sm p-6 rounded-lg">
                <h4 className="text-lg font-bold text-white mb-4">Interactive Signature Demo</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Required Signatures: 3</label>
                    <SignatureCounter required={3} current={selectedSignatures} />
                  </div>
                  <div className="flex space-x-2">
                    {[1, 2, 3].map(num => (
                      <button
                        key={num}
                        onClick={() => setSelectedSignatures(num)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedSignatures >= num
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                        }`}
                      >
                        Sign #{num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-[#43AA0B]/20 to-green-500/20 p-6 rounded-lg border border-[#43AA0B]/30">
                <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Zero Trust Architecture
                </h4>
                <p className="text-gray-300">
                  No single owner can execute transactions alone. Every significant action requires 
                  consensus, creating an impenetrable defense against unauthorized access.
                </p>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-lg font-bold text-white">Perfect For:</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2 text-gray-300">
                    <Users className="w-4 h-4 text-[#43AA0B]" />
                    <span>Team Treasuries</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-300">
                    <Globe className="w-4 h-4 text-[#43AA0B]" />
                    <span>DAO Governance</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-300">
                    <Shield className="w-4 h-4 text-green-400" />
                    <span>Family Funds</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-300">
                    <TrendingUp className="w-4 h-4 text-yellow-400" />
                    <span>Investment Clubs</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smart Spending Limits Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Smart Daily Spending Limits</h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Auto-resetting 24-hour spending caps with real-time tracking provide an additional layer 
              of security against unauthorized large transfers while allowing normal operations.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Card className="p-6">
                <h4 className="text-lg font-bold text-white mb-4">Live Spending Tracker</h4>
                <SpendingProgressBar used={45000} limit={100000} />
              </Card>
              
              <Card className="p-6">
                <h4 className="text-lg font-bold text-white mb-4">Traditional vs Ribbit Vault</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-red-500/10 rounded-lg border border-red-500/30">
                    <span className="text-gray-300">Traditional Wallets</span>
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  </div>
                  <div className="text-sm text-gray-400 ml-4">
                    • No spending controls<br/>
                    • All-or-nothing access<br/>
                    • No fraud detection time
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <span className="text-gray-300">Ribbit Vault</span>
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                  <div className="text-sm text-gray-400 ml-4">
                    • Configurable daily limits<br/>
                    • Automatic resets<br/>
                    • Cooling periods for changes<br/>
                    • Real-time monitoring
                  </div>
                </div>
              </Card>
            </div>
            
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-green-500/20 to-[#43AA0B]/20 p-6 rounded-lg border border-green-500/30">
                <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Smart Protection Features
                </h4>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Prevents unauthorized large transfers</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>24-hour window for fraud detection</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Configurable per wallet</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Automatic midnight resets</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-slate-800/40 backdrop-blur-sm p-6 rounded-lg">
                <h4 className="text-lg font-bold text-white mb-4">Limit Calculator</h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-green-400">$25K</div>
                      <div className="text-xs text-gray-400">Conservative</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-yellow-400">$100K</div>
                      <div className="text-xs text-gray-400">Balanced</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-orange-400">$500K</div>
                      <div className="text-xs text-gray-400">High Volume</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400 text-center">
                    Recommended limits based on wallet size and activity
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 24-Hour Timelock Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-black/30 to-slate-900/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">24-Hour Timelock for Large Transactions</h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Automatic delays for transactions exceeding your threshold provide a critical review window. 
              Your safety net against rushed decisions and potential security threats.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <TimelockCountdown hoursLeft={18} />
              
              <Card className="p-6">
                <h4 className="text-lg font-bold text-white mb-4">Timelock Flow</h4>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-3 bg-[#43AA0B]/10 rounded-lg">
                    <div className="w-8 h-8 bg-[#43AA0B] text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                    <div>
                      <div className="text-white font-medium">Transaction Submitted</div>
                      <div className="text-sm text-gray-400">Large amount detected, timelock activated</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-3 bg-yellow-500/10 rounded-lg">
                    <div className="w-8 h-8 bg-yellow-500 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                    <div>
                      <div className="text-white font-medium">24-Hour Review Period</div>
                      <div className="text-sm text-gray-400">Team notified, cancellation possible</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-3 bg-green-500/10 rounded-lg">
                    <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                    <div>
                      <div className="text-white font-medium">Automatic Execution</div>
                      <div className="text-sm text-gray-400">Transaction processes if not cancelled</div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
            
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-[#43AA0B]/20 to-green-500/20 p-6 rounded-lg border border-[#43AA0B]/30">
                <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                  <Clock className="w-5 h-5 mr-2" />
                  Configurable Security
                </h4>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-[#43AA0B]" />
                    <span>Custom threshold amounts per wallet</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-[#43AA0B]" />
                    <span>Immediate team notifications</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-[#43AA0B]" />
                    <span>One-click cancellation during review</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-[#43AA0B]" />
                    <span>Flexible timelock periods</span>
                  </li>
                </ul>
              </div>
              
              <Card className="p-6">
                <h4 className="text-lg font-bold text-white mb-4">Notification Timeline</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Immediate Alert</span>
                    <span className="text-[#43AA0B]">📧 Email + 📱 Push</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">12-Hour Reminder</span>
                    <span className="text-yellow-400">⚠️ Warning Notice</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">1-Hour Final</span>
                    <span className="text-red-400">🚨 Last Chance</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Execution</span>
                    <span className="text-green-400">✅ Completed</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Pause Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Instant Emergency Pause</h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Any owner can immediately freeze all transactions when suspicious activity is detected. 
              React in seconds, not hours, to protect your assets.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <EmergencyToggle isPaused={isPaused} onToggle={() => setIsPaused(!isPaused)} />
              
              <Card className="p-6">
                <h4 className="text-lg font-bold text-white mb-4">Emergency Scenarios</h4>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-red-500/10 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <div>
                      <div className="text-white font-medium">Key Compromise Detected</div>
                      <div className="text-sm text-gray-400">Immediate pause to prevent unauthorized access</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-orange-500/10 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-orange-400" />
                    <div>
                      <div className="text-white font-medium">Suspicious Activity</div>
                      <div className="text-sm text-gray-400">Unusual transaction patterns identified</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-yellow-500/10 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-yellow-400" />
                    <div>
                      <div className="text-white font-medium">Security Audit</div>
                      <div className="text-sm text-gray-400">Temporary freeze during security review</div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
            
            <div className="space-y-6">
              <Card className="p-6">
                <h4 className="text-lg font-bold text-white mb-4">Pause → Review → Unpause Process</h4>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-3 bg-red-500/10 rounded-lg border border-red-500/30">
                    <Pause className="w-6 h-6 text-red-400" />
                    <div>
                      <div className="text-white font-medium">Emergency Pause</div>
                      <div className="text-sm text-gray-400">Any 1 owner can activate instantly</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                    <AlertCircle className="w-6 h-6 text-yellow-400" />
                    <div>
                      <div className="text-white font-medium">Security Review</div>
                      <div className="text-sm text-gray-400">Team investigates the issue</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <Play className="w-6 h-6 text-green-400" />
                    <div>
                      <div className="text-white font-medium">Threshold Vote to Unpause</div>
                      <div className="text-sm text-gray-400">Requires majority approval to resume</div>
                    </div>
                  </div>
                </div>
              </Card>
              
              <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 p-6 rounded-lg border border-red-500/30">
                <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2" />
                  Instant Protection
                </h4>
                <p className="text-gray-300 mb-4">
                  Unlike traditional security measures that require consensus to activate, our emergency 
                  pause can be triggered immediately by any trusted owner.
                </p>
                <div className="text-sm text-red-300 font-medium">
                  🚨 React in seconds, not hours
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fee Structure Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-900/30 to-yellow-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Fair, Transparent Fee Structure</h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Volume-based pricing that rewards higher usage. Save up to 60% compared to competitors 
              with our progressive fee tiers.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <Card className="p-6">
                <h4 className="text-lg font-bold text-white mb-4">Fee Tiers</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-500/20 to-[#43AA0B]/20 rounded-lg">
                    <div>
                      <div className="text-white font-bold">$0 - $10K</div>
                      <div className="text-sm text-gray-400">Starter Tier</div>
                    </div>
                    <div className="text-2xl font-bold text-green-400">0.5%</div>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#43AA0B]/20 to-green-500/20 rounded-lg">
                    <div>
                      <div className="text-white font-bold">$10K - $50K</div>
                      <div className="text-sm text-gray-400">Growth Tier</div>
                    </div>
                    <div className="text-2xl font-bold text-[#43AA0B]">0.4%</div>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-[#43AA0B]/20 to-green-600/20 rounded-lg">
                    <div>
                      <div className="text-white font-bold">$50K - $100K</div>
                      <div className="text-sm text-gray-400">Business Tier</div>
                    </div>
                    <div className="text-2xl font-bold text-[#43AA0B]">0.3%</div>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-pink-500/20 to-yellow-500/20 rounded-lg">
                    <div>
                      <div className="text-white font-bold">$100K+</div>
                      <div className="text-sm text-gray-400">Enterprise Tier</div>
                    </div>
                    <div className="text-2xl font-bold text-yellow-400">0.2%</div>
                  </div>
                </div>
              </Card>
              
              <div className="bg-gradient-to-r from-yellow-500/20 to-green-500/20 p-6 rounded-lg border border-yellow-500/30">
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-400 mb-2">Save 60%</div>
                  <div className="text-gray-300">Compared to competitors</div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <FeeCalculator />
              
              <Card className="p-6">
                <h4 className="text-lg font-bold text-white mb-4">Competitor Comparison</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Ribbit Vault</span>
                    <span className="text-green-400 font-bold">0.2% - 0.5%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Gnosis Safe</span>
                    <span className="text-red-400">$0.50 per tx</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Compound Treasury</span>
                    <span className="text-red-400">1.0% flat</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Traditional Banks</span>
                    <span className="text-red-400">0.8% + fees</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Everything You Need to Secure Team Assets</h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              All features working together for complete protection and secure collaborative fund management.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featureCards.map((feature, idx) => (
              <FeatureCard key={idx} {...feature} />
            ))}
          </div>
        </div>
      </section>

  <Footer />
    </div>
  );
};