import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/apiClient';
import { toast } from 'react-hot-toast';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  FileText,
  Activity,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Download,
  Info
} from 'lucide-react';

/* ─── Mini Sparkline SVG ─── */
function Sparkline({ data, color }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80, h = 28;
  const points = data.map((v, i) =>
    `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`
  ).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="dash-sparkline">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

/* ─── Stat Card ─── */
function StatCard({ icon: Icon, label, value, change, positive, sparkData, color, delay }) {
  return (
    <div className="dash-stat-card dash-animate-in" style={{ animationDelay: `${delay}s` }}>
      <div className="dash-stat-card-top">
        <div className="dash-stat-icon" style={{ background: `${color}15`, color }}>
          <Icon size={18} />
        </div>
        <Sparkline data={sparkData} color={color} />
      </div>
      <div className="dash-stat-value">{value}</div>
      <div className="dash-stat-label">{label}</div>
      <div className={`dash-stat-sub ${positive ? 'positive' : 'negative'}`}>
        {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {change}
      </div>
    </div>
  );
}

/* ─── Activity Item ─── */
function ActivityItem({ type, title, time, desc }) {
  let Icon = Info;
  let color = '#3b82f6';
  
  if (type === 'success') { Icon = CheckCircle2; color = '#10b981'; }
  else if (type === 'warning') { Icon = AlertTriangle; color = '#f59e0b'; }
  else if (type === 'primary') { Icon = Clock; color = '#3b82f6'; }
  else if (type === 'info') { Icon = Zap; color = '#a855f7'; }

  return (
    <div className="dash-activity-item">
      <div className="dash-activity-icon" style={{ background: `${color}15`, color }}>
        <Icon size={14} />
      </div>
      <div className="dash-activity-body">
        <span className="dash-activity-title">{title}</span>
        <span className="dash-activity-desc">{desc}</span>
      </div>
      <span className="dash-activity-time">{time}</span>
    </div>
  );
}

export default function DashboardHome() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const res = await apiClient.get('/analytics');
    if (res.data) setData(res.data);
  };
  const handleGenerateReport = () => {
    const t = toast.loading('Compiling enterprise report...');
    setTimeout(() => {
      toast.success('Report generated and sent to email!', { id: t });
    }, 1500);
  };

  if (!data) return <div style={{ padding: '32px', color: 'var(--dash-text-muted)' }}>Loading Analytics...</div>;

  return (
    <>
      {/* Header */}
      <header className="dash-header">
        <div className="dash-header-left">
          <h1>Dashboard Overview</h1>
          <p>Welcome back — here's your firm snapshot for August 2026</p>
        </div>
        <div className="dash-header-actions">
          <button className="dash-btn-primary" onClick={handleGenerateReport}>
            <Download size={14} /> Generate Report
          </button>
        </div>
      </header>

      {/* Stat Cards */}
      <div className="dash-stats-row dash-stats-4">
        <StatCard
          icon={DollarSign} label="Total Revenue" value={data.totalRevenue}
          change="+18.2% vs last month" positive sparkData={[30,45,38,60,55,72,68,80,76,92]}
          color="#10b981" delay={0.05}
        />
        <StatCard
          icon={Users} label="Active Clients" value={data.activeClients}
          change="+12 new this month" positive sparkData={[240,245,250,252,260,262,268,272,278,284]}
          color="#3b82f6" delay={0.1}
        />
        <StatCard
          icon={FileText} label="Documents Processed" value={data.documentsProcessed}
          change="+2,140 this week" positive sparkData={[8000,8500,9200,9800,10400,11000,11500,12000,12400,12892]}
          color="#a855f7" delay={0.15}
        />
        <StatCard
          icon={Activity} label="Automation Rate" value={data.automationRate}
          change="+0.3% improvement" positive sparkData={[97,97.5,98,98.2,98.5,98.8,99,99.2,99.5,99.8]}
          color="#06d6c2" delay={0.2}
        />
      </div>

      {/* Main Content Area */}
      <div className="dash-content-grid" style={{ gridTemplateColumns: '1fr' }}>
        
        {/* Recent Activity (Full Width) */}
        <div className="dash-ledger-card dash-content-animate" style={{ animationDelay: '0.3s' }}>
          <div className="dash-ledger-header">
            <h2>RECENT ACTIVITY</h2>
            <button className="dash-ledger-refresh" id="view-all-activity">
              View All <ArrowUpRight size={12} />
            </button>
          </div>
          <div className="dash-activity-list" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {data.recentActivity && data.recentActivity.map((act, i) => (
              <ActivityItem
                key={i}
                type={act.type}
                title={act.title}
                desc={act.desc}
                time={act.time}
              />
            ))}
          </div>
        </div>

      </div>
    </>
  );
}
