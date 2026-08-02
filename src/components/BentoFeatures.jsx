import React from 'react';
import { motion } from 'framer-motion';
import { FileDown, RefreshCcw, Mail, AlertTriangle, GitFork, Tag, ThumbsUp, Repeat, ArrowUpRight } from 'lucide-react';

const features = [
  {
    title: 'Document Collection',
    desc: 'Automatically connects to vendor portals, scans Gmail, and extracts data from uploaded attachments instantly.',
    icon: FileDown,
    size: 'col-span-1 md:col-span-2',
    element: (
      <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-[10px]">PDF</div>
          <div>
            <span className="font-semibold block text-nearblack">INV_90823_Adobe.pdf</span>
            <span className="text-[10px] text-gray-400">Scanned via Gmail webhook</span>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold text-[10px]">Extracted</span>
      </div>
    )
  },
  {
    title: 'Workflow Automation',
    desc: 'Design strict routing rules and auto-execution steps for any financial document.',
    icon: GitFork,
    size: 'col-span-1',
    element: (
      <div className="mt-6 flex flex-col gap-1.5 text-[10px] font-mono text-gray-400">
        <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg border border-gray-100 text-nearblack font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Verify Vendor ID
        </div>
        <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg border border-gray-100 text-nearblack font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Apply GL Account Code
        </div>
      </div>
    )
  },
  {
    title: 'AI Email Automation',
    desc: 'Drafts responses to vendor discrepancies and follows up on missing paperwork.',
    icon: Mail,
    size: 'col-span-1',
    element: (
      <div className="mt-6 p-3 bg-gray-50 rounded-xl border border-gray-100">
        <div className="text-[10px] text-gray-400 mb-1">Generated Draft</div>
        <p className="text-[9px] text-nearblack italic leading-normal">"Hi Sarah, the line items on Invoice #203 do not match our PO..."</p>
      </div>
    )
  },
  {
    title: 'Reconciliation Prep',
    desc: 'Automatically pairs bank statement transactions with ledger assets, pre-populating reconciliation sheets.',
    icon: RefreshCcw,
    size: 'col-span-1 md:col-span-2',
    element: (
      <div className="mt-6 grid grid-cols-2 gap-3 text-[10px]">
        <div className="bg-white border border-gray-100 p-2.5 rounded-lg flex items-center justify-between">
          <span>Chase Statement ... $4,200</span>
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
        </div>
        <div className="bg-white border border-gray-100 p-2.5 rounded-lg flex items-center justify-between">
          <span>Stripe Payout ... $4,200</span>
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
        </div>
      </div>
    )
  },
  {
    title: 'Exception Detection',
    desc: 'Instantly alerts the accounting team on double bills, wrong taxes, or rate changes.',
    icon: AlertTriangle,
    size: 'col-span-1',
    element: (
      <div className="mt-6 p-3 bg-amber-50 rounded-xl border border-amber-100 flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
        <div className="text-[10px]">
          <span className="font-semibold block text-amber-900">Duplicate Alert</span>
          <span className="text-amber-700">Invoice matches ID #892</span>
        </div>
      </div>
    )
  },
  {
    title: 'Data Categorization',
    desc: 'Codes invoice line items to your specific Chart of Accounts (COA) structure using historical patterns.',
    icon: Tag,
    size: 'col-span-1',
    element: (
      <div className="mt-6 flex flex-wrap gap-1.5">
        <span className="text-[9px] px-2.5 py-1 bg-gray-150 text-gray-700 font-semibold rounded-full">SaaS Subscriptions</span>
        <span className="text-[9px] px-2.5 py-1 bg-gray-150 text-gray-700 font-semibold rounded-full">Office Exp</span>
        <span className="text-[9px] px-2.5 py-1 bg-gray-150 text-gray-700 font-semibold rounded-full">Hosting</span>
      </div>
    )
  },
  {
    title: 'Approval Automation',
    desc: 'Routes invoices to relevant managers via Slack or email based on amount thresholds.',
    icon: ThumbsUp,
    size: 'col-span-1 md:col-span-2',
    element: (
      <div className="mt-6 flex items-center justify-between bg-white border border-gray-100 p-4 rounded-xl shadow-sm text-xs">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold text-[10px]">VP</div>
          <div>
            <span className="font-semibold block text-nearblack">Approved by VP Finance</span>
            <span className="text-[10px] text-gray-400">Via Slack • $25,000 threshold</span>
          </div>
        </div>
        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">✓</span>
      </div>
    )
  },
  {
    title: 'Recurring Workflows',
    desc: 'Runs close checklists, pulls data logs, and pushes automated ledger locks daily.',
    icon: Repeat,
    size: 'col-span-1',
    element: (
      <div className="mt-6 flex items-center justify-between text-[10px] text-gray-500 font-semibold">
        <span>Cron: 00:00 UTC</span>
        <span className="px-2 py-0.5 rounded bg-gray-200/50 text-gray-600">Active</span>
      </div>
    )
  }
];

export default function BentoFeatures() {
  return (
    <section className="py-32 bg-bg-offwhite relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="max-w-3xl mb-20">
          <span className="text-xs font-semibold uppercase tracking-widest text-blue-600 block mb-3">Core Capabilities</span>
          <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-nearblack tracking-tight leading-tight">
            Designed for institutional scale.
          </h2>
          <p className="mt-6 text-gray-500 text-base md:text-lg leading-relaxed">
            Every feature is built to fit securely within your current compliance systems and workflows.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.8, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={`bg-white border border-gray-200/60 rounded-3xl p-8 flex flex-col justify-between glow-card relative group ${feat.size}`}
              >
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-nearblack group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                      <Icon className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-gray-300 group-hover:text-nearblack transition-colors duration-300" />
                  </div>

                  <h3 className="text-lg font-semibold text-nearblack tracking-tight mb-2">
                    {feat.title}
                  </h3>
                  
                  <p className="text-xs text-gray-500 leading-relaxed max-w-sm">
                    {feat.desc}
                  </p>
                </div>

                {feat.element}
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
