import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Save, Key, Globe, Building2, CheckCircle2, Copy, Users, UserPlus, Trash2 } from 'lucide-react';
import { apiClient, getStoredSession } from '../services/apiClient';
import ControlPanel from '../components/odoo/ControlPanel';

const TABS = [
  { id: 'general', label: 'General & Workspace', icon: Globe },
  { id: 'users', label: 'Users & Roles', icon: Users },
  { id: 'companies', label: 'Companies', icon: Building2 },
  { id: 'api', label: 'API Keys', icon: Key },
];

export default function Settings() {
  const session = getStoredSession();
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [org, setOrg] = useState({ id: '', name: session?.org_name || 'Workspace', plan: 'Enterprise' });
  const [settings, setSettings] = useState({
    timezone: 'Asia/Kolkata (IST)',
    support_email: session?.email || 'admin@aegis.ai',
    production_api_key: '',
  });

  const [team, setTeam] = useState([]);
  const [newMember, setNewMember] = useState({ email: '', full_name: '', password: '', role: 'USER' });
  const [addingMember, setAddingMember] = useState(false);

  const loadTeam = async () => {
    const res = await apiClient.get('/sys-9x7k/members');
    if (Array.isArray(res?.data)) {
      setTeam(res.data);
    }
  };

  useEffect(() => {
    async function loadSettings() {
      try {
        const [setRes, orgRes, teamRes] = await Promise.all([
          apiClient.get('/settings'),
          apiClient.get('/organizations'),
          apiClient.get('/sys-9x7k/members'),
        ]);
        if (setRes?.data) {
          setSettings((prev) => ({
            timezone: setRes.data.timezone || prev.timezone,
            support_email: setRes.data.support_email || prev.support_email,
            production_api_key: setRes.data.production_api_key || '',
          }));
        }
        const orgs = Array.isArray(orgRes?.data) ? orgRes.data : [];
        if (orgs.length > 0) setOrg(orgs[0]);
        if (Array.isArray(teamRes?.data)) setTeam(teamRes.data);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const [setOut, orgOut] = await Promise.all([
        apiClient.put('/settings', settings),
        org.id ? apiClient.put(`/organizations/${org.id}`, { name: org.name, plan: org.plan }) : Promise.resolve({}),
      ]);
      if (setOut?.error || orgOut?.error) {
        toast.error(setOut?.error || orgOut?.error);
      } else {
        toast.success('Settings saved to database!');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateKey = async () => {
    const newKey = `aegis_live_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
    const updated = { ...settings, production_api_key: newKey };
    setSettings(updated);
    await apiClient.put('/settings', updated);
    toast.success('New production API key generated and saved!');
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    if (!newMember.email.trim() || newMember.password.length < 6) {
      toast.error('Valid email and password (min 6 chars) are required.');
      return;
    }
    setAddingMember(true);
    try {
      const res = await apiClient.post('/sys-9x7k/members', {
        email: newMember.email.trim(),
        full_name: newMember.full_name.trim(),
        password: newMember.password,
        role: newMember.role
      });
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      toast.success(`Added ${newMember.email} (${newMember.role})`);
      setNewMember({ email: '', full_name: '', password: '', role: 'USER' });
      loadTeam();
    } finally {
      setAddingMember(false);
    }
  };

  const handleRoleChange = async (userId, role) => {
    const res = await apiClient.patch(`/sys-9x7k/members/${userId}/role`, { role });
    if (res?.error) {
      toast.error(res.error);
      return;
    }
    setTeam((prev) => prev.map((m) => (m.id === userId ? { ...m, role } : m)));
    toast.success(`Updated role to ${role}`);
  };

  const handleRemoveMember = async (userId, email) => {
    const res = await apiClient.delete(`/sys-9x7k/members/${userId}`);
    if (res?.error) {
      toast.error(res.error);
      return;
    }
    setTeam((prev) => prev.filter((m) => m.id !== userId));
    toast.success(`Removed ${email}`);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F6F5EC] min-h-screen text-[#111111]">
      <ControlPanel
        title="Settings"
        subtitle="Admin workspace configuration, team roles, and API controls"
        primaryActionLabel={activeTab === 'users' ? undefined : (saving ? 'Saving...' : 'Save Settings')}
        onPrimaryAction={activeTab === 'users' ? undefined : handleSave}
        filters={TABS.map((t) => ({ label: t.label, value: t.id }))}
        activeFilter={activeTab}
        onFilterChange={setActiveTab}
      />

      <div className="p-6 max-w-4xl w-full mx-auto">
        {loading ? (
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-8 text-xs text-[#54524B]">
            Loading workspace settings...
          </div>
        ) : activeTab === 'users' ? (
          <div className="space-y-5 text-xs">
            {/* Add User / Admin Card */}
            <form onSubmit={handleCreateMember} className="bg-white border border-[#E2E0D0] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E0D0] pb-2">
                <h2 className="text-sm font-bold font-editorial text-[#111111] flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  <span>Provision User inside {org.name}</span>
                </h2>
                <span className="text-[11px] font-bold text-[#54524B]">Isolated Tenant Access</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newMember.full_name}
                  onChange={(e) => setNewMember({ ...newMember, full_name: e.target.value })}
                  className="px-3 py-2 border border-[#E2E0D0] rounded-xl bg-[#FAF9F3] focus:bg-white focus:border-[#0B0B0B] outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email *"
                  value={newMember.email}
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  className="px-3 py-2 border border-[#E2E0D0] rounded-xl bg-[#FAF9F3] focus:bg-white focus:border-[#0B0B0B] outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Initial Password *"
                  value={newMember.password}
                  onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                  className="px-3 py-2 border border-[#E2E0D0] rounded-xl bg-[#FAF9F3] focus:bg-white focus:border-[#0B0B0B] outline-none"
                />
                <select
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                  className="px-3 py-2 border border-[#E2E0D0] rounded-xl bg-white focus:border-[#0B0B0B] outline-none font-bold"
                >
                  <option value="USER">Normal User (USER)</option>
                  <option value="ACCOUNTANT">Accountant (ACCOUNTANT)</option>
                  <option value="ADMIN">Admin (ADMIN)</option>
                </select>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={addingMember}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white font-bold rounded-full cursor-pointer transition-colors disabled:opacity-50"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{addingMember ? 'Provisioning...' : 'Add Team Account'}</span>
                </button>
              </div>
            </form>

            {/* Organization Members Table */}
            <div className="bg-white border border-[#E2E0D0] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#FAF9F3] border-b border-[#E2E0D0] flex items-center justify-between">
                <h3 className="text-sm font-bold font-editorial text-[#111111]">Organization Members ({team.length})</h3>
                <span className="text-[11px] font-bold text-[#54524B]">Org ID: {org.id || session?.org_id}</span>
              </div>
              <div className="divide-y divide-[#E2E0D0]">
                {team.length === 0 ? (
                  <div className="p-8 text-center text-[#54524B]">No additional members provisioned in this workspace yet.</div>
                ) : (
                  team.map((member) => {
                    const isSelf = member.id === session?.id;
                    const memberIsAdmin = ['OWNER', 'ADMIN'].includes((member.role || '').toUpperCase());
                    return (
                      <div key={member.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-[#111111] flex items-center gap-2">
                            <span>{member.email}</span>
                            {isSelf && (
                              <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-[#EFECE0] text-[#111111]">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#54524B]">
                            Joined {member.created_at ? new Date(member.created_at).toLocaleDateString() : 'Active'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            disabled={isSelf}
                            value={(member.role || 'USER').toUpperCase()}
                            onChange={(e) => handleRoleChange(member.id, e.target.value)}
                            className={`px-3 py-1 rounded-full text-[11px] font-extrabold border border-[#0B0B0B]/20 outline-none cursor-pointer disabled:opacity-70 ${
                              memberIsAdmin ? 'bg-[#FAD337] text-[#0B0B0B]' : 'bg-[#8DE3EE] text-[#0B0B0B]'
                            }`}
                          >
                            <option value="OWNER">OWNER</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="USER">USER</option>
                            <option value="ACCOUNTANT">ACCOUNTANT</option>
                            <option value="VIEWER">VIEWER</option>
                          </select>

                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => handleRemoveMember(member.id, member.email)}
                              className="p-1.5 rounded-lg text-[#54524B] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Remove User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="bg-white border border-[#E2E0D0] rounded-2xl p-6 space-y-6 text-xs">
            {activeTab === 'general' && (
              <div className="space-y-4">
                <h2 className="text-sm font-bold font-editorial text-[#111111] border-b border-[#E2E0D0] pb-2">
                  General Preferences
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-[#111111] block mb-1.5">Timezone</label>
                    <select
                      value={settings.timezone}
                      onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E2E0D0] rounded-xl bg-white focus:border-[#0B0B0B] outline-none"
                    >
                      <option>Asia/Kolkata (IST)</option>
                      <option>America/New_York (EST)</option>
                      <option>Europe/London (GMT)</option>
                      <option>Asia/Singapore (SGT)</option>
                      <option>UTC</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-[#111111] block mb-1.5">Support / Billing Email</label>
                    <input
                      type="email"
                      value={settings.support_email}
                      onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E2E0D0] rounded-xl focus:border-[#0B0B0B] outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'companies' && (
              <div className="space-y-4">
                <h2 className="text-sm font-bold font-editorial text-[#111111] border-b border-[#E2E0D0] pb-2">
                  Active Organization / Company
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-[#111111] block mb-1.5">Company Name</label>
                    <input
                      type="text"
                      value={org.name}
                      onChange={(e) => setOrg({ ...org, name: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E2E0D0] rounded-xl focus:border-[#0B0B0B] outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#111111] block mb-1.5">Subscription Plan</label>
                    <select
                      value={org.plan || 'Enterprise'}
                      onChange={(e) => setOrg({ ...org, plan: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E2E0D0] rounded-xl bg-white focus:border-[#0B0B0B] outline-none"
                    >
                      <option>One App Free</option>
                      <option>Starter</option>
                      <option>Standard</option>
                      <option>Enterprise</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[#0B0B0B] bg-[#7AE582]/30 border border-[#7AE582] rounded-xl px-3.5 py-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#0B0B0B]" />
                  <span>Tenant ID: <code className="font-mono font-bold">{org.id || 'Sandbox Org'}</code></span>
                </div>
              </div>
            )}

            {activeTab === 'api' && (
              <div className="space-y-4">
                <h2 className="text-sm font-bold font-editorial text-[#111111] border-b border-[#E2E0D0] pb-2">
                  API Keys & Webhooks
                </h2>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl">
                  <div className="min-w-0">
                    <div className="font-bold text-[#111111]">Production API Key</div>
                    <div className="font-mono text-[11px] text-[#54524B] truncate mt-0.5">
                      {settings.production_api_key || 'No key generated yet'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {settings.production_api_key && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(settings.production_api_key);
                          toast.success('Copied API key');
                        }}
                        className="px-3.5 py-1.5 bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-full font-bold text-[#111111] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleGenerateKey}
                      className="px-4 py-1.5 bg-[#0B0B0B] hover:bg-[#222220] text-white rounded-full font-bold cursor-pointer transition-colors"
                    >
                      Generate Key
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-[#E2E0D0] flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white font-bold rounded-full cursor-pointer transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
