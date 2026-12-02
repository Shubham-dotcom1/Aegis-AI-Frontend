import React from 'react';
import { Link } from 'react-router-dom';
import {
  Receipt,
  GitBranch,
  FolderOpen,
  Contact,
  CalendarDays,
  Workflow,
  ArrowRight,
  LayoutGrid,
} from 'lucide-react';

const BENEFIT_APPS = [
  {
    id: 'accounting',
    title: 'Accounting & Invoices',
    desc: 'Automated invoice OCR extraction, ledger sync, and GST/tax tracking.',
    bg: '#FAD337',
    path: '/dashboard/invoices',
    Icon: Receipt,
  },
  {
    id: 'crm',
    title: 'CRM & Deal Pipeline',
    desc: 'Visual Kanban deal stages, revenue forecasting, and automated client follow-ups.',
    bg: '#7AE582',
    path: '/dashboard/deals',
    Icon: GitBranch,
  },
  {
    id: 'documents',
    title: 'AI Document Vault',
    desc: 'Drag-and-drop Gemini classification, email ingestion, and client collection checklists.',
    bg: '#FF99C8',
    path: '/dashboard/documents',
    Icon: FolderOpen,
  },
  {
    id: 'contacts',
    title: 'Contacts & Companies',
    desc: 'Unified customer and vendor directory with chatter notes and billing history.',
    bg: '#8DE3EE',
    path: '/dashboard/contacts',
    Icon: Contact,
  },
  {
    id: 'projects',
    title: 'Projects & Calendar',
    desc: 'Client engagements, tax deadlines, and meeting scheduling in one place.',
    bg: '#FF7A2F',
    path: '/dashboard/projects',
    Icon: CalendarDays,
  },
  {
    id: 'workflows',
    title: 'AI Workflows & Audit',
    desc: 'Event-driven automation pipelines and org-scoped compliance audit logs.',
    bg: '#9B8AFB',
    path: '/dashboard/workflows',
    Icon: Workflow,
  },
];

function ScallopedIconBadge({ Icon }) {
  return (
    <div className="relative w-13 h-13 shrink-0 flex items-center justify-center">
      {/* Crisp 12-lobe scalloped seal matching the editorial reference */}
      <svg
        viewBox="0 0 64 64"
        className="w-full h-full drop-shadow-[0_1px_0_rgba(11,11,11,0.08)]"
        aria-hidden="true"
      >
        <path
          d="M32 3.5C34.4 3.5 36.2 5.4 38.4 6.1C40.6 6.8 43.1 6.1 44.9 7.4C46.7 8.7 47.1 11.3 48.6 12.9C50.1 14.5 52.7 15 54 16.9C55.3 18.8 54.4 21.3 55.1 23.5C55.8 25.7 57.9 27.3 57.9 29.7C57.9 32.1 55.8 33.8 55.1 36C54.4 38.2 55.3 40.7 54 42.6C52.7 44.5 50.1 45 48.6 46.6C47.1 48.2 46.7 50.8 44.9 52.1C43.1 53.4 40.6 52.7 38.4 53.4C36.2 54.1 34.4 56 32 56C29.6 56 27.8 54.1 25.6 53.4C23.4 52.7 20.9 53.4 19.1 52.1C17.3 50.8 16.9 48.2 15.4 46.6C13.9 45 11.3 44.5 10 42.6C8.7 40.7 9.6 38.2 8.9 36C8.2 33.8 6.1 32.1 6.1 29.7C6.1 27.3 8.2 25.7 8.9 23.5C9.6 21.3 8.7 18.8 10 16.9C11.3 15 13.9 14.5 15.4 12.9C16.9 11.3 17.3 8.7 19.1 7.4C20.9 6.1 23.4 6.8 25.6 6.1C27.8 5.4 29.6 3.5 32 3.5Z"
          fill="#FFFFFF"
          stroke="#0B0B0B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <Icon className="w-5 h-5 text-[#0B0B0B] stroke-[1.9] relative z-10 -mt-0.5" />
    </div>
  );
}

export default function OdooAppShowcase() {
  return (
    <section id="apps" className="bg-[#F6F5EC] px-3 sm:px-6 pb-8">
      <div className="max-w-7xl mx-auto bg-[#0B0B0B] rounded-[28px] sm:rounded-[36px] px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-22">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="font-editorial text-3xl sm:text-5xl lg:text-[52px] text-white tracking-[-0.03em] leading-[1.08]">
            One suite with every modular app
          </h2>
        </div>

        {/* 3x2 Pastel-Pop Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12 sm:mt-14">
          {BENEFIT_APPS.map((app) => (
            <Link
              key={app.id}
              to={app.path}
              style={{ backgroundColor: app.bg }}
              className="group rounded-[18px] p-6 sm:p-7 flex flex-col justify-between min-h-[215px] transition-transform duration-200 hover:-translate-y-1 shadow-[0_8px_24px_rgba(0,0,0,0.22)]"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <ScallopedIconBadge Icon={app.Icon} />
                  <h3 className="text-[19px] sm:text-[21px] font-extrabold text-[#0B0B0B] leading-[1.15] tracking-[-0.02em]">
                    {app.title}
                  </h3>
                </div>
                <p className="mt-4 text-[13.5px] leading-[1.55] font-medium text-[#111111]/85">
                  {app.desc}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <ArrowRight className="w-4 h-4 text-[#0B0B0B] stroke-[2.1] group-hover:translate-x-1.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        {/* Direct Access to Full 10-App Odoo Launcher */}
        <div className="mt-10 flex justify-center">
          <Link
            to="/dashboard/apps"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-semibold text-white transition-colors"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#FAD337]" />
            <span>View all 10 installed business apps</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
