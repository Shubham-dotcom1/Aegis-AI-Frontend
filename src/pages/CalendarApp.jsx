import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { Calendar as CalendarIcon, Clock, Video, Trash2, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import ControlPanel from '../components/odoo/ControlPanel';

export default function CalendarApp() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewMode, setViewMode] = useState('calendar');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    event_date: new Date().toISOString().split('T')[0],
    start_time: '10:00 AM',
    end_time: '11:00 AM',
    event_type: 'meeting',
    platform: 'Google Meet',
    company_name: '',
    description: '',
  });

  useEffect(() => {
    apiClient.get('/calendar-events').then((res) => {
      if (Array.isArray(res?.data)) setEvents(res.data);
    });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Event title is required.');
      return;
    }

    const res = await apiClient.post('/calendar-events', form);
    const created = res?.data || { id: `evt-${Date.now()}`, ...form, completed: false };
    setEvents((prev) => [created, ...prev]);
    setShowModal(false);
    setForm({
      title: '',
      event_date: new Date().toISOString().split('T')[0],
      start_time: '10:00 AM',
      end_time: '11:00 AM',
      event_type: 'meeting',
      platform: 'Google Meet',
      company_name: '',
      description: '',
    });
    toast.success(`Scheduled "${created.title}"!`);
  };

  const handleToggleComplete = async (evt) => {
    const next = !evt.completed;
    setEvents((prev) => prev.map((e) => (e.id === evt.id ? { ...e, completed: next } : e)));
    await apiClient.put(`/calendar-events/${evt.id}`, { completed: next });
  };

  const handleDelete = async (evt) => {
    await apiClient.delete(`/calendar-events/${evt.id}`);
    setEvents((prev) => prev.filter((e) => e.id !== evt.id));
    toast.success('Event removed');
  };

  const filtered = useMemo(() => {
    return events.filter((evt) => {
      if (typeFilter !== 'all' && evt.event_type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (evt.title || '').toLowerCase().includes(q) ||
          (evt.company_name || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, typeFilter, search]);

  return (
    <div className="flex-1 flex flex-col bg-[#F6F5EC] min-h-screen text-[#111111]">
      <ControlPanel
        title="Calendar & Meetings"
        subtitle={`${filtered.length} scheduled sessions & tax deadlines`}
        primaryActionLabel="Schedule Event"
        onPrimaryAction={() => setShowModal(true)}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search events or clients..."
        filters={[
          { label: 'All', value: 'all' },
          { label: 'Meetings', value: 'meeting' },
          { label: 'Deadlines', value: 'deadline' },
          { label: 'Audits', value: 'audit' },
        ]}
        activeFilter={typeFilter}
        onFilterChange={setTypeFilter}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        availableViews={['calendar', 'list']}
      />

      <div className="p-6 max-w-6xl w-full mx-auto">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-12 text-center">
            <CalendarIcon className="w-8 h-8 text-[#8E8B80] mx-auto mb-2" />
            <p className="text-sm font-extrabold text-[#111111]">Your Calendar is Clear</p>
            <p className="text-xs text-[#6E6C64] mt-1">
              Schedule client syncs, tax filing deadlines, or audit reviews.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 px-5 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full cursor-pointer"
            >
              + Schedule Event
            </button>
          </div>
        ) : (
          <div className={viewMode === 'calendar' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-2.5'}>
            {filtered.map((evt) => (
              <div
                key={evt.id}
                className="bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-2xl p-4 flex items-start justify-between gap-3 shadow-[0_2px_10px_rgba(11,11,11,0.03)] transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#FF7A2F]/30 text-[#0B0B0B]">
                      {evt.event_type || 'meeting'}
                    </span>
                    <span className="text-[11px] text-[#6E6C64] font-medium">{evt.event_date}</span>
                  </div>
                  <h3 className={`text-sm font-extrabold ${evt.completed ? 'line-through text-[#8E8B80]' : 'text-[#111111]'}`}>
                    {evt.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#54524B]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {evt.start_time || '10:00 AM'}
                    </span>
                    {evt.platform && (
                      <span className="inline-flex items-center gap-1">
                        <Video className="w-3 h-3" /> {evt.platform}
                      </span>
                    )}
                  </div>
                  {evt.description && <p className="text-xs text-[#6E6C64] pt-1">{evt.description}</p>}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleToggleComplete(evt)}
                    className={`p-1.5 rounded-lg cursor-pointer ${evt.completed ? 'text-[#0B0B0B] bg-[#7AE582]' : 'text-[#6E6C64] hover:bg-[#EFECE0]'}`}
                    title="Mark completed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(evt)}
                    className="p-1.5 rounded-lg text-[#6E6C64] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-[#0B0B0B]/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreate} className="bg-white rounded-[22px] max-w-md w-full p-6 shadow-2xl border-[2px] border-[#0B0B0B] space-y-4 text-xs">
            <h3 className="text-base font-extrabold text-[#111111]">Schedule Event / Meeting</h3>
            <div className="space-y-3">
              <div>
                <label className="font-bold text-[#111111] block mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
                  placeholder="e.g. Monthly GST Reconciliation Call"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#111111] block mb-1">Date</label>
                  <input
                    type="date"
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#111111] block mb-1">Type</label>
                  <select
                    value={form.event_type}
                    onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl"
                  >
                    <option value="meeting">Meeting</option>
                    <option value="deadline">Tax Deadline</option>
                    <option value="audit">Audit Review</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#111111] block mb-1">Time</label>
                  <input
                    type="text"
                    value={form.start_time}
                    onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#111111] block mb-1">Platform</label>
                  <select
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl"
                  >
                    <option>Google Meet</option>
                    <option>Zoom</option>
                    <option>In-Person</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-[#111111] block mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 font-bold text-[#54524B] border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-full cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 font-bold bg-[#0B0B0B] hover:bg-[#222220] text-white rounded-full cursor-pointer">
                Save Event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
