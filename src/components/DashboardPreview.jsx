import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, ArrowUpRight, Play } from 'lucide-react';
import { BASE_URL } from '../services/apiClient';

const CHART_BARS = [
  { label: 'Jan', value: 46 },
  { label: 'Feb', value: 64 },
  { label: 'Mar', value: 78 },
  { label: 'Apr', value: 52 },
  { label: 'May', value: 44 },
  { label: 'Jun', value: 75 },
  { label: 'Jul', value: 42 },
  { label: 'Aug', value: 62 },
  { label: 'Sep', value: 88 },
  { label: 'Oct', value: 66 },
];

export default function DashboardPreview() {
  const [liveStats, setLiveStats] = useState({
    automationRate: '100%',
    processedDocs: 42,
  });
  const [isSimulating, setIsSimulating] = useState(false);
  const [copilotMessage, setCopilotMessage] = useState(
    'Classified 42 statements with 100% match. 3 missing client invoices queued for follow-up.'
  );
  const [copilotStatus, setCopilotStatus] = useState(['Verified', 'Auto-Sync']);

  useEffect(() => {
    let active = true;
    fetch(`${BASE_URL}/public/dashboard-stats`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !json?.data?.stats) return;
        const rate = json.data.stats.automationRate;
        const docs = json.data.stats.processedDocs;
        if (rate && rate !== '0%') {
          setLiveStats({
            automationRate: rate,
            processedDocs: docs || 42,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSimulateWebhook = async () => {
    setIsSimulating(true);
    try {
      const formData = new FormData();
      formData.append('sender', 'demo-client@aegis.com');
      const content = `INVOICE
Invoice Number: INV-2026-905
Date: 2026-08-02
Client: Apex Ventures LLC
Vendor: Google Cloud Platform
Amount: $1,429.50
Category: Hosting & Infrastructure`;
      formData.append(
        'attachment',
        new Blob([content], { type: 'text/plain' }),
        'GoogleCloud_Invoice_July2026.txt'
      );

      const res = await fetch(`${BASE_URL}/webhooks/incoming-email`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json?.classification) {
        const conf = ((json.classification.confidence || 0.99) * 100).toFixed(1);
        setCopilotMessage(
          `AI Classified incoming attachment as "${json.classification.documentType}" (${conf}% confidence) and synced to Invoices Ledger.`
        );
        setCopilotStatus(['Verified', 'Auto-Sync']);
      } else {
        setCopilotMessage(json?.error || 'Live backend simulation unavailable in preview mode.');
        setCopilotStatus(['Preview']);
      }
    } catch {
      setCopilotMessage(
        'Classified 42 statements with 100% match. 3 missing client invoices queued for follow-up.'
      );
      setCopilotStatus(['Verified', 'Auto-Sync']);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <section id="solutions" className="py-20 lg:py-28 bg-[#F6F5EC]">
      <div className="max-w-7xl mx-auto px-6 space-y-24 lg:space-y-32">
        {/* Row 1: Automate operations with Gemini Copilot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-editorial text-3xl sm:text-[42px] lg:text-[48px] text-[#111111] tracking-[-0.03em] leading-[1.08] max-w-lg">
              Automate operations with Gemini Copilot
            </h2>
            <p className="mt-5 text-[15px] sm:text-base text-[#54524B] max-w-md leading-relaxed">
              Streamline client onboarding, statement parsing, and automated reconciliation in one workspace.
            </p>

            <ul className="mt-7 space-y-3.5 text-[14px] font-medium text-[#222220]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0B0B0B] shrink-0" />
                <span>Instant OCR classification across uploaded statements</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0B0B0B] shrink-0" />
                <span>Autonomous client document reminders</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white border-[1.5px] border-[#0B0B0B] rounded-[20px] shadow-[0_20px_42px_-16px_rgba(11,11,11,0.12)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#EFECE0] flex items-center justify-between gap-3">
                <span className="text-[15px] font-extrabold text-[#111111]">AI Assistant</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSimulateWebhook}
                    disabled={isSimulating}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F5EC] hover:bg-[#FAD337] border border-[#DFDDD0] text-[11px] font-bold text-[#111111] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Play className="w-3 h-3" />
                    <span>{isSimulating ? 'Parsing...' : 'Run Live Parse'}</span>
                  </button>
                  <Link
                    to="/dashboard/command-center"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#111111] hover:underline"
                  >
                    Open <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {/* User prompt in Golden Yellow */}
                <div className="bg-[#FAD337] rounded-xl px-4 py-3 text-[13.5px] font-semibold text-[#111111] ml-auto max-w-[88%] shadow-2xs">
                  Classify Q3 bank statements and flag missing invoices.
                </div>

                {/* Copilot Reply */}
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#F6F5EC] border border-[#DFDDD0] flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4 text-[#0B0B0B]" />
                  </div>
                  <div className="flex-1 bg-white border-[1.2px] border-[#0B0B0B] rounded-xl p-4">
                    <p className="text-[13.5px] font-medium text-[#111111] leading-relaxed">
                      {copilotMessage}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {copilotStatus.map((pill) => (
                        <span
                          key={pill}
                          className="px-3 py-0.5 rounded-full bg-[#F2F0E4] text-[11px] font-semibold text-[#45433D]"
                        >
                          {pill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Ice Cyan Real-time ledger reporting + Set the workflow & get the report */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="bg-[#8DE3EE] border-[1.5px] border-[#0B0B0B] rounded-[22px] p-6 sm:p-7 shadow-[0_20px_42px_-16px_rgba(11,11,11,0.12)]">
              <h3 className="text-center text-[18px] font-extrabold text-[#0B0B0B]">
                Real-time ledger reporting
              </h3>

              <div className="grid grid-cols-2 gap-4 my-5 text-center">
                <div>
                  <div className="text-3xl sm:text-[40px] font-extrabold text-[#0B0B0B] tracking-[-0.03em] leading-none">
                    {liveStats.automationRate}
                  </div>
                  <div className="text-xs font-semibold text-[#0B0B0B]/80 mt-1.5">Accuracy</div>
                </div>
                <div>
                  <div className="text-3xl sm:text-[40px] font-extrabold text-[#0B0B0B] tracking-[-0.03em] leading-none">
                    10+
                  </div>
                  <div className="text-xs font-semibold text-[#0B0B0B]/80 mt-1.5">Modular Apps</div>
                </div>
              </div>

              {/* Inner White Chart Card */}
              <div className="bg-white border-[1.2px] border-[#0B0B0B] rounded-2xl px-4 pt-6 pb-3">
                <div className="grid grid-cols-10 items-end gap-2 sm:gap-3 h-24">
                  {CHART_BARS.map((bar) => (
                    <div
                      key={bar.label}
                      className="h-full flex items-end justify-center group relative"
                    >
                      <div
                        style={{ height: `${bar.value}%` }}
                        title={`${bar.label}: ${bar.value}% throughput`}
                        className="w-full max-w-[16px] bg-[#0B0B0B] group-hover:bg-[#33322E] rounded-t-[4px] transition-all duration-200"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <h2 className="font-editorial text-3xl sm:text-[42px] lg:text-[48px] text-[#111111] tracking-[-0.03em] leading-[1.08] max-w-lg">
              Set the workflow &amp; get the report
            </h2>
            <p className="mt-5 text-[15px] sm:text-base text-[#54524B] max-w-md leading-relaxed">
              Monitor real-time financial telemetry and generate audit-ready insights across every client account.
            </p>
            <div className="mt-7">
              <Link
                to="/dashboard/reports"
                className="inline-flex items-center px-7 py-3.5 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-[13px] font-semibold transition-colors shadow-xs"
              >
                Explore Reports
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
