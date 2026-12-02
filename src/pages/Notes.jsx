import React, { useState, useMemo, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';

export default function Notes() {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    apiClient.get('/notes').then((res) => {
      if (Array.isArray(res?.data) && res.data.length > 0) {
        setNotes(res.data.map((n) => ({
          id: n.id,
          title: n.title,
          description: n.content || '',
          category: n.category || 'Meeting',
          date: n.created_at ? new Date(n.created_at).toLocaleDateString() : 'Recent',
          iconBg: '#F0EFFF',
          iconColor: '#6136F4',
          badgeBg: '#F0EFFF',
          badgeColor: '#6136F4',
          pinned: Boolean(n.pinned),
          shared: false,
          archived: false
        })));
      } else {
        try {
          const saved = localStorage.getItem('aegis_notes');
          if (saved) setNotes(JSON.parse(saved));
        } catch {}
      }
    });
  }, []);
  const [activeTab, setActiveTab] = useState('All Notes');
  const [tabs, setTabs] = useState(['All Notes', 'Pinned', 'Shared', 'Archive']);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiSearchQuery, setAiSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);

  // New Note Form
  const [newNote, setNewNote] = useState({
    title: '',
    description: '',
    category: 'Meeting',
  });

  const categories = ['All Categories', 'Meeting', 'Client', 'Strategy', 'Technical', 'Research'];

  // Filter notes based on tab, category, search query
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      // Tab filter
      if (activeTab === 'Pinned' && !note.pinned) return false;
      if (activeTab === 'Shared' && !note.shared) return false;
      if (activeTab === 'Archive' && !note.archived) return false;
      if (activeTab === 'All Notes' && note.archived) return false;

      // Category filter
      if (selectedCategory !== 'All Categories' && note.category !== selectedCategory) {
        return false;
      }

      // Search filter
      const query = (searchQuery || aiSearchQuery).toLowerCase().trim();
      if (query) {
        const matchesTitle = note.title.toLowerCase().includes(query);
        const matchesDesc = note.description.toLowerCase().includes(query);
        const matchesCat = note.category.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesCat) return false;
      }

      return true;
    });
  }, [notes, activeTab, selectedCategory, searchQuery, aiSearchQuery]);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newNote.title.trim()) {
      toast.error('Please enter a note title');
      return;
    }

    const res = await apiClient.post('/notes', {
      title: newNote.title,
      content: newNote.description || 'No additional details provided.',
      category: newNote.category,
      pinned: false
    });

    const saved = res?.data;
    const categoryStyles = {
      Meeting: { iconBg: '#FFF1F0', iconColor: '#FF4D4F', badgeBg: '#F0EFFF', badgeColor: '#6136F4' },
      Client: { iconBg: '#FFF7E6', iconColor: '#FA8C16', badgeBg: '#FFF0F0', badgeColor: '#FF4D4F' },
      Strategy: { iconBg: '#F0EFFF', iconColor: '#6136F4', badgeBg: '#F0EFFF', badgeColor: '#6136F4' },
      Technical: { iconBg: '#E6F7FF', iconColor: '#1890FF', badgeBg: '#F0EFFF', badgeColor: '#6136F4' },
      Research: { iconBg: '#E6FFFB', iconColor: '#13C2C2', badgeBg: '#E6F7FF', badgeColor: '#1890FF' },
    };

    const style = categoryStyles[newNote.category] || categoryStyles.Meeting;
    const now = new Date();
    const dateFormatted = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const createdNote = {
      id: saved?.id || `note-${Date.now()}`,
      title: saved?.title || newNote.title,
      description: saved?.content || newNote.description || 'No additional details provided.',
      category: saved?.category || newNote.category,
      date: dateFormatted,
      iconBg: style.iconBg,
      iconColor: style.iconColor,
      badgeBg: style.badgeBg,
      badgeColor: style.badgeColor,
      pinned: false,
      shared: false,
      archived: false,
    };

    const updated = [createdNote, ...notes];
    setNotes(updated);
    try { localStorage.setItem('aegis_notes', JSON.stringify(updated)); } catch {}
    toast.success(`Note "${createdNote.title}" saved!`);
    setShowAddModal(false);
    setNewNote({ title: '', description: '', category: 'Meeting' });
  };

  const togglePin = async (noteId) => {
    const note = notes.find(n => n.id === noteId);
    const nextPinned = !note?.pinned;
    await apiClient.put(`/notes/${noteId}`, { pinned: nextPinned });
    const updated = notes.map(n => n.id === noteId ? { ...n, pinned: nextPinned } : n);
    setNotes(updated);
    try { localStorage.setItem('aegis_notes', JSON.stringify(updated)); } catch {}
    toast.success(nextPinned ? 'Note pinned to top' : 'Note unpinned');
    setActiveMenuId(null);
  };

  const toggleArchive = (noteId) => {
    const updated = notes.map(n => n.id === noteId ? { ...n, archived: !n.archived } : n);
    setNotes(updated);
    try { localStorage.setItem('aegis_notes', JSON.stringify(updated)); } catch {}
    const note = notes.find(n => n.id === noteId);
    toast.success(note?.archived ? 'Note restored' : 'Note moved to archive');
    setActiveMenuId(null);
  };

  const deleteNote = async (noteId) => {
    await apiClient.delete(`/notes/${noteId}`);
    const updated = notes.filter(n => n.id !== noteId);
    setNotes(updated);
    try { localStorage.setItem('aegis_notes', JSON.stringify(updated)); } catch {}
    toast.success('Note deleted');
    setActiveMenuId(null);
  };

  const handleAddTab = () => {
    const tabName = prompt('Enter new tab name (e.g. Drafts, Personal):');
    if (tabName && tabName.trim()) {
      if (!tabs.includes(tabName.trim())) {
        setTabs([...tabs, tabName.trim()]);
        setActiveTab(tabName.trim());
        toast.success(`Tab "${tabName.trim()}" added!`);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F6F5EC] text-[#111111] antialiased min-h-screen">
      {/* ─── TopBar ─── */}
      <header className="h-16 px-8 flex items-center justify-between border-b border-[#E2E0D0] bg-white sticky top-0 z-20" data-purpose="top-header">
        {/* Title & Icon */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#FF7A2F] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <h1 className="text-xl font-extrabold text-[#111111]">Notes</h1>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-3">
          {/* AI Mode Search Bar */}
          <div className="relative flex items-center">
            <div className="absolute left-3 text-[#54524B] flex items-center justify-center pointer-events-none">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7"></circle>
                <path d="M21 21l-4.35-4.35"></path>
                <path d="M11 8v6M8 11h6" strokeLinecap="round" strokeWidth="1.5"></path>
              </svg>
            </div>
            <input 
              className="pl-9 pr-4 py-1.5 w-52 text-xs rounded-full border border-[#E2E0D0] bg-[#F6F5EC] placeholder-[#7B7970] focus:outline-none focus:bg-white focus:border-[#0B0B0B]" 
              placeholder="Search notes..." 
              type="text"
              value={aiSearchQuery}
              onChange={(e) => setAiSearchQuery(e.target.value)}
            />
          </div>

          {/* Notification Bell */}
          <button 
            aria-label="Notifications" 
            onClick={() => toast('No new note notifications')}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-[#E2E0D0] bg-white text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors shadow-2xs cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>

          {/* Messages / Inbox */}
          <button 
            aria-label="Messages" 
            onClick={() => toast('No pending note threads')}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-[#E2E0D0] bg-white text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors shadow-2xs cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>

          {/* Share / Connection Icon */}
          <button 
            aria-label="Share" 
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              toast.success('Notes link copied to clipboard!');
            }}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-[#E2E0D0] bg-white text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors shadow-2xs cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="18" cy="5" r="3"></circle>
              <circle cx="6" cy="12" r="3"></circle>
              <circle cx="18" cy="19" r="3"></circle>
              <line x1="8.59" x2="15.42" y1="13.51" y2="17.49"></line>
              <line x1="15.41" x2="8.59" y1="6.51" y2="10.49"></line>
            </svg>
          </button>
        </div>
      </header>

      {/* ─── MainBodyArea ─── */}
      <div className="px-8 py-6 max-w-7xl w-full mx-auto space-y-6">
        
        {/* Navigation Tabs & Add Tab Button */}
        <div className="flex items-center justify-between border-b border-[#E2E0D0]" data-purpose="tab-navigation">
          <div className="flex items-center gap-8 -mb-px text-[13px] font-semibold">
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#0B0B0B] font-extrabold border-b-2 border-[#0B0B0B]'
                      : 'text-[#6E6C64] hover:text-[#0B0B0B]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <button 
            aria-label="Add Tab" 
            onClick={handleAddTab}
            className="pb-3 text-[#6E6C64] hover:text-[#0B0B0B] transition-colors cursor-pointer"
            title="Add Tab"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>
        </div>

        {/* Search, Filter & Action Button Bar */}
        <div className="flex items-center justify-between gap-4" data-purpose="filter-actions-bar">
          {/* Search Notes Field */}
          <div className="relative w-80">
            <svg className="w-4 h-4 text-[#6E6C64] absolute left-3.5 top-1/2 transform -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
            <input 
              className="w-full pl-9 pr-4 py-2 bg-white text-xs rounded-full border border-[#E2E0D0] placeholder-[#7B7970] focus:outline-none focus:border-[#0B0B0B] shadow-xs transition-all" 
              placeholder="Search notes..." 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3">
            {/* Category Dropdown Filter */}
            <div className="relative">
              <button 
                onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                className="bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] text-xs font-bold text-[#111111] px-4 py-2 rounded-full flex items-center justify-between w-56 shadow-xs transition-colors cursor-pointer"
              >
                <span>{selectedCategory}</span>
                <svg className="w-4 h-4 text-[#6E6C64]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </button>

              {showCategoryDropdown && (
                <div className="absolute right-0 top-full mt-1.5 w-56 bg-white border-[1.5px] border-[#0B0B0B] rounded-2xl shadow-lg p-1.5 z-30 text-xs">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setShowCategoryDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                        selectedCategory === cat ? 'bg-[#FAD337] text-[#0B0B0B] font-bold' : 'text-[#54524B] hover:bg-[#F6F5EC]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Add Note Button */}
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
              <span>Add Note</span>
            </button>
          </div>
        </div>

        {/* ─── NotesList ─── */}
        <section className="space-y-3" data-purpose="notes-card-list">
          {filteredNotes.length === 0 ? (
            <div className="bg-white border border-[#E2E0D0] rounded-2xl p-14 text-center text-[#6E6C64] flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-2xl bg-[#FF7A2F] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center mb-3">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
              </div>
              <p className="text-base font-extrabold text-[#111111]">No notes created yet</p>
              <p className="text-xs text-[#6E6C64] mt-1 max-w-sm">Capture meeting agendas, client memos, or strategy briefs with database persistence.</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 px-5 py-2 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
                <span>Create Your First Note</span>
              </button>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <article 
                key={note.id}
                className="bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-2xl p-4 flex items-center justify-between transition-all relative"
              >
                <div 
                  className="flex items-center gap-4 flex-1 cursor-pointer"
                  onClick={() => setSelectedNote(note)}
                >
                  {/* Icon */}
                  <div className="w-11 h-11 rounded-xl bg-[#FAD337] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center flex-shrink-0">
                    <svg 
                      className="w-5 h-5" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      viewBox="0 0 24 24"
                    >
                      <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#111111] leading-snug truncate">{note.title}</h3>
                      {note.pinned && (
                        <span className="text-[10px] text-[#0B0B0B] font-bold bg-[#FAD337] px-2 py-0.5 rounded-full">Pinned</span>
                      )}
                    </div>
                    <p className="text-xs text-[#54524B] mt-1 line-clamp-1">{note.description}</p>
                  </div>
                </div>

                {/* Metadata & Actions */}
                <div className="flex items-center gap-6 flex-shrink-0">
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#EFECE0] text-[#0B0B0B]">
                    {note.category}
                  </span>
                  
                  <span className="text-xs text-[#6E6C64] min-w-[70px] text-right font-medium">
                    {note.date}
                  </span>

                  {/* More options button & dropdown */}
                  <div className="relative">
                    <button 
                      aria-label="More options" 
                      onClick={() => setActiveMenuId(activeMenuId === note.id ? null : note.id)}
                      className="text-[#6E6C64] hover:text-[#0B0B0B] transition-colors p-1 cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="5" r="1.5"></circle>
                        <circle cx="12" cy="12" r="1.5"></circle>
                        <circle cx="12" cy="19" r="1.5"></circle>
                      </svg>
                    </button>

                    {activeMenuId === note.id && (
                      <div className="absolute right-0 top-full mt-1 w-36 bg-white border-[1.5px] border-[#0B0B0B] rounded-xl shadow-lg p-1 z-30 text-xs">
                        <button 
                          onClick={() => togglePin(note.id)}
                          className="w-full text-left px-3 py-1.5 hover:bg-[#F6F5EC] rounded-lg text-[#111111] font-semibold"
                        >
                          {note.pinned ? 'Unpin' : 'Pin Note'}
                        </button>
                        <button 
                          onClick={() => toggleArchive(note.id)}
                          className="w-full text-left px-3 py-1.5 hover:bg-[#F6F5EC] rounded-lg text-[#111111] font-semibold"
                        >
                          {note.archived ? 'Unarchive' : 'Archive'}
                        </button>
                        <div className="my-1 border-t border-[#EFECE0]"></div>
                        <button 
                          onClick={() => deleteNote(note.id)}
                          className="w-full text-left px-3 py-1.5 hover:bg-rose-50 rounded-lg text-rose-600 font-semibold"
                        >
                          Delete Note
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

      </div>

      {/* ─── Add Note Modal ─── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-[22px] border-[2px] border-[#0B0B0B] shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE0]">
              <h3 className="font-extrabold text-[#111111] text-sm">Add New Note</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-[#54524B] hover:text-[#0B0B0B] p-1 rounded-lg text-lg leading-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Title</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Product Strategy Review"
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] focus:bg-white transition-all text-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Category</label>
                <select 
                  value={newNote.category}
                  onChange={(e) => setNewNote({ ...newNote, category: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                >
                  <option value="Meeting">Meeting</option>
                  <option value="Client">Client</option>
                  <option value="Strategy">Strategy</option>
                  <option value="Technical">Technical</option>
                  <option value="Research">Research</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Description / Key Points</label>
                <textarea 
                  rows={4}
                  placeholder="Enter note details, takeaways, and action items..."
                  value={newNote.description}
                  onChange={(e) => setNewNote({ ...newNote, description: e.target.value })}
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
                  Create Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Note Detail Modal ─── */}
      {selectedNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-[22px] border-[2px] border-[#0B0B0B] shadow-2xl w-full max-w-lg p-6 relative">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE0]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FAD337] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-[#111111] text-sm">{selectedNote.title}</h3>
                  <p className="text-[11px] text-[#6E6C64]">{selectedNote.date}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedNote(null)}
                className="text-[#54524B] hover:text-[#0B0B0B] p-1 rounded-lg text-lg leading-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="py-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6E6C64] font-medium">Category:</span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EFECE0] text-[#0B0B0B]">
                  {selectedNote.category}
                </span>
                {selectedNote.pinned && (
                  <span className="text-[10px] text-[#0B0B0B] font-bold bg-[#FAD337] px-2 py-0.5 rounded-full">Pinned</span>
                )}
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#111111] mb-1">Content:</h4>
                <div className="bg-[#FAF9F3] border border-[#E2E0D0] p-3.5 rounded-xl text-xs text-[#111111] leading-relaxed whitespace-pre-wrap">
                  {selectedNote.description}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#EFECE0] text-xs">
              <div className="flex gap-2">
                <button 
                  onClick={() => { togglePin(selectedNote.id); setSelectedNote(null); }}
                  className="px-3.5 py-1.5 rounded-full border border-[#E2E0D0] text-[#111111] hover:border-[#0B0B0B] font-bold cursor-pointer"
                >
                  {selectedNote.pinned ? 'Unpin' : 'Pin to Top'}
                </button>
                <button 
                  onClick={() => { toggleArchive(selectedNote.id); setSelectedNote(null); }}
                  className="px-3.5 py-1.5 rounded-full border border-[#E2E0D0] text-[#111111] hover:border-[#0B0B0B] font-bold cursor-pointer"
                >
                  {selectedNote.archived ? 'Restore' : 'Archive'}
                </button>
              </div>
              <button 
                onClick={() => setSelectedNote(null)}
                className="px-5 py-1.5 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white font-bold cursor-pointer"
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
