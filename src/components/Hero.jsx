import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Cpu, FileText, Mail, Database, Play, Sparkle, Terminal, ShieldCheck, Check } from 'lucide-react';

export default function Hero() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen flex items-center overflow-hidden bg-[#FCFCFB] pt-28 pb-20 border-b border-gray-100 relative z-10"
    >
      {/* Background Grid & Radial Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_65%_-10%,rgba(59,130,246,0.08),rgba(255,255,255,0))] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(17,17,17,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(17,17,17,0.012)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />

      {/* Glow Spheres */}
      <div className="absolute top-[20%] right-[10%] w-[350px] h-[350px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[10%] w-[300px] h-[300px] bg-emerald-600/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full relative z-10">
        
        {/* Left Column: Headline and CTAs */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          
          {/* Floating AI pill */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-1.5 bg-[#E8F3F7]/95 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-600 mb-6 border border-blue-200/30 backdrop-blur-sm shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Meet Aegis OS: The AI-First Accounting Paradigm</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="font-editorial text-5xl sm:text-6xl lg:text-7.5xl leading-[1.05] text-nearblack tracking-tight max-w-xl"
          >
            Accounting.<br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 bg-clip-text text-transparent">Powered by Intelligence.</span>
          </motion.h1>

          {/* Subhead */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-sm sm:text-base text-gray-500 max-w-md leading-relaxed font-sans"
          >
            Aegis AI is the autonomous operating system for accounting and finance firms. Auto-collect client statements, parse fields via Gemini, and reconcile ledgers without manual chores.
          </motion.p>

          {/* CTAs */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto z-20"
          >
            <a href="#dashboard-preview" className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-nearblack hover:bg-nearblack/90 text-white text-sm font-semibold rounded-full shadow-lg transition-all duration-300 group">
              <span>Explore Dashboard</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            
            <a href="#solutions" className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 bg-white border border-nearblack/30 text-nearblack text-sm font-semibold rounded-full hover:bg-gray-50 transition-all duration-300">
              <Play className="w-3.5 h-3.5 fill-blue-500/10 text-blue-600" />
              <span>Watch Demo</span>
            </a>
          </motion.div>

          {/* Mini Partners Line */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-12 pt-8 border-t border-gray-200/50 w-full"
          >
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-4">Integrates with</span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold text-gray-400">
              <span className="hover:text-nearblack transition-colors">QuickBooks</span>
              <span className="hover:text-nearblack transition-colors">Xero</span>
              <span className="hover:text-nearblack transition-colors">Sage Intacct</span>
              <span className="hover:text-nearblack transition-colors">NetSuite</span>
            </div>
          </motion.div>

        </div>

        {/* Right Column: Layered 3D Asymmetrical Workspace */}
        <div className="lg:col-span-6 flex justify-center items-center h-[500px] w-full relative">
          
          {/* Parallax Wrapper */}
          <motion.div
            style={{
              rotateX: mousePos.y * -10,
              rotateY: mousePos.x * 10,
              transformStyle: 'preserve-3d',
            }}
            className="relative w-full max-w-[480px] h-[380px] transition-all duration-200"
          >
            
            {/* 1. Main Background Console Window */}
            <div 
              className="absolute inset-0 bg-[#0B0C0E] border border-gray-800 rounded-2xl shadow-2xl p-5 flex flex-col justify-between text-left font-mono"
              style={{ transform: 'translateZ(0px)' }}
            >
              {/* Terminal Window Header */}
              <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                </div>
                <span className="text-[10px] text-gray-600">aegis-core-terminal</span>
                <Terminal className="w-3.5 h-3.5 text-gray-700" />
              </div>

              {/* Console Logs */}
              <div className="flex-1 py-4 space-y-2.5 text-[10px] text-gray-400">
                <div className="flex items-center gap-1.5">
                  <span className="text-blue-500">➜</span>
                  <span className="text-white">aegis-os --listen --firm="Apex Tax"</span>
                </div>
                <div className="text-gray-500">[INFO] Connection established to QuickBooks API.</div>
                <div className="text-gray-500 flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-center font-bold text-[8px]">✓</span>
                  <span>Ingested client attachment (ChaseStmt_July.pdf)</span>
                </div>
                <div className="text-purple-400 font-bold flex items-center gap-1">
                  <Sparkle className="w-3 h-3 animate-spin" />
                  <span>Gemini Model 2.0: Extracting document entities...</span>
                </div>
                <div className="text-gray-500">GL-Category: GL-5082 (Hosting & Infrastructure)</div>
              </div>

              {/* Terminal Footer */}
              <div className="border-t border-gray-850 pt-2 flex items-center justify-between text-[8px] text-gray-600">
                <span>Continuously monitoring standard firm inbox...</span>
                <span className="text-emerald-500 font-bold">● Active Sync</span>
              </div>
            </div>

            {/* 2. Floating Document Scanning Card (Overlap Top-Right) */}
            <motion.div 
              className="absolute -top-10 -right-4 bg-white border border-gray-200/80 p-4 rounded-xl shadow-xl w-[220px] flex flex-col gap-3 text-left"
              style={{ transform: 'translateZ(40px)' }}
              whileHover={{ y: -4, borderColor: '#3B82F6' }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/5 flex items-center justify-center border border-blue-500/10">
                    <FileText className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <h5 className="text-[10px] font-bold text-nearblack truncate max-w-[90px]">ChaseStmt_July.pdf</h5>
                    <span className="text-[7px] text-gray-400 font-mono">1.2 MB • PDF</span>
                  </div>
                </div>
                <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 border border-emerald-500/10">99.8%</span>
              </div>

              <hr className="border-gray-100" />

              <div className="space-y-1.5">
                <div className="flex justify-between text-[8px] text-gray-500">
                  <span>Reconciled Amount:</span>
                  <span className="font-mono text-nearblack font-bold">$14,892.40</span>
                </div>
                <div className="flex justify-between text-[8px] text-gray-500">
                  <span>Confidence Level:</span>
                  <span className="font-mono text-emerald-600 font-bold">Optimal Range</span>
                </div>
                <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "99.8%" }}
                    transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
                    className="bg-emerald-500 h-full"
                  />
                </div>
              </div>
            </motion.div>

            {/* 3. Floating AI Assistant Chat Bubble (Overlap Bottom-Left) */}
            <motion.div 
              className="absolute -bottom-8 -left-6 bg-white border border-gray-200/80 p-4 rounded-xl shadow-xl w-[240px] flex flex-col gap-2.5 text-left"
              style={{ transform: 'translateZ(30px)' }}
              whileHover={{ y: -4 }}
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow shadow-blue-500/20 text-white">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="text-[10px] font-bold text-nearblack leading-none">Aegis AI Copilot</h5>
                  <span className="text-[7px] text-gray-400 mt-0.5">Autonomous Agent Task</span>
                </div>
              </div>
              <p className="text-[9px] text-gray-500 leading-normal bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                "Found a $14,892 Chase transaction with missing invoice. Drafted reminder to Apex Ventures."
              </p>
              <div className="flex items-center justify-end gap-2">
                <button className="px-3 py-1 text-[8px] text-gray-400 hover:text-nearblack font-semibold">Discard</button>
                <button className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-[8px] font-bold rounded flex items-center gap-1 shadow-sm transition-colors">
                  <Check className="w-2.5 h-2.5" /> Approve & Send
                </button>
              </div>
            </motion.div>

            {/* 4. Mini Stats Dial Chip (Overlap Bottom-Right) */}
            <motion.div 
              className="absolute bottom-6 -right-8 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white p-4 rounded-xl shadow-xl w-[140px] h-[100px] flex flex-col justify-between text-left"
              style={{ transform: 'translateZ(50px)' }}
              whileHover={{ y: -4 }}
            >
              <div className="flex items-center justify-between">
                <Database className="w-4 h-4 opacity-80" />
                <span className="text-[8px] font-mono font-bold tracking-wider px-1.5 py-0.5 bg-white/20 rounded">LEDGER SYNC</span>
              </div>
              <div>
                <span className="text-lg font-bold font-mono">12.8k</span>
                <span className="text-[8px] opacity-80 block font-medium uppercase mt-0.5">Monthly operations</span>
              </div>
            </motion.div>

          </motion.div>
        </div>

      </div>
    </section>
  );
}
