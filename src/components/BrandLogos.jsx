import React from 'react';

export function QuickBooksLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#2CA01C" />
      <path
        d="M11.5 20a5.5 5.5 0 0 1 5.5-5.5h1v2.6h-1a2.9 2.9 0 1 0 0 5.8h1V14.5h2.6v13.8a2.2 2.2 0 0 1-2.6-2.1v-.7H17a5.5 5.5 0 0 1-5.5-5.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M28.5 20a5.5 5.5 0 0 1-5.5 5.5h-1v-2.6h1a2.9 2.9 0 1 0 0-5.8h-1v8.4h-2.6V11.7a2.2 2.2 0 0 1 2.6 2.1v.7h1a5.5 5.5 0 0 1 5.5 5.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function StripeLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#635BFF" />
      <path
        d="M18.6 16.3c0-1 .8-1.4 2.1-1.4 1.9 0 4.3.6 6.2 1.6v-5.8c-2.1-.8-4.1-1.2-6.2-1.2-5 0-8.4 2.6-8.4 7 0 6.8 9.4 5.7 9.4 8.7 0 1.2-1 1.6-2.4 1.6-2.1 0-4.8-.9-6.9-2v5.9c2.3 1 4.7 1.4 6.9 1.4 5.1 0 8.7-2.5 8.7-7 0-7.4-9.4-6-9.4-8.8Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function GeminiLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="gemini-grad" x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1C7ED6" />
          <stop offset="50%" stopColor="#7C5DFA" />
          <stop offset="100%" stopColor="#E65C7B" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="19" fill="#F6F5EC" stroke="#E2E0D0" strokeWidth="1.5" />
      <path
        d="M20 7.5c.6 6.5 6 11.9 12.5 12.5-6.5.6-11.9 6-12.5 12.5-.6-6.5-6-11.9-12.5-12.5C14 19.4 19.4 14 20 7.5Z"
        fill="url(#gemini-grad)"
      />
    </svg>
  );
}

export function SupabaseLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#1C1C1C" />
      <path
        d="M21.8 31.3c-.7.9-2.2.4-2.2-.8V21.5h8.8c1.6 0 2.5 1.8 1.5 3.1l-8.1 6.7Z"
        fill="#3ECF8E"
      />
      <path
        d="M18.2 8.7c.7-.9 2.2-.4 2.2.8v9H11.6c-1.6 0-2.5-1.8-1.5-3.1l8.1-6.7Z"
        fill="#3ECF8E"
        fillOpacity="0.72"
      />
    </svg>
  );
}

export function XeroLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#13B5EA" />
      <path
        d="M14.3 14.3 25.7 25.7M25.7 14.3 14.3 25.7"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoogleWorkspaceLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#FFFFFF" stroke="#E2E0D0" strokeWidth="1.5" />
      <path
        d="M31 20.3c0-.8-.1-1.6-.2-2.3H20v4.4h6.2c-.3 1.4-1.1 2.7-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5Z"
        fill="#4285F4"
      />
      <path
        d="M20 31.5c3.1 0 5.7-1 7.6-2.7l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H9.8v3c1.9 3.7 5.7 6.2 10.2 6.2Z"
        fill="#34A853"
      />
      <path
        d="M13.6 22.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3v-3H9.8A11.4 11.4 0 0 0 8.5 20c0 1.8.4 3.6 1.3 5.3l3.8-3Z"
        fill="#FBBC05"
      />
      <path
        d="M20 13c1.7 0 3.2.6 4.4 1.7l3.3-3.3C25.7 9.5 23.1 8.5 20 8.5c-4.5 0-8.3 2.5-10.2 6.2l3.8 3c.9-2.7 3.4-4.7 6.4-4.7Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function NetSuiteLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#182C3C" />
      <path d="M10.5 10.5h7.2v12.8l-7.2-7.8v-5Z" fill="#7CA0B8" />
      <path d="M29.5 29.5h-7.2V16.7l7.2 7.8v5Z" fill="#FFFFFF" />
      <path d="M10.5 19.5V29.5h5.2V25l-5.2-5.5Z" fill="#C74634" />
      <path d="M29.5 20.5V10.5h-5.2V15l5.2 5.5Z" fill="#C74634" />
    </svg>
  );
}

export function SlackLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#FFFFFF" stroke="#E2E0D0" strokeWidth="1.5" />
      {/* Left/Top-Left Cyan (#36C5F0) */}
      <rect x="9.5" y="16.2" width="7.2" height="3.2" rx="1.6" fill="#36C5F0" />
      <path d="M13.5 11.2a1.6 1.6 0 1 1 3.2 0v3.4h-1.6a1.6 1.6 0 0 1-1.6-1.6v-1.8Z" fill="#36C5F0" />
      {/* Top/Top-Right Green (#2EB67D) */}
      <rect x="20.6" y="9.5" width="3.2" height="7.2" rx="1.6" fill="#2EB67D" />
      <path d="M28.8 13.5a1.6 1.6 0 1 1 0 3.2h-3.4v-1.6a1.6 1.6 0 0 1 1.6-1.6h1.8Z" fill="#2EB67D" />
      {/* Right/Bottom-Right Yellow (#ECB22E) */}
      <rect x="23.3" y="20.6" width="7.2" height="3.2" rx="1.6" fill="#ECB22E" />
      <path d="M26.5 28.8a1.6 1.6 0 1 1-3.2 0v-3.4h1.6a1.6 1.6 0 0 1 1.6 1.6v1.8Z" fill="#ECB22E" />
      {/* Bottom/Bottom-Left Pink (#E01E5A) */}
      <rect x="16.2" y="23.3" width="3.2" height="7.2" rx="1.6" fill="#E01E5A" />
      <path d="M11.2 26.5a1.6 1.6 0 1 1 0-3.2h3.4v1.6a1.6 1.6 0 0 1-1.6 1.6h-1.8Z" fill="#E01E5A" />
    </svg>
  );
}

export function PlaidLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#0B0B0B" />
      <g stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 10 28 24M10 16 24 30M24 10 10 24M30 16 16 30" />
      </g>
    </svg>
  );
}

export function SageLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#00D639" />
      <text
        x="20"
        y="26"
        textAnchor="middle"
        fill="#0B0B0B"
        fontSize="15"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, Inter, sans-serif"
      >
        sage
      </text>
    </svg>
  );
}

export const BRAND_LOGO_MAP = {
  QuickBooks: QuickBooksLogo,
  'QuickBooks Online': QuickBooksLogo,
  Stripe: StripeLogo,
  'Stripe Payments': StripeLogo,
  'Gemini AI': GeminiLogo,
  Supabase: SupabaseLogo,
  Xero: XeroLogo,
  'Xero Cloud Accounting': XeroLogo,
  'Google Workspace': GoogleWorkspaceLogo,
  NetSuite: NetSuiteLogo,
  'Oracle NetSuite': NetSuiteLogo,
  Slack: SlackLogo,
  'Plaid Bank Feeds': PlaidLogo,
  'Sage Intacct': SageLogo,
};

export function BrandLogo({ name, className = 'w-7 h-7' }) {
  const LogoComponent = BRAND_LOGO_MAP[name];
  if (LogoComponent) {
    return <LogoComponent className={className} />;
  }
  return (
    <span className={`inline-flex items-center justify-center rounded-xl bg-[#0B0B0B] text-white font-extrabold text-xs ${className}`}>
      {(name || '?').slice(0, 2).toUpperCase()}
    </span>
  );
}
