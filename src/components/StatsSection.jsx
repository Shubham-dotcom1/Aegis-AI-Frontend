import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const stats = [
  { value: '80%', label: 'Less Manual Work', desc: 'Eliminates repetitive data retrieval, PDF scraping, and line matching chores.' },
  { value: '3x', label: 'Faster Month End Close', desc: 'Allows your finance team to close the ledger in 3-5 days instead of two weeks.' },
  { value: '99%', label: 'Workflow Accuracy', desc: 'Removes transcript errors, incorrect double payments, and GL coding omissions.' }
];

const checklist = [
  'Works with your existing software stack',
  'No complex ERP replacement required',
  'Human-in-the-loop review ensures ultimate audit control'
];

export default function StatsSection() {
  return (
    <section className="py-32 bg-bg-offwhite border-t border-gray-100 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          
          {/* Left Column: Heading and Checklist */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-blue-600 block mb-3">Why Aegis AI</span>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-nearblack tracking-tight leading-tight max-w-xl">
              Autopilot operations, manual control.
            </h2>
            <p className="mt-6 text-gray-500 text-base md:text-lg leading-relaxed max-w-md">
              We plug automation directly into your established ledger workflows, giving you speed and scale without introducing integration risk.
            </p>

            {/* Checklist */}
            <div className="mt-10 flex flex-col gap-4">
              {checklist.map((item, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                    <Check className="w-3 h-3" />
                  </div>
                  <span className="text-sm font-semibold text-gray-700">{item}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Column: Large KPIs */}
          <div className="flex flex-col gap-10">
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.8, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="border-b border-gray-200 pb-8 last:border-0 last:pb-0"
              >
                <div className="flex items-baseline gap-4">
                  <span className="text-5xl md:text-6xl font-editorial font-bold text-nearblack tracking-tight">
                    {stat.value}
                  </span>
                  <span className="text-lg font-semibold text-nearblack">
                    {stat.label}
                  </span>
                </div>
                <p className="mt-3 text-xs md:text-sm text-gray-500 leading-relaxed max-w-lg">
                  {stat.desc}
                </p>
              </motion.div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
