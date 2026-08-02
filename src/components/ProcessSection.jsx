import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Compass, Cpu, HelpCircle, ArrowUpRight, Zap, Target } from 'lucide-react';

const steps = [
  {
    phase: '01',
    title: 'Discovery',
    desc: 'Audit existing processes and platforms.',
    details: 'We audit your historical ledgers, document ingestion formats (email, scan, portal), volume limits, and compliance frameworks to establish your baseline operating profile.',
    icon: Search
  },
  {
    phase: '02',
    title: 'Workflow Mapping',
    desc: 'Chart rules and routing logic.',
    details: 'Our specialists build explicit routing diagrams mapping approval tier limits, general ledger (GL) coding schemes, and exception check paths matching your internal procedures.',
    icon: Compass
  },
  {
    phase: '03',
    title: 'Automation Setup',
    desc: 'Configure ingestion and sync pipelines.',
    details: 'We initialize the AI Operations Layer API webhooks and map data pipelines directly into QuickBooks, NetSuite, or Xero sandbox environments without code.',
    icon: Cpu
  },
  {
    phase: '04',
    title: 'Dry Run Testing',
    desc: 'Simulate historical invoice pipelines.',
    details: 'We parse a sample of your last 90 days of transactions in a secure sandbox, validating accuracy rates, duplicate check alerts, and approval routing protocols.',
    icon: HelpCircle
  },
  {
    phase: '05',
    title: 'Live Deployment',
    desc: 'Active system ingest with human review.',
    details: 'We activate live connections. System drafts are initially generated in draft stage, requiring single-click authorization from your finance managers before posting.',
    icon: ArrowUpRight
  },
  {
    phase: '06',
    title: 'Continuous Tuning',
    desc: 'AI adjustments for edge cases.',
    details: 'Our engineers audit exception lists, mapping new recurring items and custom invoice designs, pushing overall autonomous sync rates beyond 98% in weeks.',
    icon: Zap
  }
];

export default function ProcessSection() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section className="py-32 bg-white relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="max-w-3xl mb-20">
          <span className="text-xs font-semibold uppercase tracking-widest text-blue-600 block mb-3">Onboarding Roadmap</span>
          <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-nearblack tracking-tight leading-tight">
            Seamless implementation.
          </h2>
          <p className="mt-6 text-gray-500 text-base md:text-lg leading-relaxed">
            We onboard your finance organization securely in under four weeks, with absolute zero downtime or software disruption.
          </p>
        </div>

        {/* Process Stepper Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Side: Stepper Buttons (col-span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-2 relative">
            
            {/* Background vertical line */}
            <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gray-100 hidden lg:block z-0" />

            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activeStep === idx;
              
              return (
                <button
                  key={step.phase}
                  onClick={() => setActiveStep(idx)}
                  className={`flex items-start gap-4 p-4 rounded-2xl text-left transition-all relative z-10 ${
                    isActive 
                      ? 'bg-[#FCFCFB] border border-gray-200/80 shadow-sm' 
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 transition-colors ${
                    isActive ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {step.phase}
                  </div>
                  <div>
                    <h3 className={`text-sm font-semibold transition-colors ${
                      isActive ? 'text-nearblack' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5 font-medium">{step.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Side: Active Step Details Display (col-span 7) */}
          <div className="lg:col-span-7 bg-[#FCFCFB] border border-gray-200/60 rounded-3xl p-8 md:p-12 shadow-sm min-h-[360px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.4 }}
                className="flex-grow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-gray-200/50 pb-4 mb-6">
                    <span className="text-xs font-semibold tracking-wider text-gray-400 font-mono">PHASE {steps[activeStep].phase} • SYSTEM DELIVERY</span>
                    {React.createElement(steps[activeStep].icon, { className: 'w-5 h-5 text-blue-500' })}
                  </div>

                  <h3 className="font-editorial text-3xl text-nearblack tracking-tight mb-4">
                    {steps[activeStep].title}
                  </h3>
                  
                  <p className="text-sm text-gray-500 leading-relaxed max-w-xl">
                    {steps[activeStep].details}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200/50 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-blue-600" />
                    <span>TIMELINE: <strong>3-5 Days</strong></span>
                  </div>
                  <span>DELIVERABLE: <strong>Sign-off criteria</strong></span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
}
