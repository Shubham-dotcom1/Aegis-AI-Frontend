import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [activeTab, setActiveTab] = useState('Firm Workspace');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-[#FCFCFB]/85 backdrop-blur-md border-b border-gray-200/40 shadow-sm' 
        : 'bg-transparent border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        
        {/* Left Side: Logo & Segment Control Toggle */}
        <div className="flex items-center gap-6">
          {/* Logo Icon matching Image 1 */}
          <a href="#" className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#111111" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <span className="font-bold text-base text-nearblack tracking-tight">Aegis AI</span>
          </a>

          {/* Segment Control Toggle - border outline container matching Image 1 */}
          <div className="hidden md:flex bg-transparent p-0.5 rounded-full border border-gray-300 relative">
            {['Firm Workspace', 'Client Portal'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative px-4 py-1 text-xs font-semibold rounded-full transition-colors z-10 duration-200 ${
                  activeTab === tab ? 'text-nearblack' : 'text-gray-500 hover:text-nearblack'
                }`}
              >
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeNavSegment"
                    className="absolute inset-0 bg-transparent border border-nearblack rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-20">{tab}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          <a href="#solutions" className="text-xs font-semibold text-gray-600 hover:text-nearblack transition-colors">
            Solutions
          </a>
          <div className="group relative flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-nearblack cursor-pointer transition-colors">
            <span>Services</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover:text-nearblack transition-colors" />
            
            {/* Dropdown Menu */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300 p-2">
              <a href="#" className="block px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 rounded-lg">AI Bookkeeping</a>
              <a href="#" className="block px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 rounded-lg">AP & AR Automation</a>
              <a href="#" className="block px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 rounded-lg">Ledger Reconciliation</a>
              <a href="#" className="block px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 rounded-lg">Compliance Audit</a>
            </div>
          </div>
          <a href="#about" className="text-xs font-semibold text-gray-600 hover:text-nearblack transition-colors">
            About us
          </a>
          <a href="#blog" className="text-xs font-semibold text-gray-600 hover:text-nearblack transition-colors">
            Blog
          </a>
        </nav>

        {/* Right Side: CTA Button */}
        <div className="hidden md:flex items-center gap-4">
          <Link to="/dashboard" className="px-6 py-2 text-xs font-semibold text-nearblack border border-nearblack rounded-full hover:bg-nearblack hover:text-white transition-all duration-300">
            Dashboard
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-nearblack"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute top-20 left-0 w-full bg-white border-b border-gray-100 flex flex-col p-6 gap-4 shadow-lg md:hidden"
        >
          <div className="flex bg-gray-150 p-1 rounded-full border border-gray-200/50 self-start">
            {['Firm Workspace', 'Client Portal'].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setMobileMenuOpen(false);
                }}
                className={`relative px-4 py-1.5 text-xs font-medium rounded-full transition-colors z-10 ${
                  activeTab === tab ? 'text-nearblack font-semibold' : 'text-gray-500'
                }`}
              >
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeNavSegmentMobile"
                    className="absolute inset-0 bg-white rounded-full shadow-sm"
                  />
                )}
                <span className="relative z-20">{tab}</span>
              </button>
            ))}
          </div>
          <a 
            href="#solutions" 
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-gray-700 hover:text-nearblack py-2"
          >
            Solutions
          </a>
          <a 
            href="#services" 
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-gray-700 hover:text-nearblack py-2"
          >
            Services
          </a>
          <a 
            href="#about" 
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-gray-700 hover:text-nearblack py-2"
          >
            About us
          </a>
          <a 
            href="#blog" 
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-gray-700 hover:text-nearblack py-2"
          >
            Blog
          </a>
          <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="w-full mt-4 py-3 text-center text-sm font-semibold text-white bg-nearblack rounded-full hover:bg-nearblack/90 transition-colors block">
            Dashboard
          </Link>
        </motion.div>
      )}
    </header>
  );
}
