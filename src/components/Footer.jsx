import React from 'react';
import { Link } from 'react-router-dom';
import AegisLogo from './AegisLogo';

export default function Footer() {
  return (
    <footer className="bg-[#EFECE0] border-t border-[#DFDDD0] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
          {/* Left Brand Block */}
          <div className="md:col-span-5 flex flex-col gap-3.5">
            <Link to="/" className="inline-flex items-center gap-2.5 w-fit">
              <AegisLogo className="w-6 h-6" />
              <span className="font-extrabold text-[18px] tracking-[-0.02em] text-[#0B0B0B]">
                Aegis AI
              </span>
            </Link>
            <p className="text-[13px] text-[#54524B] max-w-xs leading-relaxed">
              Autonomous financial intelligence and reconciliation for modern teams.
            </p>
          </div>

          {/* Right Link Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h4 className="text-xs font-extrabold text-[#111111] mb-4">Apps</h4>
              <ul className="space-y-2.5 text-[13px] text-[#54524B] font-medium">
                <li>
                  <a href="#integrations" className="hover:text-[#0B0B0B] transition-colors">
                    Integrations
                  </a>
                </li>
                <li>
                  <Link to="/dashboard/invoices" className="hover:text-[#0B0B0B] transition-colors">
                    Accounting
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/workflows" className="hover:text-[#0B0B0B] transition-colors">
                    Workflows
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/settings" className="hover:text-[#0B0B0B] transition-colors">
                    API
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-extrabold text-[#111111] mb-4">Platform</h4>
              <ul className="space-y-2.5 text-[13px] text-[#54524B] font-medium">
                <li>
                  <Link to="/dashboard" className="hover:text-[#0B0B0B] transition-colors">
                    Overview
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/compliance" className="hover:text-[#0B0B0B] transition-colors">
                    Security
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/command-center" className="hover:text-[#0B0B0B] transition-colors">
                    Automation
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/apps" className="hover:text-[#0B0B0B] transition-colors">
                    All Apps
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-extrabold text-[#111111] mb-4">Company</h4>
              <ul className="space-y-2.5 text-[13px] text-[#54524B] font-medium">
                <li>
                  <a href="#solutions" className="hover:text-[#0B0B0B] transition-colors">
                    Solutions
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-[#0B0B0B] transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="hover:text-[#0B0B0B] transition-colors">
                    Reviews
                  </a>
                </li>
                <li>
                  <Link to="/auth" className="hover:text-[#0B0B0B] transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-7 border-t border-[#DCD9C8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6C64] font-medium">
          <span>&copy; 2026 Aegis AI. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <a href="#apps" className="hover:text-[#0B0B0B] transition-colors">
              Privacy
            </a>
            <a href="#pricing" className="hover:text-[#0B0B0B] transition-colors">
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
