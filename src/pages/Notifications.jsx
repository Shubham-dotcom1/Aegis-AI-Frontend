import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/apiClient';
import {
  Bell,
  Search,
  Filter,
  CheckCircle2,
  Archive,
  Trash2,
  AlertTriangle,
  FileText,
  ShieldAlert,
  Clock,
  MoreHorizontal
} from 'lucide-react';

const ICON_MAP = {
  alert: <ShieldAlert size={16} color="var(--dash-accent-orange)" />,
  error: <AlertTriangle size={16} color="#ef4444" />,
  success: <CheckCircle2 size={16} color="var(--dash-accent-green)" />,
  info: <FileText size={16} color="var(--dash-accent-blue)" />
};

export default function Notifications() {
  const [search, setSearch] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    const res = await apiClient.get('/notifications');
    if (res.data) setNotifications(res.data);
    setLoading(false);
  };
  
  // Group notifications
  const grouped = notifications.reduce((acc, curr) => {
    const grp = curr.group || 'Today';
    if (!acc[grp]) acc[grp] = [];
    acc[grp].push(curr);
    return acc;
  }, {});

  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px', maxWidth: '1000px', margin: '0 auto' }}>
      
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>Notification Center</h1>
          <p>System alerts, approvals, and compliance reminders</p>
        </div>
        <div className="dash-header-actions">
           <button className="dash-btn-stripe" style={{ padding: '8px 12px' }}>
              <CheckCircle2 size={14} /> Mark all as read
           </button>
        </div>
      </header>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', 
          background: 'var(--dash-card-bg)', border: '1px solid var(--dash-card-border)',
          padding: '10px 14px', borderRadius: '8px', flex: 1
        }}>
          <Search size={16} color="var(--dash-text-muted)" />
          <input 
            type="text" 
            placeholder="Search alerts, clients, or invoice numbers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: 'var(--dash-text-primary)', outline: 'none', width: '100%', fontSize: '13px' }}
          />
        </div>
        <button className="dash-btn-stripe"><Filter size={14} /> Filter</button>
        <button className="dash-btn-stripe"><Archive size={14} /> Archive</button>
      </div>

      {/* Notification List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {notifications.length === 0 && !loading && (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--dash-text-muted)' }}>
            No notifications available. You're all caught up!
          </div>
        )}
        {Object.entries(grouped).map(([groupName, items]) => (
          <div key={groupName}>
            <h3 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--dash-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px' }}>
              {groupName}
            </h3>
            <div className="dash-ledger-card" style={{ padding: 0 }}>
              {items.map((notif, idx) => (
                <div 
                  key={notif.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px',
                    padding: '16px 20px',
                    background: notif.isRead ? 'transparent' : 'rgba(255,255,255,0.02)',
                    borderBottom: idx === items.length - 1 ? 'none' : '1px solid var(--dash-card-border)',
                    borderLeft: notif.isRead ? '3px solid transparent' : '3px solid var(--dash-accent-blue)',
                    transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                  onMouseOut={(e) => e.currentTarget.style.background = notif.isRead ? 'transparent' : 'rgba(255,255,255,0.02)'}
                >
                  <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {ICON_MAP[notif.type]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: notif.isRead ? 500 : 700, color: 'var(--dash-text-primary)', margin: 0 }}>
                        {notif.title}
                      </h4>
                      <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={10} /> {notif.time}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--dash-text-secondary)', margin: 0, lineHeight: '1.5' }}>
                      {notif.desc}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.6 }}>
                    <button style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer', padding: '4px' }} title="Archive">
                      <Archive size={16} />
                    </button>
                    <button style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer', padding: '4px' }} title="Delete">
                      <Trash2 size={16} />
                    </button>
                    <button style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer', padding: '4px' }}>
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
