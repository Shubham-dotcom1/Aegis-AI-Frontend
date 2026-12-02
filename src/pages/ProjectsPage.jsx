import React, { useState, useMemo, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    apiClient.get('/projects').then((res) => {
      if (Array.isArray(res?.data) && res.data.length > 0) {
        setProjects(res.data.map((p) => ({
          id: p.id,
          name: p.name,
          status: p.status === 'completed' ? 'Completed' : p.status === 'on_hold' ? 'On Hold' : 'Active',
          progress: p.progress ?? 0,
          deadline: p.due_date || 'Upcoming',
          team: [{ name: p.lead_name || 'Workspace Admin', avatar: '' }]
        })));
      } else {
        try {
          const saved = localStorage.getItem('aegis_projects');
          if (saved) setProjects(JSON.parse(saved));
        } catch {}
      }
    });
  }, []);
  const [activeTab, setActiveTab] = useState('All Projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  // New Project Form State
  const [newProject, setNewProject] = useState({
    name: '',
    status: 'Active',
    progress: 50,
    deadline: 'Dec 31, 2025'
  });

  // Filter projects by Tab and Search Query
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      // Tab filter
      if (activeTab === 'Active' && p.status !== 'Active') return false;
      if (activeTab === 'Completed' && p.status !== 'Completed') return false;
      if (activeTab === 'On Hold' && p.status !== 'On Hold') return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.status.toLowerCase().includes(q) || p.deadline.toLowerCase().includes(q);
      }
      return true;
    });
  }, [projects, activeTab, searchQuery]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.name.trim()) {
      toast.error('Please enter a project name');
      return;
    }

    const res = await apiClient.post('/projects', {
      name: newProject.name,
      status: newProject.status.toLowerCase().replace(' ', '_'),
      progress: Number(newProject.progress),
      lead_name: 'Workspace Admin'
    });

    const saved = res?.data;
    const created = {
      id: saved?.id || `proj-${Date.now()}`,
      name: saved?.name || newProject.name,
      status: newProject.status,
      progress: Number(saved?.progress ?? newProject.progress),
      deadline: newProject.deadline || 'Upcoming',
      team: [{ name: 'Workspace Admin', avatar: '' }]
    };

    const updated = [created, ...projects];
    setProjects(updated);
    try { localStorage.setItem('aegis_projects', JSON.stringify(updated)); } catch {}
    toast.success(`Project "${created.name}" saved!`);
    setShowNewModal(false);
    setNewProject({ name: '', status: 'Active', progress: 50, deadline: '' });
  };

  const handleDeleteProject = async (id) => {
    await apiClient.delete(`/projects/${id}`);
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    try { localStorage.setItem('aegis_projects', JSON.stringify(updated)); } catch {}
    setActiveMenuId(null);
    setSelectedProject(null);
    toast.success('Project removed');
  };

  const handleUpdateStatus = async (id, newStatus) => {
    await apiClient.put(`/projects/${id}`, { status: newStatus.toLowerCase().replace(' ', '_') });
    const updated = projects.map(p => p.id === id ? { ...p, status: newStatus } : p);
    setProjects(updated);
    try { localStorage.setItem('aegis_projects', JSON.stringify(updated)); } catch {}
    setActiveMenuId(null);
    toast.success(`Status updated to ${newStatus}`);
  };

  // Status Badge Helper
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Active':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100">
            Active
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-600 border border-amber-100">
            In Progress
          </span>
        );
      case 'On Hold':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-500 border border-rose-100">
            On Hold
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-600 border border-purple-100">
            Completed
          </span>
        );
      case 'Planning':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 text-sky-600 border border-sky-100">
            Planning
          </span>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F6F5EC] text-[#111111] antialiased min-h-screen font-sans selection:bg-[#FAD337]/50 selection:text-[#0B0B0B]">
      {/* ─── Top Header Navigation Bar ─── */}
      <header className="h-16 px-8 flex items-center justify-between border-b border-[#E2E0D0] bg-white sticky top-0 z-20 shrink-0" data-purpose="top-header">
        {/* Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#FF7A2F] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <h2 className="text-lg font-extrabold text-[#111111] tracking-tight">Projects</h2>
        </div>

        {/* Search AI Pill & Quick Actions */}
        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative flex items-center">
            <svg className="w-4 h-4 text-[#54524B] absolute left-3.5 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
            <input 
              className="pl-9 pr-4 py-1.5 text-xs bg-[#F6F5EC] border border-[#E2E0D0] rounded-full w-56 text-[#111111] placeholder-[#7B7970] focus:outline-none focus:bg-white focus:border-[#0B0B0B] transition" 
              placeholder="Search projects..." 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Action Icon Buttons */}
          <div className="flex items-center gap-1.5">
            <button 
              onClick={() => toast('No new project notifications')}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-[#E2E0D0] text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition relative cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
            <button 
              onClick={() => toast('No pending project threads')}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-[#E2E0D0] text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition relative cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
            <button 
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                toast.success('Projects link copied to clipboard!');
              }}
              className="w-8 h-8 flex items-center justify-center rounded-full border border-[#E2E0D0] text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ─── Page Body Container ─── */}
      <div className="p-8 space-y-6 max-w-[1400px] w-full mx-auto">
        
        {/* Filter Tabs & Create CTA */}
        <section className="flex items-center justify-between border-b border-[#E2E0D0] pb-0" data-purpose="tabs-and-actions">
          {/* Tabs */}
          <div className="flex items-center space-x-7 text-xs font-bold">
            {['All Projects', 'Active', 'Completed', 'On Hold'].map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 transition-colors cursor-pointer tracking-wide ${
                    isActive
                      ? 'text-[#0B0B0B] border-b-2 border-[#0B0B0B]'
                      : 'text-[#6E6C64] hover:text-[#0B0B0B] border-b-2 border-transparent'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* New Project CTA Button */}
          <div className="pb-3">
            <button 
              onClick={() => setShowNewModal(true)}
              className="bg-[#0B0B0B] hover:bg-[#222220] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 4.5v15m7.5-7.5h-15" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
              <span>New Project</span>
            </button>
          </div>
        </section>

        {/* ─── ProjectsTableCard ─── */}
        <section className="bg-white rounded-[20px] border-[1.5px] border-[#0B0B0B] shadow-[0_8px_24px_-12px_rgba(11,11,11,0.1)] overflow-hidden" data-purpose="projects-table">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF9F3] text-[#54524B] font-bold uppercase text-[11px] border-b border-[#E2E0D0]">
                  <th className="py-3.5 px-6">Name</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Progress</th>
                  <th className="py-3.5 px-4">Team</th>
                  <th className="py-3.5 px-4">Deadline</th>
                  <th className="py-3.5 px-6 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE0] text-[#111111] font-medium">
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-[#6E6C64]">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-12 h-12 rounded-2xl bg-[#FF7A2F] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center mb-3">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" strokeLinecap="round" strokeLinejoin="round"></path>
                          </svg>
                        </div>
                        <p className="text-sm font-extrabold text-[#111111]">No projects found</p>
                        <p className="text-xs text-[#6E6C64] mt-1 max-w-sm">Create collaborative workspaces, track task progress, and assign team owners.</p>
                        <button
                          onClick={() => setShowNewModal(true)}
                          className="mt-4 px-5 py-2 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <svg className="w-3.5 h-3.5 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M12 4.5v15m7.5-7.5h-15" strokeLinecap="round" strokeLinejoin="round"></path>
                          </svg>
                          <span>New Project</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((proj) => (
                    <tr 
                      key={proj.id}
                      className="hover:bg-[#FAF9F3] transition-colors group cursor-pointer"
                      onClick={() => setSelectedProject(proj)}
                    >
                      <td className="py-3.5 px-6 font-bold text-[#111111]">{proj.name}</td>
                      <td className="py-3.5 px-4">{renderStatusBadge(proj.status)}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-[#EFECE0] h-2 rounded-full overflow-hidden">
                            <div className="bg-[#0B0B0B] h-full rounded-full transition-all duration-500" style={{ width: `${proj.progress}%` }}></div>
                          </div>
                          <span className="text-[#54524B] font-semibold">{proj.progress}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex -space-x-1.5 items-center">
                          {proj.team.map((member, i) => (
                            <div
                              key={i}
                              title={member.name}
                              className="w-6 h-6 rounded-full border-2 border-white bg-[#FAD337] text-[#0B0B0B] text-[9px] font-extrabold flex items-center justify-center"
                            >
                              {(member.name || 'A').slice(0, 2).toUpperCase()}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#54524B]">{proj.deadline}</td>
                      <td className="py-3.5 px-6 text-right relative" onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={() => setActiveMenuId(activeMenuId === proj.id ? null : proj.id)}
                          className="text-[#6E6C64] hover:text-[#0B0B0B] p-1 cursor-pointer"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"></path>
                          </svg>
                        </button>

                        {activeMenuId === proj.id && (
                          <div className="absolute right-6 top-8 w-36 bg-white border-[1.5px] border-[#0B0B0B] rounded-xl shadow-lg p-1.5 z-30 text-xs text-left">
                            <p className="px-2 py-1 text-[#6E6C64] text-[10px] font-bold uppercase tracking-wider">Change Status</p>
                            <button onClick={() => handleUpdateStatus(proj.id, 'Active')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">Active</button>
                            <button onClick={() => handleUpdateStatus(proj.id, 'In Progress')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">In Progress</button>
                            <button onClick={() => handleUpdateStatus(proj.id, 'Completed')} className="w-full text-left px-2 py-1 hover:bg-[#F6F5EC] rounded text-[#111111]">Completed</button>
                            <button onClick={() => handleUpdateStatus(proj.id, 'On Hold')} className="w-full text-left px-2 py-1 hover:bg-rose-50 rounded text-rose-600">On Hold</button>
                            <div className="my-1 border-t border-[#EFECE0]"></div>
                            <button onClick={() => handleDeleteProject(proj.id)} className="w-full text-left px-2 py-1 hover:bg-rose-50 rounded text-rose-600 font-semibold">Delete Project</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ─── 3 Bottom Analytics Cards Row ─── */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6" data-purpose="analytics-cards">
          {/* Card 1: Project Overview (Donut Chart) */}
          <div className="bg-white rounded-2xl border border-[#E2E0D0] p-5 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-sm text-[#111111]">Project Overview</h3>
              <button 
                onClick={() => toast('Project Overview filters')}
                className="w-6 h-6 rounded-md hover:bg-[#F6F5EC] flex items-center justify-center text-[#6E6C64] cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"></path>
                </svg>
              </button>
            </div>
            
            <div className="flex items-center justify-between px-2 py-1">
              {/* Donut Graphic */}
              <div 
                className="relative w-32 h-32 rounded-full flex items-center justify-center shadow-xs shrink-0 border border-[#0B0B0B]"
                style={{
                  background: 'conic-gradient(#7AE582 0deg 150deg, #FAD337 150deg 210deg, #FF99C8 210deg 240deg, #9B8AFB 240deg 330deg, #8DE3EE 330deg 360deg)'
                }}
              >
                <div className="w-20 h-20 bg-white rounded-full border border-[#0B0B0B] flex flex-col items-center justify-center">
                  <span className="text-xl font-extrabold text-[#111111] leading-tight">12</span>
                  <span className="text-[10px] text-[#6E6C64] font-medium">Total</span>
                </div>
              </div>

              {/* Legend with counts */}
              <div className="space-y-1.5 text-xs font-medium text-[#54524B] pr-2">
                <div className="flex items-center justify-between gap-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#7AE582] border border-[#0B0B0B]/30"></span>
                    <span>Active</span>
                  </div>
                  <span className="font-bold text-[#111111]">5</span>
                </div>
                <div className="flex items-center justify-between gap-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FAD337] border border-[#0B0B0B]/30"></span>
                    <span>In Progress</span>
                  </div>
                  <span className="font-bold text-[#111111]">2</span>
                </div>
                <div className="flex items-center justify-between gap-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF99C8] border border-[#0B0B0B]/30"></span>
                    <span>On Hold</span>
                  </div>
                  <span className="font-bold text-[#111111]">1</span>
                </div>
                <div className="flex items-center justify-between gap-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#9B8AFB] border border-[#0B0B0B]/30"></span>
                    <span>Completed</span>
                  </div>
                  <span className="font-bold text-[#111111]">3</span>
                </div>
                <div className="flex items-center justify-between gap-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8DE3EE] border border-[#0B0B0B]/30"></span>
                    <span>Planning</span>
                  </div>
                  <span className="font-bold text-[#111111]">1</span>
                </div>
              </div>
            </div>
            <div className="h-2"></div>
          </div>

          {/* Card 2: Team Workload (Bar Chart) */}
          <div className="bg-white rounded-2xl border border-[#E2E0D0] p-5 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-extrabold text-sm text-[#111111]">Team Workload</h3>
              <button 
                onClick={() => toast('Team Workload report')}
                className="w-6 h-6 rounded-md hover:bg-[#F6F5EC] flex items-center justify-center text-[#6E6C64] cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"></path>
                </svg>
              </button>
            </div>

            <div className="flex items-end gap-2 h-36 pt-4 px-1">
              <div className="flex flex-col justify-between h-28 text-[11px] text-[#8E8B80] pr-1 pb-1">
                <span>30</span>
                <span>20</span>
                <span>10</span>
                <span>0</span>
              </div>

              <div className="flex-1 flex justify-around items-end h-28 border-b border-[#EFECE0] pb-0.5">
                {[
                  { name: 'John', h: [28, 32, 36] },
                  { name: 'Sarah', h: [26, 28, 28] },
                  { name: 'Mike', h: [36, 44, 44] },
                  { name: 'Emma', h: [22, 28, 24] },
                  { name: 'David', h: [28, 36, 40] },
                ].map((bar) => (
                  <div key={bar.name} className="flex flex-col items-center gap-1.5 w-6 group cursor-pointer">
                    <div className="w-full flex flex-col justify-end gap-0.5">
                      <div style={{ height: `${bar.h[0]}px` }} className="w-full bg-[#EFECE0] rounded-t-sm"></div>
                      <div style={{ height: `${bar.h[1] * 0.4}px` }} className="w-full bg-[#FAD337]"></div>
                      <div style={{ height: `${bar.h[2] * 0.5}px` }} className="w-full bg-[#0B0B0B] rounded-b-sm"></div>
                    </div>
                    <span className="text-[11px] text-[#54524B]">{bar.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="h-1"></div>
          </div>

          {/* Card 3: Upcoming Deadlines */}
          <div className="bg-white rounded-2xl border border-[#E2E0D0] p-5 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-extrabold text-sm text-[#111111]">Upcoming Deadlines</h3>
              <button 
                onClick={() => toast('Deadlines schedule')}
                className="w-6 h-6 rounded-md hover:bg-[#F6F5EC] flex items-center justify-center text-[#6E6C64] cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"></path>
                </svg>
              </button>
            </div>

            <div className="space-y-3 pt-1">
              {[
                { title: 'Website Redesign', date: 'Nov 15, 2025', tag: '7 days', dot: '#FF7A2F' },
                { title: 'Analytics Dashboard', date: 'Nov 30, 2025', tag: '22 days', dot: '#8DE3EE' },
                { title: 'Mobile App Development', date: 'Dec 10, 2025', tag: '32 days', dot: '#FAD337' },
                { title: 'CRM Integration', date: 'Dec 22, 2025', tag: '44 days', dot: '#FF99C8' },
              ].map((dl) => (
                <div key={dl.title} className="flex items-center justify-between">
                  <div className="flex items-start gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 border border-[#0B0B0B]/30" style={{ backgroundColor: dl.dot }}></span>
                    <div>
                      <h4 className="text-xs font-bold text-[#111111] leading-snug">{dl.title}</h4>
                      <p className="text-[11px] text-[#6E6C64]">{dl.date}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#F6F5EC] px-2.5 py-0.5 rounded-full border border-[#E2E0D0]">{dl.tag}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>

      {/* ─── New Project Modal ─── */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-[22px] border-[2px] border-[#0B0B0B] shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE0]">
              <h3 className="font-extrabold text-[#111111] text-sm">Create New Project</h3>
              <button 
                onClick={() => setShowNewModal(false)}
                className="text-[#54524B] hover:text-[#0B0B0B] p-1 rounded-lg text-lg leading-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Project Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. ERP Cloud Modernization"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] focus:bg-white transition-all text-[#111111]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Status</label>
                  <select 
                    value={newProject.status}
                    onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                  >
                    <option value="Active">Active</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Planning">Planning</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Progress (%)</label>
                  <input 
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={newProject.progress}
                    onChange={(e) => setNewProject({ ...newProject, progress: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Deadline Date</label>
                <input 
                  type="text"
                  placeholder="e.g. Dec 31, 2025"
                  value={newProject.deadline}
                  onChange={(e) => setNewProject({ ...newProject, deadline: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFECE0]">
                <button 
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-1.5 rounded-full border border-[#E2E0D0] text-xs font-bold text-[#54524B] hover:border-[#0B0B0B] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-1.5 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Project Detail Modal ─── */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-[22px] border-[2px] border-[#0B0B0B] shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE0]">
              <h3 className="font-extrabold text-[#111111] text-sm">{selectedProject.name}</h3>
              <button 
                onClick={() => setSelectedProject(null)}
                className="text-[#54524B] hover:text-[#0B0B0B] p-1 rounded-lg text-lg leading-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs text-[#54524B]">
              <div className="flex items-center justify-between">
                <span className="text-[#6E6C64]">Status:</span>
                <div>{renderStatusBadge(selectedProject.status)}</div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6E6C64]">Progress:</span>
                <span className="font-extrabold text-[#111111]">{selectedProject.progress}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6E6C64]">Deadline:</span>
                <span className="font-bold text-[#111111]">{selectedProject.deadline}</span>
              </div>
              <div>
                <span className="text-[#6E6C64] block mb-1.5">Assigned Team:</span>
                <div className="flex items-center gap-2">
                  {selectedProject.team.map((m, i) => (
                    <div key={i} className="flex items-center gap-1.5 bg-[#FAF9F3] px-2.5 py-1 rounded-full border border-[#E2E0D0]">
                      <span className="w-5 h-5 rounded-full bg-[#FAD337] text-[#0B0B0B] text-[9px] font-bold flex items-center justify-center">{(m.name || 'A').slice(0, 2).toUpperCase()}</span>
                      <span className="text-[11px] font-bold text-[#111111]">{m.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#EFECE0]">
              <button 
                onClick={() => handleDeleteProject(selectedProject.id)}
                className="px-3.5 py-1.5 rounded-full text-xs text-rose-600 hover:bg-rose-50 font-bold cursor-pointer"
              >
                Delete Project
              </button>
              <button 
                onClick={() => setSelectedProject(null)}
                className="px-5 py-1.5 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
