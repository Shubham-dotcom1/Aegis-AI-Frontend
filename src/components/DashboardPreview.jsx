import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Database, FileText, Settings, ShieldCheck, Users, Sliders, Play, Bell, ChevronRight, CornerRightDown, ExternalLink, Sparkles } from 'lucide-react';

const mockInvoices = [
  { vendor: 'Amazon Web Services', category: 'Hosting & Infrastructure', amount: '$14,892.40', status: 'Auto-Matched', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' },
  { vendor: 'DocuSign Inc.', category: 'Software & SaaS Subscriptions', amount: '$2,400.00', status: 'Needs Review', color: 'bg-amber-500/10 text-amber-400 border-amber-500/25' },
  { vendor: 'Slack Technologies', category: 'Communications', amount: '$8,120.00', status: 'Auto-Matched', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' },
  { vendor: 'Deloitte Consulting', category: 'Professional Services', amount: '$45,000.00', status: 'Syncing', color: 'bg-blue-500/10 text-blue-400 border-blue-500/25' },
  { vendor: 'WeWork Global', category: 'Rent & Office Expense', amount: '$6,250.00', status: 'Draft Staged', color: 'bg-purple-500/10 text-purple-400 border-purple-500/25' }
];

export default function DashboardPreview() {
  const [activeTab, setActiveTab] = useState('invoices');
  const [stats, setStats] = useState({
    totalRevenue: '$4,892,104.22',
    automationRate: '99.8%',
    activeClients: 24,
    processedDocs: 12892,
    pendingReviews: 1
  });
  const [invoices, setInvoices] = useState(mockInvoices);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState(null);

  const fetchStats = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/public/dashboard-stats`, {
        headers: {
          'Authorization': 'Bearer mock-token'
        }
      });
      if (response.ok) {
        const resJson = await response.json();
        if (resJson.success && resJson.data) {
          const apiData = resJson.data;
          setStats({
            totalRevenue: apiData.stats.totalRevenue,
            automationRate: apiData.stats.automationRate,
            activeClients: apiData.stats.activeClients,
            processedDocs: apiData.stats.processedDocs,
            pendingReviews: apiData.stats.pendingReviews
          });
          
          if (apiData.recentDocs && apiData.recentDocs.length > 0) {
            const mappedDocs = apiData.recentDocs.map(doc => ({
              vendor: doc.client || 'Unknown Client',
              category: doc.type || 'General Ledger',
              amount: doc.confidence ? `${doc.confidence.toFixed(1)}% AI` : '$1,429.50',
              status: doc.status === 'Verified' ? 'Auto-Matched' : 'Needs Review',
              color: doc.status === 'Verified' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' 
                : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
            }));
            
            // Merge backend documents with fallback mock items
            setInvoices([...mappedDocs, ...mockInvoices.slice(mappedDocs.length)]);
          }
        }
      }
    } catch (err) {
      console.warn('Backend API server is offline or inaccessible. Using high-fidelity mock indicators.');
    }
  };

  const simulateWebhook = async () => {
    setIsSimulating(true);
    setSimulationResult(null);
    try {
      const formData = new FormData();
      formData.append('sender', 'demo-client@aegis.com');
      
      const content = `INVOICE
Invoice Number: INV-2026-905
Date: 2026-08-02
Client: Apex Ventures LLC
Vendor: Google Cloud Platform
Amount: $1,429.50
Category: Hosting & Infrastructure
Details: Monthly hosting usage invoice.`;
      
      const blob = new Blob([content], { type: 'text/plain' });
      formData.append('attachment', blob, 'GoogleCloud_Invoice_July2026.txt');

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/webhooks/incoming-email`, {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer mock-token'
        },
        body: formData
      });

      const resData = await response.json();
      if (response.ok) {
        setSimulationResult({ 
          success: true, 
          message: `AI Classification Success: ${resData.classification.documentType} (Confidence: ${(resData.classification.confidence * 100).toFixed(1)}%)` 
        });
        await fetchStats(); // Refresh table log with the new entry
      } else {
        setSimulationResult({ success: false, message: resData.error || 'Webhook classification failed.' });
      }
    } catch (err) {
      console.error(err);
      setSimulationResult({ success: false, message: 'Could not connect to backend server. Make sure server is running on port 3000.' });
    } finally {
      setIsSimulating(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <section className="py-32 bg-[#FCFCFB] border-b border-gray-100 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header */}
        <div className="max-w-3xl mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-blue-600 block mb-3">System Preview</span>
          <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#111111] tracking-tight leading-tight">
            The platform in action.
          </h2>
          <p className="mt-6 text-gray-500 text-base md:text-lg leading-relaxed">
            Get complete real-time dashboard tracking of cash positions, autonomous pipeline telemetry, and structured validation workflows.
          </p>
        </div>

        {/* Realistic Dark SaaS Dashboard Grid Container */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="bg-[#0F1012] border border-gray-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col lg:flex-row min-h-[680px] text-gray-300"
        >
          
          {/* Sidebar Navigation */}
          <aside className="w-full lg:w-64 bg-[#141518] border-b lg:border-b-0 lg:border-r border-gray-800 p-6 flex flex-col justify-between">
            <div>
              {/* Logo / Title in Dark Mode */}
              <div className="flex items-center gap-2 mb-8">
                <svg className="w-5 h-5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
                <span className="font-bold text-sm tracking-tight text-white">Aegis AI</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase font-bold">OS</span>
              </div>

              {/* Nav links */}
              <nav className="flex flex-col gap-1">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                  { id: 'invoices', label: 'Invoices Ledger', icon: FileText },
                  { id: 'workflows', label: 'AI Workflows', icon: Sliders },
                  { id: 'ledger', label: 'Ledgers & ERPs', icon: Database },
                  { id: 'security', label: 'Compliance & Audit', icon: ShieldCheck }
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
                        isActive 
                          ? 'bg-blue-600 text-white font-bold' 
                          : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-800 flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>API Status: Normal</span>
              </div>
              <Settings className="w-4 h-4 hover:text-white cursor-pointer" />
            </div>
          </aside>

          {/* Main Content Workspace */}
          <main className="flex-grow p-6 md:p-8 flex flex-col gap-6 bg-[#090A0C]">
            
            {/* Top Workspace Bar */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-800 pb-4 gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">Institutional Cash Console</h3>
                <span className="text-[10px] text-gray-500 font-medium">Reconciled to August 2, 2026</span>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={simulateWebhook}
                  disabled={isSimulating}
                  className={`flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-all shadow-md shadow-blue-500/10 ${
                    isSimulating ? 'opacity-65 cursor-not-allowed' : ''
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  <span>{isSimulating ? 'AI Parsing Attachment...' : 'Simulate Email Webhook'}</span>
                </button>
                <div className="flex items-center gap-2 bg-[#141518] px-3 py-1.5 border border-gray-800 rounded-lg text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Stripe Hub</span>
                </div>
              </div>
            </header>

            {/* Alert Message for Webhook Simulator */}
            {simulationResult && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl border text-xs font-medium flex items-center justify-between ${
                  simulationResult.success 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`}
              >
                <span>{simulationResult.message}</span>
                <button onClick={() => setSimulationResult(null)} className="text-gray-400 hover:text-white ml-2">×</button>
              </motion.div>
            )}

            {/* Metrics cards row */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#141518] border border-gray-800 rounded-xl p-5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 block">TOTAL REVENUE (RECONCILED)</span>
                <span className="text-xl md:text-2xl font-bold text-white block mt-1">{stats.totalRevenue}</span>
                <span className="text-[10px] text-emerald-400 mt-2 block font-semibold">+18.2% vs last month</span>
              </div>
              
              <div className="bg-[#141518] border border-gray-800 rounded-xl p-5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 block">AUTOMATION EFFICIENCY</span>
                <span className="text-xl md:text-2xl font-bold text-white block mt-1">{stats.automationRate}</span>
                <span className="text-[10px] text-blue-400 mt-2 block font-semibold">{stats.processedDocs.toLocaleString()} operations processed</span>
              </div>

              <div className="bg-[#141518] border border-gray-800 rounded-xl p-5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 block">PENDING LEDGER REVIEWS</span>
                <span className="text-xl md:text-2xl font-bold text-white block mt-1">{stats.pendingReviews}</span>
                <span className="text-[10px] text-amber-400 mt-2 block font-semibold">Needs account manager check</span>
              </div>
            </section>

            {/* Ledger table and logs grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-grow">
              
              {/* Left Column: Ledger table (col-span 2) */}
              <div className="bg-[#141518] border border-gray-850 rounded-xl p-5 xl:col-span-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Document Ledger Logs</h4>
                    <span onClick={fetchStats} className="text-[10px] text-gray-500 hover:text-white cursor-pointer flex items-center gap-1">Refresh Logs <ChevronRight className="w-3.5 h-3.5" /></span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-gray-800 text-gray-500">
                          <th className="pb-3 font-semibold">Client / Document</th>
                          <th className="pb-3 font-semibold">GL Category</th>
                          <th className="pb-3 font-semibold text-right">Confidence / Amount</th>
                          <th className="pb-3 font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map((inv, idx) => (
                          <tr key={`inv-${idx}`} className="border-b border-gray-800/50 last:border-0 hover:bg-white/[0.02]">
                            <td className="py-3.5 font-bold text-white truncate max-w-[150px]">{inv.vendor}</td>
                            <td className="py-3.5 text-gray-400">{inv.category}</td>
                            <td className="py-3.5 text-right font-mono font-bold text-white">{inv.amount}</td>
                            <td className="py-3.5 text-right">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${inv.color}`}>
                                {inv.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-[11px] text-gray-500 mt-4">
                  <span>Continuous background monitoring active.</span>
                  <span className="flex items-center gap-1 hover:text-white cursor-pointer">QuickBooks API connected <ExternalLink className="w-3 h-3" /></span>
                </div>
              </div>

              {/* Right Column: Automation Logs */}
              <div className="bg-[#141518] border border-gray-800 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Operations Telemetry</h4>
                  
                  <div className="flex items-center justify-center py-4">
                    {/* Ring Chart representation */}
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#2563EB" strokeWidth="3" />
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10B981" strokeWidth="3" strokeDasharray="80 20" strokeDashoffset="0" />
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#D97706" strokeWidth="3" strokeDasharray="5 95" strokeDashoffset="80" />
                      </svg>
                      
                      <div className="absolute text-center">
                        <span className="text-base font-bold text-white block">{stats.automationRate}</span>
                        <span className="text-[8px] text-gray-500 uppercase tracking-widest block">Automated</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[10px] border-b border-gray-800/50 pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Autoresolved Matches</span>
                      </div>
                      <span className="font-bold text-white">80%</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] border-b border-gray-800/50 pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        <span>Auto-draft Staged</span>
                      </div>
                      <span className="font-bold text-white">18.4%</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] border-b border-gray-800/50 pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>Manual Edge Cases</span>
                      </div>
                      <span className="font-bold text-white">1.6%</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-800/80">
                  <div className="text-[10px] text-gray-500 block mb-1">RECENT RUNTIME STATUS</div>
                  <span className="text-xs font-semibold text-emerald-400">Perfect Sync (0 errors detected)</span>
                </div>
              </div>

            </div>

          </main>
        </motion.div>

      </div>
    </section>
  );
}
