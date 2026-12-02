import React from 'react';

/**
 * Geometric split-shield emblem for Aegis AI matching the editorial cream/black visual system.
 */
export default function AegisLogo({ className = 'w-6 h-6', tone = 'dark' }) {
  const strokeColor = tone === 'light' ? '#FFFFFF' : '#0B0B0B';
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2.5L4.5 5.8V11.6C4.5 16.4 7.7 20.6 12 22V2.5Z"
        fill={strokeColor}
      />
      <path
        d="M12 2.5L19.5 5.8V11.6C19.5 16.4 16.3 20.6 12 22C7.7 20.6 4.5 16.4 4.5 11.6V5.8L12 2.5Z"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
