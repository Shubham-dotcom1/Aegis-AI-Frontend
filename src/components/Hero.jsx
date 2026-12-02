import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowUpRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const HERO_TABS = [
  {
    id: 'overview',
    label: 'Overview',
    path: '/dashboard',
    columns: ['Module', 'Status', 'Total'],
    rows: [
      { name: 'Reconciled Revenue', badges: ['Synced'], amount: '$37,460.00' },
      { name: 'OCR Auto-Matched', badges: ['Verified', 'Matched'], amount: '99.4%' },
      { name: 'Active Client Orgs', badges: ['Active'], amount: '24 Firms' },
      { name: 'Pending Approvals', badges: ['Queued'], amount: '3 Items' },
    ],
  },
  {
    id: 'invoices',
    label: 'Invoices',
    path: '/dashboard/invoices',
    columns: ['Client / Vendor', 'Status', 'Amount'],
    rows: [
      { name: 'Northstar Logistics', badges: ['Verified', 'Matched'], amount: '$14,250.00' },
      { name: 'Vanguard Studio', badges: ['Verified'], amount: '$8,420.00' },
      { name: 'Meridian Cloud', badges: ['Verified'], amount: '$3,190.00' },
      { name: 'Apex Supply Co.', badges: ['Verified', 'Matched'], amount: '$11,600.00' },
    ],
  },
  {
    id: 'contacts',
    label: 'Contacts',
    path: '/dashboard/contacts',
    columns: ['Organization', 'Tier', 'Open Balance'],
    rows: [
      { name: 'Northstar Logistics', badges: ['Vendor', 'Active'], amount: '$14,250.00' },
      { name: 'Vanguard Studio', badges: ['Client'], amount: '$8,420.00' },
      { name: 'Meridian Cloud', badges: ['Enterprise'], amount: '$3,190.00' },
      { name: 'Apex Supply Co.', badges: ['Vendor', 'Active'], amount: '$11,600.00' },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    path: '/dashboard/documents',
    columns: ['Uploaded File', 'Classification', 'Confidence'],
    rows: [
      { name: 'Q3_Bank_Statement.pdf', badges: ['Verified', 'OCR'], amount: '99.8%' },
      { name: 'AWS_Cloud_Oct26.pdf', badges: ['Matched'], amount: '98.9%' },
      { name: 'Payroll_Register.csv', badges: ['Verified'], amount: '100%' },
      { name: 'Apex_PO_4092.pdf', badges: ['Verified', 'OCR'], amount: '99.2%' },
    ],
  },
  {
    id: 'workflows',
    label: 'Workflows',
    path: '/dashboard/workflows',
    columns: ['Automation Flow', 'Trigger', 'Run Rate'],
    rows: [
      { name: 'Gemini Invoice OCR', badges: ['Active', 'Auto'], amount: '1,240 runs' },
      { name: 'Client Reminder Bot', badges: ['Scheduled'], amount: '86 sent' },
      { name: 'QuickBooks Sync', badges: ['Verified'], amount: '100% sync' },
      { name: 'Tax Anomaly Audit', badges: ['Monitoring'], amount: '0 errors' },
    ],
  },
];

export default function Hero() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [activeTab, setActiveTab] = useState('invoices');

  const currentTab = HERO_TABS.find((t) => t.id === activeTab) || HERO_TABS[1];

  const handleStartFree = (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (cleaned) {
      navigate(`/auth?email=${encodeURIComponent(cleaned)}`);
    } else {
      navigate('/auth');
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#F6F5EC] pt-32 pb-20 lg:pt-36 lg:pb-24">
      {/* Subtle Concentric Orbital Rings matching editorial cream canvas */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full"
        viewBox="0 0 1440 820"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        {[170, 260, 355, 455, 560, 675, 795].map((r) => (
          <circle
            key={r}
            cx="720"
            cy="420"
            r={r}
            stroke="#E7E4D3"
            strokeWidth="1.2"
          />
        ))}
      </svg>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center relative z-10">
        {/* Left Column: Bold Editorial Headline + Email Pill Form */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-editorial text-[44px] sm:text-[56px] lg:text-[64px] leading-[1.03] text-[#111111] tracking-[-0.035em] max-w-xl"
          >
            AI-powered finance for modern teams
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-[15px] sm:text-[17px] text-[#54524B] max-w-[460px] leading-relaxed"
          >
            Unify modular Accounting, CRM, Documents, and Workflows in one intelligent workspace.
          </motion.p>

          {/* Email Input Pill + Solid Black CTA */}
          <motion.form
            onSubmit={handleStartFree}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 w-full max-w-[450px] bg-white border-[1.5px] border-[#0B0B0B] rounded-full p-1.5 pl-5 flex items-center gap-2 shadow-[0_6px_20px_rgba(11,11,11,0.04)] focus-within:ring-2 focus-within:ring-[#FAD337]/70"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your work email"
              aria-label="Enter your work email"
              className="w-full bg-transparent text-[13px] sm:text-sm text-[#111111] placeholder-[#7B7970] focus:outline-none min-w-0"
            />
            <button
              type="submit"
              className="px-5 sm:px-6 py-2.5 sm:py-3 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs sm:text-[13px] font-semibold rounded-full transition-colors shrink-0 cursor-pointer"
            >
              Start free
            </button>
          </motion.form>

          {/* Trust Checkmarks */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.24 }}
            className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] font-medium text-[#3C3B36]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#0B0B0B] stroke-[2.4]" />
              Easy to set up
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#0B0B0B] stroke-[2.4]" />
              No credit card required
            </span>
          </motion.div>
        </div>

        {/* Right Column: Black-Framed Interactive Ledger Window */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 w-full"
        >
          <div className="bg-white border-[2px] border-[#0B0B0B] rounded-[20px] shadow-[0_24px_48px_-14px_rgba(11,11,11,0.12)] overflow-hidden lg:w-[108%]">
            {/* Top Header */}
            <div className="px-6 pt-6 pb-0 border-b border-[#EAE8DA]">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-lg sm:text-[22px] font-extrabold tracking-tight text-[#111111]">
                  Accounting &amp; Invoices
                </h2>
                <Link
                  to={currentTab.path}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#111111] bg-[#F6F5EC] hover:bg-[#FAD337] border border-[#DFDDD0] px-2.5 py-1 rounded-full transition-colors shrink-0"
                >
                  Open App <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Interactive Underline Tabs */}
              <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar">
                {HERO_TABS.map((tab) => {
                  const isActive = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`pb-3 text-[12px] sm:text-[13px] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#0B0B0B] font-bold text-[#111111]'
                          : 'border-transparent font-medium text-[#7B7970] hover:text-[#111111]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Crisp Interactive Table Preview */}
            <div className="px-6 py-4">
              <div className="grid grid-cols-12 text-[11px] font-medium text-[#7B7970] pb-3 border-b border-[#EFECE0]">
                <div className="col-span-5">{currentTab.columns[0]}</div>
                <div className="col-span-4">{currentTab.columns[1]}</div>
                <div className="col-span-3 text-right">{currentTab.columns[2]}</div>
              </div>

              <div className="divide-y divide-[#F3F1E4]">
                {currentTab.rows.map((row) => (
                  <Link
                    key={row.name}
                    to={currentTab.path}
                    className="grid grid-cols-12 items-center py-3.5 text-[12px] sm:text-[13px] hover:bg-[#FAF9F3] -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="col-span-5 font-semibold text-[#111111] truncate pr-2">
                      {row.name}
                    </div>
                    <div className="col-span-4 flex flex-wrap items-center gap-1.5">
                      {row.badges.map((badge) => (
                        <span
                          key={badge}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F0EEE2] text-[#45433D]"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                    <div className="col-span-3 text-right font-semibold text-[#111111] tabular-nums">
                      {row.amount}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
