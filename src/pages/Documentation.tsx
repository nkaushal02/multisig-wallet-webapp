import { useEffect, useState } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import '../styles/documentation.css';

export default function Documentation() {
    useEffect(() => {
        const interval = setInterval(() => {
            if ((window as any).refreshSelectedWallet) {
                (window as any).refreshSelectedWallet();
            }
        }, 30000); // 30 seconds
        return () => clearInterval(interval);
    }, []);

    const [activeSection, setActiveSection] = useState<string>('getting-started');

    const scrollToSection = (sectionId: string) => {
        setActiveSection(sectionId);
        const element = document.getElementById(sectionId);
        if (element) {
            const offset = 100;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    return (
        <div className="documentation-page">
            {/* @ts-ignore */}
            <Header currentPage="documentation" />

            {/* Documentation Hero */}
            <section className="docs-hero">
                <div className="container">
                    <div className="docs-hero-content">
                        <p className="docs-hero-label">Complete Documentation</p>
                        <h1 className="docs-hero-title">
                            Everything you need to master<br />
                            <span className="highlight">Ribbit Vault</span>
                        </h1>
                        <p className="docs-hero-subtitle">
                            Comprehensive guides, flows, and API reference for building secure multisig wallets
                        </p>
                    </div>
                </div>
            </section>

            {/* Documentation Content */}
            <section className="docs-content">
                <div className="container">
                    <div className="docs-layout">
                        {/* Sidebar Navigation */}
                        <aside className="docs-sidebar">
                            <div className="sidebar-sticky">
                                <h3>Contents</h3>
                                <nav className="sidebar-nav">
                                    <a href="#getting-started" onClick={(e) => { e.preventDefault(); scrollToSection('getting-started'); }} className={activeSection === 'getting-started' ? 'active' : ''}>
                                        Getting Started
                                    </a>
                                    <a href="#wallet-flows" onClick={(e) => { e.preventDefault(); scrollToSection('wallet-flows'); }} className={activeSection === 'wallet-flows' ? 'active' : ''}>
                                        Wallet Management
                                    </a>
                                    <a href="#transaction-flows" onClick={(e) => { e.preventDefault(); scrollToSection('transaction-flows'); }} className={activeSection === 'transaction-flows' ? 'active' : ''}>
                                        Transactions
                                    </a>
                                    <a href="#fee-management" onClick={(e) => { e.preventDefault(); scrollToSection('fee-management'); }} className={activeSection === 'fee-management' ? 'active' : ''}>
                                        Fee Management
                                    </a>
                                    <a href="#recurring-payments" onClick={(e) => { e.preventDefault(); scrollToSection('recurring-payments'); }} className={activeSection === 'recurring-payments' ? 'active' : ''}>
                                        Recurring Payments
                                    </a>
                                    <a href="#governance" onClick={(e) => { e.preventDefault(); scrollToSection('governance'); }} className={activeSection === 'governance' ? 'active' : ''}>
                                        Governance
                                    </a>
                                    <a href="#security" onClick={(e) => { e.preventDefault(); scrollToSection('security'); }} className={activeSection === 'security' ? 'active' : ''}>
                                        Security Features
                                    </a>
                                    <a href="#api-reference" onClick={(e) => { e.preventDefault(); scrollToSection('api-reference'); }} className={activeSection === 'api-reference' ? 'active' : ''}>
                                        Support & Help
                                    </a>
                                    <a href="#best-practices" onClick={(e) => { e.preventDefault(); scrollToSection('best-practices'); }} className={activeSection === 'best-practices' ? 'active' : ''}>
                                        Best Practices
                                    </a>
                                </nav>
                            </div>
                        </aside>

                        {/* Main Content */}
                        <main className="docs-main">
                            {/* Getting Started */}
                            <section id="getting-started" className="doc-section">
                                <h2>Getting Started</h2>
                                <p className="section-intro">Create your first multisig wallet in minutes. Follow this step-by-step guide to get up and running.</p>

                                <div className="info-box">
                                    <div className="info-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                    <div className="info-content">
                                        <h4>What is a Multisig Wallet?</h4>
                                        <p>A multisig (multi-signature) wallet requires multiple owners to approve transactions before execution. This adds an extra layer of security and enables collaborative fund management.</p>
                                    </div>
                                </div>

                                <h3>Quick Start</h3>
                                <div className="steps-flow">
                                    <div className="step-card">
                                        <div className="step-number">1</div>
                                        <h4>Prepare Details</h4>
                                        <ul>
                                            <li>Choose wallet owners (minimum 1 address)</li>
                                            <li>Set approval threshold (e.g., 2 of 3)</li>
                                            <li>Define daily spending limit</li>
                                            <li>Prepare creation fee (if enabled)</li>
                                        </ul>
                                    </div>

                                    <div className="step-card">
                                        <div className="step-number">2</div>
                                        <h4>Initialize Wallet</h4>
                                        <ul>
                                            <li>Provide list of owner addresses</li>
                                            <li>Set approval threshold (e.g., 2 of 3)</li>
                                            <li>Define daily spending limit</li>
                                            <li>System assigns unique wallet ID</li>
                                        </ul>
                                    </div>

                                    <div className="step-card">
                                        <div className="step-number">3</div>
                                        <h4>Accept Invitations</h4>
                                        <ul>
                                            <li>Each owner receives invitation</li>
                                            <li>Valid for 7 days</li>
                                            <li>All owners must accept</li>
                                            <li>Wallet becomes "ready"</li>
                                        </ul>
                                    </div>

                                    <div className="step-card">
                                        <div className="step-number">4</div>
                                        <h4>Start Using</h4>
                                        <ul>
                                            <li>Deposit funds</li>
                                            <li>Submit transactions</li>
                                            <li>Create subscriptions</li>
                                            <li>Manage settings</li>
                                        </ul>
                                    </div>
                                </div>

                                <div className="warning-box">
                                    <div className="warning-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                    <div className="warning-content">
                                        <h4>Important</h4>
                                        <p>All owners must accept invitations within 7 days. After expiry, you'll need to resend invitations.</p>
                                    </div>
                                </div>
                            </section>

                            {/* Wallet Management Flows */}
                            <section id="wallet-flows" className="doc-section">
                                <h2>Wallet Management</h2>
                                <p className="section-intro">Learn how to manage wallet owners, thresholds, and daily limits through governance proposals.</p>

                                <h3>Adding a New Owner</h3>
                                <div className="flow-diagram">
                                    <div className="flow-step">
                                        <div className="flow-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h4>Create Proposal</h4>
                                        <p>Any owner creates ADD_OWNER proposal</p>
                                    </div>
                                    <div className="flow-arrow">→</div>
                                    <div className="flow-step">
                                        <div className="flow-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h4>Vote</h4>
                                        <p>Owners vote until threshold reached</p>
                                    </div>
                                    <div className="flow-arrow">→</div>
                                    <div className="flow-step">
                                        <div className="flow-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h4>Execute</h4>
                                        <p>Proposal executed, invitation sent</p>
                                    </div>
                                    <div className="flow-arrow">→</div>
                                    <div className="flow-step">
                                        <div className="flow-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeWidth="2" /></svg></div>
                                        <h4>Accept</h4>
                                        <p>New owner accepts within 7 days</p>
                                    </div>
                                </div>

                                <h3>Removing an Owner</h3>
                                <div className="info-box">
                                    <div className="info-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                    <div className="info-content">
                                        <p><strong>Note:</strong> Cannot remove the last owner. Wallet must have at least one owner.</p>
                                    </div>
                                </div>

                                <h3>Changing Approval Threshold</h3>
                                <p>Increase or decrease the number of required approvals through governance.</p>
                                <div className="feature-list">
                                    <div className="feature-item-doc">
                                        <span className="check">✓</span>
                                        <span>New threshold must be ≤ current owner count</span>
                                    </div>
                                    <div className="feature-item-doc">
                                        <span className="check">✓</span>
                                        <span>Requires governance proposal and votes</span>
                                    </div>
                                    <div className="feature-item-doc">
                                        <span className="check">✓</span>
                                        <span>Applies immediately after execution</span>
                                    </div>
                                </div>

                                <h3>Emergency Pause/Unpause</h3>
                                <div className="warning-box">
                                    <div className="warning-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                    <div className="warning-content">
                                        <h4>Emergency Action</h4>
                                        <p>Any single owner can pause the wallet immediately without voting. Use when security is compromised.</p>
                                    </div>
                                </div>

                                <div className="two-column">
                                    <div className="column">
                                        <h4>During Pause</h4>
                                        <div className="status-list">
                                            <div className="status-item disabled">✗ Cannot submit transactions</div>
                                            <div className="status-item disabled">✗ Cannot execute transactions</div>
                                            <div className="status-item disabled">✗ No recurring payments</div>
                                            <div className="status-item enabled">✓ Governance still works</div>
                                        </div>
                                    </div>
                                    <div className="column">
                                        <h4>After Unpause</h4>
                                        <div className="status-list">
                                            <div className="status-item enabled">✓ All operations resume</div>
                                            <div className="status-item enabled">✓ Pending transactions available</div>
                                            <div className="status-item enabled">✓ Subscriptions continue</div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Transaction Flows */}
                            <section id="transaction-flows" className="doc-section">
                                <h2>Transaction Flows</h2>
                                <p className="section-intro">Submit, approve, and execute transactions with multi-signature security.</p>

                                <h3>Standard Transaction Flow</h3>
                                <div className="timeline">
                                    <div className="timeline-item">
                                        <div className="timeline-marker">1</div>
                                        <div className="timeline-content">
                                            <h4>Submit Transaction</h4>
                                            <p>Owner submits transaction proposal with destination address, amount, and optional notes</p>
                                            <span className="timeline-badge">Status: PENDING</span>
                                        </div>
                                    </div>

                                    <div className="timeline-item">
                                        <div className="timeline-marker">2</div>
                                        <div className="timeline-content">
                                            <h4>Collect Confirmations</h4>
                                            <p>Other owners review and confirm the transaction through the wallet interface</p>
                                            <span className="timeline-badge">Confirmations: 2/3</span>
                                        </div>
                                    </div>

                                    <div className="timeline-item">
                                        <div className="timeline-marker">3</div>
                                        <div className="timeline-content">
                                            <h4>Execute Transaction</h4>
                                            <p>Once threshold reached, any owner can execute the transaction</p>
                                            <span className="timeline-badge success">Status: EXECUTED</span>
                                        </div>
                                    </div>
                                </div>

                                <h3>Large Transaction Timelock</h3>
                                <div className="info-box highlight">
                                    <div className="info-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                    <div className="info-content">
                                        <h4>Automatic 24-Hour Delay</h4>
                                        <p>Transactions ≥ 100,000,000,000 are automatically timelocked for 24 hours. This provides extra security for large amounts.</p>
                                    </div>
                                </div>

                                <div className="comparison-table">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Feature</th>
                                                <th>Standard Transaction</th>
                                                <th>Timelocked Transaction</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>Submission</td>
                                                <td>Immediate</td>
                                                <td>Immediate</td>
                                            </tr>
                                            <tr>
                                                <td>Confirmations</td>
                                                <td>Anytime</td>
                                                <td>During 24hr wait</td>
                                            </tr>
                                            <tr>
                                                <td>Execution</td>
                                                <td>After threshold</td>
                                                <td>After 24hrs + threshold</td>
                                            </tr>
                                            <tr>
                                                <td>Status</td>
                                                <td>PENDING</td>
                                                <td>TIMELOCKED → PENDING</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                <h3>Transaction Management</h3>
                                <div className="action-cards">
                                    <div className="action-card">
                                        <h4>Revoke Confirmation</h4>
                                        <p>Before execution, you can remove your approval if you change your mind or notice an error. Your confirmation will be removed and the count will decrease.</p>
                                    </div>
                                    <div className="action-card">
                                        <h4>Cancel Transaction</h4>
                                        <p>The transaction creator can cancel any pending transaction. Once cancelled, it cannot be re-activated and a new transaction must be submitted.</p>
                                    </div>
                                </div>

                                <h3>View Transaction History</h3>
                                <div className="feature-list">
                                    <div className="feature-item-doc">
                                        <span className="check">✓</span>
                                        <span>View complete transaction details including amount, recipient, and all confirmations</span>
                                    </div>
                                    <div className="feature-item-doc">
                                        <span className="check">✓</span>
                                        <span>See list of all pending transactions awaiting approval</span>
                                    </div>
                                    <div className="feature-item-doc">
                                        <span className="check">✓</span>
                                        <span>Check if a transaction is ready to execute</span>
                                    </div>
                                    <div className="feature-item-doc">
                                        <span className="check">✓</span>
                                        <span>View current confirmation count and who has approved</span>
                                    </div>
                                    <div className="feature-item-doc">
                                        <span className="check">✓</span>
                                        <span>Filter transactions by status (pending, executed, cancelled)</span>
                                    </div>
                                </div>
                            </section>

                            {/* Fee Management */}
                            <section id="fee-management" className="doc-section">
                                <h2>Fee Management</h2>
                                <p className="section-intro">Understanding the flexible fee structure with volume-based pricing and custom discounts.</p>

                                <h3>Fee Structure</h3>
                                <div className="formula-box">
                                    <h4>Fee Calculation Formula</h4>
                                    <div className="formula">
                                        Fee = Base Fee + (Amount × Percentage)
                                    </div>
                                    <div className="formula-note">
                                        Final fee is clamped between minimum and maximum limits, with optional discounts applied.
                                    </div>
                                </div>

                                <h3>Fee Tiers</h3>
                                <div className="tier-comparison">
                                    <div className="tier-box standard">
                                        <div className="tier-header">
                                            <h4>Standard</h4>
                                            <span className="tier-badge">Default</span>
                                        </div>
                                        <div className="tier-features">
                                            <div className="tier-feature">Base Fee: 1,000,000</div>
                                            <div className="tier-feature">Volume %: 0.5%</div>
                                            <div className="tier-feature">Min Fee: 500,000</div>
                                            <div className="tier-feature">Max Fee: 10,000,000</div>
                                        </div>
                                    </div>

                                    <div className="tier-box premium">
                                        <div className="tier-header">
                                            <h4>Premium</h4>
                                            <span className="tier-badge">High Volume</span>
                                        </div>
                                        <div className="tier-features">
                                            <div className="tier-feature">Base Fee: 500,000</div>
                                            <div className="tier-feature">Volume %: 0.2%</div>
                                            <div className="tier-feature">Min Fee: 300,000</div>
                                            <div className="tier-feature">Max Fee: 5,000,000</div>
                                        </div>
                                    </div>

                                    <div className="tier-box enterprise">
                                        <div className="tier-header">
                                            <h4>Enterprise</h4>
                                            <span className="tier-badge">Custom</span>
                                        </div>
                                        <div className="tier-features">
                                            <div className="tier-feature">Custom Base Fee</div>
                                            <div className="tier-feature">Negotiable %</div>
                                            <div className="tier-feature">Custom Limits</div>
                                            <div className="tier-feature">Volume Discounts</div>
                                        </div>
                                    </div>
                                </div>

                                <h3>Volume Thresholds</h3>
                                <p>Fee percentage decreases as transaction volume increases:</p>
                                <div className="threshold-list">
                                    <div className="threshold-item">
                                        <span className="threshold-range">0 - 10M</span>
                                        <span className="threshold-fee">0.5%</span>
                                    </div>
                                    <div className="threshold-item">
                                        <span className="threshold-range">10M - 50M</span>
                                        <span className="threshold-fee">0.4%</span>
                                    </div>
                                    <div className="threshold-item">
                                        <span className="threshold-range">50M - 100M</span>
                                        <span className="threshold-fee">0.3%</span>
                                    </div>
                                    <div className="threshold-item">
                                        <span className="threshold-range">100M+</span>
                                        <span className="threshold-fee">0.2%</span>
                                    </div>
                                </div>

                                <h3>Fee Examples</h3>
                                <div className="example-box">
                                    <h4>Example 1: Small Transaction</h4>
                                    <div className="calculation">
                                        <div className="calc-line">
                                            <span>Transaction Amount:</span>
                                            <span>5,000,000</span>
                                        </div>
                                        <div className="calc-line">
                                            <span>Base Fee:</span>
                                            <span>1,000,000</span>
                                        </div>
                                        <div className="calc-line">
                                            <span>Percentage (0.5%):</span>
                                            <span>25,000</span>
                                        </div>
                                        <div className="calc-line total">
                                            <span>Total Fee:</span>
                                            <span>1,025,000</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="example-box">
                                    <h4>Example 2: Large Transaction with Discount</h4>
                                    <div className="calculation">
                                        <div className="calc-line">
                                            <span>Transaction Amount:</span>
                                            <span>150,000,000</span>
                                        </div>
                                        <div className="calc-line">
                                            <span>Base Fee:</span>
                                            <span>500,000</span>
                                        </div>
                                        <div className="calc-line">
                                            <span>Percentage (0.2%):</span>
                                            <span>300,000</span>
                                        </div>
                                        <div className="calc-line">
                                            <span>Subtotal:</span>
                                            <span>800,000</span>
                                        </div>
                                        <div className="calc-line">
                                            <span>Discount (10%):</span>
                                            <span>-80,000</span>
                                        </div>
                                        <div className="calc-line total">
                                            <span>Total Fee:</span>
                                            <span>720,000</span>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Recurring Payments */}
                            <section id="recurring-payments" className="doc-section">
                                <h2>Recurring Payments</h2>
                                <p className="section-intro">Automate subscription payments with price conditions and scheduling.</p>

                                <h3>Creating a Subscription</h3>
                                <div className="config-grid">
                                    <div className="config-item">
                                        <h4>Basic Settings</h4>
                                        <ul>
                                            <li>Recipient address</li>
                                            <li>Payment amount</li>
                                            <li>Interval (seconds)</li>
                                            <li>Max payments</li>
                                            <li>Description</li>
                                        </ul>
                                    </div>
                                    <div className="config-item">
                                        <h4>Advanced Options</h4>
                                        <ul>
                                            <li>Price conditions</li>
                                            <li>Price thresholds</li>
                                            <li>Tolerance %</li>
                                            <li>Enable automation</li>
                                        </ul>
                                    </div>
                                </div>

                                <h3>Subscription Lifecycle</h3>
                                <div className="lifecycle-diagram">
                                    <div className="lifecycle-step">
                                        <div className="lifecycle-badge pending">PENDING</div>
                                        <p>Awaiting owner approvals</p>
                                    </div>
                                    <div className="lifecycle-arrow">↓</div>
                                    <div className="lifecycle-step">
                                        <div className="lifecycle-badge active">ACTIVE</div>
                                        <p>Ready for execution</p>
                                    </div>
                                    <div className="lifecycle-arrow">↓</div>
                                    <div className="lifecycle-step">
                                        <div className="lifecycle-badge executing">EXECUTING</div>
                                        <p>Payments being made</p>
                                    </div>
                                    <div className="lifecycle-arrow">↓</div>
                                    <div className="lifecycle-step">
                                        <div className="lifecycle-badge completed">COMPLETED</div>
                                        <p>Max payments reached</p>
                                    </div>
                                </div>

                                <div className="side-paths">
                                    <div className="side-path">
                                        <span className="path-from">ACTIVE</span>
                                        <span className="path-arrow">→</span>
                                        <span className="path-to paused">PAUSED</span>
                                        <span className="path-label">Temporarily stop</span>
                                    </div>
                                    <div className="side-path">
                                        <span className="path-from">ANY</span>
                                        <span className="path-arrow">→</span>
                                        <span className="path-to cancelled">CANCELLED</span>
                                        <span className="path-label">Permanently end</span>
                                    </div>
                                </div>

                                <h3>Price Conditions</h3>
                                <div className="condition-types">
                                    <div className="condition-card">
                                        <div className="condition-icon">📈</div>
                                        <h4>Above Threshold</h4>
                                        <p>Execute only when price exceeds minimum (e.g., pay only if token price is above $100)</p>
                                    </div>
                                    <div className="condition-card">
                                        <div className="condition-icon">📉</div>
                                        <h4>Below Threshold</h4>
                                        <p>Execute only when price is under maximum (e.g., pay only if token price is below $50)</p>
                                    </div>
                                    <div className="condition-card">
                                        <div className="condition-icon">📊</div>
                                        <h4>Price Range</h4>
                                        <p>Execute only within specific range (e.g., pay only if price is between $45-$55)</p>
                                    </div>
                                </div>

                                <div className="info-box">
                                    <div className="info-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                    <div className="info-content">
                                        <h4>Price Tolerance</h4>
                                        <p>Set a tolerance percentage to prevent execution failures due to minor price fluctuations. For example, with a $100 threshold and 5% tolerance, payments execute if price ≥ $95.</p>
                                    </div>
                                </div>

                                <h3>Execution Types</h3>
                                <div className="two-column">
                                    <div className="execution-type">
                                        <div className="execution-header">
                                            <div className="execution-icon">👤</div>
                                            <h4>Manual Execution</h4>
                                        </div>
                                        <p>Any wallet owner can trigger payment when due</p>
                                        <div className="feature-list">
                                            <div className="feature-item-doc">
                                                <span className="check">✓</span>
                                                <span>Owner-initiated</span>
                                            </div>
                                            <div className="feature-item-doc">
                                                <span className="check">✓</span>
                                                <span>On-demand</span>
                                            </div>
                                            <div className="feature-item-doc">
                                                <span className="check">✓</span>
                                                <span>Full control</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="execution-type highlight">
                                        <div className="execution-header">
                                            <div className="execution-icon">🤖</div>
                                            <h4>Automated Execution(Coming Soon)</h4>
                                        </div>
                                        <p>System automatically executes on schedule</p>
                                        <div className="feature-list">
                                            <div className="feature-item-doc">
                                                <span className="check">✓</span>
                                                <span>Set-and-forget</span>
                                            </div>
                                            <div className="feature-item-doc">
                                                <span className="check">✓</span>
                                                <span>Precise timing</span>
                                            </div>
                                            <div className="feature-item-doc">
                                                <span className="check">✓</span>
                                                <span>Zero intervention</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Governance */}
                            <section id="governance" className="doc-section">
                                <h2>Governance & Proposals</h2>
                                <p className="section-intro">Democratic decision-making through proposals and voting.</p>

                                <h3>Proposal Types</h3>
                                <div className="proposal-types">
                                    <div className="proposal-card">
                                        <h4>Add Owner</h4>
                                        <p>Propose new wallet owner</p>
                                        <span className="proposal-badge">Type: ADD_OWNER</span>
                                    </div>
                                    <div className="proposal-card">
                                        <h4>Remove Owner</h4>
                                        <p>Propose owner removal</p>
                                        <span className="proposal-badge">Type: REMOVE_OWNER</span>
                                    </div>
                                    <div className="proposal-card">
                                        <h4>Change Threshold</h4>
                                        <p>Adjust approval requirements</p>
                                        <span className="proposal-badge">Type: CHANGE_THRESHOLD</span>
                                    </div>
                                    <div className="proposal-card">
                                        <h4>Increase Limit</h4>
                                        <p>Raise daily spending cap</p>
                                        <span className="proposal-badge">Type: INCREASE_LIMIT</span>
                                    </div>
                                </div>

                                <h3>Voting Process</h3>
                                <div className="voting-flow">
                                    <div className="voting-stage">
                                        <div className="stage-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h4>Create</h4>
                                        <p>Any owner creates proposal</p>
                                    </div>
                                    <span className="flow-connector">→</span>
                                    <div className="voting-stage">
                                        <div className="stage-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h4>Vote</h4>
                                        <p>Each owner votes once</p>
                                    </div>
                                    <span className="flow-connector">→</span>
                                    <div className="voting-stage">
                                        <div className="stage-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h4>Threshold</h4>
                                        <p>Votes ≥ required amount</p>
                                    </div>
                                    <span className="flow-connector">→</span>
                                    <div className="voting-stage">
                                        <div className="stage-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h4>Execute</h4>
                                        <p>Changes applied</p>
                                    </div>
                                </div>

                                <div className="voting-rules">
                                    <h4>Voting Rules</h4>
                                    <div className="rule-list">
                                        <div className="rule-item">
                                            <span className="rule-icon">✓</span>
                                            <span>Each owner votes once per proposal</span>
                                        </div>
                                        <div className="rule-item">
                                            <span className="rule-icon">✓</span>
                                            <span>Creator automatically votes yes</span>
                                        </div>
                                        <div className="rule-item">
                                            <span className="rule-icon">✓</span>
                                            <span>Cannot revoke vote after casting</span>
                                        </div>
                                        <div className="rule-item">
                                            <span className="rule-icon">✓</span>
                                            <span>No time limit on voting</span>
                                        </div>
                                        <div className="rule-item">
                                            <span className="rule-icon">✓</span>
                                            <span>Any owner can execute after threshold</span>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Security */}
                            <section id="security" className="doc-section">
                                <h2>Security Features</h2>
                                <p className="section-intro">Multiple layers of security protect your funds.</p>

                                <div className="security-features">
                                    <div className="security-feature">
                                        <div className="security-feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="2" /><path d="M7 11V7a5 5 0 0110 0v4" strokeWidth="2" /></svg></div>
                                        <div className="security-feature-content">
                                            <h4>Multi-Signature Approval</h4>
                                            <p>Configurable threshold prevents single-point-of-failure. Example: 3-of-5 wallet means 3 owners must approve any transaction.</p>
                                        </div>
                                    </div>

                                    <div className="security-feature">
                                        <div className="security-feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <div className="security-feature-content">
                                            <h4>Daily Spending Limits</h4>
                                            <p>Automatic 24-hour spending caps with real-time tracking. Limits reset daily and require governance to increase.</p>
                                        </div>
                                    </div>

                                    <div className="security-feature">
                                        <div className="security-feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <div className="security-feature-content">
                                            <h4>Large Transaction Timelock</h4>
                                            <p>Transactions ≥ 100B automatically delayed 24 hours. Provides time to detect and prevent unauthorized transfers.</p>
                                        </div>
                                    </div>

                                    <div className="security-feature">
                                        <div className="security-feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <div className="security-feature-content">
                                            <h4>Cooling Period</h4>
                                            <p>4-hour delay after limit increases prevents exploitation of rushed decisions.</p>
                                        </div>
                                    </div>

                                    <div className="security-feature">
                                        <div className="security-feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <div className="security-feature-content">
                                            <h4>Emergency Pause</h4>
                                            <p>Any single owner can instantly freeze wallet operations. No voting required for emergency situations.</p>
                                        </div>
                                    </div>

                                    <div className="security-feature">
                                        <div className="security-feature-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <div className="security-feature-content">
                                            <h4>Invitation Expiry</h4>
                                            <p>New owner invitations expire in 7 days, preventing unauthorized future access from stale invitations.</p>
                                        </div>
                                    </div>
                                </div>

                                <h3>Security Timeline</h3>
                                <div className="security-timeline">
                                    <div className="security-period">
                                        <div className="period-duration">4 hours</div>
                                        <div className="period-label">Cooling Period</div>
                                        <div className="period-desc">After limit increases</div>
                                    </div>
                                    <div className="security-period">
                                        <div className="period-duration">24 hours</div>
                                        <div className="period-label">Transaction Timelock</div>
                                        <div className="period-desc">For large amounts</div>
                                    </div>
                                    <div className="security-period">
                                        <div className="period-duration">24 hours</div>
                                        <div className="period-label">Daily Limit Reset</div>
                                        <div className="period-desc">Automatic spending reset</div>
                                    </div>
                                    <div className="security-period">
                                        <div className="period-duration">7 days</div>
                                        <div className="period-label">Invitation Expiry</div>
                                        <div className="period-desc">New owner acceptance</div>
                                    </div>
                                </div>

                                <div className="warning-box">
                                    <div className="warning-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                    <div className="warning-content">
                                        <h4>Best Practices</h4>
                                        <ul>
                                            <li>Use hardware wallets for all owner keys</li>
                                            <li>Store keys in separate, secure locations</li>
                                            <li>Never share private keys with anyone</li>
                                            <li>Regularly review transaction history</li>
                                            <li>Test emergency pause procedures</li>
                                        </ul>
                                    </div>
                                </div>
                            </section>

                            {/* Best Practices */}
                            <section id="best-practices" className="doc-section">
                                <h2>Best Practices</h2>
                                <p className="section-intro">Follow these guidelines for optimal security and operations.</p>

                                <div className="practice-category">
                                    <h3>Wallet Setup</h3>
                                    <div className="practice-grid">
                                        <div className="practice-card">
                                            <div className="practice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                            <h4>Choose Appropriate Threshold</h4>
                                            <p>Set threshold to 60-70% of owners. This ensures operations continue if some owners are unavailable.</p>
                                            <div className="practice-example">
                                                <strong>Example:</strong> For 5 owners, use 3-of-5 (60%) instead of 5-of-5 (100%)
                                            </div>
                                        </div>

                                        <div className="practice-card">
                                            <div className="practice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                            <h4>Set Realistic Daily Limits</h4>
                                            <p>Analyze typical spending and set limit 20-30% above normal operations.</p>
                                        </div>

                                        <div className="practice-card">
                                            <div className="practice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                            <h4>Select Trustworthy Owners</h4>
                                            <p>Know all owners personally, verify addresses carefully, and use diverse individuals.</p>
                                        </div>

                                        <div className="practice-card">
                                            <div className="practice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                            <h4>Secure Owner Keys</h4>
                                            <p>Use hardware wallets, store keys separately, never share private keys.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="practice-category">
                                    <h3>Transaction Management</h3>
                                    <div className="checklist">
                                        <div className="checklist-item">
                                            <input type="checkbox" id="check1" />
                                            <label htmlFor="check1">Review recipient address before approving</label>
                                        </div>
                                        <div className="checklist-item">
                                            <input type="checkbox" id="check2" />
                                            <label htmlFor="check2">Verify transaction amount is correct</label>
                                        </div>
                                        <div className="checklist-item">
                                            <input type="checkbox" id="check3" />
                                            <label htmlFor="check3">Respond to approval requests promptly</label>
                                        </div>
                                        <div className="checklist-item">
                                            <input type="checkbox" id="check4" />
                                            <label htmlFor="check4">Use transaction data field for context</label>
                                        </div>
                                        <div className="checklist-item">
                                            <input type="checkbox" id="check5" />
                                            <label htmlFor="check5">Monitor transaction history weekly</label>
                                        </div>
                                    </div>
                                </div>

                                <div className="practice-category">
                                    <h3>Security Practices</h3>
                                    <div className="practice-grid">
                                        <div className="practice-card highlight">
                                            <div className="practice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="2" /><path d="M7 11V7a5 5 0 0110 0v4" strokeWidth="2" /></svg></div>
                                            <h4>Regular Security Audits</h4>
                                            <ul>
                                                <li><strong>Monthly:</strong> Review all transactions</li>
                                                <li><strong>Quarterly:</strong> Verify all owners active</li>
                                                <li><strong>Annually:</strong> Full security review</li>
                                            </ul>
                                        </div>

                                        <div className="practice-card highlight">
                                            <div className="practice-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                            <h4>Emergency Procedures</h4>
                                            <ul>
                                                <li>Document pause process</li>
                                                <li>All owners know how to pause</li>
                                                <li>Have communication plan</li>
                                                <li>Test procedures periodically</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div className="dont-section">
                                    <h3>Common Pitfalls to Avoid</h3>
                                    <div className="dont-list">
                                        <div className="dont-item">
                                            <span className="dont-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                                            <div className="dont-content">
                                                <h4>Setting threshold = owner count</h4>
                                                <p>If one owner unavailable, wallet becomes locked. Always allow for some owner absence.</p>
                                            </div>
                                        </div>
                                        <div className="dont-item">
                                            <span className="dont-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                                            <div className="dont-content">
                                                <h4>Ignoring daily limits</h4>
                                                <p>Plan large transactions ahead and increase limit proactively. Remember 4-hour cooling period.</p>
                                            </div>
                                        </div>
                                        <div className="dont-item">
                                            <span className="dont-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                                            <div className="dont-content">
                                                <h4>Poor communication</h4>
                                                <p>Discuss major actions before submission. Keep all owners informed of pending items.</p>
                                            </div>
                                        </div>
                                        <div className="dont-item">
                                            <span className="dont-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                                            <div className="dont-content">
                                                <h4>Weak key management</h4>
                                                <p>Never use hot wallets for all owners. Avoid shared or reused keys. No cloud storage of keys.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>
                            {/* Support & Help */}
                            <section id="api-reference" className="doc-section">
                                <h2>Support & Help</h2>
                                <p className="section-intro">Need assistance? We're here to help you get the most out of Ribbit Vault.</p>

                                <div className="support-grid">
                                    <div className="support-card">
                                        <div className="support-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h3>Live Chat Support</h3>
                                        <p>Get instant help from our support team. Available 24/7 to answer your questions.</p>
                                        <button className="btn-link">Start Chat</button>
                                    </div>

                                    <div className="support-card">
                                        <div className="support-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h3>Email Support</h3>
                                        <p>Send us detailed questions and we'll respond within 24 hours.</p>
                                        <button className="btn-link">Send Email</button>
                                    </div>

                                    <div className="support-card">
                                        <div className="support-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h3>Video Tutorials</h3>
                                        <p>Watch step-by-step video guides for all major features.</p>
                                        <button className="btn-link">Watch Videos</button>
                                    </div>

                                    <div className="support-card">
                                        <div className="support-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                                        <h3>Community Forum</h3>
                                        <p>Join our community to ask questions and share experiences.</p>
                                        <button className="btn-link">Join Forum</button>
                                    </div>
                                </div>

                                <h3>Common Questions</h3>
                                <div className="faq-list">
                                    <div className="faq-item">
                                        <h4>How long does wallet creation take?</h4>
                                        <p>Wallet creation is instant. However, all owners must accept their invitations within 7 days for the wallet to become active.</p>
                                    </div>
                                    <div className="faq-item">
                                        <h4>Can I change the approval threshold later?</h4>
                                        <p>Yes! You can create a governance proposal to change the threshold. All owners vote, and if approved, the new threshold takes effect immediately.</p>
                                    </div>
                                    <div className="faq-item">
                                        <h4>What happens if I lose access to my wallet?</h4>
                                        <p>As long as other owners have access and the threshold can still be met, the wallet remains operational. This is why we recommend not setting threshold equal to total owners.</p>
                                    </div>
                                    <div className="faq-item">
                                        <h4>Are there any transaction limits?</h4>
                                        <p>Each wallet has a configurable daily spending limit. Large transactions (≥100B) automatically have a 24-hour timelock for extra security. You can increase daily limits through governance proposals.</p>
                                    </div>
                                    <div className="faq-item">
                                        <h4>How do fees work?</h4>
                                        <p>Fees are calculated based on your wallet's tier assignment and transaction volume. Higher volume transactions get lower percentage fees. Contact support for custom enterprise pricing.</p>
                                    </div>
                                </div>
                            </section>
                        </main>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}

