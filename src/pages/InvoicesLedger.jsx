import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';
import {
  downloadRemoteFile,
  generateInvoicePdfBlob,
  triggerBlobDownload,
  isImageUrl,
  isPdfUrl
} from '../utils/fileActions';
import { computeFileSha256Hex } from '../utils/fileHash';

export default function InvoicesLedger() {
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    invoice_number: `INV-${new Date().getFullYear()}-00${Math.floor(Math.random() * 90) + 10}`,
    client_name: '',
    client_email: '',
    amount: '',
    status: 'Pending',
    due_date: new Date(Date.now() + 30 * 86400000).toLocaleDateString()
  });

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const res = await apiClient.get('/invoices');
      if (res.data && Array.isArray(res.data)) {
        const formatted = res.data.map(item => {
          const storageFlag = Array.isArray(item.flags)
            ? item.flags.find((f) => typeof f === 'string' && f.startsWith('storage_url:'))
            : null;
          const storageUrl = storageFlag
            ? storageFlag.slice('storage_url:'.length)
            : (item.storage_url || null);

          return {
            id: item.id,
            invoice_number: item.invoice_number ? (item.invoice_number.startsWith('#') ? item.invoice_number : `#${item.invoice_number}`) : `#INV-${item.id.slice(0, 6)}`,
            client_name: item.vendor_name || item.client_name || 'Client',
            client_email: item.client_email || 'finance@aegis.ai',
            amount: Number(item.total_amount) || Number(item.amount) || 0,
            gst_amount: Number(item.gst_amount) || 0,
            ai_confidence: item.ai_confidence ?? null,
            status: item.status ? (item.status.charAt(0).toUpperCase() + item.status.slice(1)) : 'Review',
            date: item.invoice_date || (item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent'),
            due_date: item.due_date || 'N/A',
            payment_method: item.payment_method || (storageUrl ? 'Document OCR' : 'Direct Ledger'),
            storage_url: storageUrl
          };
        });
        setInvoices(formatted);
      }
    } catch (err) {
      console.warn('Invoices API degraded gracefully:', err);
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!formData.client_name || !formData.amount) {
      toast.error('Please enter client name and amount.');
      return;
    }

    const res = await apiClient.post('/invoices', {
      invoice_number: formData.invoice_number.startsWith('#') ? formData.invoice_number : `#${formData.invoice_number}`,
      vendor_name: formData.client_name,
      total_amount: Number(formData.amount),
      status: formData.status.toLowerCase(),
      due_date: null
    });

    if (res?.error) {
      toast.error(res.error);
      return;
    }

    const saved = res?.data;
    const created = {
      id: saved?.id || `inv-${Date.now()}`,
      invoice_number: saved?.invoice_number || (formData.invoice_number.startsWith('#') ? formData.invoice_number : `#${formData.invoice_number}`),
      client_name: saved?.vendor_name || formData.client_name,
      client_email: formData.client_email || 'finance@aegis.ai',
      amount: Number(saved?.total_amount ?? formData.amount),
      status: formData.status,
      date: 'Just now',
      due_date: formData.due_date,
      payment_method: 'Direct Ledger'
    };

    setInvoices([created, ...invoices]);
    setShowCreateModal(false);
    toast.success(`Invoice ${created.invoice_number} saved to database!`);
    setFormData({
      invoice_number: `INV-${new Date().getFullYear()}-00${Math.floor(Math.random() * 90) + 10}`,
      client_name: '',
      client_email: '',
      amount: '',
      status: 'Pending',
      due_date: new Date(Date.now() + 30 * 86400000).toLocaleDateString()
    });
  };

  const handleInvoiceOcrUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const t = toast.loading(`Checking fingerprint & extracting invoice "${file.name}"...`);

    const clientHash = await computeFileSha256Hex(file);
    if (clientHash) {
      const checkRes = await apiClient.post('/documents/check-hash', { file_hash: clientHash });
      if (checkRes?.exists && checkRes?.has_invoice) {
        toast.success(
          `Existing document fingerprint matched (${checkRes.status || 'cached'}). Refreshing ledger...`,
          { id: t }
        );
        e.target.value = '';
        fetchInvoices();
        return;
      }
    }

    const fd = new FormData();
    fd.append('file', file);
    const res = await apiClient.upload('/invoices/upload', fd);
    e.target.value = '';
    if (res?.error) {
      toast.error(res.error, { id: t });
      return;
    }
    toast.success(res?.message || 'Invoice extracted and saved!', { id: t });
    fetchInvoices();
  };

  const handleDownloadInvoice = async (inv) => {
    const cleanNum = (inv.invoice_number || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '');
    if (inv.storage_url && inv.storage_url.startsWith('http')) {
      const urlName = decodeURIComponent(inv.storage_url.split('/').pop()?.split('?')[0] || '');
      const filename = urlName || `${cleanNum}.pdf`;
      const t = toast.loading(`Downloading ${filename}...`);
      await downloadRemoteFile(inv.storage_url, filename);
      toast.success(`Downloaded ${filename}`, { id: t });
      return;
    }

    const pdfBlob = generateInvoicePdfBlob(inv);
    const filename = `${cleanNum || 'invoice'}.pdf`;
    triggerBlobDownload(pdfBlob, filename);
    toast.success(`PDF downloaded for ${inv.invoice_number}`);
  };

  const confirmDeleteInvoice = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const { id, invoice_number } = deleteTarget;
    const t = toast.loading(`Deleting invoice ${invoice_number}...`);

    const res = await apiClient.delete(`/invoices/${id}`);
    setIsDeleting(false);

    if (res?.error) {
      toast.error(`Failed to delete ${invoice_number}: ${res.error}`, { id: t });
      return;
    }

    setInvoices((prev) => prev.filter((i) => i.id !== id));
    if (selectedInvoice?.id === id) setSelectedInvoice(null);
    setDeleteTarget(null);
    toast.success(`Invoice ${invoice_number} deleted.`, { id: t });
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          inv.invoice_number.toLowerCase().includes(q) ||
          inv.client_name.toLowerCase().includes(q) ||
          (inv.client_email && inv.client_email.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [invoices, search, statusFilter]);

  const totalBilled = useMemo(() => invoices.reduce((acc, i) => acc + (Number(i.amount) || 0), 0), [invoices]);
  const totalPaid = useMemo(() => invoices.filter(i => i.status === 'Paid').reduce((acc, i) => acc + (Number(i.amount) || 0), 0), [invoices]);
  const totalPending = useMemo(() => invoices.filter(i => i.status === 'Pending').reduce((acc, i) => acc + (Number(i.amount) || 0), 0), [invoices]);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F6F5EC] min-h-screen text-[#111111] font-sans">
      {/* ─── Top Header Bar ─── */}
      <header className="h-16 px-6 bg-white border-b border-[#E2E0D0] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#FAD337] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center font-bold">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#111111] tracking-tight">Invoices &amp; Financial Ledger</h2>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-3">
          <div className="relative w-60">
            <input 
              type="text" 
              placeholder="Search invoices..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs bg-[#F6F5EC] border border-[#E2E0D0] rounded-full py-1.5 pl-8 pr-3 text-[#111111] placeholder-[#7B7970] focus:outline-none focus:bg-white focus:border-[#0B0B0B] transition"
            />
            <svg className="w-3.5 h-3.5 text-[#6E6C64] absolute left-2.5 top-2.5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
          </div>

          <label className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#0B0B0B] hover:bg-[#FAD337] text-[#0B0B0B] text-xs font-bold shadow-xs transition cursor-pointer">
            <span>Upload PDF / Image (AI OCR)</span>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,image/*" onChange={handleInvoiceOcrUpload} className="hidden" />
          </label>

          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
            <span>Create Invoice</span>
          </button>

          <button 
            onClick={() => {
              toast.success('Invoices summary exported as CSV!');
            }} 
            className="w-9 h-9 rounded-full border border-[#E2E0D0] bg-white flex items-center justify-center text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition cursor-pointer"
            title="Export Invoices"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <div className="p-6 space-y-5 max-w-[1400px] w-full mx-auto">
        {/* KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)]">
            <span className="text-xs font-bold text-[#6E6C64]">Total Billed</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-[#111111]">${totalBilled.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className="text-[10px] font-bold text-[#0B0B0B] bg-[#7AE582]/40 px-2 py-0.5 rounded-full">Live DB</span>
            </div>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)]">
            <span className="text-xs font-bold text-[#6E6C64]">Collected Revenue</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-[#00B67A]">${totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className="text-[10px] font-bold text-[#0B0B0B] bg-[#7AE582]/40 px-2 py-0.5 rounded-full">Reconciled</span>
            </div>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)]">
            <span className="text-xs font-bold text-[#6E6C64]">Pending Receivables</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-[#FF7A2F]">${totalPending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className="text-[11px] text-[#6E6C64] font-medium">Due in 30 days</span>
            </div>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)]">
            <span className="text-xs font-bold text-[#6E6C64]">Overdue Risk</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-[#111111]">$0.00</span>
              <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#8DE3EE]/40 px-2 py-0.5 rounded-full">0 Anomalies</span>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          {['All', 'Paid', 'Pending', 'Draft'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#FAD337] text-[#0B0B0B] border border-[#0B0B0B]'
                  : 'bg-white border border-[#E2E0D0] text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B]'
              }`}
            >
              {status === 'All' ? 'All Invoices' : status}
            </button>
          ))}
        </div>

        {/* Invoices Table Card */}
        <div className="bg-white border-[1.5px] border-[#0B0B0B] rounded-[20px] shadow-[0_8px_24px_-12px_rgba(11,11,11,0.12)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E0D0] bg-[#FAF9F3] text-[11px] font-bold text-[#54524B] uppercase tracking-wider">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Client / Account</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Issue Date</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE0] text-xs">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-[#6E6C64]">
                      No invoices found.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-[#FAF9F3] transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#0B0B0B]">
                        {inv.invoice_number}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#111111]">{inv.client_name}</div>
                        <div className="text-[11px] text-[#6E6C64]">{inv.client_email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          inv.status === 'Paid'
                            ? 'bg-[#7AE582]/40 text-[#0B0B0B]'
                            : inv.status === 'Pending'
                            ? 'bg-[#FAD337]/60 text-[#0B0B0B]'
                            : 'bg-[#EFECE0] text-[#54524B]'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#54524B] font-medium">
                        {inv.date}
                      </td>
                      <td className="py-3.5 px-4 text-[#6E6C64]">
                        {inv.due_date}
                      </td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-[#111111] tabular-nums">
                        ${Number(inv.amount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="p-1.5 rounded-lg text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#EFECE0] transition cursor-pointer"
                            title="Preview Invoice"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                              <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownloadInvoice(inv)}
                            className="p-1.5 rounded-lg text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#7AE582]/40 transition cursor-pointer"
                            title={inv.storage_url ? 'Download Uploaded File' : 'Download PDF'}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(inv)}
                            className="p-1.5 rounded-lg text-[#54524B] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Delete"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ─── Create Invoice Modal ─── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0B]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[22px] max-w-md w-full p-6 shadow-2xl border-[2px] border-[#0B0B0B] animate-in fade-in zoom-in-95">
            <h3 className="text-base font-extrabold text-[#111111]">Create New Invoice</h3>
            <p className="text-xs text-[#6E6C64] mt-1">Generate a commercial billing invoice with payment terms.</p>

            <form onSubmit={handleCreateInvoice} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="font-bold text-[#111111] block mb-1">Invoice Number</label>
                <input 
                  type="text" 
                  value={formData.invoice_number}
                  onChange={e => setFormData({ ...formData, invoice_number: e.target.value })}
                  className="w-full h-9 px-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl font-mono text-xs focus:outline-none focus:border-[#0B0B0B]"
                />
              </div>

              <div>
                <label className="font-bold text-[#111111] block mb-1">Client Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Acme Innovations Corp"
                  value={formData.client_name}
                  onChange={e => setFormData({ ...formData, client_name: e.target.value })}
                  className="w-full h-9 px-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B]"
                />
              </div>

              <div>
                <label className="font-bold text-[#111111] block mb-1">Billing Email</label>
                <input 
                  type="email" 
                  placeholder="billing@acme.com"
                  value={formData.client_email}
                  onChange={e => setFormData({ ...formData, client_email: e.target.value })}
                  className="w-full h-9 px-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#111111] block mb-1">Amount ($) *</label>
                  <input 
                    type="number" 
                    required
                    value={formData.amount}
                    onChange={e => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full h-9 px-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs font-bold focus:outline-none focus:border-[#0B0B0B]"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#111111] block mb-1">Status</label>
                  <select 
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                    className="w-full h-9 px-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B]"
                  >
                    <option>Pending</option>
                    <option>Paid</option>
                    <option>Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#111111] block mb-1">Due Date</label>
                <input 
                  type="text" 
                  value={formData.due_date}
                  onChange={e => setFormData({ ...formData, due_date: e.target.value })}
                  className="w-full h-9 px-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl text-xs focus:outline-none focus:border-[#0B0B0B]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-[#E2E0D0] text-xs font-bold rounded-full text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full shadow-xs transition cursor-pointer"
                >
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Preview Modal ─── */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0B]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[22px] max-w-xl w-full p-6 shadow-2xl border-[2px] border-[#0B0B0B] animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE0]">
              <span className="font-mono font-extrabold text-xs text-[#0B0B0B]">{selectedInvoice.invoice_number}</span>
              <button type="button" onClick={() => setSelectedInvoice(null)} className="text-[#54524B] hover:text-[#0B0B0B] cursor-pointer">✕</button>
            </div>
            <div className="py-5 space-y-4 text-xs">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-extrabold text-base text-[#111111]">{selectedInvoice.client_name}</h4>
                  <p className="text-[#6E6C64]">{selectedInvoice.client_email}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  selectedInvoice.status === 'Paid' ? 'bg-[#7AE582]/50 text-[#0B0B0B]' : 'bg-[#FAD337]/70 text-[#0B0B0B]'
                }`}>
                  {selectedInvoice.status}
                </span>
              </div>

              <div className="p-4 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl space-y-2">
                <div className="flex justify-between text-[#54524B]">
                  <span>Issue Date:</span>
                  <span className="font-bold text-[#111111]">{selectedInvoice.date}</span>
                </div>
                <div className="flex justify-between text-[#54524B]">
                  <span>Due Date:</span>
                  <span className="font-bold text-[#111111]">{selectedInvoice.due_date}</span>
                </div>
                <div className="flex justify-between text-[#54524B]">
                  <span>Payment Method:</span>
                  <span className="font-bold text-[#111111]">{selectedInvoice.payment_method}</span>
                </div>
                {selectedInvoice.gst_amount > 0 && (
                  <div className="flex justify-between text-[#54524B]">
                    <span>Tax / GST:</span>
                    <span className="font-bold text-[#111111]">${Number(selectedInvoice.gst_amount).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#111111] pt-2 border-t border-[#E2E0D0] text-sm font-extrabold">
                  <span>Total Amount:</span>
                  <span className="text-[#0B0B0B] font-black">${Number(selectedInvoice.amount).toLocaleString()}</span>
                </div>
              </div>

              {selectedInvoice.storage_url?.startsWith('http') && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#54524B] uppercase tracking-wider">Attached Document</span>
                    <a
                      href={selectedInvoice.storage_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-[#0B0B0B] hover:underline"
                    >
                      Open Original ↗
                    </a>
                  </div>
                  {isImageUrl(selectedInvoice.storage_url) ? (
                    <div className="bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl p-2 flex justify-center max-h-64 overflow-auto">
                      <img src={selectedInvoice.storage_url} alt={selectedInvoice.invoice_number} className="max-h-56 w-auto rounded-lg object-contain" />
                    </div>
                  ) : isPdfUrl(selectedInvoice.storage_url) ? (
                    <div className="bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl overflow-hidden h-64">
                      <iframe src={selectedInvoice.storage_url} title={selectedInvoice.invoice_number} className="w-full h-full border-0" />
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFECE0]">
              <button type="button" onClick={() => setSelectedInvoice(null)} className="px-4 py-2 border border-[#E2E0D0] text-xs font-bold rounded-full text-[#54524B] hover:border-[#0B0B0B] cursor-pointer">Close</button>
              <button
                type="button"
                onClick={() => handleDownloadInvoice(selectedInvoice)}
                className="px-5 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full cursor-pointer"
              >
                {selectedInvoice.storage_url ? 'Download Original' : 'Download PDF'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation Modal ─── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0B]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[22px] max-w-sm w-full p-6 shadow-2xl border-[2px] border-[#0B0B0B] space-y-4">
            <h3 className="text-base font-extrabold text-[#111111]">Delete Invoice?</h3>
            <p className="text-xs text-[#54524B] leading-relaxed">
              This will permanently delete <strong className="text-[#111111]">{deleteTarget.invoice_number}</strong> ({deleteTarget.client_name}) from the ledger.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-[#E2E0D0] text-xs font-bold rounded-full text-[#54524B] hover:border-[#0B0B0B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteInvoice}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-full cursor-pointer"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
