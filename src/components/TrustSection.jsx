import React from 'react';
import { motion } from 'framer-motion';

const integrations = [
  { name: 'QuickBooks', logo: (
    <svg className="h-6 w-auto" viewBox="0 0 120 30" fill="currentColor">
      <circle cx="15" cy="15" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M11 15h8M15 11v8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <text x="32" y="21" fontFamily="Inter" fontWeight="700" fontSize="13" letterSpacing="-0.5">QuickBooks</text>
    </svg>
  )},
  { name: 'Xero', logo: (
    <svg className="h-6 w-auto" viewBox="0 0 80 30" fill="currentColor">
      <circle cx="15" cy="15" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="15" cy="15" r="3" fill="currentColor" />
      <text x="32" y="21" fontFamily="Inter" fontWeight="700" fontSize="14" letterSpacing="-0.5">xero</text>
    </svg>
  )},
  { name: 'NetSuite', logo: (
    <svg className="h-6 w-auto" viewBox="0 0 120 30" fill="currentColor">
      <path d="M15 5 L5 25 L25 25 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="32" y="21" fontFamily="Inter" fontWeight="800" fontSize="13" letterSpacing="0.2">NETSUITE</text>
    </svg>
  )},
  { name: 'Stripe', logo: (
    <svg className="h-6 w-auto" viewBox="0 0 80 30" fill="currentColor">
      <path d="M12 5h6v4h-6zm0 6h6v14h-6z" className="hidden" />
      <text x="10" y="22" fontFamily="Inter" fontWeight="900" fontSize="18" letterSpacing="-0.8">stripe</text>
    </svg>
  )},
  { name: 'Google Drive', logo: (
    <svg className="h-6 w-auto" viewBox="0 0 120 30" fill="currentColor">
      <path d="M5 23L10 5h10L5 23zm12-2l8-13h9l-8 13h-9zM7 23h20l-5-5H12l-5 5z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <text x="36" y="21" fontFamily="Inter" fontWeight="600" fontSize="13">Google Drive</text>
    </svg>
  )},
  { name: 'Excel', logo: (
    <svg className="h-6 w-auto" viewBox="0 0 90 30" fill="currentColor">
      <rect x="5" y="6" width="16" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M9 10l8 10M17 10l-8 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <text x="28" y="21" fontFamily="Inter" fontWeight="700" fontSize="14" letterSpacing="-0.5">Excel</text>
    </svg>
  )},
  { name: 'Slack', logo: (
    <svg className="h-6 w-auto" viewBox="0 0 90 30" fill="currentColor">
      <circle cx="12" cy="15" r="4" fill="currentColor" />
      <rect x="18" y="11" width="8" height="8" rx="2" fill="currentColor" />
      <text x="32" y="21" fontFamily="Inter" fontWeight="800" fontSize="15" letterSpacing="-0.5">slack</text>
    </svg>
  )},
  { name: 'Payroll', logo: (
    <svg className="h-6 w-auto" viewBox="0 0 100 30" fill="currentColor">
      <rect x="5" y="8" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="14" cy="15" r="2.5" fill="currentColor" />
      <text x="29" y="20" fontFamily="Inter" fontWeight="700" fontSize="13" letterSpacing="0.2">PAYROLL</text>
    </svg>
  )}
];

export default function TrustSection() {
  return (
    <section className="py-16 bg-bg-offwhite border-y border-gray-100 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-gray-400 mb-10">
          Trusted by finance teams using industry standard integrations
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8 items-center justify-items-center">
          {integrations.map((item, idx) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: idx * 0.05 }}
              whileHover={{ scale: 1.05, y: -2 }}
              className="text-gray-400 hover:text-nearblack transition-colors duration-300 cursor-pointer"
            >
              {item.logo}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
