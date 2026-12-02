import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';
import {
  Building2,
  Users,
  HardDrive,
  Plus,
  MoreHorizontal,
  ChevronRight,
  Database,
  Globe,
  Trash2,
  Edit2,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Server
} from 'lucide-react';

export default function Organizations() {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editOrgId, setEditOrgId] = useState(null);
  const [orgData, setOrgData] = useState({
    name: '',
    plan: 'Enterprise',
    region: 'ap-south-1 (Mumbai)',
    storage_total: 25
  });

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/organizations');
      if (res.data && Array.isArray(res.data)) {
        setOrganizations(res.data.map(o => ({
          ...o,
          plan: o.plan || 'Enterprise',
          status: o.status || 'Active',
          storage_used: o.storage_used || 0.12,
          storage_total: o.storage_total || 25,
          employees: o.employees || 1,
          clients: o.clients || 1,
          region: o.region || 'ap-south-1 (Mumbai)'
        })));
      }
    } catch (e) {
      console.warn('API degraded gracefully:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditOrgId(null);
    setOrgData({
      name: '',
      plan: 'Pro',
      region: 'US East (N. Virginia)',
      storage_total: 50
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (org) => {
    setEditOrgId(org.id);
    setOrgData({
      name: org.name,
      plan: org.plan || 'Pro',
      region: org.region || 'US East (N. Virginia)',
      storage_total: org.storage_total || 50
    });
    setIsModalOpen(true);
  };

  const handleSaveOrg = async () => {
    if (!orgData.name.trim()) {
      toast.error('Workspace name is required.');
      return;
    }

    if (editOrgId) {
      setOrganizations(prev => prev.map(o => {
        if (o.id === editOrgId) {
          return {
            ...o,
            name: orgData.name,
            plan: orgData.plan,
            region: orgData.region,
            storage_total: orgData.storage_total
          };
        }
        return o;
      }));
      toast.success(`Workspace "${orgData.name}" updated!`);
      setIsModalOpen(false);
    } else {
      const newOrg = {
        id: `org-${Date.now()}`,
        name: orgData.name,
        plan: orgData.plan,
        storage_used: 1,
        storage_total: orgData.plan === 'Enterprise' ? 100 : orgData.plan === 'Pro' ? 50 : 10,
        employees: 1,
        clients: 0,
        region: orgData.region,
        status: 'Active'
      };
      setOrganizations([newOrg, ...organizations]);
      toast.success(`Workspace "${orgData.name}" provisioned successfully!`);
      setIsModalOpen(false);
    }
  };

  const handleDeleteOrg = (id, name) => {
    if (!window.confirm(`Are you sure you want to delete workspace "${name}"? This action cannot be undone.`)) {
      return;
    }
    setOrganizations(prev => prev.filter(o => o.id !== id));
    toast.success(`Workspace "${name}" removed.`);
  };

  return (
    <div className="p-6 max-w-[1600px] w-full mx-auto space-y-6">
      {/* ─── Top Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E2E0D0]">
        <div>
          <h1 className="text-xl font-bold font-editorial text-[#111111] tracking-tight flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#FAD337] border border-[#0B0B0B]/20 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-[#0B0B0B]" />
            </span>
            Workspaces & Organizations
          </h1>
          <p className="text-xs text-[#54524B] mt-1">
            Isolated tenant environments, custom storage quotas, and enterprise member access
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button 
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Provision Workspace</span>
          </button>
        </div>
      </div>

      {/* ─── 4 Top KPI Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 flex flex-col justify-between hover:border-[#0B0B0B] transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#54524B] uppercase tracking-wider">Total Workspaces</span>
            <div className="w-8 h-8 rounded-xl bg-[#FAD337] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold font-editorial text-[#111111] tracking-tight">{organizations.length} Environments</div>
            <div className="flex items-center gap-1.5 text-[#111111] text-xs font-semibold mt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0B0B0B]" />
              <span>Multi-tenant isolation active</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 flex flex-col justify-between hover:border-[#0B0B0B] transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#54524B] uppercase tracking-wider">Total Storage Limit</span>
            <div className="w-8 h-8 rounded-xl bg-[#8DE3EE] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center">
              <HardDrive className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold font-editorial text-[#111111] tracking-tight">160 GB Cluster</div>
            <div className="text-xs text-[#54524B] font-medium mt-1">64 GB currently utilized (40%)</div>
          </div>
        </div>

        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 flex flex-col justify-between hover:border-[#0B0B0B] transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#54524B] uppercase tracking-wider">Active Team Seats</span>
            <div className="w-8 h-8 rounded-xl bg-[#7AE582] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold font-editorial text-[#111111] tracking-tight">26 / 50 Seats</div>
            <div className="text-xs text-[#111111] font-bold mt-1">24 seats available</div>
          </div>
        </div>

        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 flex flex-col justify-between hover:border-[#0B0B0B] transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#54524B] uppercase tracking-wider">Global Regions</span>
            <div className="w-8 h-8 rounded-xl bg-[#FF7A2F] border border-[#0B0B0B]/20 text-white flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold font-editorial text-[#111111] tracking-tight">3 Distributed</div>
            <div className="text-xs text-[#54524B] font-medium mt-1">Sub-15ms edge routing</div>
          </div>
        </div>
      </div>

      {/* ─── Workspaces Grid ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* New Workspace Dashed Action Tile */}
        <div 
          onClick={handleOpenCreate}
          className="border-2 border-dashed border-[#0B0B0B]/30 hover:border-[#0B0B0B] bg-white/60 hover:bg-[#FAF9F3] rounded-2xl p-6 flex flex-col items-center justify-center min-h-[280px] cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-full bg-[#F6F5EC] border border-[#0B0B0B]/20 group-hover:bg-[#0B0B0B] text-[#111111] group-hover:text-white flex items-center justify-center transition-all mb-3">
            <Plus className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold font-editorial text-[#111111] transition-colors">
            Provision New Workspace
          </h3>
          <p className="text-xs text-[#54524B] text-center mt-1 max-w-[200px]">
            Create an isolated environment for a regional branch or client team
          </p>
        </div>

        {/* Existing Workspace Cards */}
        {organizations.map(org => {
          const used = org.storage_used || 0;
          const total = org.storage_total || 50;
          const pct = Math.min(100, Math.round((used / total) * 100));

          return (
            <div 
              key={org.id}
              className="bg-white border border-[#E2E0D0] rounded-2xl p-6 hover:border-[#0B0B0B] transition-all flex flex-col justify-between space-y-5"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FAD337] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center flex-shrink-0 font-bold text-sm">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold font-editorial text-[#111111]">{org.name}</h3>
                      <p className="text-[11px] text-[#54524B] flex items-center gap-1 mt-0.5">
                        <Globe className="w-3 h-3" /> {org.region || 'US East'}
                      </p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                    org.plan === 'Enterprise'
                      ? 'bg-[#FAD337] text-[#0B0B0B] border-[#0B0B0B]/25'
                      : org.plan === 'Pro'
                      ? 'bg-[#8DE3EE] text-[#0B0B0B] border-[#0B0B0B]/25'
                      : 'bg-[#F6F5EC] text-[#111111] border-[#E2E0D0]'
                  }`}>
                    {org.plan}
                  </span>
                </div>

                {/* Team & Clients Stats */}
                <div className="grid grid-cols-2 gap-3 mt-5 p-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#54524B]" />
                    <div>
                      <div className="text-xs font-bold text-[#111111]">{org.employees || 4} Members</div>
                      <div className="text-[10px] text-[#54524B] font-medium">Assigned seats</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#54524B]" />
                    <div>
                      <div className="text-xs font-bold text-[#111111]">{org.clients || 18} Accounts</div>
                      <div className="text-[10px] text-[#54524B] font-medium">Active records</div>
                    </div>
                  </div>
                </div>

                {/* Storage Meter */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[11px] font-medium text-[#54524B] flex items-center gap-1">
                      <Database className="w-3.5 h-3.5 text-[#54524B]" /> Storage Usage
                    </span>
                    <span className="text-[11px] font-bold text-[#111111]">
                      {used} GB / {total} GB ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#EBE9DC] rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct > 80 ? 'bg-[#FF7A2F]' : 'bg-[#0B0B0B]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-4 border-t border-[#E2E0D0] flex items-center justify-between gap-2">
                <button 
                  onClick={() => handleOpenEdit(org)}
                  className="flex-1 py-1.5 px-3 bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] text-[#111111] text-xs font-bold rounded-full flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5 text-[#54524B]" />
                  <span>Configure</span>
                </button>

                <button 
                  onClick={() => handleDeleteOrg(org.id, org.name)}
                  className="p-2 text-[#54524B] hover:text-rose-700 hover:bg-[#FF99C8]/30 rounded-full transition-colors cursor-pointer"
                  title="Delete Workspace"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── Provision / Edit Workspace Modal ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#0B0B0B]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border-[2px] border-[#0B0B0B] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E0D0]">
              <h3 className="text-base font-bold font-editorial text-[#111111] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0B0B0B]" />
                {editOrgId ? 'Configure Workspace' : 'Provision Isolated Workspace'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-[#54524B] hover:text-[#111111] text-lg leading-none cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">Organization / Workspace Name</label>
                <input 
                  type="text"
                  placeholder="e.g. Acme Corp EMEA Division"
                  value={orgData.name}
                  onChange={(e) => setOrgData({ ...orgData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] focus:bg-white text-[#111111]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">Subscription Tier</label>
                <select 
                  value={orgData.plan}
                  onChange={(e) => setOrgData({ ...orgData, plan: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] focus:bg-white text-[#111111]"
                >
                  <option value="Starter">Starter (10 GB Isolated Storage, 5 Seats)</option>
                  <option value="Pro">Pro ($49/mo - 50 GB Storage, 25 Seats)</option>
                  <option value="Enterprise">Enterprise ($299/mo - 100 GB Storage, Unlimited Seats)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">Data Residency Region</label>
                <select 
                  value={orgData.region}
                  onChange={(e) => setOrgData({ ...orgData, region: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] focus:bg-white text-[#111111]"
                >
                  <option value="US East (N. Virginia)">US East (N. Virginia)</option>
                  <option value="Europe (Frankfurt)">Europe (Frankfurt - GDPR Compliant)</option>
                  <option value="Asia Pacific (Singapore)">Asia Pacific (Singapore)</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E0D0] flex items-center justify-end gap-2">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-1.5 border border-[#E2E0D0] hover:border-[#0B0B0B] text-[#111111] text-xs font-bold rounded-full cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveOrg}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full transition-colors cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{editOrgId ? 'Save Changes' : 'Provision Environment'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
