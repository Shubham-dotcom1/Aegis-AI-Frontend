import React, { useState } from 'react';
import { Star } from 'lucide-react';

const REVIEWS = [
  {
    name: 'Elena Rostova',
    role: 'Controller',
    initials: 'ER',
    avatarBg: '#FAD337',
    quote:
      '"Aegis AI cut our month-end reconciliation from three days to two hours. Every bank feed and ledger entry matches automatically."',
  },
  {
    name: 'Marcus Vance',
    role: 'Managing Partner',
    initials: 'MV',
    avatarBg: '#7AE582',
    quote:
      '"Invoice OCR actually works out of the box. We scan vendor PDFs and line items flow straight into approvals without manual entry."',
  },
  {
    name: 'Priya Nair',
    role: 'Finance Lead',
    initials: 'PN',
    avatarBg: '#FF99C8',
    quote:
      '"Having CRM, invoicing, and accounting in one Odoo-style suite replaced four disconnected tools for our finance team."',
  },
  {
    name: 'David Lindqvist',
    role: 'VP of Finance',
    initials: 'DL',
    avatarBg: '#8DE3EE',
    quote:
      '"Our multi-entity close used to be spreadsheet chaos. Aegis AI flags anomalies early and keeps every audit trail spotless."',
  },
  {
    name: 'Hannah Chen',
    role: 'Head of Operations',
    initials: 'HC',
    avatarBg: '#FF7A2F',
    quote:
      '"Quote-to-cash feels effortless now. Sales updates trigger billing schedules and ledger entries in real time."',
  },
  {
    name: 'Tomas Alvarez',
    role: 'Chief Financial Officer',
    initials: 'TA',
    avatarBg: '#9B8AFB',
    quote:
      '"Clean, fast, and built for real operators. Our controllers save twelve hours every week on payables and reconciliation."',
  },
];

const EXTRA_METRICS = [
  { label: 'Average Close Time Reduction', value: '68% Faster' },
  { label: 'Invoice OCR Field Accuracy', value: '99.4%' },
  { label: 'Firm Satisfaction Score', value: '4.9 / 5.0' },
];

export default function ReviewsSection() {
  const [showMetrics, setShowMetrics] = useState(false);

  return (
    <section id="reviews" className="py-20 lg:py-26 bg-[#F6F5EC]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Row: Heading + Pill Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 sm:mb-12">
          <h2 className="font-editorial text-3xl sm:text-[42px] lg:text-[46px] text-[#111111] tracking-[-0.03em] leading-[1.08]">
            Reviews from our real users
          </h2>

          <button
            type="button"
            onClick={() => setShowMetrics((v) => !v)}
            className="self-start sm:self-auto px-6 py-3 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer shrink-0"
          >
            {showMetrics ? 'Hide verified metrics' : 'See all reviews'}
          </button>
        </div>

        {showMetrics && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {EXTRA_METRICS.map((m) => (
              <div
                key={m.label}
                className="bg-white border-[1.5px] border-[#0B0B0B] rounded-2xl px-5 py-4 flex items-center justify-between"
              >
                <span className="text-xs font-semibold text-[#54524B]">{m.label}</span>
                <span className="text-base font-extrabold text-[#111111]">{m.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* 3x2 White Bordered Review Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {REVIEWS.map((review) => (
            <article
              key={review.name}
              className="bg-white border border-[#E2E0D0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-[0_2px_10px_rgba(11,11,11,0.03)] hover:border-[#0B0B0B]/40 transition-colors"
            >
              <div>
                {/* 5 Emerald Stars */}
                <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-[#00B67A] text-[#00B67A]"
                    />
                  ))}
                </div>

                <p className="mt-4 text-[13.5px] sm:text-[14px] leading-[1.6] text-[#222220] font-medium">
                  {review.quote}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <div
                  style={{ backgroundColor: review.avatarBg }}
                  className="w-9 h-9 rounded-full border border-[#0B0B0B]/20 flex items-center justify-center text-xs font-extrabold text-[#0B0B0B] shrink-0"
                >
                  {review.initials}
                </div>
                <div>
                  <div className="text-[13px] font-bold text-[#111111] leading-tight">
                    {review.name}
                  </div>
                  <div className="text-[11.5px] text-[#6E6C64] mt-0.5">{review.role}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
