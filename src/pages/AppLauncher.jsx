import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Receipt,
  TrendingUp,
  Users,
  FolderOpen,
  Kanban,
  CalendarDays,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Settings,
  Search,
  Building2,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { ODOO_MODULES } from '../config/odooModules';
import { apiClient, getStoredSession, isAdminSession } from '../services/apiClient';

const ICON_MAP = {
  Receipt,
  TrendingUp,
  Users,
  FolderOpen,
  Kanban,
  CalendarDays,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Settings,
};

export default function AppLauncher() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ invoices: 0, revenue: 0, clients: 0, requests: 0 });

  useEffect(() => {
    Promise.all([
      apiClient.get('/invoices'),
      apiClient.get('/clients'),
      apiClient.get('/requests'),
    ])
      .then(([invRes, cliRes, reqRes]) => {
        const invs = Array.isArray(invRes?.data) ? invRes.data : [];
        const clis = Array.isArray(cliRes?.data) ? cliRes.data : [];
        const reqs = Array.isArray(reqRes?.data) ? reqRes.data : [];
        const rev = invs.reduce((sum, i) => sum + (Number(i.total_amount) || Number(i.amount) || 0), 0);
        setStats({
          invoices: invs.length,
          revenue: rev,
          clients: clis.length,
          requests: reqs.filter((r) => r.status !== 'completed').length,
        });
      })
      .catch(() => {});
  }, []);

  const session = getStoredSession();
  const isAdmin = isAdminSession(session);

  const filtered = ODOO_MODULES.filter(
    (m) =>
      (!m.adminOnly || isAdmin) &&
      (m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.tagline.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#F6F5EC] px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-editorial text-3xl text-[#111111] tracking-tight">Applications</h1>
              {isAdmin && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border border-[#0B0B0B]/20 bg-[#FAD337] text-[#0B0B0B]">
                  ADMIN ACCESS
                </span>
              )}
            </div>
            <p className="text-xs text-[#54524B] mt-1 font-medium">
              {session?.org_name || 'Workspace'} • {session?.email || 'Active session'}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#6E6C64] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search apps..."
              autoFocus
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border-[1.5px] border-[#0B0B0B] rounded-full shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#FAD337]/60 text-[#111111]"
            />
          </div>
        </div>

        {/* Real DB Quick Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-white border border-[#E2E0D0] rounded-2xl px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#6E6C64]">Ledger Revenue</p>
              <p className="text-base font-extrabold text-[#111111]">${stats.revenue.toFixed(2)}</p>
            </div>
            <span className="w-8 h-8 rounded-full bg-[#FAD337] border border-[#0B0B0B] flex items-center justify-center">
              <Receipt className="w-4 h-4 text-[#0B0B0B]" />
            </span>
          </div>
          <div className="bg-white border border-[#E2E0D0] rounded-2xl px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#6E6C64]">Invoices</p>
              <p className="text-base font-extrabold text-[#111111]">{stats.invoices}</p>
            </div>
            <span className="w-8 h-8 rounded-full bg-[#7AE582] border border-[#0B0B0B] flex items-center justify-center">
              <FileText className="w-4 h-4 text-[#0B0B0B]" />
            </span>
          </div>
          <div className="bg-white border border-[#E2E0D0] rounded-2xl px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#6E6C64]">Contacts</p>
              <p className="text-base font-extrabold text-[#111111]">{stats.clients}</p>
            </div>
            <span className="w-8 h-8 rounded-full bg-[#8DE3EE] border border-[#0B0B0B] flex items-center justify-center">
              <Building2 className="w-4 h-4 text-[#0B0B0B]" />
            </span>
          </div>
          <div className="bg-white border border-[#E2E0D0] rounded-2xl px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#6E6C64]">Pending Requests</p>
              <p className="text-base font-extrabold text-[#111111]">{stats.requests}</p>
            </div>
            <span className="w-8 h-8 rounded-full bg-[#FF99C8] border border-[#0B0B0B] flex items-center justify-center">
              <FolderOpen className="w-4 h-4 text-[#0B0B0B]" />
            </span>
          </div>
        </div>

        {/* Warm Cream + Black-Framed Modular App Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
          {filtered.map((mod) => {
            const IconComp = ICON_MAP[mod.icon] || Receipt;
            return (
              <button
                key={mod.id}
                onClick={() => navigate(mod.homePath)}
                className="group bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] hover:border-[1.5px] rounded-2xl p-5 flex flex-col items-center text-center shadow-[0_2px_10px_rgba(11,11,11,0.03)] hover:shadow-[0_12px_28px_-10px_rgba(11,11,11,0.14)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <div
                  className={`w-13 h-13 rounded-2xl ${mod.accentBg} flex items-center justify-center group-hover:scale-105 transition-transform duration-200 mb-3`}
                >
                  <IconComp className="w-6 h-6" />
                </div>
                <span className="text-sm font-extrabold text-[#111111] transition-colors">
                  {mod.name}
                </span>
                <span className="text-[11px] text-[#6E6C64] mt-1 line-clamp-2 leading-snug">
                  {mod.tagline}
                </span>
                <span className="mt-2.5 inline-flex items-center gap-1 text-[10.5px] font-bold text-[#0B0B0B] opacity-0 group-hover:opacity-100 transition-opacity">
                  Open <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
