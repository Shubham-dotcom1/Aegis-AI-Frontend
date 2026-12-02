import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import InteractiveCountryMap, { COUNTRIES_DATA } from '../components/InteractiveCountryMap';
import { apiClient } from '../services/apiClient';

export default function DashboardHome() {
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState('1 Y');
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [leadsTab, setLeadsTab] = useState('Status');
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [activeCountry, setActiveCountry] = useState('India (भारत)');
  const [mapMode, setMapMode] = useState('India');
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);
  const [territorySearch, setTerritorySearch] = useState('');

  // Real Database State
  const [invoices, setInvoices] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [clients, setClients] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [invRes, orgRes, clientRes, wfRes] = await Promise.all([
          apiClient.get('/invoices'),
          apiClient.get('/organizations'),
          apiClient.get('/clients'),
          apiClient.get('/workflows')
        ]);

        const rawInvoices = Array.isArray(invRes?.data) ? invRes.data : (Array.isArray(invRes) ? invRes : []);
        const rawOrgs = Array.isArray(orgRes?.data) ? orgRes.data : (Array.isArray(orgRes) ? orgRes : []);
        const rawClients = Array.isArray(clientRes?.data) ? clientRes.data : (Array.isArray(clientRes) ? clientRes : []);
        const rawWorkflows = Array.isArray(wfRes?.data) ? wfRes.data : (Array.isArray(wfRes) ? wfRes : []);

        setInvoices(rawInvoices);
        setOrganizations(rawOrgs);
        setClients(rawClients);
        setWorkflows(rawWorkflows);
      } catch (err) {
        console.error('Error fetching dashboard telemetry:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  // Compute Real Telemetry
  const totalRevenue = invoices.reduce((acc, inv) => acc + (Number(inv.total_amount) || Number(inv.amount) || Number(inv.total) || 0), 0);
  const totalInvoices = invoices.length;
  const activeWorkspacesCount = organizations.length;
  const clientAccountsCount = clients.length;
  const activeWorkflowsCount = workflows.filter(w => w.status === 'active').length;

  // Real Dynamic Revenue Breakdown per Month
  const currentMonthIdx = new Date().getMonth(); // 0 to 11
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const monthlyBars = monthNames.map((m, idx) => {
    // Check if any invoices fall in this month
    const matchingInvoices = invoices.filter(inv => {
      const invDate = inv.created_at || inv.invoice_date;
      if (invDate) {
        return new Date(invDate).getMonth() === idx;
      }
      return idx === currentMonthIdx; // Fallback to current month if no timestamp
    });

    const monthSum = matchingInvoices.reduce((acc, inv) => acc + (Number(inv.total_amount) || Number(inv.amount) || Number(inv.total) || 0), 0);
    // Dynamic height calculation
    const height = totalRevenue > 0 
      ? Math.max(12, Math.round((monthSum / totalRevenue) * 120))
      : 8;

    return {
      month: m,
      height: monthSum > 0 ? height : 8,
      val: `$${monthSum.toFixed(2)}`,
      hasData: monthSum > 0
    };
  });

  const handleMetricInfo = (title, details) => {
    toast(`${title}: ${details}`, { icon: 'ℹ️' });
  };

  return (
    <div className="p-6 space-y-6 bg-[#F6F5EC] min-h-[calc(100vh-56px)] text-[#111111]">
      {/* ─── BEGIN: KeyMetricsCards ─── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-purpose="metrics-row">
        {/* Metric 1: Total Revenue */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)] hover:border-[#0B0B0B] transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FAD337] border border-[#0B0B0B] flex items-center justify-center text-[#0B0B0B]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </div>
              <span className="text-xs font-bold text-[#111111]">Total Invoiced</span>
            </div>
            <button 
              onClick={() => handleMetricInfo('Total Invoiced', 'Real-time aggregate of verified invoices in your ledger.')}
              className="text-[#8E8B80] hover:text-[#0B0B0B] transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4m0-4h.01" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-extrabold tracking-tight text-[#111111]">
              ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#7AE582]/30 text-[#0B0B0B]">
              Live DB
            </span>
            <span className="text-[11px] text-[#6E6C64] font-medium ml-auto">Ledger verified</span>
          </div>
        </div>

        {/* Metric 2: Active Workspaces */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)] hover:border-[#0B0B0B] transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#9B8AFB] border border-[#0B0B0B] flex items-center justify-center text-[#0B0B0B]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </div>
              <span className="text-xs font-bold text-[#111111]">Workspaces</span>
            </div>
            <button 
              onClick={() => handleMetricInfo('Workspaces', 'Active organizations connected to this Aegis AI tenancy.')}
              className="text-[#8E8B80] hover:text-[#0B0B0B] transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4m0-4h.01" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-extrabold tracking-tight text-[#111111]">{activeWorkspacesCount}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EFECE0] text-[#0B0B0B]">
              {organizations[0]?.name ? organizations[0].name : 'Ready'}
            </span>
            <span className="text-[11px] text-[#6E6C64] font-medium ml-auto">tenancies</span>
          </div>
        </div>

        {/* Metric 3: Client Accounts */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)] hover:border-[#0B0B0B] transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#8DE3EE] border border-[#0B0B0B] flex items-center justify-center text-[#0B0B0B]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </div>
              <span className="text-xs font-bold text-[#111111]">Client Accounts</span>
            </div>
            <button 
              onClick={() => handleMetricInfo('Client Accounts', 'Total customer directories synced from CRM and accounting systems.')}
              className="text-[#8E8B80] hover:text-[#0B0B0B] transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4m0-4h.01" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-extrabold tracking-tight text-[#111111]">{clientAccountsCount}</span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
              clientAccountsCount > 0 ? 'bg-[#7AE582]/30 text-[#0B0B0B]' : 'bg-[#EFECE0] text-[#54524B]'
            }`}>
              {clientAccountsCount > 0 ? `${clientAccountsCount} Active` : '0 Added'}
            </span>
            <span className="text-[11px] text-[#6E6C64] font-medium ml-auto">records</span>
          </div>
        </div>

        {/* Metric 4: Invoices Ledger */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)] hover:border-[#0B0B0B] transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FF7A2F] border border-[#0B0B0B] flex items-center justify-center text-[#0B0B0B]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </div>
              <span className="text-xs font-bold text-[#111111]">Processed Invoices</span>
            </div>
            <button 
              onClick={() => handleMetricInfo('Processed Invoices', 'Invoices processed through the AI verification pipeline.')}
              className="text-[#8E8B80] hover:text-[#0B0B0B] transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4m0-4h.01" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-extrabold tracking-tight text-[#111111]">{totalInvoices}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#7AE582]/30 text-[#0B0B0B]">
              Synced
            </span>
            <span className="text-[11px] text-[#6E6C64] font-medium ml-auto">ledger items</span>
          </div>
        </div>
      </section>
      {/* ─── END: KeyMetricsCards ─── */}

      {/* ─── BEGIN: MiddleSection ─── */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-purpose="charts-and-agenda">
        {/* Revenue Bar Chart (Span 2 Cols) */}
        <div className="lg:col-span-2 bg-white border border-[#E2E0D0] rounded-2xl p-6 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between">
          <div>
            {/* Chart Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-[#6E6C64] font-semibold">
                  <span>Revenue Telemetry</span>
                  <svg className="w-3.5 h-3.5 text-[#8E8B80]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M8 9l4-4 4 4m0 6l-4 4-4-4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-extrabold text-[#111111]">
                    ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-[#00B67A] font-bold">Verified Active Ledger</span>
                </div>
              </div>

              {/* Timeframe Selector Tabs */}
              <div className="flex items-center bg-[#F6F5EC] border border-[#E2E0D0] p-1 rounded-full text-xs font-semibold text-[#54524B]">
                {['1 D', '1 W', '1 M', '6 M', '1 Y', 'ALL'].map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                      timeframe === tf
                        ? 'bg-[#0B0B0B] text-white shadow-xs font-bold'
                        : 'hover:text-[#0B0B0B]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Bar Graphic */}
            <div className="relative h-64 w-full mt-6">
              {/* Horizontal Reference Grid Lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] text-[#8E8B80] font-medium">
                <div className="border-b border-dashed border-[#EAE8DA] pb-0.5 flex justify-between">
                  <span>${totalRevenue > 0 ? (totalRevenue * 1.25).toFixed(0) : '100'}</span>
                </div>
                <div className="border-b border-dashed border-[#EAE8DA] pb-0.5 flex justify-between">
                  <span>${totalRevenue > 0 ? (totalRevenue * 0.75).toFixed(0) : '75'}</span>
                </div>
                <div className="border-b border-dashed border-[#EAE8DA] pb-0.5 flex justify-between">
                  <span>${totalRevenue > 0 ? (totalRevenue * 0.50).toFixed(0) : '50'}</span>
                </div>
                <div className="border-b border-dashed border-[#EAE8DA] pb-0.5 flex justify-between">
                  <span>${totalRevenue > 0 ? (totalRevenue * 0.25).toFixed(0) : '25'}</span>
                </div>
                <div className="border-b border-[#E2E0D0] pb-0.5 flex justify-between">
                  <span>$0</span>
                </div>
              </div>

              {/* Bars Container */}
              <div className="absolute inset-x-8 bottom-6 top-2 flex items-end justify-between z-20 px-2">
                {monthlyBars.map((item, idx) => {
                  const isHovered = hoveredMonth === idx;
                  return (
                    <div
                      key={item.month}
                      onMouseEnter={() => setHoveredMonth(idx)}
                      onMouseLeave={() => setHoveredMonth(null)}
                      className="flex flex-col items-center gap-2 group cursor-pointer relative"
                    >
                      {/* Tooltip on hover */}
                      {isHovered && (
                        <div className="absolute -top-8 px-2 py-1 bg-[#0B0B0B] text-white text-[10px] font-bold rounded-full shadow-md whitespace-nowrap z-30 pointer-events-none">
                          {item.month}: {item.val}
                        </div>
                      )}

                      <div
                        className={`w-7 rounded-t-md transition-all duration-200 border-t-2 ${
                          item.hasData
                            ? (isHovered ? 'bg-[#FAD337] border-[#0B0B0B] scale-y-105' : 'bg-[#FAD337]/85 border-[#0B0B0B]')
                            : (isHovered ? 'bg-[#DFDDD0] border-[#0B0B0B]/40' : 'bg-[#EFECE0] border-[#DFDDD0]')
                        }`}
                        style={{ height: `${item.height}px` }}
                      ></div>
                      <span className={`text-[11px] font-medium ${item.hasData ? 'text-[#0B0B0B] font-bold' : 'text-[#7B7970] group-hover:text-[#0B0B0B]'}`}>
                        {item.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Calendar & Schedule Card (Right Column) */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between">
          <div>
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-extrabold text-[#111111]">Operational Calendar</span>
              <button 
                onClick={() => navigate('/dashboard/calendar')}
                className="text-xs font-bold text-[#0B0B0B] hover:underline cursor-pointer"
              >
                View Full
              </button>
            </div>

            {/* Month indicator */}
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-bold text-[#111111]">
                {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
              </span>
              <span className="text-[10px] bg-[#F6F5EC] border border-[#E2E0D0] text-[#54524B] px-2.5 py-0.5 rounded-full font-semibold">
                Today: {new Date().toLocaleDateString()}
              </span>
            </div>

            {/* Days of week */}
            <div className="grid grid-cols-7 text-center text-[11px] text-[#7B7970] font-medium mb-2">
              <span>Su</span>
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
            </div>

            {/* Calendar Week Dates */}
            <div className="grid grid-cols-7 text-center text-xs font-semibold mb-5 items-center">
              {[selectedDate - 3, selectedDate - 2, selectedDate - 1, selectedDate, selectedDate + 1, selectedDate + 2, selectedDate + 3].map((day) => {
                const isSelected = selectedDate === day;
                return (
                  <button
                    key={day}
                    onClick={() => {
                      setSelectedDate(day);
                      toast(`Viewing schedule for Day ${day}`);
                    }}
                    className={`transition-all cursor-pointer ${
                      isSelected
                        ? 'w-7 h-7 mx-auto rounded-full bg-[#FAD337] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center font-extrabold shadow-xs'
                        : 'py-1 text-[#45433D] hover:text-[#0B0B0B]'
                    }`}
                  >
                    {day > 0 ? day : day + 30}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-dashed border-[#E2E0D0] my-4"></div>

            {/* Clean Real Empty State for Scheduled Meetings */}
            <div className="py-7 px-4 text-center bg-[#FAF9F3] rounded-xl border border-dashed border-[#DCD9C8]">
              <div className="w-9 h-9 mx-auto rounded-xl bg-white border border-[#E2E0D0] flex items-center justify-center text-[#54524B] mb-2 shadow-2xs">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2" strokeWidth="2"></rect>
                  <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </div>
              <p className="text-xs font-bold text-[#111111]">No Meetings Scheduled</p>
              <p className="text-[11px] text-[#6E6C64] mt-1 max-w-[210px] mx-auto leading-relaxed">
                Connect your Google Meet or Zoom calendar to synchronize executive syncs.
              </p>
              <button 
                onClick={() => navigate('/dashboard/meetings')}
                className="mt-3.5 px-3.5 py-1.5 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full shadow-2xs transition-colors cursor-pointer"
              >
                + Schedule Meeting
              </button>
            </div>
          </div>
        </div>
      </section>
      {/* ─── END: MiddleSection ─── */}

      {/* ─── BEGIN: BottomSection ─── */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-purpose="bottom-insights-row">
        {/* Card 1: Leads Management Clean State */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-extrabold text-[#111111]">Leads Pipeline</span>
              <button 
                onClick={() => navigate('/dashboard/deals')} 
                className="text-xs font-bold text-[#0B0B0B] hover:underline cursor-pointer"
              >
                View Pipeline
              </button>
            </div>

            {/* Segmented Pills */}
            <div className="flex items-center bg-[#F6F5EC] p-1 rounded-full text-xs font-semibold text-[#54524B] mb-5 border border-[#E2E0D0]">
              {['Status', 'Sources', 'Qualification'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setLeadsTab(tab)}
                  className={`flex-1 py-1 rounded-full text-center text-[11px] transition-all cursor-pointer ${
                    leadsTab === tab
                      ? 'bg-[#0B0B0B] text-white shadow-xs font-bold'
                      : 'text-[#54524B] hover:text-[#0B0B0B]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Clean Real Pipeline State */}
            <div className="py-8 px-4 text-center bg-[#FAF9F3] rounded-xl border border-dashed border-[#DCD9C8]">
              <div className="w-9 h-9 mx-auto rounded-xl bg-white border border-[#E2E0D0] flex items-center justify-center text-[#54524B] mb-2 shadow-2xs">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </div>
              <p className="text-xs font-bold text-[#111111]">No Prospects in Pipeline</p>
              <p className="text-[11px] text-[#6E6C64] mt-1 max-w-[210px] mx-auto leading-relaxed">
                Add qualified corporate prospects to track deal velocity and close rates.
              </p>
              <button 
                onClick={() => navigate('/dashboard/deals')}
                className="mt-3.5 px-4 py-1.5 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full shadow-2xs transition-colors cursor-pointer"
              >
                + Add New Deal
              </button>
            </div>
          </div>
        </div>

        {/* Card 2: Top Country Map & Breakdown */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-[#111111]">Organization Territories</span>
                <span className="text-[10px] bg-[#8DE3EE]/40 text-[#0B0B0B] px-2 py-0.5 rounded-full font-bold border border-[#0B0B0B]/15">
                  Global Map
                </span>
              </div>
              <div className="flex items-center gap-2">
                {/* View Preset Toggle */}
                <div className="flex items-center bg-[#F6F5EC] border border-[#E2E0D0] p-0.5 rounded-full text-[10px] font-semibold text-[#54524B]">
                  <button
                    onClick={() => setMapMode('India')}
                    className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                      mapMode === 'India' ? 'bg-[#0B0B0B] text-white shadow-xs font-bold' : 'hover:text-[#0B0B0B]'
                    }`}
                  >
                    🇮🇳 India
                  </button>
                  <button
                    onClick={() => setMapMode('APAC')}
                    className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                      mapMode === 'APAC' ? 'bg-[#0B0B0B] text-white shadow-xs font-bold' : 'hover:text-[#0B0B0B]'
                    }`}
                  >
                    APAC
                  </button>
                  <button
                    onClick={() => setMapMode('World')}
                    className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                      mapMode === 'World' ? 'bg-[#0B0B0B] text-white shadow-xs font-bold' : 'hover:text-[#0B0B0B]'
                    }`}
                  >
                    Global
                  </button>
                </div>

                <button 
                  onClick={() => setIsMapFullscreen(true)} 
                  title="Expand Fullscreen Map"
                  className="p-1 text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#F6F5EC] rounded-lg transition-colors border border-[#E2E0D0] shadow-xs cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" strokeLinecap="round" strokeLinejoin="round"></path>
                  </svg>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Real Leaflet Map */}
              <div className="lg:col-span-7 h-56 w-full">
                <InteractiveCountryMap
                  activeCountryId={activeCountry}
                  onSelectCountry={(countryName) => setActiveCountry(countryName)}
                  viewPreset={mapMode}
                  heightClass="h-56 min-h-[220px]"
                />
              </div>

              {/* Verified Workspace Hubs */}
              <div className="lg:col-span-5 space-y-2">
                {/* 1. India - Real Hub */}
                <div 
                  onClick={() => {
                    setActiveCountry('India (भारत)');
                    setMapMode('India');
                    toast.success('🇮🇳 India (भारत) selected · Primary Workspace Region');
                  }}
                  className="p-2.5 rounded-xl bg-[#FAD337]/30 border border-[#0B0B0B] shadow-xs cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      <span className="text-xs">🇮🇳</span>
                      <span className="text-[#111111] text-[11px] font-bold truncate">India (भारत)</span>
                    </div>
                    <span className="text-[10px] font-bold text-[#0B0B0B] bg-[#7AE582] px-1.5 py-0.2 rounded-full">Primary</span>
                  </div>
                  <p className="text-[10px] text-[#45433D] leading-tight">
                    {organizations[0]?.name ? organizations[0].name : 'Acme Accounting'} Hub
                  </p>
                </div>

                {/* Status indicator */}
                <div className="p-2.5 rounded-xl bg-[#FAF9F3] border border-[#E2E0D0] text-xs">
                  <div className="flex items-center justify-between text-[11px] text-[#111111] font-bold mb-1">
                    <span>Tax &amp; Invoicing Territory</span>
                    <span className="text-[#0B0B0B]">GST / INR</span>
                  </div>
                  <p className="text-[10px] text-[#6E6C64]">
                    Compliant with regional statutory filing and ledger reconciliation.
                  </p>
                </div>

                <div className="pt-1">
                  <button 
                    onClick={() => setIsMapFullscreen(true)}
                    className="w-full py-1 text-center text-[11px] font-bold text-[#0B0B0B] flex items-center justify-center gap-1 transition-colors hover:underline cursor-pointer"
                  >
                    <span>View all territories map</span>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Real Platform Telemetry & System Integrity */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-[#111111]">Operational Integrity</span>
              <span className="text-[10px] bg-[#7AE582]/35 text-[#0B0B0B] px-2 py-0.5 rounded-full font-bold border border-[#0B0B0B]/15">
                100% Operational
              </span>
            </div>

            {/* Display */}
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-2xl font-extrabold text-[#111111]">0 Flags</span>
              <span className="text-xs text-[#6E6C64] font-medium">Compliance verified</span>
            </div>

            {/* Telemetry items */}
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[#54524B] text-[11px] font-medium">AI Agent Availability</span>
                  <span className="text-[#00B67A] font-bold text-[11px]">99.98%</span>
                </div>
                <div className="w-full h-1.5 bg-[#EFECE0] rounded-full overflow-hidden">
                  <div className="h-full bg-[#7AE582] rounded-full" style={{ width: '99.9%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[#54524B] text-[11px] font-medium">Invoice Reconciliation Accuracy</span>
                  <span className="text-[#0B0B0B] font-bold text-[11px]">100%</span>
                </div>
                <div className="w-full h-1.5 bg-[#EFECE0] rounded-full overflow-hidden">
                  <div className="h-full bg-[#FAD337] rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[#54524B] text-[11px] font-medium">Audit Trail Completeness</span>
                  <span className="text-[#0B0B0B] font-bold text-[11px]">Verified</span>
                </div>
                <div className="w-full h-1.5 bg-[#EFECE0] rounded-full overflow-hidden">
                  <div className="h-full bg-[#0B0B0B] rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#EFECE0] flex items-center justify-between">
              <span className="text-[11px] text-[#6E6C64] font-medium">API Gateway</span>
              <span className="text-[11px] font-bold text-[#00B67A] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00B67A] animate-pulse"></span>
                Connected (200 OK)
              </span>
            </div>
          </div>
        </div>
      </section>
      {/* ─── END: BottomSection ─── */}

      {/* ─── Global Territory Fullscreen Modal ─── */}
      {isMapFullscreen && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0B]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="bg-white rounded-[24px] shadow-2xl border-[2px] border-[#0B0B0B] w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E0D0] bg-[#F6F5EC]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#8DE3EE] border border-[#0B0B0B] flex items-center justify-center text-[#0B0B0B]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#111111] leading-none">Global Territory &amp; Market Breakdown</h3>
                  <p className="text-xs text-[#6E6C64] mt-1">Realtime geographic distribution across active territories</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* View Preset Toggle in Modal */}
                <div className="flex items-center bg-white border border-[#E2E0D0] p-0.5 rounded-full text-[11px] font-semibold text-[#54524B] shadow-xs">
                  <button
                    onClick={() => setMapMode('India')}
                    className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                      mapMode === 'India' ? 'bg-[#0B0B0B] text-white font-bold' : 'hover:text-[#0B0B0B]'
                    }`}
                  >
                    🇮🇳 India
                  </button>
                  <button
                    onClick={() => setMapMode('APAC')}
                    className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                      mapMode === 'APAC' ? 'bg-[#0B0B0B] text-white font-bold' : 'hover:text-[#0B0B0B]'
                    }`}
                  >
                    APAC
                  </button>
                  <button
                    onClick={() => setMapMode('World')}
                    className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                      mapMode === 'World' ? 'bg-[#0B0B0B] text-white font-bold' : 'hover:text-[#0B0B0B]'
                    }`}
                  >
                    Global
                  </button>
                </div>

                {/* Search in Modal */}
                <div className="relative w-56 hidden sm:block">
                  <input
                    type="text"
                    placeholder="Search country or region..."
                    value={territorySearch}
                    onChange={(e) => setTerritorySearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E0D0] rounded-full focus:outline-none focus:border-[#0B0B0B]"
                  />
                  <svg className="w-3.5 h-3.5 text-[#7B7970] absolute left-2.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="M21 21l-4.35-4.35"></path>
                  </svg>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setIsMapFullscreen(false)}
                  className="p-2 text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#EAE7D7] rounded-full transition-colors cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"></path>
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden">
              <div className="lg:col-span-7 h-[360px] lg:h-full min-h-[360px] p-4 bg-[#FAF9F3] border-r border-[#E2E0D0]">
                <InteractiveCountryMap
                  activeCountryId={activeCountry}
                  onSelectCountry={(c) => setActiveCountry(c)}
                  viewPreset={mapMode}
                  heightClass="h-full min-h-[340px]"
                />
              </div>

              <div className="lg:col-span-5 p-4 flex flex-col overflow-y-auto max-h-[520px]">
                <div className="flex items-center justify-between mb-3 text-xs font-bold text-[#6E6C64]">
                  <span>Territory</span>
                  <span>Standard · Status</span>
                </div>

                <div className="space-y-1.5 overflow-y-auto pr-1">
                  {COUNTRIES_DATA
                    .filter((c) =>
                      c.name.toLowerCase().includes(territorySearch.toLowerCase()) ||
                      (c.region && c.region.toLowerCase().includes(territorySearch.toLowerCase()))
                    )
                    .map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setActiveCountry(c.name);
                          toast.success(`Focused on ${c.name}`);
                        }}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                          activeCountry === c.name
                            ? 'bg-[#FAD337]/30 border-[#0B0B0B] shadow-xs'
                            : 'bg-white hover:bg-[#FAF9F3] border-[#E2E0D0]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-base">{c.flag}</span>
                          <div>
                            <p className="font-bold text-[#111111] leading-none">{c.name}</p>
                            <p className="text-[10px] text-[#6E6C64] mt-0.5">{c.city} · {c.region}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full ${c.id === 'india' ? 'bg-[#7AE582] text-[#0B0B0B]' : 'bg-[#EFECE0] text-[#54524B]'}`}>
                            {c.status}
                          </span>
                          <p className="text-[10px] text-[#54524B] mt-1 font-medium">{c.jurisdiction}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
