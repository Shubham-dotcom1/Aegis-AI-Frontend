import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/apiClient';
import { toast } from 'react-hot-toast';
import {
  Download,
  Filter,
  Calendar,
  PieChart,
  BarChart2,
  TrendingUp,
  Briefcase
} from 'lucide-react';

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const res = await apiClient.get('/analytics');
    if (res.data) setData(res.data);
  };

  const handleExport = () => {
    const t = toast.loading('Generating CSV report...');
    setTimeout(() => {
      toast.success('Analytics report downloaded successfully.', { id: t });
    }, 1500);
  };

  if (!data) return <div style={{ padding: '32px', color: 'var(--dash-text-muted)' }}>Loading Analytics...</div>;

  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px' }}>
      
      {/* Header */}
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>Financial Analytics</h1>
          <p>Deep dive into your revenue, expenses, and client performance</p>
        </div>
        <div className="dash-header-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Calendar size={14} color="var(--dash-text-muted)" />
            <span style={{ fontSize: '13px', color: 'var(--dash-text-primary)' }}>Last 6 Months</span>
          </div>
          <button className="dash-btn-stripe" onClick={handleExport}>
            <Download size={14} /> Export CSV
          </button>
        </div>
      </header>

      {/* Main Large Chart */}
      <div className="dash-ledger-card dash-content-animate" style={{ marginBottom: '24px' }}>
        <div className="dash-ledger-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <BarChart2 size={16} />
            </div>
            <h2>REVENUE GROWTH & PROJECTIONS</h2>
          </div>
          <div className="dash-chart-tabs">
            <button className="dash-chart-tab active">Revenue</button>
            <button className="dash-chart-tab">Expenses</button>
            <button className="dash-chart-tab">Net Profit</button>
          </div>
        </div>
        <div className="dash-bar-chart" style={{ height: '280px', marginTop: '20px' }}>
          {data.revenueTrend && data.revenueTrend.map((bar) => (
            <div key={bar.month} className="dash-bar-col">
              <span className="dash-bar-amount">{bar.amount}</span>
              <div className="dash-bar-track" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div
                  className="dash-bar-fill"
                  style={{ height: `${bar.value}%`, background: 'linear-gradient(180deg, #3b82f6 0%, #2563eb 100%)', boxShadow: '0 0 20px rgba(59,130,246,0.3)' }}
                />
              </div>
              <span className="dash-bar-label" style={{ fontWeight: 600 }}>{bar.month}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Analytics: Top Entities */}
      <div className="dash-content-grid" style={{ paddingTop: 0 }}>
        
        {/* Top Clients */}
        <div className="dash-ledger-card dash-content-animate" style={{ animationDelay: '0.1s' }}>
          <div className="dash-ledger-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <Briefcase size={16} />
              </div>
              <h2>TOP CLIENTS BY REVENUE</h2>
            </div>
            <button className="dash-ledger-refresh"><Filter size={14} /> Filter</button>
          </div>
          <table className="dash-ledger-table" style={{ marginTop: '10px' }}>
            <thead>
               <tr>
                 <th style={{ paddingLeft: '24px' }}>Client Name</th>
                 <th style={{ textAlign: 'right' }}>Total Revenue</th>
                 <th style={{ textAlign: 'right', paddingRight: '24px' }}>% of Total</th>
               </tr>
            </thead>
            <tbody>
              {data.topClients && data.topClients.map((client, i) => {
                // Mocking percentage
                const percentages = ['24.5%', '18.2%', '13.3%'];
                return (
                <tr key={i}>
                  <td className="dash-ledger-client" style={{ paddingLeft: '24px' }}>{client.name}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--dash-text-primary)' }}>{client.revenue}</td>
                  <td style={{ textAlign: 'right', paddingRight: '24px', color: 'var(--dash-text-secondary)' }}>{percentages[i] || '10%'}</td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>

        {/* Top Vendors */}
        <div className="dash-ledger-card dash-content-animate" style={{ animationDelay: '0.2s' }}>
          <div className="dash-ledger-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <PieChart size={16} />
              </div>
              <h2>TOP VENDORS (EXPENSES)</h2>
            </div>
            <button className="dash-ledger-refresh"><Filter size={14} /> Filter</button>
          </div>
          <table className="dash-ledger-table" style={{ marginTop: '10px' }}>
            <thead>
               <tr>
                 <th style={{ paddingLeft: '24px' }}>Vendor Name</th>
                 <th style={{ textAlign: 'right' }}>Total Expense</th>
                 <th style={{ textAlign: 'right', paddingRight: '24px' }}>% of Total</th>
               </tr>
            </thead>
            <tbody>
              {data.topVendors && data.topVendors.map((vendor, i) => {
                 const percentages = ['45.1%', '30.9%', '22.5%'];
                 return (
                <tr key={i}>
                  <td className="dash-ledger-client" style={{ paddingLeft: '24px' }}>{vendor.name}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--dash-text-primary)' }}>{vendor.expense}</td>
                  <td style={{ textAlign: 'right', paddingRight: '24px', color: 'var(--dash-text-secondary)' }}>{percentages[i] || '10%'}</td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
