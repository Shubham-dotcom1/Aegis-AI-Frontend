import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Brain,
  BookOpen,
  ShieldCheck,
  ChevronRight,
  Settings,
  ExternalLink,
} from 'lucide-react';
import './Dashboard.css';

/* ─── Static Data ─── */
const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', active: false },
  { icon: FileText, label: 'Invoices Ledger', active: true },
  { icon: Brain, label: 'AI Workflows', active: false },
  { icon: BookOpen, label: 'Ledgers & ERPs', active: false },
  { icon: ShieldCheck, label: 'Compliance & Audit', active: false },
];

const LEDGER_ROWS = [
  {
    client: 'Amazon Web Services',
    category: 'Hosting & Infrastructure',
    confidence: '99.9% AI',
    amount: null,
    status: 'Auto-Matched',
    statusClass: 'auto-matched',
  },
  {
    client: 'DocuSign Inc.',
    category: 'Software & SaaS Subscriptions',
    confidence: '85.0% AI',
    amount: null,
    status: 'Needs Review',
    statusClass: 'needs-review',
  },
  {
    client: 'Slack Technologies',
    category: 'Communications',
    confidence: null,
    amount: '$8,120.00',
    status: 'Auto-Matched',
    statusClass: 'auto-matched',
  },
  {
    client: 'Deloitte Consulting',
    category: 'Professional Services',
    confidence: null,
    amount: '$45,000.00',
    status: 'Syncing',
    statusClass: 'syncing',
  },
  {
    client: 'WeWork Global',
    category: 'Rent & Office Expense',
    confidence: null,
    amount: '$6,250.00',
    status: 'Draft Staged',
    statusClass: 'draft-staged',
  },
];

/* ─── Sidebar ─── */
function Sidebar() {
  return (
    <aside className="dash-sidebar" id="dash-sidebar">
      {/* Logo */}
      <div className="dash-sidebar-logo">
        <svg viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
        <span className="dash-sidebar-logo-text">Aegis AI</span>
        <span className="dash-sidebar-logo-badge">OS</span>
      </div>

      {/* Nav */}
      <nav className="dash-sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            className={`dash-sidebar-item${item.active ? ' active' : ''}`}
            id={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <item.icon />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="dash-sidebar-footer">
        <div className="dash-sidebar-status">
          <span className="dash-status-dot" />
          API Status: Normal
        </div>
        <button className="dash-sidebar-settings" aria-label="Settings" id="sidebar-settings">
          <Settings size={16} />
        </button>
      </div>
    </aside>
  );
}

/* ─── Stat Card ─── */
function StatCard({ label, value, sub, subClass, delay }) {
  return (
    <div className="dash-stat-card dash-animate-in" style={{ animationDelay: `${delay}s` }}>
      <div className="dash-stat-label">{label}</div>
      <div className="dash-stat-value">{value}</div>
      {sub && <div className={`dash-stat-sub ${subClass || ''}`}>{sub}</div>}
    </div>
  );
}

/* ─── Document Ledger Logs ─── */
function LedgerLogs() {
  return (
    <div className="dash-ledger-card dash-content-animate">
      <div className="dash-ledger-header">
        <h2>DOCUMENT LEDGER LOGS</h2>
        <button className="dash-ledger-refresh" id="refresh-logs">
          Refresh Logs <ChevronRight size={14} />
        </button>
      </div>

      <table className="dash-ledger-table">
        <thead>
          <tr>
            <th>Client / Document</th>
            <th>GL Category</th>
            <th style={{ textAlign: 'right', paddingRight: 14 }}>Confidence / Amount</th>
            <th style={{ textAlign: 'right' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {LEDGER_ROWS.map((row) => (
            <tr key={row.client}>
              <td className="dash-ledger-client">{row.client}</td>
              <td className="dash-ledger-category">{row.category}</td>
              <td className="dash-ledger-confidence">
                {row.confidence ? (
                  <>
                    {row.confidence.replace(' AI', '')}
                    <span className="ai-tag"> AI</span>
                  </>
                ) : (
                  row.amount
                )}
              </td>
              <td className="dash-ledger-status">
                <span className={`status-badge ${row.statusClass}`}>{row.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="dash-ledger-footer">
        <span>Continuous background monitoring active.</span>
        <a href="#" id="quickbooks-link">
          QuickBooks API connected <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}

/* ─── Operations Telemetry ─── */
function Telemetry() {
  const circumference = 2 * Math.PI * 65; // ~408.4
  const percentage = 99.8;
  const offset = circumference * (1 - percentage / 100);

  return (
    <div className="dash-telemetry-card dash-content-animate" style={{ animationDelay: '0.3s' }}>
      <div className="dash-telemetry-title">OPERATIONS TELEMETRY</div>

      {/* Donut Chart */}
      <div className="dash-donut-wrap">
        <svg className="dash-donut-svg" viewBox="0 0 160 160">
          <defs>
            <linearGradient id="donutGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06d6c2" />
              <stop offset="50%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          <circle className="dash-donut-bg" cx="80" cy="80" r="65" />
          <circle
            className="dash-donut-fill"
            cx="80"
            cy="80"
            r="65"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="dash-donut-center">
          <span className="dash-donut-value">{percentage}%</span>
          <span className="dash-donut-label">AUTOMATED</span>
        </div>
      </div>

      {/* Breakdown */}
      <div className="dash-telemetry-stats">
        <div className="dash-telemetry-stat">
          <div className="dash-telemetry-stat-left">
            <span className="dash-telemetry-dot green" />
            Autoresolved Matches
          </div>
          <span className="dash-telemetry-stat-value">80%</span>
        </div>
        <div className="dash-telemetry-stat">
          <div className="dash-telemetry-stat-left">
            <span className="dash-telemetry-dot blue" />
            Auto-draft Staged
          </div>
          <span className="dash-telemetry-stat-value">18.4%</span>
        </div>
        <div className="dash-telemetry-stat">
          <div className="dash-telemetry-stat-left">
            <span className="dash-telemetry-dot orange" />
            Manual Edge Cases
          </div>
          <span className="dash-telemetry-stat-value">1.6%</span>
        </div>
      </div>

      {/* Runtime status */}
      <div className="dash-runtime-label">RECENT RUNTIME STATUS</div>
      <div className="dash-runtime-value">Perfect Sync (0 errors detected)</div>
    </div>
  );
}

/* ─── Dashboard Page ─── */
export default function Dashboard() {
  return (
    <div className="dashboard-root">
      <Sidebar />

      <main className="dash-main">
        {/* Header */}
        <header className="dash-header">
          <div className="dash-header-left">
            <h1>Institutional Cash Console</h1>
            <p>Reconciled to August 2, 2026</p>
          </div>
          <div className="dash-header-actions">
            <button className="dash-btn-webhook" id="simulate-webhook">
              Simulate Email Webhook
            </button>
            <button className="dash-btn-stripe" id="stripe-hub">
              <span className="stripe-dot" />
              Stripe Hub
            </button>
          </div>
        </header>

        {/* Stat Cards */}
        <div className="dash-stats-row">
          <StatCard
            label="TOTAL REVENUE (RECONCILED)"
            value="$4,892,104.22"
            sub="+18.2% vs last month"
            subClass="positive"
            delay={0.05}
          />
          <StatCard
            label="AUTOMATION EFFICIENCY"
            value="99.8%"
            sub="12,892 operations processed"
            subClass=""
            delay={0.1}
          />
          <StatCard
            label="PENDING LEDGER REVIEWS"
            value="1"
            sub="Needs account manager check"
            subClass="warning"
            delay={0.15}
          />
        </div>

        {/* Content Grid */}
        <div className="dash-content-grid">
          <LedgerLogs />
          <Telemetry />
        </div>
      </main>
    </div>
  );
}
