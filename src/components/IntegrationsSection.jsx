import React from 'react';
import { Link } from 'react-router-dom';
import AegisLogo from './AegisLogo';
import { BrandLogo } from './BrandLogos';

const INTEGRATIONS = [
  { name: 'QuickBooks', pos: 'lg:top-[16%] lg:left-[18%]' },
  { name: 'Stripe', pos: 'lg:top-[6%] lg:left-[33%]' },
  { name: 'Gemini AI', pos: 'lg:top-[44%] lg:left-[26%]' },
  { name: 'Supabase', pos: 'lg:bottom-[14%] lg:left-[19%]' },
  { name: 'Xero', pos: 'lg:top-[6%] lg:right-[33%]' },
  { name: 'Google Workspace', pos: 'lg:top-[16%] lg:right-[18%]' },
  { name: 'NetSuite', pos: 'lg:bottom-[8%] lg:right-[33%]' },
  { name: 'Slack', pos: 'lg:bottom-[14%] lg:right-[18%]' },
];

export default function IntegrationsSection() {
  return (
    <section id="integrations" className="py-20 lg:py-28 bg-[#F6F5EC] overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <h2 className="font-editorial text-3xl sm:text-[44px] lg:text-[48px] text-[#111111] tracking-[-0.03em] leading-[1.08]">
          Integrates with all popular tools
        </h2>
        <p className="mt-4 text-sm sm:text-base text-[#54524B] max-w-lg mx-auto">
          Connect your accounting, payments, workspace, and data stack seamlessly.
        </p>

        {/* Orbital Hub Visualization */}
        <div className="relative mt-12 sm:mt-14 lg:h-[380px] flex flex-col items-center justify-center">
          {/* Concentric Orbital Rings */}
          <svg
            className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full"
            viewBox="0 0 900 380"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="450" cy="190" r="110" stroke="#DDD9C6" strokeWidth="1.2" />
            <circle cx="450" cy="190" r="165" stroke="#DDD9C6" strokeWidth="1.2" />
            <circle cx="450" cy="190" r="225" stroke="#DDD9C6" strokeWidth="1.2" />
            <circle cx="450" cy="190" r="295" stroke="#E5E2D2" strokeWidth="1.1" />
          </svg>

          {/* Center Pitch-Black Hub */}
          <Link
            to="/dashboard/ledgers"
            className="relative z-10 w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-[#0B0B0B] text-white flex flex-col items-center justify-center gap-2 shadow-[0_18px_40px_rgba(11,11,11,0.22)] hover:scale-105 transition-transform"
          >
            <AegisLogo tone="light" className="w-9 h-9" />
            <span className="text-xs sm:text-sm font-extrabold tracking-tight">Aegis AI</span>
          </Link>

          {/* Orbit Badges (floating on desktop, crisp grid on mobile/tablet) */}
          <div className="mt-8 lg:mt-0 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl lg:max-w-none lg:contents">
            {INTEGRATIONS.map((tool) => (
              <Link
                key={tool.name}
                to="/dashboard/ledgers"
                className={`lg:absolute ${tool.pos} z-20 bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-2xl lg:rounded-full lg:w-[104px] lg:h-[104px] p-2.5 flex flex-col items-center justify-center gap-1.5 shadow-[0_8px_22px_rgba(11,11,11,0.06)] hover:-translate-y-1 transition-all`}
              >
                <BrandLogo name={tool.name} className="w-9 h-9 shrink-0" />
                <span className="text-[10px] font-bold text-[#111111] leading-tight text-center">
                  {tool.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
