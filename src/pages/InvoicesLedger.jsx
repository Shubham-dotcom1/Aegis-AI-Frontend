import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Search,
  Filter,
  Download,
  Printer,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  MoreVertical,
  Eye,
  History,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import { apiClient, BASE_URL } from '../services/apiClient';
import { toast } from 'react-hot-toast';

export default function InvoicesLedger() {
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState('');
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    const res = await apiClient.get('/invoices');
    if (res.data) setInvoices(res.data);
    setLoading(false);
  };



  const handleDeleteInvoice = async (invId) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    const t = toast.loading('Deleting invoice...');
    const res = await apiClient.delete(`/invoices/${invId}`);
    if (res.error) {
      toast.error(`Failed to delete: ${res.error}`, { id: t });
    } else {
      toast.success('Invoice deleted successfully!', { id: t });
      setSelected(prev => prev.filter(id => id !== invId));
      fetchInvoices();
    }
  };

  const handlePreview = (inv) => {
    try {
      const flags = Array.isArray(inv.flags) ? inv.flags : [];
      const urlFlag = flags.find(f => typeof f === 'string' && f.startsWith('storage_url:'));
      const pathFlag = flags.find(f => typeof f === 'string' && f.startsWith('storage_path:'));

      let targetUrl = null;

      if (urlFlag) {
        targetUrl = urlFlag.split('storage_url:')[1];
      } else if (pathFlag) {
        const filename = pathFlag.split('storage_path:')[1];
        const backendRoot = BASE_URL.replace('/api/v1', '');
        targetUrl = `${backendRoot}/uploads/${filename}`;
      } else {
        toast.error('No physical document attached to this invoice.');
        return;
      }

      if (targetUrl) {
        const newWindow = window.open(targetUrl, '_blank');
        if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
          // Popup blocker triggered
          toast.error('Popup blocked! Please allow popups for this site to view the document, or check the console for the link.', { duration: 6000 });
          console.log('Document URL:', targetUrl);
        } else {
           toast.success('Document opened in a new tab!', { duration: 2000 });
        }
      }
    } catch (error) {
      console.error('Error opening preview:', error);
      toast.error('Could not open document preview.');
    }
  };

  const toggleSelect = (id) => {
    setSelected(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selected.length === invoices.length) {
      setSelected([]);
    } else {
      setSelected(invoices.map(i => i.id));
    }
  };

  const fileInputRef = useRef(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const t = toast.loading('Uploading and running AI extraction...');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = 'mock-token'; // Use mock-token for seamless testing without expired localStorage tokens
      const response = await fetch(`${BASE_URL}/invoices/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const res = await response.json();

      if (!response.ok || res.error) {
        toast.error(`Upload failed: ${res.error?.message || res.error || 'Unknown error'}`, { id: t });
      } else {
        toast.success(res.message || 'Invoice extracted and saved successfully!', { id: t, duration: 4000 });
        fetchInvoices();
      }
    } catch (err) {
      toast.error('Network error during upload', { id: t });
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExport = () => {
    if (selected.length === 0) {
      toast.error('Please select at least one invoice to export.');
      return;
    }
    const t = toast.loading(`Exporting ${selected.length} invoice(s) as CSV...`);
    
    // Filter invoices to only include selected ones
    const exportData = invoices.filter(inv => selected.includes(inv.id));
    
    // Define CSV headers
    const headers = ['Invoice Number', 'Vendor Name', 'Invoice Date', 'Due Date', 'GST Amount', 'Total Amount', 'Status', 'Risk Score'];
    
    // Convert data to CSV string
    const csvContent = [
      headers.join(','),
      ...exportData.map(inv => {
        return [
          `"${inv.invoice_number || ''}"`,
          `"${inv.vendor_name || inv.vendor || ''}"`,
          `"${inv.invoice_date || ''}"`,
          `"${inv.due_date || ''}"`,
          inv.gst_amount || 0,
          inv.total_amount || 0,
          `"${inv.status || ''}"`,
          `"${inv.risk_score || ''}"`
        ].join(',');
      })
    ].join('\n');

    // Create a Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoices_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Export downloaded successfully!', { id: t });
  };

  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px' }}>
      
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>Invoice Ledger</h1>
          <p>Enterprise invoice management, AI extraction, and GST verification</p>
        </div>
        <div className="dash-header-actions">
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileUpload}
            accept=".pdf,.jpg,.jpeg,.png,.csv,.xlsx"
          />
          <button className="dash-btn-stripe" onClick={handleUploadClick}>
            <Upload size={14} /> Upload
          </button>
          <button className="dash-btn-webhook" style={{ background: 'var(--dash-accent-purple)' }} onClick={handleUploadClick}>
            <Sparkles size={14} /> AI Extract
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          {/* Search */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px', 
            background: 'var(--dash-card-bg)', border: '1px solid var(--dash-card-border)',
            padding: '8px 12px', borderRadius: '8px', width: '280px'
          }}>
            <Search size={16} color="var(--dash-text-muted)" />
            <input 
              type="text" 
              placeholder="Search vendor, client or invoice #"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--dash-text-primary)', outline: 'none', width: '100%', fontSize: '13px' }}
            />
          </div>
          <button className="dash-btn-stripe" style={{ padding: '8px 12px' }}>
            <Filter size={14} /> Filters
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {selected.length > 0 && (
            <span style={{ fontSize: '13px', color: 'var(--dash-text-secondary)', alignSelf: 'center', marginRight: '8px' }}>
              {selected.length} selected
            </span>
          )}
          <button className="dash-btn-stripe" style={{ padding: '8px 12px' }} onClick={handleExport}>
             <Download size={14} /> Export
          </button>
          <button className="dash-btn-stripe" style={{ padding: '8px 12px' }}>
             <Printer size={14} />
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="dash-ledger-card" style={{ padding: 0 }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="dash-ledger-table" style={{ width: '100%', whiteSpace: 'nowrap' }}>
            <thead>
              <tr>
                <th style={{ paddingLeft: '24px', width: '40px' }}>
                  <input 
                    type="checkbox" 
                    checked={selected.length === invoices.length && invoices.length > 0} 
                    onChange={selectAll}
                    style={{ cursor: 'pointer' }}
                  />
                </th>
                <th>Invoice No.</th>
                <th>Vendor & Client</th>
                <th>Dates</th>
                <th style={{ textAlign: 'right' }}>GST</th>
                <th style={{ textAlign: 'right' }}>Total Amount</th>
                <th style={{ textAlign: 'center' }}>AI Confidence</th>
                <th>Status & Risk</th>
                <th style={{ textAlign: 'right', paddingRight: '24px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 && !loading && (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: '24px', color: 'var(--dash-text-muted)' }}>No invoices found. Try running AI Extract to simulate finding new invoices.</td></tr>
              )}
              {invoices.map((inv) => {
                const flags = Array.isArray(inv.flags) ? inv.flags : [];
                return (
                <tr key={inv.id} style={{ background: selected.includes(inv.id) ? 'rgba(59, 130, 246, 0.05)' : 'transparent' }}>
                  <td style={{ paddingLeft: '24px' }}>
                    <input 
                      type="checkbox" 
                      checked={selected.includes(inv.id)}
                      onChange={() => toggleSelect(inv.id)}
                      style={{ cursor: 'pointer' }}
                    />
                  </td>
                  <td className="dash-ledger-client" style={{ fontFamily: 'monospace' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {inv.invoice_number || inv.id}
                      {flags.includes('GST Verified') && (
                        <span style={{ fontSize: '10px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '2px' }}>
                          <CheckCircle2 size={10} /> GST Verified
                        </span>
                      )}
                      {flags.includes('Duplicate Detected') && (
                        <span style={{ fontSize: '10px', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '2px' }}>
                          <ShieldAlert size={10} /> Duplicate
                        </span>
                      )}
                      {flags.includes('GST Mismatch') && (
                        <span style={{ fontSize: '10px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '2px' }}>
                          <AlertTriangle size={10} /> GST Mismatch
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--dash-text-primary)' }}>{inv.vendor_name || inv.vendor}</span>
                      <span style={{ fontSize: '12px', color: 'var(--dash-text-muted)' }}>{inv.client_id || 'N/A'}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--dash-text-secondary)' }}>Inv: {inv.invoice_date || 'N/A'}</span>
                      <span style={{ fontSize: '12px', color: 'var(--dash-text-muted)' }}>Due: {inv.due_date || 'N/A'}</span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', fontSize: '13px', color: 'var(--dash-text-secondary)' }}>₹{inv.tax_amount || 0}</td>
                  <td style={{ textAlign: 'right', fontSize: '14px', fontWeight: 700, color: 'var(--dash-text-primary)' }}>₹{inv.total_amount || 0}</td>
                  <td style={{ textAlign: 'center' }}>
                     <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: 40, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
                           <div style={{ width: `${inv.confidence || 95}%`, height: '100%', background: (inv.confidence || 95) > 90 ? '#10b981' : (inv.confidence || 95) > 70 ? '#f59e0b' : '#ef4444' }} />
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--dash-text-muted)' }}>{inv.confidence || 95}%</span>
                      </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-start' }}>
                      <span className={`status-badge ${(inv.status || 'unpaid') === 'paid' ? 'auto-matched' : (inv.status || 'unpaid') === 'overdue' ? 'needs-review' : 'syncing'}`}>
                        {(inv.status || 'unpaid').toUpperCase()}
                      </span>
                      <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: (inv.risk || 'low') === 'low' ? '#10b981' : (inv.risk || 'low') === 'high' ? '#ef4444' : '#f59e0b' }}>
                        Risk: {inv.risk || 'low'}
                      </span>
                    </div>
                  </td>
                  <td style={{ paddingRight: '24px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
                      <button 
                        onClick={() => handlePreview(inv)}
                        style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer' }} title="Preview">
                        <Eye size={16} />
                      </button>
                      <button style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer' }} title="Timeline">
                        <History size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteInvoice(inv.id)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }} title="Delete Invoice">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
