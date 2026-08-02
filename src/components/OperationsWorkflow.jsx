import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Cpu, Tag, Landmark, UserCheck, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

const workflowSteps = [
  { id: 'invoice', label: 'Invoice Received', icon: FileText, desc: 'PDF, email, or scan uploaded', color: 'text-blue-500' },
  { id: 'ai', label: 'AI Processing', icon: Cpu, desc: 'LLM OCR & data extraction', color: 'text-purple-500' },
  { id: 'categorize', label: 'Categorization', icon: Tag, desc: 'COA mapping & ledger coding', color: 'text-indigo-500' },
  { id: 'erp', label: 'QuickBooks Sync', icon: Landmark, desc: 'Direct draft integration', color: 'text-amber-500' },
  { id: 'review', label: 'Accountant Review', icon: UserCheck, desc: 'Human-in-the-loop validation', color: 'text-emerald-500' },
  { id: 'complete', label: 'Completed', icon: CheckCircle2, desc: 'Ledger reconciled & locked', color: 'text-teal-500' }
];

export default function OperationsWorkflow() {
  const [activeStep, setActiveStep] = useState(0);

  // Auto-play the workflow animation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % workflowSteps.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 bg-bg-offwhite border-b border-gray-100 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title */}
        <div className="max-w-3xl mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-blue-600 block mb-3">Live Systems</span>
          <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl text-nearblack tracking-tight leading-tight">
            The automated ledger pipeline.
          </h2>
          <p className="mt-4 text-gray-500 text-sm md:text-base leading-relaxed">
            Watch documents sync, process, and reconcile across your ledger system in real time, while keeping accountants in complete control.
          </p>
        </div>

        {/* Live Operations Panel */}
        <div className="w-full p-8 bg-white border border-gray-200/80 rounded-3xl shadow-xl overflow-hidden">
          
          <div className="flex items-center justify-between border-b border-gray-200/50 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Live Operations Engine</span>
            </div>
            
            <div className="flex gap-2">
              {workflowSteps.map((step, idx) => (
                <button
                  key={step.id}
                  onClick={() => setActiveStep(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    activeStep === idx ? 'bg-nearblack scale-125' : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Connected Steps Grid */}
          <div className="relative grid grid-cols-2 md:grid-cols-6 gap-6 z-10">
            {/* SVG Connecting Lines (desktop only) */}
            <div className="absolute inset-0 hidden md:block pointer-events-none z-0">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <line 
                  x1="8.33%" 
                  y1="32" 
                  x2="91.67%" 
                  y2="32" 
                  fill="none" 
                  stroke="#E2E8F0" 
                  strokeWidth="3" 
                  strokeLinecap="round" 
                  strokeDasharray="6, 6"
                />
                
                {/* Glowing Flow Indicator */}
                <motion.line 
                  x1="8.33%" 
                  y1="32" 
                  x2="91.67%" 
                  y2="32" 
                  fill="none" 
                  stroke="#3B82F6" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                  initial={{ strokeDasharray: '40 160', strokeDashoffset: 200 }}
                  animate={{ strokeDashoffset: -200 }}
                  transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                />
              </svg>
            </div>

            {/* Steps Rendering */}
            {workflowSteps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activeStep === idx;
              const isPast = idx < activeStep;

              return (
                <div 
                  key={step.id} 
                  className="flex flex-col items-center text-center cursor-pointer group relative z-10"
                  onClick={() => setActiveStep(idx)}
                >
                  {/* Outer ring */}
                  <motion.div 
                    className={`relative w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      isActive 
                        ? 'border-blue-500 bg-[#EFF6FF] shadow-lg shadow-blue-500/10' 
                        : isPast 
                          ? 'border-emerald-500 bg-[#ECFDF5]' 
                          : 'border-gray-200 bg-white hover:border-gray-300 shadow-sm'
                    }`}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Icon className={`w-6 h-6 transition-colors duration-300 ${
                      isActive 
                        ? 'text-blue-600' 
                        : isPast 
                          ? 'text-emerald-600' 
                          : 'text-gray-400 group-hover:text-nearblack'
                    }`} />

                    {/* Sparkle overlay for AI node */}
                    {step.id === 'ai' && isActive && (
                      <motion.div 
                        className="absolute -top-1.5 -right-1.5 bg-purple-500 text-white p-0.5 rounded-full shadow-sm"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                      >
                        <Sparkles className="w-3 h-3" />
                      </motion.div>
                    )}
                  </motion.div>

                  <h3 className={`mt-4 text-xs font-semibold tracking-wide transition-colors ${
                    isActive ? 'text-nearblack font-bold' : 'text-gray-500'
                  }`}>
                    {step.label}
                  </h3>

                  <p className="mt-1 text-[10px] text-gray-400 max-w-[130px] hidden md:block">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Details Card Panel representing what's happening at the active step */}
          <div className="mt-8 bg-gray-50/50 border border-gray-100 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                {React.createElement(workflowSteps[activeStep].icon, { className: `w-6 h-6 ${workflowSteps[activeStep].color}` })}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400">Step {activeStep + 1} of 6</span>
                  <span className="text-xs text-gray-300">•</span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-gray-200/50 text-gray-600 capitalize">{workflowSteps[activeStep].id}</span>
                </div>
                <h4 className="text-sm font-semibold text-nearblack mt-0.5">{workflowSteps[activeStep].label}</h4>
                <p className="text-xs text-gray-500 mt-1 max-w-xl">{workflowSteps[activeStep].desc}. The platform coordinates structured file parsing, ledger categorization, cross-platform synchronization, and audit readiness asynchronously.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="text-[10px] text-gray-400 block font-medium">SYSTEM STATUS</span>
                <span className="text-xs font-bold text-emerald-500">Autonomous Sync Active</span>
              </div>
              <button 
                onClick={() => setActiveStep((prev) => (prev + 1) % workflowSteps.length)}
                className="flex items-center gap-1.5 px-4 py-2 bg-nearblack hover:bg-nearblack/90 text-white text-xs font-semibold rounded-lg transition-all"
              >
                <span>Trigger Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
