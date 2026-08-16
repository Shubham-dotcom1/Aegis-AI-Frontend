import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import Modal from '../components/Modal';
import { apiClient } from '../services/apiClient';
import {
  Search,
  Filter,
  Plus,
  MoreVertical,
  Building2,
  Mail,
  Phone,
  MapPin,
  Clock,
  FileText,
  UploadCloud,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

const TIMELINE = [
  { id: 1, action: 'Invoice #INV-2026-001 Generated', time: '2 hours ago', icon: FileText, color: 'var(--dash-accent-blue)' },
  { id: 2, action: 'KYC Document Verified', time: '1 day ago', icon: ShieldCheck, color: 'var(--dash-accent-green)' },
  { id: 3, action: 'Client Onboarding Completed', time: '2 days ago', icon: Building2, color: 'var(--dash-accent-purple)' },
];

export default function Clients() {
  const [search, setSearch] = useState('');
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientData, setClientData] = useState({ name: '', email: '', industry: '' });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    const res = await apiClient.get('/clients');
    if (res.data) {
      setClients(res.data);
      if (res.data.length > 0) setSelectedClient(res.data[0]);
    }
    setLoading(false);
  };

  const handleAddClient = async () => {
    if (!clientData.name || !clientData.email) {
      toast.error('Please fill in all required fields.');
      return;
    }
    const t = toast.loading('Adding client...');
    const res = await apiClient.post('/clients', clientData);
    
    if (res.error) {
      toast.error(`Failed to add client: ${res.error}`, { id: t });
    } else {
      toast.success(`${clientData.name} successfully added!`, { id: t });
      setIsModalOpen(false);
      setClientData({ name: '', email: '', industry: '' });
      fetchClients();
    }
  };

  const handleDeleteClient = async (clientId, clientName) => {
    if (!window.confirm(`Are you sure you want to delete "${clientName}"? This action cannot be undone.`)) return;
    const t = toast.loading('Deleting client...');
    const res = await apiClient.delete(`/clients/${clientId}`);
    if (res.error) {
      toast.error(`Failed to delete: ${res.error}`, { id: t });
    } else {
      toast.success(`${clientName} deleted successfully!`, { id: t });
      if (selectedClient?.id === clientId) setSelectedClient(null);
      fetchClients();
    }
  };
  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>Clients Management</h1>
          <p>Manage client portfolios, activities, and documents</p>
        </div>
        <div className="dash-header-actions">
          <button className="dash-btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={14} /> Add Client
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '24px', flex: 1, minHeight: 0 }}>
        
        {/* Left: Client List */}
        <div className="dash-ledger-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}>
          {/* Toolbar */}
          <div style={{ padding: '20px', borderBottom: '1px solid var(--dash-card-border)', display: 'flex', gap: '12px', justifyContent: 'space-between' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px', 
              background: 'var(--dash-bg)', border: '1px solid var(--dash-card-border)',
              padding: '8px 12px', borderRadius: '8px', width: '280px'
            }}>
              <Search size={16} color="var(--dash-text-muted)" />
              <input 
                type="text" 
                placeholder="Search clients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--dash-text-primary)', outline: 'none', width: '100%', fontSize: '13px' }}
              />
            </div>
            <button className="dash-btn-stripe" style={{ padding: '8px 12px' }}>
              <Filter size={14} /> Filters
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table className="dash-ledger-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ paddingLeft: '24px' }}>Client</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Total Billed</th>
                  <th style={{ paddingRight: '24px' }}></th>
                </tr>
              </thead>
              <tbody>
                {clients.length === 0 && !loading && (
                  <tr><td colSpan="4" style={{ textAlign: 'center', padding: '24px', color: 'var(--dash-text-muted)' }}>No clients found. Add a client to get started.</td></tr>
                )}
                {clients.map((client) => (
                  <tr 
                    key={client.id} 
                    onClick={() => setSelectedClient(client)}
                    style={{ 
                      cursor: 'pointer',
                      background: selectedClient?.id === client.id ? 'rgba(255,255,255,0.03)' : 'transparent',
                      borderLeft: selectedClient?.id === client.id ? '3px solid var(--dash-accent-blue)' : '3px solid transparent'
                    }}
                  >
                    <td style={{ paddingLeft: selectedClient?.id === client.id ? '21px' : '24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dash-text-secondary)' }}>
                          <Building2 size={16} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--dash-text-primary)' }}>{client.name}</span>
                          <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)' }}>{client.industry || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${client.status === 'active' ? 'auto-matched' : client.status === 'onboarding' ? 'syncing' : 'needs-review'}`}>
                        {(client.status || 'active').toUpperCase()}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', fontSize: '13px', fontWeight: 600, color: 'var(--dash-text-primary)' }}>
                      ₹{client.total_billed || 0}
                    </td>
                    <td style={{ paddingRight: '24px', textAlign: 'right' }}>
                      <ChevronRight size={16} color="var(--dash-text-muted)" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 24px', borderTop: '1px solid var(--dash-card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--dash-text-muted)' }}>
            <span>Showing 1-5 of 42 clients</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button style={{ background: 'none', border: '1px solid var(--dash-card-border)', color: 'var(--dash-text-secondary)', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>Prev</button>
              <button style={{ background: 'none', border: '1px solid var(--dash-card-border)', color: 'var(--dash-text-secondary)', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>Next</button>
            </div>
          </div>
        </div>

        {/* Right: Client Details Sidebar */}
        {selectedClient && (
        <div style={{ width: '380px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div className="dash-ledger-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: 56, height: 56, borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--dash-accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building2 size={28} />
                </div>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>{selectedClient.name}</h2>
                  <span className={`status-badge ${(selectedClient.status || 'active') === 'active' ? 'auto-matched' : 'syncing'}`}>
                    {(selectedClient.status || 'active').toUpperCase()}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => handleDeleteClient(selectedClient.id, selectedClient.name)}
                style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
              >Delete</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px', color: 'var(--dash-text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><Mail size={14} color="var(--dash-text-muted)" /> {selectedClient.email || selectedClient.contact || 'N/A'}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><Phone size={14} color="var(--dash-text-muted)" /> {selectedClient.phone || 'N/A'}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><MapPin size={14} color="var(--dash-text-muted)" /> {selectedClient.location || 'N/A'}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--dash-card-border)' }}>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--dash-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Total Invoices</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--dash-text-primary)' }}>{selectedClient.invoices || 0}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--dash-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Risk Score</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: (selectedClient.risk_score || 'low') === 'low' ? 'var(--dash-accent-green)' : 'var(--dash-accent-orange)' }}>
                   {(selectedClient.risk_score || 'low').toUpperCase()}
                </div>
              </div>
            </div>
          </div>

          <div className="dash-ledger-card" style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--dash-text-primary)', marginBottom: '16px' }}>Activity & Documents</h3>
            
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              <button className="dash-btn-stripe" style={{ flex: 1, padding: '8px' }} onClick={() => toast.success('Upload dialog triggered.')}><UploadCloud size={14} /> Upload Doc</button>
              <button className="dash-btn-stripe" style={{ flex: 1, padding: '8px' }} onClick={() => toast.success('Add Note dialog triggered.')}><FileText size={14} /> Add Note</button>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
              {TIMELINE.map(item => (
                <div key={item.id} style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color, flexShrink: 0 }}>
                    <item.icon size={14} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '12.5px', color: 'var(--dash-text-primary)' }}>{item.action}</span>
                    <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)' }}><Clock size={10} style={{ display: 'inline', marginRight: 2 }} /> {item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
        )}
      </div>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Client">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--dash-text-secondary)', marginBottom: '8px' }}>Client Name</label>
            <input 
              type="text" 
              value={clientData.name}
              onChange={(e) => setClientData({ ...clientData, name: e.target.value })}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '8px', color: '#fff', outline: 'none' }} 
              placeholder="e.g. Acme Corp"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--dash-text-secondary)', marginBottom: '8px' }}>Contact Email</label>
            <input 
              type="email" 
              value={clientData.email}
              onChange={(e) => setClientData({ ...clientData, email: e.target.value })}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '8px', color: '#fff', outline: 'none' }} 
              placeholder="contact@acme.com"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--dash-text-secondary)', marginBottom: '8px' }}>Industry</label>
            <input 
              type="text" 
              value={clientData.industry}
              onChange={(e) => setClientData({ ...clientData, industry: e.target.value })}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '8px', color: '#fff', outline: 'none' }} 
              placeholder="e.g. Technology"
            />
          </div>
          <button 
            onClick={handleAddClient}
            style={{ marginTop: '8px', width: '100%', background: '#3b82f6', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
          >
            Save Client
          </button>
        </div>
      </Modal>
    </div>
  );
}
