import React, { useState, useEffect } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ODOO_MODULES } from '../config/odooModules';
import AegisLogo from './AegisLogo';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 18);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#F6F5EC]/92 backdrop-blur-md border-b border-[#E2E0D0]'
          : 'bg-transparent border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <AegisLogo className="w-6 h-6 transition-transform group-hover:scale-105" />
          <span className="font-extrabold text-[18px] text-[#0B0B0B] tracking-[-0.02em]">
            Aegis AI
          </span>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-semibold text-[#222220]">
          <div className="group relative flex items-center gap-1 hover:text-[#0B0B0B] cursor-pointer py-2 transition-colors">
            <span>Apps</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#6E6C64] group-hover:text-[#0B0B0B] transition-colors" />
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-72 bg-white border-[1.5px] border-[#0B0B0B] rounded-2xl shadow-xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-200 p-2 grid grid-cols-2 gap-1">
              {ODOO_MODULES.map((mod) => (
                <Link
                  key={mod.id}
                  to={mod.homePath}
                  className="px-3 py-2 rounded-xl hover:bg-[#F6F5EC] text-[#111111] font-semibold text-xs transition-colors flex items-center gap-2"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: mod.swatch || '#FAD337' }}
                  />
                  <span className="truncate">{mod.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <a href="#apps" className="hover:text-[#0B0B0B] transition-colors">
            Modules
          </a>
          <a href="#solutions" className="hover:text-[#0B0B0B] transition-colors">
            Solutions
          </a>
          <a href="#pricing" className="hover:text-[#0B0B0B] transition-colors">
            Pricing
          </a>
          <a href="#reviews" className="hover:text-[#0B0B0B] transition-colors">
            Reviews
          </a>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-5">
          <Link
            to="/auth"
            className="text-[13px] font-semibold text-[#222220] hover:text-[#0B0B0B] transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/dashboard/apps"
            className="px-5 py-2.5 text-[13px] font-semibold text-white bg-[#0B0B0B] rounded-full hover:bg-[#232320] transition-colors shadow-xs"
          >
            Launch Apps
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
          className="md:hidden p-2 text-[#0B0B0B] cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#F6F5EC] border-b border-[#E2E0D0] px-6 py-5 flex flex-col gap-3.5 text-sm font-semibold text-[#111111] shadow-lg">
          <a href="#apps" onClick={() => setMobileMenuOpen(false)}>Modules</a>
          <a href="#solutions" onClick={() => setMobileMenuOpen(false)}>Solutions</a>
          <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
          <a href="#reviews" onClick={() => setMobileMenuOpen(false)}>Reviews</a>
          <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>Sign in</Link>
          <Link
            to="/dashboard/apps"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-1 py-3 text-center rounded-full bg-[#0B0B0B] text-white text-xs font-semibold"
          >
            Launch Apps
          </Link>
        </div>
      )}
    </header>
  );
}
