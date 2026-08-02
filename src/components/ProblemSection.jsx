import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Clock, Table, Search, BarChart3, Moon, AlertCircle, ArrowRight } from 'lucide-react';

const problems = [
  { step: '01', title: 'Collect Documents', desc: 'Chasing suppliers for missing invoices, vendor receipts, and paper packing slips.', icon: Mail },
  { step: '02', title: 'Manual Follow-ups', desc: 'Endless email chains tracking down managers for invoice approval and coding confirmation.', icon: Clock },
  { step: '03', title: 'Excel Entry', desc: 'Manually copy-pasting lines from PDFs into Excel spreadsheets, risking human error.', icon: Table },
  { step: '04', title: 'Reconciliation', desc: 'Hunting down bank statement items and matching them line-by-line to internal receipts.', icon: Search },
  { step: '05', title: 'Report Consolidation', desc: 'Manually running reports and converting them to CSVs to compile cash flow balances.', icon: BarChart3 },
  { step: '06', title: 'Month-End Close', desc: 'Late nights spent resolving differences. Closing the ledger takes 15+ days each month.', icon: Moon }
];

export default function ProblemSection() {
  return (
    <section id="solutions" className="py-32 bg-bg-offwhite relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end mb-20">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-blue-600 block mb-3">The Status Quo</span>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-nearblack tracking-tight leading-[1.1] max-w-xl">
              Stop paying accountants to do robot work.
            </h2>
          </div>
          <div>
            <p className="text-gray-500 text-base md:text-lg max-w-md leading-relaxed">
              Traditional finance operations rely on human workers acting as glue between disconnected software platforms. This results in high error rates, delayed closings, and burnt-out accountants.
            </p>
          </div>
        </div>

        {/* Horizontal Scroll/Grid Cards of Repetitive Tasks */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {problems.map((prob, idx) => {
            const Icon = prob.icon;
            return (
              <motion.div
                key={prob.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.8, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white border border-gray-200/60 rounded-2xl p-8 hover:border-gray-300 transition-all duration-300 shadow-sm flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Background decorative step number */}
                <span className="absolute right-6 top-6 text-7xl font-bold font-editorial text-gray-50 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-300 pointer-events-none">
                  {prob.step}
                </span>

                <div>
                  <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-nearblack group-hover:text-white transition-all duration-300 mb-6">
                    <Icon className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-nearblack mb-2 flex items-center gap-2">
                    <span className="text-xs text-gray-400 font-mono">{prob.step}</span>
                    {prob.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {prob.desc}
                  </p>
                </div>

                <div className="mt-8 flex items-center gap-1.5 text-xs font-semibold text-gray-400 group-hover:text-nearblack transition-colors">
                  <span>Repetitive Task</span>
                  <AlertCircle className="w-3.5 h-3.5" />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Call to action comparing robot vs analysis */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-16 bg-nearblack text-white rounded-3xl p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-10"
        >
          <div className="max-w-2xl">
            <span className="text-xs font-semibold tracking-widest text-blue-400 uppercase">THE PARADIGM SHIFT</span>
            <h3 className="font-editorial text-3xl sm:text-4xl md:text-5xl mt-3 leading-tight tracking-tight">
              Finance teams should spend time on strategic analysis, not data-entry.
            </h3>
            <p className="text-gray-400 text-sm md:text-base mt-4 leading-relaxed">
              When you automate manual file chasing, classification, and ledger reconciliation, your finance team evolves from transactional record keepers into strategic growth advisors.
            </p>
          </div>

          <div className="flex-shrink-0">
            <button className="flex items-center gap-2 px-8 py-4 bg-white text-nearblack font-semibold rounded-full hover:bg-gray-100 transition-colors shadow-lg">
              <span>See Our Solution</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
