import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  Files,
  FileText,
  Mail,
  TerminalSquare,
  Brain,
  BookOpen,
  LineChart,
  ShieldCheck,
  Bell,
  Settings,
  User,
} from 'lucide-react';
import './Dashboard.css';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Users, label: 'Clients', path: '/dashboard/clients' },
  { icon: Building2, label: 'Organizations', path: '/dashboard/organizations' },
  { icon: Files, label: 'Documents', path: '/dashboard/documents' },
  { icon: FileText, label: 'Invoice Ledger', path: '/dashboard/invoices' },
  { icon: Mail, label: 'Email Inbox', path: '/dashboard/inbox' },
  { icon: TerminalSquare, label: 'AI Command Center', path: '/dashboard/command-center' },
  { icon: Brain, label: 'AI Workflows', path: '/dashboard/workflows' },
  { icon: BookOpen, label: 'Ledgers & ERPs', path: '/dashboard/ledgers' },
  { icon: LineChart, label: 'Analytics', path: '/dashboard/analytics' },
  { icon: ShieldCheck, label: 'Compliance & Audit', path: '/dashboard/compliance' },
  { icon: Bell, label: 'Notifications', path: '/dashboard/notifications' },
];

const BOTTOM_NAV_ITEMS = [
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
  { icon: User, label: 'Profile', path: '/dashboard/profile' },
];

export default function DashboardLayout() {
  return (
    <div className="dashboard-root">
      {/* Sidebar */}
      <aside className="dash-sidebar" id="dash-sidebar">
        <div className="dash-sidebar-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <span className="dash-sidebar-logo-text">Aegis AI</span>
          <span className="dash-sidebar-logo-badge">OS</span>
        </div>

        <nav className="dash-sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.path === '/dashboard'}
              className={({ isActive }) =>
                `dash-sidebar-item${isActive ? ' active' : ''}`
              }
              id={`nav-${item.label.toLowerCase().replace(/\s+/g, '-').replace(/&/g, '')}`}
            >
              <item.icon />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="dash-sidebar-footer" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '4px', padding: '16px 10px' }}>
          {BOTTOM_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) =>
                `dash-sidebar-item${isActive ? ' active' : ''}`
              }
              style={{ width: '100%' }}
              id={`nav-${item.label.toLowerCase().replace(/\s+/g, '-').replace(/&/g, '')}`}
            >
              <item.icon />
              {item.label}
            </NavLink>
          ))}
          <div className="dash-sidebar-status" style={{ padding: '8px 14px', marginTop: '8px' }}>
            <span className="dash-status-dot" />
            API Status: Normal
          </div>
        </div>
      </aside>

      {/* Main content — child routes render here */}
      <main className="dash-main">
        <Outlet />
      </main>
    </div>
  );
}
