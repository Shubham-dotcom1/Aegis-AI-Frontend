import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import Modal from '../components/Modal';
import { apiClient } from '../services/apiClient';
import {
  Building2,
  Users,
  HardDrive,
  Plus,
  MoreHorizontal,
  ChevronRight,
  Database
} from 'lucide-react';

export default function Organizations() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editOrgId, setEditOrgId] = useState(null);
  const [orgData, setOrgData] = useState({ name: '', plan: 'Pro' });
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    setLoading(true);
    const res = await apiClient.get('/organizations');
    if (res.data) setOrganizations(res.data);
    setLoading(false);
  };

  const handleSaveOrg = async () => {
    if (!orgData.name) {
      toast.error('Organization name is required.');
      return;
    }

    if (editOrgId) {
      const t = toast.loading('Updating workspace...');
      const res = await apiClient.put(`/organizations/${editOrgId}`, {
        name: orgData.name,
        plan: orgData.plan
      });

      if (res.error) {
        toast.error(`Failed to update: ${res.error}`, { id: t });
      } else {
        toast.success(`Workspace updated successfully!`, { id: t });
        closeModal();
        fetchOrganizations();
      }
    } else {
      const t = toast.loading('Provisioning isolated workspace...');
      const res = await apiClient.post('/organizations', {
        name: orgData.name,
        plan: orgData.plan,
        storage_used: 0,
        storage_total: orgData.plan === 'Starter' ? 10 : orgData.plan === 'Pro' ? 50 : 100
      });

      if (res.error) {
        toast.error(`Failed to provision: ${res.error}`, { id: t });
      } else {
        toast.success(`${orgData.name} workspace provisioned successfully!`, { id: t });
        closeModal();
        fetchOrganizations();
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditOrgId(null);
    setOrgData({ name: '', plan: 'Pro' });
  };

  const handleDeleteOrg = async (orgId, orgName) => {
    if (!window.confirm(`Are you sure you want to delete "${orgName}"? All associated data will be removed.`)) return;
    const t = toast.loading('Deleting organization...');
    const res = await apiClient.delete(`/organizations/${orgId}`);
    if (res.error) {
      toast.error(`Failed to delete: ${res.error}`, { id: t });
    } else {
      toast.success(`${orgName} deleted successfully!`, { id: t });
      fetchOrganizations();
    }
  };
  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px' }}>
      
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>Organizations</h1>
          <p>Manage your workspaces, storage limits, and team access</p>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        
        {/* Add Organization Card */}
        <div 
          onClick={() => { setEditOrgId(null); setOrgData({ name: '', plan: 'Pro' }); setIsModalOpen(true); }}
          style={{
            border: '2px dashed var(--dash-card-border)',
            background: 'rgba(255,255,255,0.01)',
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '260px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--dash-accent-blue)'; e.currentTarget.style.background = 'rgba(59, 130, 246, 0.05)'; }}
          onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--dash-card-border)'; e.currentTarget.style.background = 'rgba(255,255,255,0.01)'; }}
        >
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dash-text-secondary)', marginBottom: '16px' }}>
            <Plus size={24} />
          </div>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--dash-text-primary)' }}>New Organization</h3>
          <p style={{ fontSize: '12.5px', color: 'var(--dash-text-muted)' }}>Create a new isolated workspace</p>
        </div>

        {/* Existing Organizations */}
        {organizations.length === 0 && !loading && (
          <div style={{ color: 'var(--dash-text-muted)', gridColumn: '1 / -1', padding: '24px', textAlign: 'center', border: '1px solid var(--dash-card-border)', borderRadius: '12px' }}>
            No organizations found. Create one to get started.
          </div>
        )}
        {organizations.map((org) => {
          const used = org.storage_used || 0;
          const total = org.storage_total || 100;
          const storagePercent = (used / total) * 100;
          const employees = 1; // Fallback since it's not in the simple schema
          const clients = 0; // Fallback

          return (
            <div key={org.id} className="dash-ledger-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '10px', background: `rgba(255,255,255,0.05)`, color: 'var(--dash-accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--dash-text-primary)', margin: '0 0 2px' }}>{org.name}</h3>
                    <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{org.plan} PLAN</span>
                  </div>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDeleteOrg(org.id, org.name); }}
                  style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
                >Delete</button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', padding: '16px 0', borderTop: '1px solid var(--dash-card-border)', borderBottom: '1px solid var(--dash-card-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Users size={14} color="var(--dash-text-muted)" />
                  <span style={{ fontSize: '13px', color: 'var(--dash-text-secondary)' }}>{employees} Employees</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Building2 size={14} color="var(--dash-text-muted)" />
                  <span style={{ fontSize: '13px', color: 'var(--dash-text-secondary)' }}>{clients} Clients</span>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Database size={14} color="var(--dash-text-muted)" />
                    <span style={{ fontSize: '12px', color: 'var(--dash-text-secondary)' }}>Storage Usage</span>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)', fontWeight: 600 }}>{used}GB / {total}GB</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${storagePercent}%`, 
                    background: storagePercent > 80 ? 'var(--dash-accent-orange)' : 'var(--dash-accent-blue)',
                    borderRadius: '3px'
                  }} />
                </div>
              </div>

              <button 
                className="dash-btn-stripe" 
                style={{ width: '100%', justifyContent: 'center', marginTop: 'auto' }}
                onClick={() => {
                  setOrgData({ name: org.name, plan: org.plan });
                  setEditOrgId(org.id);
                  setIsModalOpen(true);
                }}
              >
                Manage Workspace <ChevronRight size={14} style={{ marginLeft: '4px' }} />
              </button>
            </div>
          );
        })}

      </div>
      <Modal isOpen={isModalOpen} onClose={closeModal} title={editOrgId ? "Manage Workspace" : "New Workspace"}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--dash-text-secondary)', marginBottom: '8px' }}>Organization Name</label>
            <input 
              type="text" 
              value={orgData.name}
              onChange={(e) => setOrgData({ ...orgData, name: e.target.value })}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '8px', color: '#fff', outline: 'none' }} 
              placeholder="e.g. Acme Corp EMEA"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--dash-text-secondary)', marginBottom: '8px' }}>Billing Plan</label>
            <select 
              value={orgData.plan}
              onChange={(e) => setOrgData({ ...orgData, plan: e.target.value })}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '8px', color: '#fff', outline: 'none', appearance: 'none' }} 
            >
              <option value="Starter">Starter (Free)</option>
              <option value="Pro">Pro ($49/mo)</option>
              <option value="Enterprise">Enterprise ($299/mo)</option>
            </select>
          </div>
          <button 
            onClick={handleSaveOrg}
            style={{ marginTop: '8px', width: '100%', background: '#3b82f6', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
          >
            {editOrgId ? 'Save Changes' : 'Provision Workspace'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
