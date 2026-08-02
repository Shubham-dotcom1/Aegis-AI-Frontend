import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Clock, Table, Search, ShieldAlert, Cpu, Sparkles, UserCheck, ArrowRight, ArrowLeft } from 'lucide-react';

export default function SolutionSection() {
  const [activeWorkflow, setActiveWorkflow] = useState('ai'); // 'traditional' vs 'ai'

  return (
    <section className="py-32 bg-white border-y border-gray-100 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-blue-600 block mb-3">The Solution</span>
          <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-nearblack tracking-tight leading-tight">
            The AI Finance Layer
          </h2>
          <p className="mt-6 text-gray-500 text-base md:text-lg leading-relaxed">
            Instead of replacing your existing accounting software or hiring more operations staff, plug a unified layer of intelligence into your system.
          </p>

          {/* Workflow Toggle Buttons */}
          <div className="inline-flex mt-10 p-1.5 bg-gray-100 rounded-full border border-gray-200">
            <button
              onClick={() => setActiveWorkflow('traditional')}
              className={`relative px-6 py-2.5 text-xs font-semibold rounded-full transition-all duration-300 ${
                activeWorkflow === 'traditional' ? 'text-nearblack shadow-sm' : 'text-gray-400 hover:text-nearblack'
              }`}
            >
              {activeWorkflow === 'traditional' && (
                <motion.div
                  layoutId="activeSolutionTab"
                  className="absolute inset-0 bg-white rounded-full"
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                />
              )}
              <span className="relative z-10">Traditional Workflow</span>
            </button>
            <button
              onClick={() => setActiveWorkflow('ai')}
              className={`relative px-6 py-2.5 text-xs font-semibold rounded-full transition-all duration-300 ${
                activeWorkflow === 'ai' ? 'text-nearblack shadow-sm' : 'text-gray-400 hover:text-nearblack'
              }`}
            >
              {activeWorkflow === 'ai' && (
                <motion.div
                  layoutId="activeSolutionTab"
                  className="absolute inset-0 bg-white rounded-full"
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                AI Finance Layer
              </span>
            </button>
          </div>
        </div>

        {/* Interactive Visualization Container */}
        <div className="relative min-h-[420px] bg-[#FCFCFB] border border-gray-200/60 rounded-3xl p-8 md:p-12 overflow-hidden shadow-sm flex flex-col justify-between">
          
          <AnimatePresence mode="wait">
            {activeWorkflow === 'traditional' ? (
              <motion.div
                key="traditional-workflow"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full flex flex-col justify-between flex-grow"
              >
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-2 py-0.5 bg-red-50 text-red-600 border border-red-100 rounded text-[10px] font-semibold tracking-wider uppercase">Legacy Flow</span>
                    <span className="text-xs text-gray-400 font-medium">Slow, fragmented, manual data transfers.</span>
                  </div>
                  <h4 className="text-lg font-bold text-nearblack">Fragmented manual entry points</h4>
                </div>

                {/* Workflow Nodes Grid */}
                <div className="my-10 grid grid-cols-1 md:grid-cols-5 gap-4 relative">
                  
                  {/* Step 1 */}
                  <div className="bg-white border border-red-100 rounded-xl p-5 shadow-sm relative">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-500 mb-3">
                      <Mail className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] text-gray-400 block font-mono">STEP 1</span>
                    <h5 className="text-xs font-bold text-nearblack mt-1">Invoices arrive</h5>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">PDFs stored in email inboxes or paper piles.</p>
                  </div>

                  {/* Red arrow */}
                  <div className="hidden md:flex items-center justify-center text-red-300">
                    <ArrowRight className="w-5 h-5 animate-pulse" />
                  </div>

                  {/* Step 2 */}
                  <div className="bg-white border border-red-100 rounded-xl p-5 shadow-sm relative">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-500 mb-3">
                      <Clock className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] text-gray-400 block font-mono">STEP 2</span>
                    <h5 className="text-xs font-bold text-nearblack mt-1">Manual chase</h5>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">Accountant drafts approval emails to team managers.</p>
                  </div>

                  {/* Red arrow */}
                  <div className="hidden md:flex items-center justify-center text-red-300">
                    <ArrowRight className="w-5 h-5 animate-pulse" />
                  </div>

                  {/* Step 3 */}
                  <div className="bg-white border border-red-100 rounded-xl p-5 shadow-sm relative">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-500 mb-3">
                      <Table className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] text-gray-400 block font-mono">STEP 3</span>
                    <h5 className="text-xs font-bold text-nearblack mt-1">Excel reconciliation</h5>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">Line items are typed into sheets for ledger prep.</p>
                  </div>
                </div>

                <div className="border-t border-gray-150 pt-4 flex items-center justify-between text-xs text-gray-400">
                  <span>AVERAGE TIME TO LEDGER LOCK: <strong className="text-red-500 font-bold">14.6 DAYS</strong></span>
                  <span>ACCURACY RATE: <strong className="text-red-500 font-bold">~92.4%</strong></span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="ai-workflow"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full flex flex-col justify-between flex-grow"
              >
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-600 border border-blue-100 rounded text-[10px] font-semibold tracking-wider uppercase">AI Operations Layer</span>
                    <span className="text-xs text-gray-400 font-medium">99.8% hands-free operations. Reconciled in real time.</span>
                  </div>
                  <h4 className="text-lg font-bold text-nearblack">Automated ledger ingest</h4>
                </div>

                {/* AI Workflow Nodes Grid */}
                <div className="my-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center relative">
                  
                  {/* Inputs */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative">
                    <span className="text-[10px] text-gray-400 block font-mono">DATA INGEST</span>
                    <h5 className="text-xs font-bold text-nearblack mt-1">Invoices, Email, Receipts</h5>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">Direct API and scanner ingestion. Files are absorbed instantly.</p>
                    
                    {/* Tiny visual of files passing */}
                    <div className="mt-3 flex gap-2">
                      <span className="w-5 h-5 rounded bg-gray-50 flex items-center justify-center text-[8px] border border-gray-150">PDF</span>
                      <span className="w-5 h-5 rounded bg-gray-50 flex items-center justify-center text-[8px] border border-gray-150">CSV</span>
                      <span className="w-5 h-5 rounded bg-gray-50 flex items-center justify-center text-[8px] border border-gray-150">EML</span>
                    </div>
                  </div>

                  {/* AI Layer Center Node - Giant & Glowing */}
                  <div className="bg-blue-600 text-white rounded-2xl p-6 shadow-xl relative border-2 border-blue-500/20 flex flex-col justify-center overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />
                    
                    <div className="flex items-center gap-2 mb-2">
                      <Cpu className="w-5 h-5 text-blue-200" />
                      <span className="text-[10px] font-bold tracking-widest text-blue-200 uppercase">AI Processing Engine</span>
                    </div>
                    
                    <h5 className="text-sm font-bold">Autoparse & Categorize</h5>
                    <p className="text-[10px] text-blue-100 mt-1 leading-relaxed">OCR reading, exception checks, policy mapping, QuickBooks draft staging.</p>
                    
                    <div className="mt-4 flex gap-1 items-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-300 animate-bounce" />
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-200 animate-bounce [animation-delay:0.2s]" />
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-100 animate-bounce [animation-delay:0.4s]" />
                      <span className="text-[9px] font-semibold text-blue-200 ml-1">AI Processing active</span>
                    </div>
                  </div>

                  {/* Review & Final Ingest */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500 mb-3">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] text-gray-400 block font-mono">HUMAN-IN-THE-LOOP</span>
                    <h5 className="text-xs font-bold text-nearblack mt-1">One-Click Review</h5>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">Drafts are reviewed by accountants and pushed to ledger with one click.</p>
                  </div>
                </div>

                <div className="border-t border-gray-150 pt-4 flex items-center justify-between text-xs text-gray-400">
                  <span>AVERAGE TIME TO LEDGER LOCK: <strong className="text-blue-600 font-bold">1.2 HOURS</strong></span>
                  <span>ACCURACY RATE: <strong className="text-blue-600 font-bold">99.8%</strong></span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
