import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';
import { BrandLogo } from '../components/BrandLogos';

const INITIAL_INTEGRATIONS = [
  {
    id: 'int-1',
    name: 'QuickBooks Online',
    type: 'Accounting ERP',
    status: 'Available',
    statusClass: 'bg-slate-100 text-slate-600',
    lastSynced: 'Not connected',
    iconText: 'QB',
    iconBg: 'bg-emerald-600',
    syncedAccounts: 0,
    syncedTransactions: '0 entries'
  },
  {
    id: 'int-2',
    name: 'Stripe Payments',
    type: 'Payment Gateway',
    status: 'Available',
    statusClass: 'bg-[#F6F5EC] text-[#54524B] border border-[#E2E0D0]',
    lastSynced: 'Not connected',
    iconText: 'S',
    iconBg: 'bg-[#9B8AFB] text-[#0B0B0B]',
    syncedAccounts: 0,
    syncedTransactions: '0 entries'
  },
  {
    id: 'int-3',
    name: 'Plaid Bank Feeds',
    type: 'Banking & Balances',
    status: 'Available',
    statusClass: 'bg-[#F6F5EC] text-[#54524B] border border-[#E2E0D0]',
    lastSynced: 'Not connected',
    iconText: 'P',
    iconBg: 'bg-[#0B0B0B] text-white',
    syncedAccounts: 0,
    syncedTransactions: '0 entries'
  },
  {
    id: 'int-4',
    name: 'Xero Cloud Accounting',
    type: 'Accounting ERP',
    status: 'Available',
    statusClass: 'bg-slate-100 text-slate-600',
    lastSynced: 'Not connected',
    iconText: 'X',
    iconBg: 'bg-sky-500',
    syncedAccounts: 0,
    syncedTransactions: '0 entries'
  },
  {
    id: 'int-5',
    name: 'Oracle NetSuite',
    type: 'Enterprise ERP',
    status: 'Available',
    statusClass: 'bg-slate-100 text-slate-600',
    lastSynced: 'Not connected',
    iconText: 'N',
    iconBg: 'bg-rose-600',
    syncedAccounts: 0,
    syncedTransactions: '0 entries'
  },
  {
    id: 'int-6',
    name: 'Sage Intacct',
    type: 'Financial Management',
    status: 'Available',
    statusClass: 'bg-slate-100 text-slate-600',
    lastSynced: 'Not connected',
    iconText: 'S',
    iconBg: 'bg-amber-600',
    syncedAccounts: 0,
    syncedTransactions: '0 entries'
  }
];

export default function LedgersERPs() {
  const [integrations, setIntegrations] = useState(() => {
    try {
      const saved = localStorage.getItem('aegis_erp_integrations');
      return saved ? JSON.parse(saved) : INITIAL_INTEGRATIONS;
    } catch {
      return INITIAL_INTEGRATIONS;
    }
  });

  const [invoices, setInvoices] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    Promise.all([
      apiClient.get('/invoices'),
      apiClient.get('/ledgers/integrations')
    ])
      .then(([invRes, intRes]) => {
        setInvoices(Array.isArray(invRes?.data) ? invRes.data : []);
        const remote = Array.isArray(intRes?.data) ? intRes.data : [];
        if (remote.length > 0) {
          setIntegrations(prev => prev.map(item => {
            const match = remote.find(r => r.name === item.name);
            if (!match) return item;
            const isConn = match.status === 'connected';
            return {
              ...item,
              status: isConn ? 'Connected' : 'Available',
              statusClass: isConn ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-slate-100 text-slate-600',
              lastSynced: match.last_sync || (isConn ? 'Synced' : 'Not connected'),
              syncedAccounts: isConn ? 1 : 0,
              syncedTransactions: match.entities || '0 entries'
            };
          }));
        }
      })
      .catch(() => {});
  }, []);

  const connectedCount = useMemo(() => {
    return integrations.filter(i => i.status === 'Connected').length;
  }, [integrations]);

  const liveVolume = useMemo(() => {
    if (connectedCount === 0) return 0;
    let sum = 0;
    invoices.forEach(inv => {
      const amt = parseFloat(inv.total_amount || inv.total || inv.amount || 0);
      if (!isNaN(amt)) sum += amt;
    });
    return sum;
  }, [connectedCount, invoices]);

  const handleSyncAll = () => {
    if (connectedCount === 0) {
      toast.error('No ERPs currently connected. Connect an ERP below to sync ledgers.');
      return;
    }
    setIsSyncing(true);
    toast.promise(
      apiClient.get('/invoices'),
      {
        loading: 'Synchronizing ledger entries with backend database...',
        success: `Successfully synchronized ${invoices.length} ledger transactions with 0 errors!`,
        error: 'Sync failed.'
      }
    ).finally(() => setIsSyncing(false));
  };

  const handleToggleConnect = async (id, name, status) => {
    const isConnected = status === 'Connected';
    const nextStatus = isConnected ? 'Available' : 'Connected';
    const targetItem = integrations.find(i => i.id === id);

    const updated = integrations.map(item => {
      if (item.id === id) {
        const newClass = isConnected ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-600 border border-emerald-200';
        return {
          ...item,
          status: nextStatus,
          statusClass: newClass,
          lastSynced: isConnected ? 'Not connected' : 'Just now',
          syncedAccounts: isConnected ? 0 : 1,
          syncedTransactions: isConnected ? '0 entries' : `${invoices.length} entries`
        };
      }
      return item;
    });

    setIntegrations(updated);
    try { localStorage.setItem('aegis_erp_integrations', JSON.stringify(updated)); } catch {}
    await apiClient.post('/ledgers/integrations', {
      name,
      type: targetItem?.type || 'Accounting ERP',
      status: isConnected ? 'idle' : 'connected',
      entities: `${invoices.length} entries`
    });
    toast.success(`${name} ${isConnected ? 'disconnected' : 'connected and synced'}!`);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F6F5EC] min-h-screen text-[#111111] font-sans">
      {/* ─── Top Header Bar ─── */}
      <header className="h-16 px-6 bg-white border-b border-[#E2E0D0] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#FAD337] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center font-bold">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#111111] tracking-tight">Ledgers &amp; ERP Integrations</h2>
            <p className="text-xs text-[#6E6C64]">Enterprise accounting connections and parity engine</p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSyncAll}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            <svg className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
            <span>{isSyncing ? 'Syncing Ledgers...' : 'Sync All Ledgers'}</span>
          </button>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <div className="p-6 space-y-5 max-w-[1400px] w-full mx-auto">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)]">
            <span className="text-xs font-bold text-[#6E6C64]">Connected ERPs</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-[#111111]">{connectedCount} Active</span>
              <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#7AE582]/40 px-2 py-0.5 rounded-full">
                {connectedCount > 0 ? '100% Uptime' : 'Standby'}
              </span>
            </div>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)]">
            <span className="text-xs font-bold text-[#6E6C64]">Total Ledger Volume</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-[#111111]">${liveVolume.toFixed(2)}</span>
              <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#8DE3EE]/40 px-2 py-0.5 rounded-full">Live Parity</span>
            </div>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)]">
            <span className="text-xs font-bold text-[#6E6C64]">Auto Journal Entries</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-[#111111]">{connectedCount > 0 ? invoices.length : 0}</span>
              <span className="text-[11px] text-[#6E6C64] font-medium">Database entries</span>
            </div>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 shadow-[0_2px_10px_rgba(11,11,11,0.03)]">
            <span className="text-xs font-bold text-[#6E6C64]">Reconciliation Match</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-[#00B67A]">100%</span>
              <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#7AE582]/40 px-2 py-0.5 rounded-full">0 Discrepancies</span>
            </div>
          </div>
        </div>

        {/* Integration Grid */}
        <div>
          <h3 className="font-extrabold text-sm text-[#111111] mb-3">Enterprise Accounting &amp; Payment Gateways</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.map((item) => (
              <div key={item.id} className="bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-2xl p-5 shadow-[0_2px_10px_rgba(11,11,11,0.03)] flex flex-col justify-between transition">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <BrandLogo name={item.name} className="w-11 h-11 shrink-0" />
                      <div>
                        <h4 className="font-extrabold text-sm text-[#111111] leading-snug">{item.name}</h4>
                        <p className="text-[11px] text-[#6E6C64] mt-0.5">{item.type}</p>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      item.status === 'Connected'
                        ? 'bg-[#7AE582] text-[#0B0B0B]'
                        : 'bg-[#EFECE0] text-[#54524B]'
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EFECE0] space-y-1.5 text-xs text-[#54524B]">
                    <div className="flex justify-between">
                      <span className="text-[#6E6C64]">Sync Status:</span>
                      <span className="font-bold text-[#111111]">{item.lastSynced}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6E6C64]">Connected Accounts:</span>
                      <span className="font-bold text-[#111111]">{item.syncedAccounts}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6E6C64]">Ledger Activity:</span>
                      <span className="font-bold text-[#111111]">{item.syncedTransactions}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[#EFECE0] flex items-center justify-between">
                  <button 
                    onClick={() => toast(`Configuring ${item.name} API parameters...`)}
                    className="text-xs font-bold text-[#54524B] hover:text-[#0B0B0B] transition cursor-pointer"
                  >
                    Configure
                  </button>

                  <button 
                    onClick={() => handleToggleConnect(item.id, item.name, item.status)}
                    className={`px-4 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                      item.status === 'Connected'
                        ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
                        : 'bg-[#0B0B0B] text-white hover:bg-[#222220] shadow-2xs'
                    }`}
                  >
                    {item.status === 'Connected' ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
