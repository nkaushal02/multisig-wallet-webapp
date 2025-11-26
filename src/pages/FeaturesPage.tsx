import { useState } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import '../styles/features.css';

export const FeaturesPage = () => {

  // @ts-ignore
  const { onConnectWallet } = (typeof window !== 'undefined' && (window as any).mainAppProps) || {};
  const [activeModule, setActiveModule] = useState<string>('wallet');
  return (
    <div className="features-page">
      <Header currentPage="features" />

      {/* Hero Section */}
      <section className="features-hero">
        <div className="features-hero-background"></div>
        <div className="container">
          <div className="features-hero-content">
            <p className="features-hero-label">Complete Feature Suite</p>
            <h1 className="features-hero-title">
              Enterprise-grade security.<br />
              <span className="highlight">Unlimited possibilities.</span>
            </h1>
            <p className="features-hero-subtitle">
              Four powerful modules working together to give you complete control over your digital treasury
            </p>
          </div>
        </div>
      </section>

      {/* Module Navigation */}
      <section className="module-navigation">
        <div className="container">
          <div className="module-tabs">
            <button
              className={`module-tab ${activeModule === 'wallet' ? 'active' : ''}`}
              onClick={() => setActiveModule('wallet')}
            >
              <div className="tab-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" strokeWidth="2" />
                </svg>
              </div>
              <div className="tab-content">
                <h3>Multisig Wallet</h3>
                <p>Core wallet management</p>
              </div>
            </button>
            <button
              className={`module-tab ${activeModule === 'transactions' ? 'active' : ''}`}
              onClick={() => setActiveModule('transactions')}
            >
              <div className="tab-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="tab-content">
                <h3>Transactions</h3>
                <p>Payment processing</p>
              </div>
            </button>
            <button
              className={`module-tab ${activeModule === 'fees' ? 'active' : ''}`}
              onClick={() => setActiveModule('fees')}
            >
              <div className="tab-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="tab-content">
                <h3>Fee Management</h3>
                <p>Smart fee structure</p>
              </div>
            </button>
            <button
              className={`module-tab ${activeModule === 'recurring' ? 'active' : ''}`}
              onClick={() => setActiveModule('recurring')}
            >
              <div className="tab-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="tab-content">
                <h3>Recurring Payments</h3>
                <p>Automation & subscriptions</p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Module Content */}
      <section className="module-content">
        <div className="container">
          {/* Multisig Wallet Module */}
          {activeModule === 'wallet' && (
            <div className="module-section">
              <div className="module-header">
                <h2>Multisig Wallet Module</h2>
                <p>Complete control over your shared treasury with multi-signature security</p>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Core Wallet Features</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Multi-Signature Creation</h4>
                      <p>Create wallets with customizable owner list and signature threshold requirements</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Flexible Ownership</h4>
                      <p>Support for multiple owners with configurable approval requirements</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Unique Wallet IDs</h4>
                      <p>Each wallet receives a unique ID and address for easy management</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Secure Operations</h4>
                      <p>Resource account creation ensures maximum security for wallet operations</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Owner Management</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Add/Remove Owners</h4>
                      <p>Modify wallet ownership through secure governance proposals</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Owner Invitations</h4>
                      <p>Send time-limited invitations (7 days) to new owners with accept/revoke options</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Duplicate Prevention</h4>
                      <p>Automatic protection against adding the same owner twice</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Owner Registry</h4>
                      <p>Track all wallets associated with each owner address</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Security Features</h3>
                <div className="security-grid">
                  <div className="security-card">
                    <div className="security-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Cooling Period</h4>
                    <p>4-hour security delay for sensitive operations</p>
                  </div>
                  <div className="security-card">
                    <div className="security-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="2" />
                        <path d="M7 11V7a5 5 0 0110 0v4" strokeWidth="2" />
                      </svg>
                    </div>
                    <h4>Transaction Timelock</h4>
                    <p>24-hour delay for large transactions (≥100B threshold)</p>
                  </div>
                  <div className="security-card">
                    <div className="security-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Emergency Pause</h4>
                    <p>Pause wallet operations instantly in emergency situations</p>
                  </div>
                  <div className="security-card">
                    <div className="security-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Daily Spending Limits</h4>
                    <p>Automatic 24-hour spending caps with real-time tracking</p>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Governance & Proposals</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Proposal System</h4>
                      <p>Create and vote on proposals for wallet modifications</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Voting Mechanism</h4>
                      <p>One vote per owner with automatic execution after threshold</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Multiple Proposal Types</h4>
                      <p>Add/remove owners, change threshold, increase daily limits</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Voting History</h4>
                      <p>Complete tracking of all proposal votes and status</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Transactions Module */}
          {activeModule === 'transactions' && (
            <div className="module-section">
              <div className="module-header">
                <h2>Multisig Transactions Module</h2>
                <p>Secure, efficient transaction processing with multi-party approval</p>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Transaction Submission</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Multi-Coin Support</h4>
                      <p>Submit transactions for any supported coin type</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Automatic Creator Confirmation</h4>
                      <p>Transaction creator automatically confirms upon submission</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Smart Timelock</h4>
                      <p>Large transactions automatically enter 24-hour timelock</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Status Tracking</h4>
                      <p>Track transactions: pending, executed, failed, cancelled, timelocked</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Approval Process</h3>
                <div className="approval-flow">
                  <div className="approval-step">
                    <div className="step-number">1</div>
                    <h4>Submit</h4>
                    <p>Owner submits transaction proposal</p>
                  </div>
                  <div className="approval-arrow">→</div>
                  <div className="approval-step">
                    <div className="step-number">2</div>
                    <h4>Confirm</h4>
                    <p>Owners confirm transaction</p>
                  </div>
                  <div className="approval-arrow">→</div>
                  <div className="approval-step">
                    <div className="step-number">3</div>
                    <h4>Threshold</h4>
                    <p>Required confirmations reached</p>
                  </div>
                  <div className="approval-arrow">→</div>
                  <div className="approval-step">
                    <div className="step-number">4</div>
                    <h4>Execute</h4>
                    <p>Transaction automatically executed</p>
                  </div>
                </div>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Confirmation Tracking</h4>
                      <p>Real-time count of confirmations per transaction</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Revoke Confirmation</h4>
                      <p>Owners can revoke their confirmation before execution</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Duplicate Prevention</h4>
                      <p>Same owner cannot confirm a transaction twice</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Transaction Execution</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Automatic Verification</h4>
                      <p>Balance, daily limits, and cooling period checks before execution</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Fee Integration</h4>
                      <p>Automatic fee calculation and collection based on wallet tier</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Status Updates</h4>
                      <p>Real-time status changes with execution timestamp recording</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Timelock Compliance</h4>
                      <p>Enforces 24-hour delay for large transactions</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Transaction Management</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Cancel Transactions</h4>
                      <p>Cancel pending transactions before execution</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Paginated History</h4>
                      <p>View complete transaction history with filtering and pagination</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Status Filtering</h4>
                      <p>Filter by pending, executed, timelocked, or failed transactions</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Balance Queries</h4>
                      <p>Check wallet balance for any supported coin type</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fee Management Module */}
          {activeModule === 'fees' && (
            <div className="module-section">
              <div className="module-header">
                <h2>Fee Management Module</h2>
                <p>Flexible, volume-based fee structure with custom discounts</p>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Fee Tier System</h3>
                <div className="tier-grid">
                  <div className="tier-card">
                    <div className="tier-badge">Standard</div>
                    <h4>Standard Tier</h4>
                    <p>Default tier for all wallets with competitive base fees</p>
                    <ul>
                      <li>Base fee</li>
                      <li>Volume-based percentages</li>
                      <li>Minimum & maximum caps</li>
                    </ul>
                  </div>
                  <div className="tier-card premium">
                    <div className="tier-badge">Premium</div>
                    <h4>Premium Tier</h4>
                    <p>Reduced fees for high-volume wallets</p>
                    <ul>
                      <li>Lower base fee</li>
                      <li>Reduced percentages</li>
                      <li>Priority support</li>
                    </ul>
                  </div>
                  <div className="tier-card enterprise">
                    <div className="tier-badge">Enterprise</div>
                    <h4>Enterprise Tier</h4>
                    <p>Custom fee structure for institutions</p>
                    <ul>
                      <li>Negotiable base fee</li>
                      <li>Custom discounts</li>
                      <li>Dedicated account manager</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Fee Configuration</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Create Custom Tiers</h4>
                      <p>Admin can create unlimited custom fee tiers with unique names</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Volume Thresholds</h4>
                      <p>Define multiple volume levels with decreasing fee percentages</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Fee Caps</h4>
                      <p>Set minimum and maximum fee limits per tier</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Active/Inactive Control</h4>
                      <p>Enable or disable tiers without deleting configuration</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Wallet Fee Assignment</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Custom Tier Assignment</h4>
                      <p>Assign specific fee tiers to individual wallets</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Discount Percentages</h4>
                      <p>Apply custom discount percentages on top of tier rates</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Assignment History</h4>
                      <p>Track when and how fee assignments were made</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Update Assignments</h4>
                      <p>Change wallet tier assignments anytime</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Fee Calculation</h3>
                <div className="calculation-example">
                  <div className="calc-formula">
                    <h4>Dynamic Fee Formula</h4>
                    <div className="formula-box">
                      <p className="formula">Fee = Base Fee + (Amount × Percentage) - Discount</p>
                      <p className="formula-note">Enforcing minimum and maximum caps</p>
                    </div>
                  </div>
                  <div className="calc-features">
                    <div className="calc-feature">
                      <span className="calc-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span>Volume-based percentage selection</span>
                    </div>
                    <div className="calc-feature">
                      <span className="calc-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span>Custom discount application</span>
                    </div>
                    <div className="calc-feature">
                      <span className="calc-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span>Min/max fee enforcement</span>
                    </div>
                    <div className="calc-feature">
                      <span className="calc-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span>Real-time calculation</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Fee Collection</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Designated Collector</h4>
                      <p>Set and change fee collector address</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Total Tracking</h4>
                      <p>Track total fees collected across all wallets</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Individual Records</h4>
                      <p>Record each fee collection with wallet and amount details</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Event Logging</h4>
                      <p>Complete audit trail of all fee collections</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recurring Transactions Module */}
          {activeModule === 'recurring' && (
            <div className="module-section">
              <div className="module-header">
                <h2>Recurring Transactions Module</h2>
                <p>Automate payments with subscriptions, schedules, and price conditions</p>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Subscription Creation</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Flexible Configuration</h4>
                      <p>Set recipient, amount, interval, and maximum payments</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Multi-Coin Support</h4>
                      <p>Create subscriptions for any supported coin type</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Description Field</h4>
                      <p>Add custom descriptions for easy identification</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Multi-Owner Approval</h4>
                      <p>Require threshold approvals before activation</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Subscription States</h3>
                <div className="states-grid">
                  <div className="state-card">
                    <div className="state-icon pending">⏳</div>
                    <h4>Pending</h4>
                    <p>Awaiting owner approvals</p>
                  </div>
                  <div className="state-card">
                    <div className="state-icon active">✓</div>
                    <h4>Active</h4>
                    <p>Ready for execution</p>
                  </div>
                  <div className="state-card">
                    <div className="state-icon paused">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Paused</h4>
                    <p>Temporarily stopped</p>
                  </div>
                  <div className="state-card">
                    <div className="state-icon cancelled">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Cancelled</h4>
                    <p>Permanently ended</p>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Payment Execution</h3>
                <div className="execution-options">
                  <div className="execution-card">
                    <div className="execution-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeWidth="2" />
                      </svg>
                    </div>
                    <h4>Manual Execution</h4>
                    <p>Any wallet owner can trigger payment when due</p>
                    <ul>
                      <li>Owner-initiated payments</li>
                      <li>On-demand execution</li>
                      <li>Full control</li>
                    </ul>
                  </div>
                  <div className="execution-card highlight">
                    <div className="execution-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Automated Execution (Coming Soon)</h4>
                    <p>System automatically executes payments on schedule</p>
                    <ul>
                      <li>Set-and-forget automation</li>
                      <li>Precise timing</li>
                      <li>Zero manual intervention</li>
                    </ul>
                  </div>
                </div>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Due Date Tracking</h4>
                      <p>Automatic calculation of next payment due date</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Payment Counter</h4>
                      <p>Track total payments made and maximum limit enforcement</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Balance Verification</h4>
                      <p>Automatic balance check before each payment execution</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Price Condition Features</h3>
                <div className="price-conditions">
                  <div className="condition-card">
                    <div className="condition-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Above Threshold</h4>
                    <p>Execute only when price exceeds minimum</p>
                  </div>
                  <div className="condition-card">
                    <div className="condition-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Below Threshold</h4>
                    <p>Execute only when price is under maximum</p>
                  </div>
                  <div className="condition-card">
                    <div className="condition-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Price Range</h4>
                    <p>Execute only within specific price range</p>
                  </div>
                  <div className="condition-card">
                    <div className="condition-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <h4>Price Tolerance</h4>
                    <p>Set acceptable price variance percentage</p>
                  </div>
                </div>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Price Feed Integration</h4>
                      <p>Real-time price data for accurate condition checking</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Skip Payments</h4>
                      <p>Automatically skip payments when conditions aren't met</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Condition Logging</h4>
                      <p>Event tracking for price condition evaluations</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Automation Features</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Register Automation (Coming Soon)</h4>
                      <p>Enable automated execution for any subscription</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Unregister Anytime</h4>
                      <p>Disable automation and return to manual execution</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Execution Tracking</h4>
                      <p>Separate tracking for automated vs manual executions</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Automation ID</h4>
                      <p>Unique identifier for each automated subscription</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="feature-category">
                <h3 className="category-title">Subscription Management</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Pause/Unpause</h4>
                      <p>Temporarily stop and resume subscriptions</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Cancel Permanently</h4>
                      <p>End subscriptions with single action</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Update Details</h4>
                      <p>Modify amount, interval, or recipient</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-item-icon">✓</div>
                    <div className="feature-item-content">
                      <h4>Execution History</h4>
                      <p>View complete history of all executions with timestamps</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Technical Specifications */}
      <section className="tech-specs">
        <div className="container">
          <h2>Technical Specifications</h2>
          <div className="specs-grid">
            <div className="spec-card">
              <h3>Security Timeframes</h3>
              <ul>
                <li><strong>Cooling Period:</strong> 4 hours (14,400s)</li>
                <li><strong>Transaction Timelock:</strong> 24 hours (86,400s)</li>
                <li><strong>Invitation Expiry:</strong> 7 days (604,800s)</li>
                <li><strong>Daily Reset:</strong> 24 hours (86,400s)</li>
              </ul>
            </div>
            <div className="spec-card">
              <h3>Transaction Limits</h3>
              <ul>
                <li><strong>Large Transaction:</strong> ≥100,000,000,000</li>
                <li><strong>Daily Spending:</strong> Configurable per wallet</li>
                <li><strong>Max History Records:</strong> 1,000 entries</li>
                <li><strong>Minimum Owners:</strong> Enforced per wallet</li>
              </ul>
            </div>
            <div className="spec-card">
              <h3>Coin Support</h3>
              <ul>
                <li><strong>Primary:</strong> SupraCoin native support</li>
                <li><strong>Multi-Coin:</strong> Generic coin type support</li>
                <li><strong>Balance Queries:</strong> Per coin type</li>
                <li><strong>Fee Calculation:</strong> Per coin type</li>
              </ul>
            </div>
            <div className="spec-card">
              <h3>Event System</h3>
              <ul>
                <li><strong>Comprehensive Logging:</strong> All operations</li>
                <li><strong>Timestamp Tracking:</strong> Every event</li>
                <li><strong>Actor Tracking:</strong> Address in events</li>
                <li><strong>Audit Trail:</strong> Complete history</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FeaturesPage;