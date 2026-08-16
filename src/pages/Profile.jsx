import React from 'react';
import {
  User,
  Mail,
  Shield,
  Clock,
  Smartphone,
  Globe,
  Bell,
  Lock
} from 'lucide-react';

const RECENT_LOGINS = [
  { id: 1, device: 'MacBook Pro 16"', os: 'macOS Sonoma', browser: 'Chrome', ip: '192.168.1.42', location: 'Bengaluru, IN', time: 'Active now' },
  { id: 2, device: 'iPhone 14 Pro', os: 'iOS 17', browser: 'Safari', ip: '117.200.12.5', location: 'Mumbai, IN', time: 'Yesterday, 14:30' },
];

export default function Profile() {
  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px', maxWidth: '1000px', margin: '0 auto' }}>
      
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>My Profile</h1>
          <p>Manage your personal account, security, and preferences</p>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Profile Header */}
          <div className="dash-ledger-card" style={{ padding: '32px', display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--dash-accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 700, color: '#fff', boxShadow: '0 8px 24px rgba(59, 130, 246, 0.4)' }}>
              SA
            </div>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>System Administrator</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--dash-text-muted)', fontSize: '13px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={14} /> admin@aegis.ai</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Shield size={14} /> Super Admin</span>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="dash-ledger-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--dash-text-primary)', marginBottom: '20px' }}>Preferences & Security</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '20px', borderBottom: '1px solid var(--dash-card-border)' }}>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>Two-Factor Authentication</h4>
                  <p style={{ fontSize: '12px', color: 'var(--dash-text-muted)', margin: 0 }}>Add an extra layer of security to your account.</p>
                </div>
                <button className="dash-btn-stripe" style={{ color: 'var(--dash-accent-green)', borderColor: 'rgba(16, 185, 129, 0.3)' }}>Enabled</button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '20px', borderBottom: '1px solid var(--dash-card-border)' }}>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>Password</h4>
                  <p style={{ fontSize: '12px', color: 'var(--dash-text-muted)', margin: 0 }}>Last changed 45 days ago.</p>
                </div>
                <button className="dash-btn-stripe">Change Password</button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>Notification Preferences</h4>
                  <p style={{ fontSize: '12px', color: 'var(--dash-text-muted)', margin: 0 }}>Manage what alerts you receive via email.</p>
                </div>
                <button className="dash-btn-stripe">Manage <Bell size={14} style={{ marginLeft: 6 }} /></button>
              </div>
            </div>
          </div>

          {/* Recent Logins */}
          <div className="dash-ledger-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--dash-text-primary)', marginBottom: '20px' }}>Recent Logins</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {RECENT_LOGINS.map(login => (
                <div key={login.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--dash-card-border)' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dash-text-secondary)' }}>
                    <Smartphone size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>{login.device} • {login.browser}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11.5px', color: 'var(--dash-text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Globe size={12} /> {login.location}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>{login.ip}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: login.time.includes('Active') ? 'var(--dash-accent-green)' : 'var(--dash-text-muted)', fontWeight: login.time.includes('Active') ? 600 : 400 }}>
                    {login.time}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
           <div className="dash-ledger-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--dash-text-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recent Activity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ width: 28, height: 28, borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dash-accent-green)' }}>
                  <Lock size={14} />
                </div>
                <div>
                  <p style={{ fontSize: '13px', color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>Successful Login</p>
                  <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)' }}>Today, 09:42 AM</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ width: 28, height: 28, borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dash-accent-blue)' }}>
                  <User size={14} />
                </div>
                <div>
                  <p style={{ fontSize: '13px', color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>Profile Updated</p>
                  <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)' }}>Yesterday, 14:30 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
