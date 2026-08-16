import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Building2,
  Brain,
  Mail,
  Webhook,
  Palette,
  Key,
  HardDrive,
  AlertTriangle,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';

const TABS = [
  { id: 'general', label: 'General', icon: SettingsIcon },
  { id: 'org', label: 'Organization', icon: Building2 },
  { id: 'ai', label: 'AI Configuration', icon: Brain },
  { id: 'email', label: 'Email Integration', icon: Mail },
  { id: 'webhooks', label: 'Webhooks', icon: Webhook },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'api', label: 'API Keys', icon: Key },
  { id: 'storage', label: 'Storage', icon: HardDrive },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle, danger: true },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>Settings</h1>
          <p>Manage system preferences, API keys, and configurations</p>
        </div>
        <div className="dash-header-actions">
           <button className="dash-btn-webhook">
              <Save size={14} /> Save Changes
           </button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '32px', flex: 1 }}>
        
        {/* Left Nav */}
        <div style={{ width: '240px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                background: activeTab === tab.id ? 'var(--dash-accent-blue)' : 'transparent',
                color: activeTab === tab.id ? '#fff' : tab.danger ? '#ef4444' : 'var(--dash-text-secondary)',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'all 0.2s',
                textAlign: 'left'
              }}
              onMouseOver={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  e.currentTarget.style.color = tab.danger ? '#ef4444' : 'var(--dash-text-primary)';
                }
              }}
              onMouseOut={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = tab.danger ? '#ef4444' : 'var(--dash-text-secondary)';
                }
              }}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="dash-ledger-card" style={{ flex: 1, padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {activeTab === 'general' && (
            <>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--dash-text-primary)', marginBottom: '8px' }}>General Settings</h2>
                <p style={{ fontSize: '13px', color: 'var(--dash-text-muted)' }}>Update your basic platform configuration.</p>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '600px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--dash-text-secondary)' }}>Platform Name</label>
                  <input type="text" defaultValue="Aegis AI OS" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--dash-card-border)', padding: '10px 14px', borderRadius: '8px', color: 'var(--dash-text-primary)', fontSize: '14px', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--dash-text-secondary)' }}>Support Email</label>
                  <input type="email" defaultValue="support@aegis.ai" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--dash-card-border)', padding: '10px 14px', borderRadius: '8px', color: 'var(--dash-text-primary)', fontSize: '14px', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--dash-text-secondary)' }}>Timezone</label>
                  <select style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--dash-card-border)', padding: '10px 14px', borderRadius: '8px', color: 'var(--dash-text-primary)', fontSize: '14px', outline: 'none' }}>
                    <option>Asia/Kolkata (IST)</option>
                    <option>America/New_York (EST)</option>
                    <option>Europe/London (GMT)</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {activeTab === 'api' && (
            <>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--dash-text-primary)', marginBottom: '8px' }}>API Keys</h2>
                <p style={{ fontSize: '13px', color: 'var(--dash-text-muted)' }}>Manage your secret keys for external integrations.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ border: '1px solid var(--dash-card-border)', borderRadius: '12px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>Production API Key</h3>
                    <p style={{ fontSize: '12px', color: 'var(--dash-text-muted)', margin: 0 }}>Created on Aug 1, 2026</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--dash-card-border)', padding: '8px 12px', borderRadius: '8px', color: 'var(--dash-text-secondary)', fontFamily: 'monospace', fontSize: '13px', width: '240px', letterSpacing: '0.1em' }}>
                      {showKey ? 'sk_live_9x8f7a6b5c4d3e2f1...' : '••••••••••••••••••••••••'}
                    </div>
                    <button onClick={() => setShowKey(!showKey)} style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer' }}>
                      {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button className="dash-btn-stripe">Revoke</button>
                  </div>
                </div>
                <button className="dash-btn-webhook" style={{ alignSelf: 'flex-start' }}>Generate New Key</button>
              </div>
            </>
          )}

          {activeTab === 'webhooks' && (
            <>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--dash-text-primary)', marginBottom: '8px' }}>Webhook Endpoints</h2>
                <p style={{ fontSize: '13px', color: 'var(--dash-text-muted)' }}>Configure endpoints to receive automated event payloads from Aegis AI.</p>
              </div>
              <div style={{ border: '1px solid var(--dash-card-border)', borderRadius: '12px', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--dash-accent-green)' }} />
                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dash-text-primary)' }}>https://api.erp-system.com/webhook/invoice</span>
                  </div>
                  <span className="status-badge auto-matched">ACTIVE</span>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--dash-text-muted)' }}>Fires on: `invoice.extracted`, `invoice.verified`</p>
              </div>
              <button className="dash-btn-stripe" style={{ alignSelf: 'flex-start' }}>Add Endpoint</button>
            </>
          )}

          {activeTab === 'danger' && (
            <>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#ef4444', marginBottom: '8px' }}>Danger Zone</h2>
                <p style={{ fontSize: '13px', color: 'var(--dash-text-muted)' }}>Irreversible actions and destructive operations.</p>
              </div>
              <div style={{ border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', padding: '24px', background: 'rgba(239, 68, 68, 0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>Delete Organization</h3>
                  <p style={{ fontSize: '12px', color: 'var(--dash-text-muted)', margin: 0 }}>Permanently delete all data, invoices, and client records. This cannot be undone.</p>
                </div>
                <button style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>
                  Delete Organization
                </button>
              </div>
            </>
          )}

          {/* Placeholders for other tabs */}
          {['org', 'ai', 'email', 'appearance', 'storage'].includes(activeTab) && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--dash-text-muted)' }}>
              <SettingsIcon size={32} style={{ marginBottom: '16px', opacity: 0.5 }} />
              <p>Configuration options for {TABS.find(t => t.id === activeTab).label} are currently being implemented.</p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
