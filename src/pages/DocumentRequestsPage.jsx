import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Clock, CheckCircle2, FileWarning } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import ControlPanel from '../components/odoo/ControlPanel';

export default function DocumentRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [clientId, setClientId] = useState('');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
  const [itemsText, setItemsText] = useState('Bank Statement, Invoice, Tax Document');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [reqRes, cliRes] = await Promise.all([
      apiClient.get('/requests'),
      apiClient.get('/clients'),
    ]);
    const reqList = Array.isArray(reqRes?.data) ? reqRes.data : [];
    const cliList = Array.isArray(cliRes?.data) ? cliRes.data : [];
    setRequests(reqList);
    setClients(cliList);
    if (cliList.length > 0 && !clientId) setClientId(cliList[0].id);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!clientId) {
      toast.error('Please add or select a Contact first.');
      return;
    }
    const items = itemsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await apiClient.post('/requests', { client_id: clientId, due_date: dueDate, items });
    if (res?.error) {
      toast.error(res.error);
      return;
    }
    toast.success('Document request created and reminder scheduled!');
    setShowModal(false);
    loadData();
  };

  const filtered = requests.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (r.clients?.name || '').toLowerCase().includes(q) || (r.status || '').toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="flex-1 flex flex-col bg-[#F6F5EC] min-h-screen text-[#111111]">
      <ControlPanel
        title="Client Document Requests"
        subtitle="Track requested statements, invoices, and automated reminder status"
        primaryActionLabel="Request Documents"
        onPrimaryAction={() => setShowModal(true)}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by client name..."
        filters={[
          { label: 'All', value: 'all' },
          { label: 'Pending', value: 'pending' },
          { label: 'Needs Review', value: 'needs_review' },
          { label: 'Completed', value: 'completed' },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
      />

      <div className="p-6 max-w-6xl w-full mx-auto">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-12 text-center">
            <Clock className="w-8 h-8 text-[#8E8B80] mx-auto mb-2" />
            <p className="text-sm font-extrabold text-[#111111]">No Document Requests Yet</p>
            <p className="text-xs text-[#6E6C64] mt-1">
              Send a document collection checklist to any Contact; incoming email attachments fulfill items automatically.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 px-5 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full cursor-pointer"
            >
              + Request Documents
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((req) => {
              const items = req.requested_items || [];
              const provided = items.filter((i) => i.is_provided).length;
              return (
                <div key={req.id} className="bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#111111]">{req.clients?.name || 'Client'}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#FAD337]/60 text-[#0B0B0B]">
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#54524B] mt-0.5">{req.clients?.email}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {items.map((it) => (
                        <span
                          key={it.id}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            it.is_provided
                              ? 'bg-[#7AE582]/40 text-[#0B0B0B] border-[#0B0B0B]/20'
                              : 'bg-[#FAF9F3] text-[#54524B] border-[#E2E0D0]'
                          }`}
                        >
                          {it.is_provided ? <CheckCircle2 className="w-3 h-3" /> : <FileWarning className="w-3 h-3 text-[#FF7A2F]" />}
                          {it.item_type}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right text-xs text-[#54524B] shrink-0">
                    <div className="font-extrabold text-[#111111]">{provided} / {items.length} Provided</div>
                    {req.due_date && <div className="text-[11px] text-[#6E6C64]">Due: {new Date(req.due_date).toLocaleDateString()}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-[#0B0B0B]/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreate} className="bg-white rounded-[22px] max-w-md w-full p-6 shadow-2xl border-[2px] border-[#0B0B0B] space-y-4 text-xs">
            <h3 className="text-base font-extrabold text-[#111111]">New Document Request</h3>
            <div className="space-y-3">
              <div>
                <label className="font-bold text-[#111111] block mb-1">Contact</label>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
                >
                  {clients.length === 0 && <option value="">No contacts available — create one in Contacts</option>}
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-[#111111] block mb-1">Requested Items (comma-separated)</label>
                <input
                  type="text"
                  value={itemsText}
                  onChange={(e) => setItemsText(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
                />
              </div>
              <div>
                <label className="font-bold text-[#111111] block mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 font-bold text-[#54524B] border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-full cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 font-bold bg-[#0B0B0B] hover:bg-[#222220] text-white rounded-full cursor-pointer">
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
