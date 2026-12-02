import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const PLANS = [
  {
    name: 'Starter',
    monthly: '$0',
    yearly: '$0',
    desc: 'For solo bookkeepers & single-app use',
    features: ['1 module included', 'Unlimited contacts', 'Standard document vault'],
    cta: 'Start free',
    highlight: false,
  },
  {
    name: 'Standard Suite',
    monthly: '$24',
    yearly: '$19',
    desc: 'For growing finance & accounting firms',
    features: [
      'All 10 modular apps unlocked',
      'Gemini AI OCR & Copilot',
      'Automated client reminders',
    ],
    cta: 'Get started now',
    highlight: true,
  },
  {
    name: 'Enterprise',
    monthly: '$37',
    yearly: '$29',
    desc: 'Multi-company consolidation & audit',
    features: [
      'Multi-workspace switching',
      'Postgres RLS & RBAC',
      'Custom AI workflows & API',
    ],
    cta: 'Create workspace',
    highlight: false,
  },
];

export default function PricingSection() {
  const [billing, setBilling] = useState('monthly');

  return (
    <section id="pricing" className="py-20 lg:py-28 bg-[#F6F5EC]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Heading + Toggle */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-editorial text-3xl sm:text-[44px] lg:text-[48px] text-[#111111] tracking-[-0.03em] leading-[1.08]">
            Plans to find the right solution
          </h2>

          {/* Monthly / Yearly Toggle + Curved Arrow */}
          <div className="mt-7 inline-flex items-center justify-center relative">
            <div className="bg-[#E5E3D4] p-1 rounded-full inline-flex items-center gap-1 border border-[#D9D6C5]">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`px-5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                  billing === 'monthly'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#55544E] hover:text-[#111111]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`px-5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                  billing === 'yearly'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#55544E] hover:text-[#111111]'
                }`}
              >
                Yearly
              </button>
            </div>

            {/* Playful curved arrow beside toggle */}
            <svg
              className="hidden sm:block absolute -right-12 top-0.5 w-8 h-8 text-[#0B0B0B]"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M24 30C27 21 23 12 11 9"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M15 5L10 8.8L13.5 13.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* 3 Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          {PLANS.map((plan) => {
            const displayPrice = billing === 'yearly' ? plan.yearly : plan.monthly;
            return (
              <div
                key={plan.name}
                className={`rounded-[20px] p-7 sm:p-8 flex flex-col justify-between text-center transition-transform duration-200 hover:-translate-y-1 ${
                  plan.highlight
                    ? 'bg-[#FAD337] border-[1.5px] border-[#0B0B0B] shadow-[0_18px_38px_-14px_rgba(11,11,11,0.16)]'
                    : 'bg-white border border-[#E2E0D0] shadow-[0_4px_16px_rgba(11,11,11,0.03)]'
                }`}
              >
                <div>
                  <h3 className="text-lg sm:text-[20px] font-extrabold text-[#111111]">
                    {plan.name}
                  </h3>

                  <div className="mt-4 flex items-baseline justify-center gap-1">
                    <span className="text-4xl sm:text-[46px] font-extrabold tracking-[-0.03em] text-[#0B0B0B]">
                      {displayPrice}
                    </span>
                    <span className="text-sm font-medium text-[#54524B]">/month</span>
                  </div>

                  <p className="mt-3 text-[13px] font-medium text-[#3F3E38] leading-snug max-w-[230px] mx-auto">
                    {plan.desc}
                  </p>

                  <div
                    className={`my-6 border-t ${
                      plan.highlight ? 'border-[#0B0B0B]/15' : 'border-[#ECE9DB]'
                    }`}
                  />

                  <ul className="space-y-3 text-left max-w-[240px] mx-auto">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-center gap-2.5 text-[13px] font-medium text-[#111111]"
                      >
                        <Check className="w-4 h-4 text-[#0B0B0B] stroke-[2.2] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/auth"
                  className={`mt-8 w-full py-3 rounded-full text-[13px] font-bold transition-colors ${
                    plan.highlight
                      ? 'bg-[#0B0B0B] hover:bg-[#222220] text-white'
                      : 'bg-white hover:bg-[#F6F5EC] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
