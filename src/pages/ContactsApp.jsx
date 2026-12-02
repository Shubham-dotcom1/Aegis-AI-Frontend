import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { Building2, User, Mail, Phone, MapPin, Trash2 } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import ControlPanel from '../components/odoo/ControlPanel';
import RecordFormLayout from '../components/odoo/RecordFormLayout';

export default function ContactsApp() {
  const [contacts, setContacts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [viewMode, setViewMode] = useState('kanban');
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [chatterMap, setChatterMap] = useState({});
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    industry: 'Accounting & Finance',
    location: 'Bengaluru, India',
    status: 'active',
  });

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    const [cliRes, orgRes, invRes] = await Promise.all([
      apiClient.get('/clients'),
      apiClient.get('/organizations'),
      apiClient.get('/invoices'),
    ]);

    const clientsList = (Array.isArray(cliRes?.data) ? cliRes.data : []).map((c) => ({
      ...c,
      entityType: c.industry?.toLowerCase().includes('company') ? 'company' : 'contact',
    }));
    const orgsList = (Array.isArray(orgRes?.data) ? orgRes.data : []).map((o) => ({
      id: o.id,
      name: o.name,
      email: 'workspace@acmeaccounting.com',
      phone: 'Primary Tenancy',
      industry: o.plan || 'Enterprise Workspace',
      location: 'India',
      status: 'active',
      entityType: 'company',
      readonlyOrg: true,
    }));

    setContacts([...orgsList, ...clientsList]);
    setInvoices(Array.isArray(invRes?.data) ? invRes.data : []);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and email are required.');
      return;
    }

    const res = await apiClient.post('/clients', form);
    if (res?.error) {
      toast.error(res.error);
      return;
    }

    const created = res?.data || { id: `cli-${Date.now()}`, ...form };
    setContacts((prev) => [{ ...created, entityType: 'contact' }, ...prev]);
    setSelected({ ...created, entityType: 'contact' });
    setShowModal(false);
    setForm({ name: '', email: '', phone: '', industry: 'Accounting & Finance', location: 'Bengaluru, India', status: 'active' });
    toast.success(`Contact "${created.name}" created!`);
  };

  const handleDelete = async (contact) => {
    if (contact.readonlyOrg) {
      toast.error('Primary organization cannot be deleted from Contacts.');
      return;
    }
    if (!window.confirm(`Delete contact "${contact.name}"?`)) return;
    await apiClient.delete(`/clients/${contact.id}`);
    setContacts((prev) => prev.filter((c) => c.id !== contact.id));
    if (selected?.id === contact.id) setSelected(null);
    toast.success(`Deleted "${contact.name}".`);
  };

  const filtered = useMemo(() => {
    return contacts.filter((c) => {
      if (filterType === 'companies' && c.entityType !== 'company') return false;
      if (filterType === 'individuals' && c.entityType !== 'contact') return false;
      if (filterType === 'active' && c.status !== 'active') return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (c.name || '').toLowerCase().includes(q) ||
          (c.email || '').toLowerCase().includes(q) ||
          (c.industry || '').toLowerCase().includes(q) ||
          (c.location || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [contacts, filterType, search]);

  const totalBilled = useMemo(
    () => invoices.reduce((sum, i) => sum + (Number(i.total_amount) || Number(i.amount) || 0), 0),
    [invoices]
  );

  return (
    <div className="flex-1 flex flex-col bg-[#F6F5EC] min-h-screen text-[#111111]">
      <ControlPanel
        title="Contacts"
        subtitle={`${filtered.length} records · $${totalBilled.toFixed(2)} ledger billed`}
        primaryActionLabel="New Contact"
        onPrimaryAction={() => setShowModal(true)}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search contacts, companies, emails..."
        filters={[
          { label: 'All', value: 'all' },
          { label: 'Companies', value: 'companies' },
          { label: 'Individuals', value: 'individuals' },
          { label: 'Active', value: 'active' },
        ]}
        activeFilter={filterType}
        onFilterChange={setFilterType}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        availableViews={['kanban', 'list']}
      />

      <div className="p-6 max-w-7xl w-full mx-auto space-y-5">
        {selected && (
          <RecordFormLayout
            title={selected.name}
            subtitle={selected.industry || 'Contact'}
            statusSteps={['Draft', 'Active', 'Verified']}
            currentStatus={selected.status === 'active' ? 'Active' : 'Draft'}
            onClose={() => setSelected(null)}
            headerActions={
              !selected.readonlyOrg && (
                <button
                  onClick={() => handleDelete(selected)}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-rose-50 text-rose-600 border border-rose-200 rounded-full text-xs font-bold hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )
            }
            chatterLogs={chatterMap[selected.id] || []}
            onAddChatterNote={(msg) =>
              setChatterMap((prev) => ({
                ...prev,
                [selected.id]: [
                  { author: 'Admin', time: 'Just now', message: msg },
                  ...(prev[selected.id] || []),
                ],
              }))
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[#6E6C64] font-semibold block mb-1">Email</span>
                <span className="font-bold text-[#111111] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#54524B]" />
                  {selected.email}
                </span>
              </div>
              <div>
                <span className="text-[#6E6C64] font-semibold block mb-1">Phone</span>
                <span className="font-bold text-[#111111] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#54524B]" />
                  {selected.phone || 'Not provided'}
                </span>
              </div>
              <div>
                <span className="text-[#6E6C64] font-semibold block mb-1">Location</span>
                <span className="font-bold text-[#111111] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#54524B]" />
                  {selected.location || 'India'}
                </span>
              </div>
              <div>
                <span className="text-[#6E6C64] font-semibold block mb-1">Type</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#8DE3EE]/40 text-[#0B0B0B] font-bold capitalize">
                  {selected.entityType}
                </span>
              </div>
            </div>
          </RecordFormLayout>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-12 text-center">
            <User className="w-8 h-8 text-[#8E8B80] mx-auto mb-2" />
            <p className="text-sm font-extrabold text-[#111111]">No Contacts Found</p>
            <p className="text-xs text-[#6E6C64] mt-1">Create your first customer, vendor, or partner contact.</p>
          </div>
        ) : viewMode === 'kanban' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelected(c)}
                className="bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)] hover:shadow-sm transition-all cursor-pointer flex items-start gap-3.5"
              >
                <div className="w-11 h-11 rounded-xl bg-[#8DE3EE] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center font-extrabold text-sm shrink-0">
                  {c.entityType === 'company' ? <Building2 className="w-5 h-5" /> : (c.name || 'C').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#111111] truncate">{c.name}</h3>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#7AE582]/40 text-[#0B0B0B] capitalize">
                      {c.status || 'active'}
                    </span>
                  </div>
                  <p className="text-xs text-[#54524B] truncate mt-0.5">{c.email}</p>
                  <p className="text-[11px] text-[#6E6C64] mt-1">{c.industry} · {c.location || 'India'}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border-[1.5px] border-[#0B0B0B] rounded-[20px] overflow-hidden shadow-[0_8px_24px_-12px_rgba(11,11,11,0.1)]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF9F3] border-b border-[#E2E0D0] text-[#54524B] uppercase text-[11px] font-bold">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Industry / Role</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE0]">
                {filtered.map((c) => (
                  <tr key={c.id} onClick={() => setSelected(c)} className="hover:bg-[#FAF9F3] cursor-pointer">
                    <td className="py-3 px-4 font-extrabold text-[#111111]">{c.name}</td>
                    <td className="py-3 px-4 text-[#54524B]">{c.email}</td>
                    <td className="py-3 px-4 text-[#54524B]">{c.industry}</td>
                    <td className="py-3 px-4 text-[#6E6C64]">{c.location || 'India'}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#7AE582]/40 text-[#0B0B0B] capitalize">
                        {c.status || 'active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Contact Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[#0B0B0B]/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreate} className="bg-white rounded-[22px] max-w-md w-full p-6 shadow-2xl border-[2px] border-[#0B0B0B] space-y-4">
            <h3 className="text-base font-extrabold text-[#111111]">Create Contact</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#111111] block mb-1">Full Name / Company Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
                  placeholder="e.g. Flipkart Internet Pvt Ltd"
                />
              </div>
              <div>
                <label className="font-bold text-[#111111] block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
                  placeholder="billing@company.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#111111] block mb-1">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#111111] block mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-xs font-bold text-[#54524B] border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-full cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 text-xs font-bold bg-[#0B0B0B] hover:bg-[#222220] text-white rounded-full cursor-pointer">
                Save Contact
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
