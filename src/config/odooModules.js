export const ODOO_MODULES = [
  {
    id: 'accounting',
    name: 'Accounting',
    tagline: 'Invoices, OCR extraction, ERPs & financial reporting',
    homePath: '/dashboard',
    swatch: '#FAD337',
    accentBg: 'bg-[#FAD337] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#FFF5CC] text-[#0B0B0B] border-[#E2D48A]',
    icon: 'Receipt',
    routes: ['/dashboard', '/dashboard/invoices', '/dashboard/ledgers', '/dashboard/reports', '/dashboard/analytics', '/dashboard/requests'],
    menus: [
      { label: 'Overview', path: '/dashboard', end: true },
      { label: 'Invoices', path: '/dashboard/invoices' },
      { label: 'Client Requests', path: '/dashboard/requests' },
      { label: 'Ledgers & ERPs', path: '/dashboard/ledgers' },
      { label: 'Reporting', path: '/dashboard/reports' },
      { label: 'Analytics', path: '/dashboard/analytics' },
    ],
  },
  {
    id: 'crm',
    name: 'CRM',
    tagline: 'Sales pipeline, stages & revenue forecasting',
    homePath: '/dashboard/deals',
    swatch: '#7AE582',
    accentBg: 'bg-[#7AE582] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#E5FBE7] text-[#0B0B0B] border-[#9DE6A3]',
    icon: 'TrendingUp',
    routes: ['/dashboard/deals'],
    menus: [
      { label: 'Pipeline', path: '/dashboard/deals' },
    ],
  },
  {
    id: 'contacts',
    name: 'Contacts',
    tagline: 'Customers, vendors & corporate entities',
    homePath: '/dashboard/contacts',
    swatch: '#8DE3EE',
    accentBg: 'bg-[#8DE3EE] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#E4FAFC] text-[#0B0B0B] border-[#9EDFE8]',
    icon: 'Users',
    routes: ['/dashboard/contacts', '/dashboard/clients', '/dashboard/companies'],
    menus: [
      { label: 'Directory', path: '/dashboard/contacts' },
    ],
  },
  {
    id: 'documents',
    name: 'Documents',
    tagline: 'AI vault, OCR classification & client requests',
    homePath: '/dashboard/documents',
    swatch: '#FF99C8',
    accentBg: 'bg-[#FF99C8] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#FFEAF4] text-[#0B0B0B] border-[#F5B0D0]',
    icon: 'FolderOpen',
    routes: ['/dashboard/documents'],
    menus: [
      { label: 'Vault', path: '/dashboard/documents' },
      { label: 'Client Requests', path: '/dashboard/requests' },
    ],
  },
  {
    id: 'projects',
    name: 'Projects',
    tagline: 'Client engagements, deliverables & workspace notes',
    homePath: '/dashboard/projects',
    swatch: '#FF7A2F',
    accentBg: 'bg-[#FF7A2F] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#FFEBE0] text-[#0B0B0B] border-[#FAAD82]',
    icon: 'Kanban',
    routes: ['/dashboard/projects', '/dashboard/notes'],
    menus: [
      { label: 'Projects', path: '/dashboard/projects' },
      { label: 'Notes', path: '/dashboard/notes' },
    ],
  },
  {
    id: 'calendar',
    name: 'Calendar',
    tagline: 'Meetings, tax deadlines & audit schedules',
    homePath: '/dashboard/calendar',
    swatch: '#FF7A2F',
    accentBg: 'bg-[#FFB085] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#FFF0E6] text-[#0B0B0B] border-[#F4C4A6]',
    icon: 'CalendarDays',
    routes: ['/dashboard/calendar', '/dashboard/meetings'],
    menus: [
      { label: 'Schedule & Meetings', path: '/dashboard/calendar' },
    ],
  },
  {
    id: 'discuss',
    name: 'Discuss',
    tagline: 'Unified email inbox & workspace notifications',
    homePath: '/dashboard/inbox',
    swatch: '#7AE582',
    accentBg: 'bg-[#B4F0B8] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#ECFAED] text-[#0B0B0B] border-[#B4E6B8]',
    icon: 'MessageSquare',
    routes: ['/dashboard/inbox', '/dashboard/notifications'],
    menus: [
      { label: 'Email Inbox', path: '/dashboard/inbox' },
      { label: 'Notifications', path: '/dashboard/notifications' },
    ],
  },
  {
    id: 'automations',
    name: 'AI Studio',
    tagline: 'Gemini command copilot & autonomous workflows',
    homePath: '/dashboard/workflows',
    swatch: '#9B8AFB',
    accentBg: 'bg-[#9B8AFB] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#F0EDFF] text-[#0B0B0B] border-[#C4BAFC]',
    icon: 'Sparkles',
    routes: ['/dashboard/workflows', '/dashboard/command-center', '/dashboard/ai-command-center'],
    menus: [
      { label: 'AI Workflows', path: '/dashboard/workflows' },
      { label: 'AI Command Center', path: '/dashboard/command-center' },
    ],
  },
  {
    id: 'audit',
    name: 'Audit',
    tagline: 'Compliance controls & immutable activity trail',
    homePath: '/dashboard/compliance',
    swatch: '#8DE3EE',
    adminOnly: true,
    accentBg: 'bg-[#F6F5EC] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#F6F5EC] text-[#0B0B0B] border-[#DFDDD0]',
    icon: 'ShieldCheck',
    routes: ['/dashboard/compliance'],
    menus: [
      { label: 'Audit Trail', path: '/dashboard/compliance' },
    ],
  },
  {
    id: 'settings',
    name: 'Settings',
    tagline: 'Workspaces, users, API keys & integrations',
    homePath: '/dashboard/settings',
    swatch: '#FAD337',
    adminOnly: true,
    accentBg: 'bg-white text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]',
    accentSoft: 'bg-[#F6F5EC] text-[#0B0B0B] border-[#DFDDD0]',
    icon: 'Settings',
    routes: ['/dashboard/settings', '/dashboard/organizations', '/dashboard/profile'],
    menus: [
      { label: 'Configuration', path: '/dashboard/settings' },
      { label: 'Companies', path: '/dashboard/organizations' },
      { label: 'My Profile', path: '/dashboard/profile' },
    ],
  },
];

export function resolveModuleByPath(pathname) {
  if (pathname === '/dashboard/apps') return null;
  if (pathname === '/dashboard' || pathname === '/dashboard/') {
    return ODOO_MODULES[0];
  }
  return (
    ODOO_MODULES.find((mod) =>
      mod.routes.some((r) => r !== '/dashboard' && pathname.startsWith(r))
    ) || ODOO_MODULES[0]
  );
}
