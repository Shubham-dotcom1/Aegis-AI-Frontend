import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="bg-[#090A0C] py-32 relative overflow-hidden z-10">
      
      {/* Background glow overlay */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center px-6 relative z-10 flex flex-col items-center">
        
        {/* Sparkle badge */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-400 mb-8"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Get Started Today
        </motion.div>

        {/* Heading */}
        <h2 className="font-editorial text-4xl sm:text-6xl md:text-7xl text-white tracking-tight leading-tight max-w-3xl">
          Ready to eliminate repetitive finance work?
        </h2>
        
        <p className="mt-8 text-gray-400 text-sm md:text-base max-w-xl leading-relaxed">
          Plug autonomous invoice processing, exception checking, and QuickBooks sync directly into your setup. Book an executive briefing with our engineers.
        </p>

        {/* Buttons */}
        <div className="mt-12 flex flex-col sm:flex-row items-center gap-4">
          <button className="flex items-center gap-2 px-8 py-4 bg-white text-nearblack font-semibold rounded-full hover:bg-gray-100 transition-colors shadow-lg group">
            <span>Book Your Demo</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button className="px-8 py-4 bg-transparent border border-white/20 text-white font-semibold rounded-full hover:border-white/40 transition-colors">
            See Platform
          </button>
        </div>

      </div>
    </section>
  );
}
