import React, { useState, useMemo, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';

const INITIAL_DEALS = {
  leads: [],
  contacted: [],
  negotiation: [],
  closed: []
};

export default function Deals() {
  const [columns, setColumns] = useState(INITIAL_DEALS);

  useEffect(() => {
    apiClient.get('/crm-leads').then((res) => {
      const rows = Array.isArray(res?.data) ? res.data : [];
      if (rows.length > 0) {
        const grouped = { leads: [], contacted: [], negotiation: [], closed: [] };
        rows.forEach((r) => {
          const st = grouped[r.stage] ? r.stage : 'leads';
          grouped[st].push({
            id: r.id,
            title: r.title,
            amount: Number(r.expected_revenue) || 0,
            badge: `${r.probability || 25}%`,
            badgeType: 'emerald',
            assignee: { name: r.assignee_name || 'Workspace Admin', avatar: '' }
          });
        });
        setColumns(grouped);
      }
    });
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState('kanban'); // 'list' | 'kanban' | 'calendar'
  const [dateFilter, setDateFilter] = useState('Grodate');
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeColumnForAdd, setActiveColumnForAdd] = useState('leads');
  const [activeCardMenu, setActiveCardMenu] = useState(null);

  // New Deal Form State
  const [newDeal, setNewDeal] = useState({
    title: '',
    amount: '',
    stage: 'leads',
    badge: '↑ 10%',
    badgeType: 'emerald',
    assigneeName: 'Workspace Admin'
  });

  // Calculate totals and counts dynamically
  const stats = useMemo(() => {
    const res = {};
    for (const key of ['leads', 'contacted', 'negotiation', 'closed']) {
      const items = columns[key] || [];
      const sum = items.reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
      res[key] = {
        total: `$${sum.toLocaleString()}`,
        count: items.length
      };
    }
    return res;
  }, [columns]);

  // Filtered columns based on search
  const filteredColumns = useMemo(() => {
    if (!searchQuery.trim()) return columns;
    const q = searchQuery.toLowerCase();
    const result = {};
    for (const key of Object.keys(columns)) {
      result[key] = columns[key].filter(
        deal => deal.title.toLowerCase().includes(q) || 
                deal.amount.toString().includes(q) ||
                deal.badge.toLowerCase().includes(q) ||
                deal.assignee.name.toLowerCase().includes(q)
      );
    }
    return result;
  }, [columns, searchQuery]);

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    if (!newDeal.title || !newDeal.amount) {
      toast.error('Please enter deal title and amount');
      return;
    }

    const res = await apiClient.post('/crm-leads', {
      title: newDeal.title,
      expected_revenue: Number(newDeal.amount),
      stage: newDeal.stage,
      probability: 25,
      assignee_name: newDeal.assigneeName || 'Workspace Admin'
    });

    const saved = res?.data;
    const created = {
      id: saved?.id || `deal-${Date.now()}`,
      title: saved?.title || newDeal.title,
      amount: Number(saved?.expected_revenue ?? newDeal.amount),
      badge: newDeal.badge || '25%',
      badgeType: newDeal.badgeType || 'emerald',
      assignee: {
        name: saved?.assignee_name || newDeal.assigneeName || 'Workspace Admin',
        avatar: ''
      }
    };

    setColumns(prev => ({
      ...prev,
      [newDeal.stage]: [created, ...prev[newDeal.stage]]
    }));

    toast.success(`Deal "${created.title}" saved to ${getStageName(newDeal.stage)}!`);
    setShowAddModal(false);
    setNewDeal({
      title: '',
      amount: '',
      stage: 'leads',
      badge: '25%',
      badgeType: 'emerald',
      assigneeName: 'Workspace Admin'
    });
  };

  const getStageName = (stage) => {
    switch (stage) {
      case 'leads': return 'New Leads';
      case 'contacted': return 'Contacted';
      case 'negotiation': return 'In Negotiation';
      case 'closed': return 'Closed Won';
      default: return 'Pipeline';
    }
  };

  const moveDeal = async (currentStage, dealId, targetStage) => {
    const dealToMove = columns[currentStage].find(d => d.id === dealId);
    if (!dealToMove) return;

    setColumns(prev => ({
      ...prev,
      [currentStage]: prev[currentStage].filter(d => d.id !== dealId),
      [targetStage]: [...prev[targetStage], dealToMove]
    }));

    await apiClient.put(`/crm-leads/${dealId}`, { stage: targetStage });
    toast.success(`Moved "${dealToMove.title}" to ${getStageName(targetStage)}`);
    setActiveCardMenu(null);
  };

  const deleteDeal = (stage, dealId) => {
    setColumns(prev => ({
      ...prev,
      [stage]: prev[stage].filter(d => d.id !== dealId)
    }));
    toast.success('Deal removed');
    setActiveCardMenu(null);
  };

  const renderBadge = (badge, badgeType) => {
    if (badgeType === 'emerald') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
          {badge}
        </span>
      );
    }
    if (badgeType === 'rose') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
          {badge}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
        {badge}
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-x-hidden bg-[#F6F5EC] text-[#111111] antialiased text-[13px]" data-purpose="deals-board-view">
      {/* ─── Top Header Navigation ─── */}
      <header className="h-16 px-6 bg-white border-b border-[#E2E0D0] flex items-center justify-between flex-shrink-0" data-purpose="top-header">
        {/* Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#7AE582] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center">
            <svg className="w-4 h-4 stroke-current" fill="none" strokeWidth="2.2" viewBox="0 0 24 24">
              <rect height="9" rx="1.5" width="7" x="3" y="3"></rect>
              <rect height="5" rx="1.5" width="7" x="14" y="3"></rect>
              <rect height="9" rx="1.5" width="7" x="14" y="12"></rect>
              <rect height="5" rx="1.5" width="7" x="3" y="16"></rect>
            </svg>
          </div>
          <h2 className="text-lg font-extrabold text-[#111111] tracking-tight">CRM &amp; Deals</h2>
        </div>

        {/* Search & Action Icons */}
        <div className="flex items-center gap-3">
          {/* Search AI Mode Input */}
          <div className="relative w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-[#0B0B0B]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </div>
            <input 
              className="w-full pl-9 pr-3 py-1.5 bg-[#F6F5EC] border border-[#E2E0D0] rounded-full text-xs placeholder-[#7B7970] focus:outline-none focus:bg-white focus:border-[#0B0B0B] transition-all" 
              placeholder="Search deals pipeline..." 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="h-5 w-px bg-[#E2E0D0] mx-1"></div>

          {/* Notification Bell */}
          <button 
            onClick={() => toast('No new deal notifications')}
            className="w-9 h-9 rounded-full border border-[#E2E0D0] bg-white hover:border-[#0B0B0B] flex items-center justify-center text-[#54524B] shadow-2xs transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>

          {/* Messages */}
          <button 
            onClick={() => toast('No pending deal messages')}
            className="w-9 h-9 rounded-full border border-[#E2E0D0] bg-white hover:border-[#0B0B0B] flex items-center justify-center text-[#54524B] shadow-2xs transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>

          {/* Share Icon */}
          <button 
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              toast.success('Deals board link copied to clipboard!');
            }}
            className="w-9 h-9 rounded-full border border-[#E2E0D0] bg-white hover:border-[#0B0B0B] flex items-center justify-center text-[#54524B] shadow-2xs transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>
        </div>
      </header>

      {/* ─── Toolbar Row: Filters & Add Deal Button ─── */}
      <div className="px-6 py-4 flex items-center justify-between flex-shrink-0" data-purpose="deals-toolbar">
        <div className="flex items-center gap-3">
          {/* Date Filter Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setShowDateDropdown(!showDateDropdown)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E2E0D0] bg-white hover:border-[#0B0B0B] text-xs font-bold text-[#111111] shadow-2xs transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 text-[#54524B]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
              <span>{dateFilter}</span>
              <svg className="w-3.5 h-3.5 text-[#6E6C64] ml-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M19.5 8.25l-7.5 7.5-7.5-7.5" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>

            {showDateDropdown && (
              <div className="absolute left-0 top-full mt-1 w-36 bg-white border-[1.5px] border-[#0B0B0B] rounded-xl shadow-lg p-1 z-30 text-xs">
                {['Grodate', 'This Month', 'This Quarter', 'Year to Date'].map((item) => (
                  <button
                    key={item}
                    onClick={() => { setDateFilter(item); setShowDateDropdown(false); toast(`Filter updated: ${item}`); }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F6F5EC] text-[#111111] font-semibold cursor-pointer"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* View Segmented Controls */}
          <div className="flex items-center gap-1.5">
            <button 
              onClick={() => setActiveView('list')}
              className={`w-8 h-8 rounded-full border flex items-center justify-center shadow-2xs transition-colors cursor-pointer ${
                activeView === 'list' ? 'bg-[#0B0B0B] text-[#FAD337] border-[#0B0B0B]' : 'bg-white border-[#E2E0D0] text-[#6E6C64]'
              }`}
              title="List View"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>

            <button 
              onClick={() => setActiveView('kanban')}
              className={`w-8 h-8 rounded-full border flex items-center justify-center shadow-2xs transition-colors cursor-pointer ${
                activeView === 'kanban' ? 'bg-[#0B0B0B] text-[#FAD337] border-[#0B0B0B]' : 'bg-white border-[#E2E0D0] text-[#6E6C64]'
              }`}
              title="Kanban Board View"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect height="18" rx="1.5" width="7" x="3" y="3"></rect>
                <rect height="18" rx="1.5" width="7" x="14" y="3"></rect>
              </svg>
            </button>

            <button 
              onClick={() => setActiveView('calendar')}
              className={`w-8 h-8 rounded-full border flex items-center justify-center shadow-2xs transition-colors cursor-pointer ${
                activeView === 'calendar' ? 'bg-[#0B0B0B] text-[#FAD337] border-[#0B0B0B]' : 'bg-white border-[#E2E0D0] text-[#6E6C64]'
              }`}
              title="Calendar View"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
          </div>
        </div>

        {/* Add Deal Primary Action Button */}
        <button 
          onClick={() => {
            setActiveColumnForAdd('leads');
            setShowAddModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full shadow-xs transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path d="M12 4.5v15m7.5-7.5h-15" strokeLinecap="round" strokeLinejoin="round"></path>
          </svg>
          Add Deal
        </button>
      </div>

      {/* ─── BEGIN: KanbanBoard ─── */}
      <div className="px-6 flex-1 pb-6 overflow-x-auto" data-purpose="kanban-columns-container">
        <div className="grid grid-cols-4 gap-4 h-full min-w-[1000px]">
          
          {/* Column 1: New Leads */}
          <div className="bg-[#EFECE0]/85 rounded-2xl p-3 flex flex-col border border-[#DFDDD0]">
            {/* Column Header */}
            <div className="flex items-center justify-between mb-1.5 px-1">
              <h3 className="font-extrabold text-[#111111] text-sm tracking-tight">New Leads</h3>
              <button 
                onClick={() => { setActiveColumnForAdd('leads'); setShowAddModal(true); }}
                className="text-[#54524B] hover:text-[#0B0B0B] text-base font-bold leading-none cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="flex items-center justify-between text-xs text-[#6E6C64] mb-3 px-1">
              <span><span className="font-bold text-[#111111]">{stats.leads.total}</span> · {stats.leads.count} deals</span>
              <button 
                onClick={() => toast('New Leads settings')}
                className="text-[#6E6C64] hover:text-[#0B0B0B] text-xs cursor-pointer"
              >
                ⋮
              </button>
            </div>

            {/* Cards List */}
            <div className="space-y-2.5 flex-1 overflow-y-auto pr-0.5">
              {filteredColumns.leads.length === 0 ? (
                <div className="py-12 px-3 text-center border border-dashed border-[#DCD9C8] rounded-xl bg-white/75">
                  <div className="w-8 h-8 mx-auto rounded-full bg-[#F6F5EC] border border-[#E2E0D0] flex items-center justify-center text-[#54524B] mb-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 4.5v15m7.5-7.5h-15" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-[#111111]">No leads in this stage</p>
                  <button
                    onClick={() => { setActiveColumnForAdd('leads'); setShowAddModal(true); }}
                    className="mt-2.5 px-3 py-1 text-[11px] font-bold text-[#0B0B0B] bg-white border border-[#0B0B0B] rounded-full shadow-2xs hover:bg-[#FAD337] transition cursor-pointer"
                  >
                    + Add Deal
                  </button>
                </div>
              ) : (
                filteredColumns.leads.map((deal) => (
                  <div 
                    key={deal.id}
                    className="group relative bg-white p-3.5 rounded-xl border border-[#E2E0D0] hover:border-[#0B0B0B] shadow-2xs transition-all"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-bold text-[#111111] text-xs leading-snug">{deal.title}</h4>
                      <button 
                        onClick={() => setActiveCardMenu(activeCardMenu === deal.id ? null : deal.id)}
                        className="opacity-0 group-hover:opacity-100 text-[#6E6C64] hover:text-[#0B0B0B] transition-opacity p-0.5 text-xs cursor-pointer"
                      >
                        ⋮
                      </button>
                    </div>

                    {activeCardMenu === deal.id && (
                      <div className="absolute right-2 top-8 w-36 bg-white border-[1.5px] border-[#0B0B0B] rounded-xl shadow-lg p-1.5 z-20 text-[11px]">
                        <p className="px-2 py-1 text-[#6E6C64] font-medium">Move to:</p>
                        <button onClick={() => moveDeal('leads', deal.id, 'contacted')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">Contacted</button>
                        <button onClick={() => moveDeal('leads', deal.id, 'negotiation')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">In Negotiation</button>
                        <button onClick={() => moveDeal('leads', deal.id, 'closed')} className="w-full text-left px-2 py-1 hover:bg-[#7AE582]/30 rounded text-[#0B0B0B] font-bold">Closed Won</button>
                        <div className="my-1 border-t border-[#EFECE0]"></div>
                        <button onClick={() => deleteDeal('leads', deal.id)} className="w-full text-left px-2 py-1 hover:bg-rose-50 rounded text-rose-600">Delete Deal</button>
                      </div>
                    )}

                    <div className="text-sm font-extrabold text-[#111111] mt-2.5">${deal.amount.toLocaleString()}</div>
                    <div className="flex items-center justify-between mt-3">
                      {renderBadge(deal.badge, deal.badgeType)}
                      <div className="w-6 h-6 rounded-full bg-[#0B0B0B] text-[#FAD337] text-[10px] font-bold flex items-center justify-center">
                        {(deal.assignee.name || 'A').slice(0, 2).toUpperCase()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 2: Contacted */}
          <div className="bg-[#EFECE0]/85 rounded-2xl p-3 flex flex-col border border-[#DFDDD0]">
            <div className="flex items-center justify-between mb-1.5 px-1">
              <h3 className="font-extrabold text-[#111111] text-sm tracking-tight">Contacted</h3>
              <button 
                onClick={() => { setActiveColumnForAdd('contacted'); setShowAddModal(true); }}
                className="text-[#54524B] hover:text-[#0B0B0B] text-base font-bold leading-none cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="flex items-center justify-between text-xs text-[#6E6C64] mb-3 px-1">
              <span><span className="font-bold text-[#111111]">{stats.contacted.total}</span> · {stats.contacted.count} deals</span>
              <button 
                onClick={() => toast('Contacted settings')}
                className="text-[#6E6C64] hover:text-[#0B0B0B] text-xs cursor-pointer"
              >
                ⋮
              </button>
            </div>

            <div className="space-y-2.5 flex-1 overflow-y-auto pr-0.5">
              {filteredColumns.contacted.length === 0 ? (
                <div className="py-12 px-3 text-center border border-dashed border-[#DCD9C8] rounded-xl bg-white/75">
                  <div className="w-8 h-8 mx-auto rounded-full bg-[#F6F5EC] border border-[#E2E0D0] flex items-center justify-center text-[#54524B] mb-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 4.5v15m7.5-7.5h-15" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-[#111111]">No deals contacted</p>
                  <button 
                    onClick={() => { setActiveColumnForAdd('contacted'); setShowAddModal(true); }}
                    className="mt-2.5 px-3 py-1 text-[11px] font-bold text-[#0B0B0B] bg-white border border-[#0B0B0B] rounded-full shadow-2xs hover:bg-[#FAD337] transition cursor-pointer"
                  >
                    + Add Deal
                  </button>
                </div>
              ) : (
                filteredColumns.contacted.map((deal) => (
                  <div 
                    key={deal.id}
                    className="group relative bg-white p-3.5 rounded-xl border border-[#E2E0D0] hover:border-[#0B0B0B] shadow-2xs transition-all"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-bold text-[#111111] text-xs leading-snug">{deal.title}</h4>
                      <button 
                        onClick={() => setActiveCardMenu(activeCardMenu === deal.id ? null : deal.id)}
                        className="opacity-0 group-hover:opacity-100 text-[#6E6C64] hover:text-[#0B0B0B] transition-opacity p-0.5 text-xs cursor-pointer"
                      >
                        ⋮
                      </button>
                    </div>

                    {activeCardMenu === deal.id && (
                      <div className="absolute right-2 top-8 w-36 bg-white border-[1.5px] border-[#0B0B0B] rounded-xl shadow-lg p-1.5 z-20 text-[11px]">
                        <p className="px-2 py-1 text-[#6E6C64] font-medium">Move to:</p>
                        <button onClick={() => moveDeal('contacted', deal.id, 'leads')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">New Leads</button>
                        <button onClick={() => moveDeal('contacted', deal.id, 'negotiation')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">In Negotiation</button>
                        <button onClick={() => moveDeal('contacted', deal.id, 'closed')} className="w-full text-left px-2 py-1 hover:bg-[#7AE582]/30 rounded text-[#0B0B0B] font-bold">Closed Won</button>
                        <div className="my-1 border-t border-[#EFECE0]"></div>
                        <button onClick={() => deleteDeal('contacted', deal.id)} className="w-full text-left px-2 py-1 hover:bg-rose-50 rounded text-rose-600">Delete Deal</button>
                      </div>
                    )}

                    <div className="text-sm font-extrabold text-[#111111] mt-2.5">${deal.amount.toLocaleString()}</div>
                    <div className="flex items-center justify-between mt-3">
                      {renderBadge(deal.badge, deal.badgeType)}
                      <div className="w-6 h-6 rounded-full bg-[#0B0B0B] text-[#8DE3EE] text-[10px] font-bold flex items-center justify-center">
                        {(deal.assignee.name || 'A').slice(0, 2).toUpperCase()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 3: In Negotiation */}
          <div className="bg-[#EFECE0]/85 rounded-2xl p-3 flex flex-col border border-[#DFDDD0]">
            <div className="flex items-center justify-between mb-1.5 px-1">
              <h3 className="font-extrabold text-[#111111] text-sm tracking-tight">In Negotiation</h3>
              <button 
                onClick={() => { setActiveColumnForAdd('negotiation'); setShowAddModal(true); }}
                className="text-[#54524B] hover:text-[#0B0B0B] text-base font-bold leading-none cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="flex items-center justify-between text-xs text-[#6E6C64] mb-3 px-1">
              <span><span className="font-bold text-[#111111]">{stats.negotiation.total}</span> · {stats.negotiation.count} deals</span>
              <button 
                onClick={() => toast('In Negotiation settings')}
                className="text-[#6E6C64] hover:text-[#0B0B0B] text-xs cursor-pointer"
              >
                ⋮
              </button>
            </div>

            <div className="space-y-2.5 flex-1 overflow-y-auto pr-0.5">
              {filteredColumns.negotiation.length === 0 ? (
                <div className="py-12 px-3 text-center border border-dashed border-[#DCD9C8] rounded-xl bg-white/75">
                  <div className="w-8 h-8 mx-auto rounded-full bg-[#F6F5EC] border border-[#E2E0D0] flex items-center justify-center text-[#54524B] mb-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 4.5v15m7.5-7.5h-15" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-[#111111]">No deals in negotiation</p>
                  <button 
                    onClick={() => { setActiveColumnForAdd('negotiation'); setShowAddModal(true); }}
                    className="mt-2.5 px-3 py-1 text-[11px] font-bold text-[#0B0B0B] bg-white border border-[#0B0B0B] rounded-full shadow-2xs hover:bg-[#FAD337] transition cursor-pointer"
                  >
                    + Add Deal
                  </button>
                </div>
              ) : (
                filteredColumns.negotiation.map((deal) => (
                  <div 
                    key={deal.id}
                    className="group relative bg-white p-3.5 rounded-xl border border-[#E2E0D0] hover:border-[#0B0B0B] shadow-2xs transition-all"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-bold text-[#111111] text-xs leading-snug">{deal.title}</h4>
                      <button 
                        onClick={() => setActiveCardMenu(activeCardMenu === deal.id ? null : deal.id)}
                        className="opacity-0 group-hover:opacity-100 text-[#6E6C64] hover:text-[#0B0B0B] transition-opacity p-0.5 text-xs cursor-pointer"
                      >
                        ⋮
                      </button>
                    </div>

                    {activeCardMenu === deal.id && (
                      <div className="absolute right-2 top-8 w-36 bg-white border-[1.5px] border-[#0B0B0B] rounded-xl shadow-lg p-1.5 z-20 text-[11px]">
                        <p className="px-2 py-1 text-[#6E6C64] font-medium">Move to:</p>
                        <button onClick={() => moveDeal('negotiation', deal.id, 'leads')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">New Leads</button>
                        <button onClick={() => moveDeal('negotiation', deal.id, 'contacted')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">Contacted</button>
                        <button onClick={() => moveDeal('negotiation', deal.id, 'closed')} className="w-full text-left px-2 py-1 hover:bg-[#7AE582]/30 rounded text-[#0B0B0B] font-bold">Closed Won</button>
                        <div className="my-1 border-t border-[#EFECE0]"></div>
                        <button onClick={() => deleteDeal('negotiation', deal.id)} className="w-full text-left px-2 py-1 hover:bg-rose-50 rounded text-rose-600">Delete Deal</button>
                      </div>
                    )}

                    <div className="text-sm font-extrabold text-[#111111] mt-2.5">${deal.amount.toLocaleString()}</div>
                    <div className="flex items-center justify-between mt-3">
                      {renderBadge(deal.badge, deal.badgeType)}
                      <div className="w-6 h-6 rounded-full bg-[#0B0B0B] text-[#FF99C8] text-[10px] font-bold flex items-center justify-center">
                        {(deal.assignee.name || 'A').slice(0, 2).toUpperCase()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 4: Closed Won */}
          <div className="bg-[#7AE582]/25 rounded-2xl p-3 flex flex-col border border-[#7AE582]">
            <div className="flex items-center justify-between mb-1.5 px-1">
              <h3 className="font-extrabold text-[#0B0B0B] text-sm tracking-tight">Closed Won</h3>
              <button 
                onClick={() => { setActiveColumnForAdd('closed'); setShowAddModal(true); }}
                className="text-[#0B0B0B] hover:opacity-75 text-base font-bold leading-none cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="flex items-center justify-between text-xs mb-3 px-1">
              <span className="text-[#0B0B0B]"><span className="font-extrabold">{stats.closed.total}</span> · {stats.closed.count} deals</span>
              <button 
                onClick={() => toast('Closed Won analytics')}
                className="text-[#0B0B0B] text-xs cursor-pointer"
              >
                ⋮
              </button>
            </div>

            <div className="space-y-2.5 flex-1 overflow-y-auto pr-0.5">
              {filteredColumns.closed.length === 0 ? (
                <div className="py-12 px-3 text-center border border-dashed border-[#0B0B0B]/25 rounded-xl bg-white/80">
                  <div className="w-8 h-8 mx-auto rounded-full bg-[#7AE582] border border-[#0B0B0B] flex items-center justify-center text-[#0B0B0B] mb-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-[#0B0B0B]">No closed deals yet</p>
                  <button 
                    onClick={() => { setActiveColumnForAdd('closed'); setShowAddModal(true); }}
                    className="mt-2.5 px-3 py-1 text-[11px] font-bold text-[#0B0B0B] bg-white border border-[#0B0B0B] rounded-full shadow-2xs hover:bg-[#FAD337] transition cursor-pointer"
                  >
                    + Add Deal
                  </button>
                </div>
              ) : (
                filteredColumns.closed.map((deal) => (
                  <div 
                    key={deal.id}
                    className="group relative bg-white p-3.5 rounded-xl border border-[#0B0B0B]/25 hover:border-[#0B0B0B] shadow-2xs transition-all"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-bold text-[#111111] text-xs leading-snug">{deal.title}</h4>
                      <button 
                        onClick={() => setActiveCardMenu(activeCardMenu === deal.id ? null : deal.id)}
                        className="opacity-0 group-hover:opacity-100 text-[#6E6C64] hover:text-[#0B0B0B] transition-opacity p-0.5 text-xs cursor-pointer"
                      >
                        ⋮
                      </button>
                    </div>

                    {activeCardMenu === deal.id && (
                      <div className="absolute right-2 top-8 w-36 bg-white border-[1.5px] border-[#0B0B0B] rounded-xl shadow-lg p-1.5 z-20 text-[11px]">
                        <p className="px-2 py-1 text-[#6E6C64] font-medium">Move to:</p>
                        <button onClick={() => moveDeal('closed', deal.id, 'leads')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">New Leads</button>
                        <button onClick={() => moveDeal('closed', deal.id, 'contacted')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">Contacted</button>
                        <button onClick={() => moveDeal('closed', deal.id, 'negotiation')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">In Negotiation</button>
                        <div className="my-1 border-t border-[#EFECE0]"></div>
                        <button onClick={() => deleteDeal('closed', deal.id)} className="w-full text-left px-2 py-1 hover:bg-rose-50 rounded text-rose-600">Delete Deal</button>
                      </div>
                    )}

                    <div className="text-sm font-extrabold text-[#111111] mt-2.5">${deal.amount.toLocaleString()}</div>
                    <div className="flex items-center justify-between mt-3">
                      {renderBadge(deal.badge, deal.badgeType)}
                      <div className="w-6 h-6 rounded-full bg-[#0B0B0B] text-[#7AE582] text-[10px] font-bold flex items-center justify-center">
                        {(deal.assignee.name || 'A').slice(0, 2).toUpperCase()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
      {/* ─── END: KanbanBoard ─── */}

      {/* ─── Add Deal Modal ─── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-[22px] border-[2px] border-[#0B0B0B] shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE0]">
              <h3 className="font-extrabold text-[#111111] text-sm">Add New Deal</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-[#54524B] hover:text-[#0B0B0B] p-1 rounded-lg text-lg leading-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateDeal} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Deal Title</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Apex Global Cloud Contract"
                  value={newDeal.title}
                  onChange={(e) => setNewDeal({ ...newDeal, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] focus:bg-white transition-all text-[#111111]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Amount ($)</label>
                  <input 
                    type="number"
                    required
                    placeholder="10000"
                    value={newDeal.amount}
                    onChange={(e) => setNewDeal({ ...newDeal, amount: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] focus:bg-white transition-all text-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Stage</label>
                  <select 
                    value={newDeal.stage}
                    onChange={(e) => setNewDeal({ ...newDeal, stage: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                  >
                    <option value="leads">New Leads</option>
                    <option value="contacted">Contacted</option>
                    <option value="negotiation">In Negotiation</option>
                    <option value="closed">Closed Won</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Growth / Priority Tag</label>
                  <input 
                    type="text"
                    placeholder="↑ 12% or ↑ High"
                    value={newDeal.badge}
                    onChange={(e) => setNewDeal({ ...newDeal, badge: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Tag Color</label>
                  <select 
                    value={newDeal.badgeType}
                    onChange={(e) => setNewDeal({ ...newDeal, badgeType: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                  >
                    <option value="emerald">Emerald (Positive / Low)</option>
                    <option value="amber">Amber (Medium / Caution)</option>
                    <option value="rose">Rose (High Risk / Critical)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Assignee</label>
                <input 
                  type="text"
                  placeholder="Acme Accounting (Admin)"
                  value={newDeal.assigneeName}
                  onChange={(e) => setNewDeal({ ...newDeal, assigneeName: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFECE0]">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-1.5 rounded-full border border-[#E2E0D0] text-xs font-bold text-[#54524B] hover:border-[#0B0B0B] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-1.5 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Create Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
