import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-bg-offwhite border-t border-gray-200/50 py-16 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Top footer grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          
          {/* Logo & description (col-span 2) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-nearblack" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <span className="font-bold text-sm tracking-tight text-nearblack">aegis.ai</span>
            </div>
            <p className="text-xs text-gray-500 max-w-sm leading-relaxed">
              We build AI-powered Finance Operations Systems that automate repetitive finance operations without replacing your accountants or your existing software.
            </p>
            <div className="flex items-center gap-4 mt-4">
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-nearblack transition-colors" aria-label="LinkedIn">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-nearblack transition-colors" aria-label="YouTube">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                </svg>
              </a>
              <a href="mailto:hello@aegis.ai" className="text-gray-400 hover:text-nearblack transition-colors" aria-label="Email">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>
            </div>
          </div>

          {/* Links columns */}
          <div>
            <h4 className="text-xs font-semibold text-nearblack uppercase tracking-wider mb-4">Platform</h4>
            <ul className="flex flex-col gap-2.5 text-xs text-gray-500">
              <li><a href="#" className="hover:text-nearblack transition-colors">AI Ingest</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">GL Mapping</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">Integrations</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">Security Console</a></li>
            </ul>
          </div>

          {/* Column 2 */}
          <div>
            <h4 className="text-xs font-semibold text-nearblack uppercase tracking-wider mb-4">Resources</h4>
            <ul className="flex flex-col gap-2.5 text-xs text-gray-500">
              <li><a href="#" className="hover:text-nearblack transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">API Reference</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">System Status</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">Whitepaper</a></li>
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <h4 className="text-xs font-semibold text-nearblack uppercase tracking-wider mb-4">Company</h4>
            <ul className="flex flex-col gap-2.5 text-xs text-gray-500">
              <li><a href="#" className="hover:text-nearblack transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-nearblack transition-colors">Contact Sales</a></li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright/legal */}
        <div className="pt-8 border-t border-gray-200/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <span>&copy; {new Date().getFullYear()} Aegis AI. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-nearblack transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-nearblack transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-nearblack transition-colors">Security Policy</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
