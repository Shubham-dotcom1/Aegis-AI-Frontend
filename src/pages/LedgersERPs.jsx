import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import Modal from '../components/Modal';
import { apiClient } from '../services/apiClient';
import {
  Link2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Database,
  Cloud,
  Layers,
} from 'lucide-react';

const LEDGER_ENTRIES = [];

const TYPE_COLORS = {
  Asset: '#10b981',
  Liability: '#f59e0b',
  Revenue: '#3b82f6',
  Expense: '#a855f7',
};

export default function LedgersERPs() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [integrationName, setIntegrationName] = useState('QuickBooks');
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    setLoading(true);
    const res = await apiClient.get('/ledgers/integrations');
    if (res.data) setIntegrations(res.data);
    setLoading(false);
  };

  const handleAddIntegration = async () => {
    const t = toast.loading(`Connecting to ${integrationName} via OAuth...`);
    
    // Simulate OAuth delay, then add integration
    setTimeout(async () => {
      let iconStr = '📗';
      let typeStr = 'Accounting ERP';
      if (integrationName === 'Stripe') { iconStr = '💳'; typeStr = 'Payment Gateway'; }
      if (integrationName === 'Plaid') { iconStr = '🏦'; typeStr = 'Bank Feed'; }
      if (integrationName === 'NetSuite') { iconStr = '📕'; typeStr = 'Enterprise ERP'; }
      if (integrationName === 'Xero') { iconStr = '📘'; typeStr = 'Accounting ERP'; }
      
      const payload = {
        name: integrationName,
        type: typeStr,
        icon: iconStr
      };

      const res = await apiClient.post('/ledgers/integrations', payload);
      
      if (res.error) {
        toast.error(`Failed to connect: ${res.error}`, { id: t });
      } else {
        toast.success(`${integrationName} connected successfully! Syncing initial ledger data...`, { id: t, duration: 4000 });
        setIsModalOpen(false);
        fetchIntegrations();
      }
    }, 1500);
  };

  return (
    <>
      <header className="dash-header">
        <div className="dash-header-left">
          <h1>Ledgers & ERPs</h1>
          <p>Connected integrations and general ledger chart of accounts</p>
        </div>
        <div className="dash-header-actions">
          <button className="dash-btn-webhook" onClick={() => setIsModalOpen(true)}>
            <Link2 size={14} /> Add Integration
          </button>
        </div>
      </header>

      {/* Stats */}
      <div className="dash-stats-row dash-stats-4">
        <div className="dash-stat-card dash-animate-in" style={{ animationDelay: '0.05s' }}>
          <div className="dash-stat-icon-sm"><Database size={16} /></div>
          <div className="dash-stat-label">CONNECTED SYSTEMS</div>
          <div className="dash-stat-value">6</div>
          <div className="dash-stat-sub positive">All syncing</div>
        </div>
        <div className="dash-stat-card dash-animate-in" style={{ animationDelay: '0.1s' }}>
          <div className="dash-stat-icon-sm"><Layers size={16} /></div>
          <div className="dash-stat-label">GL ACCOUNTS</div>
          <div className="dash-stat-value">248</div>
          <div className="dash-stat-sub">Across all ERPs</div>
        </div>
        <div className="dash-stat-card dash-animate-in" style={{ animationDelay: '0.15s' }}>
          <div className="dash-stat-icon-sm"><RefreshCw size={16} /></div>
          <div className="dash-stat-label">SYNC FREQUENCY</div>
          <div className="dash-stat-value">Real-time</div>
          <div className="dash-stat-sub positive">Webhook-driven</div>
        </div>
        <div className="dash-stat-card dash-animate-in" style={{ animationDelay: '0.2s' }}>
          <div className="dash-stat-icon-sm"><Cloud size={16} /></div>
          <div className="dash-stat-label">DATA TRANSFERRED</div>
          <div className="dash-stat-value">14.2 GB</div>
          <div className="dash-stat-sub">This month</div>
        </div>
      </div>

      <div className="dash-content-grid dash-grid-2-1">
        {/* Connected Integrations */}
        <div className="dash-ledger-card dash-content-animate">
          <div className="dash-ledger-header">
            <h2>CONNECTED INTEGRATIONS</h2>
            <button className="dash-ledger-refresh"><RefreshCw size={13} /> Sync All</button>
          </div>
          <div className="dash-integration-grid">
            {integrations.length === 0 && !loading && (
              <div style={{ padding: '24px', color: 'var(--dash-text-muted)', fontSize: '14px', gridColumn: '1 / -1', textAlign: 'center' }}>
                No integrations connected. Click "Add Integration" to get started.
              </div>
            )}
            {integrations.map((item) => (
              <div key={item.id || item.name} className="dash-integration-item">
                <div className="dash-integration-top">
                  <span className="dash-integration-icon">{item.icon}</span>
                  <div className="dash-integration-info">
                    <span className="dash-integration-name">{item.name}</span>
                    <span className="dash-integration-type">{item.type}</span>
                  </div>
                  <span className={`status-badge ${item.status === 'connected' ? 'auto-matched' : 'syncing'}`}>
                    {item.status === 'connected' ? <><CheckCircle2 size={11} style={{ marginRight: 4 }} />Connected</> : <><AlertTriangle size={11} style={{ marginRight: 4 }} />Idle</>}
                  </span>
                </div>
                <div className="dash-integration-meta">
                  <span>Last sync: {item.last_sync || item.lastSync}</span>
                  <span>{item.entities}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart of Accounts */}
        <div className="dash-ledger-card dash-content-animate" style={{ animationDelay: '0.3s' }}>
          <div className="dash-ledger-header">
            <h2>GL CHART OF ACCOUNTS</h2>
            <button className="dash-ledger-refresh">View All <ArrowUpRight size={12} /></button>
          </div>
          <div className="dash-gl-list">
            {LEDGER_ENTRIES.map((entry) => (
              <div key={entry.code} className="dash-gl-item">
                <div className="dash-gl-item-left">
                  <span className="dash-gl-dot" style={{ background: TYPE_COLORS[entry.type] }} />
                  <div>
                    <span className="dash-gl-code">{entry.code}</span>
                    <span className="dash-gl-name">{entry.name}</span>
                  </div>
                </div>
                <div className="dash-gl-item-right">
                  <span className="dash-gl-balance">{entry.balance}</span>
                  <span className="dash-gl-entries">{entry.entries} entries</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Integration">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--dash-text-secondary)', marginBottom: '8px' }}>Select Platform</label>
            <select 
              value={integrationName}
              onChange={(e) => setIntegrationName(e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '8px', color: '#fff', outline: 'none', appearance: 'none' }} 
            >
              <option value="QuickBooks">QuickBooks Online</option>
              <option value="Xero">Xero</option>
              <option value="NetSuite">Oracle NetSuite</option>
              <option value="Stripe">Stripe</option>
              <option value="Plaid">Plaid</option>
            </select>
          </div>
          <button 
            onClick={handleAddIntegration}
            style={{ marginTop: '8px', width: '100%', background: 'var(--dash-accent-purple)', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
          >
            Connect & Authenticate
          </button>
        </div>
      </Modal>
    </>
  );
}
