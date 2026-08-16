import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Mail,
  Paperclip,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ShieldCheck,
  ChevronRight,
  Reply,
  Forward,
  MoreVertical,
  Activity,
  Bot
} from 'lucide-react';

import { apiClient } from '../services/apiClient';

export default function EmailInbox() {
  const [search, setSearch] = useState('');
  const [emails, setEmails] = useState([]);
  const [selectedMail, setSelectedMail] = useState(null);
  const [loading, setLoading] = useState(true);

  const getAttachments = (mail) => {
    if (!mail || !mail.attachments) return [];
    if (typeof mail.attachments === 'string') {
      try {
        return JSON.parse(mail.attachments);
      } catch (e) {
        return [];
      }
    }
    if (Array.isArray(mail.attachments)) return mail.attachments;
    return [];
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const fetchEmails = async () => {
    setLoading(true);
    const res = await apiClient.get('/inbox');
    if (res.data) {
      setEmails(res.data);
      if (res.data.length > 0) setSelectedMail(res.data[0]);
    }
    setLoading(false);
  };

  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>Enterprise Inbox</h1>
          <p>AI-powered ingestion, attachment classification, and webhook routing</p>
        </div>
        <div className="dash-header-actions">
           <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', color: 'var(--dash-accent-green)' }}>
              <Activity size={14} /> Webhook Status: Active
           </div>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '24px', flex: 1, minHeight: 0 }}>
        
        {/* Left: Email List */}
        <div className="dash-ledger-card" style={{ width: '380px', display: 'flex', flexDirection: 'column', padding: 0 }}>
          {/* Toolbar */}
          <div style={{ padding: '20px', borderBottom: '1px solid var(--dash-card-border)', display: 'flex', gap: '12px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px', 
              background: 'var(--dash-bg)', border: '1px solid var(--dash-card-border)',
              padding: '8px 12px', borderRadius: '8px', flex: 1
            }}>
              <Search size={16} color="var(--dash-text-muted)" />
              <input 
                type="text" 
                placeholder="Search emails..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--dash-text-primary)', outline: 'none', width: '100%', fontSize: '13px' }}
              />
            </div>
            <button className="dash-btn-stripe" style={{ padding: '8px 10px' }}>
              <Filter size={14} />
            </button>
          </div>

          {/* List */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {emails.length === 0 && !loading && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--dash-text-muted)', fontSize: '13px' }}>
                No emails found in inbox.
              </div>
            )}
            {emails.map(mail => (
              <div 
                key={mail.id} 
                onClick={() => setSelectedMail(mail)}
                style={{ 
                  padding: '16px 20px', 
                  borderBottom: '1px solid var(--dash-card-border)',
                  borderLeft: selectedMail?.id === mail.id ? '3px solid var(--dash-accent-blue)' : mail.is_read ? '3px solid transparent' : '3px solid var(--dash-accent-green)',
                  background: selectedMail?.id === mail.id ? 'rgba(255,255,255,0.03)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '13px', fontWeight: mail.is_read ? 500 : 700, color: 'var(--dash-text-primary)' }}>{mail.sender || mail.sender_name || 'Unknown'}</span>
                  <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)' }}>{mail.date || 'Just now'}</span>
                </div>
                <div style={{ fontSize: '12px', fontWeight: mail.is_read ? 400 : 600, color: 'var(--dash-text-secondary)', marginBottom: '8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {mail.subject || 'No Subject'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--dash-text-muted)' }}>
                    <Paperclip size={12} /> {getAttachments(mail).length} attachments
                  </div>
                  <span className={`status-badge ${mail.ai_status === 'processed' ? 'auto-matched' : 'needs-review'}`} style={{ fontSize: '9px', padding: '2px 6px' }}>
                    {(mail.ai_status || 'review').toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Mail Viewer */}
        <div className="dash-ledger-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}>
          
          {!selectedMail ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dash-text-muted)' }}>
              Select an email to view details
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={{ padding: '24px', borderBottom: '1px solid var(--dash-card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--dash-text-primary)', margin: '0 0 16px' }}>{selectedMail.subject || 'No Subject'}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dash-text-secondary)', fontSize: '16px', fontWeight: 600 }}>
                  {(selectedMail.sender || selectedMail.sender_name || '?').charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dash-text-primary)' }}>{selectedMail.sender || selectedMail.sender_name || 'Unknown Sender'}</div>
                  <div style={{ fontSize: '12px', color: 'var(--dash-text-muted)' }}>{selectedMail.sender_email || selectedMail.email} • {selectedMail.date || 'Just now'}</div>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="dash-btn-stripe" style={{ padding: '8px 12px' }}><Reply size={14} /> Reply</button>
              <button className="dash-btn-stripe" style={{ padding: '8px 12px' }}><Forward size={14} /> Forward</button>
              <button className="dash-btn-stripe" style={{ padding: '8px' }}><MoreVertical size={14} /></button>
            </div>
          </div>

          <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
            {/* Body */}
            <div style={{ flex: 1, padding: '24px', overflowY: 'auto', fontSize: '14px', color: 'var(--dash-text-secondary)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
              {selectedMail.body}
            </div>

            {/* AI Side Panel */}
            <div style={{ width: '300px', borderLeft: '1px solid var(--dash-card-border)', background: 'rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid var(--dash-card-border)' }}>
                <h3 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--dash-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Bot size={14} /> AI Processing
                </h3>
                
                {/* Attachments */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {getAttachments(selectedMail).map((att, idx) => (
                    <div key={idx} style={{ background: 'var(--dash-card-bg)', border: '1px solid var(--dash-card-border)', borderRadius: '8px', padding: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '6px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <FileText size={16} color="var(--dash-text-secondary)" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--dash-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{att.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--dash-text-muted)' }}>{att.size}</div>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--dash-text-secondary)' }}>Classified as: <strong>{att.type}</strong></span>
                        <span style={{ fontSize: '11px', color: att.confidence > 90 ? 'var(--dash-accent-green)' : 'var(--dash-accent-orange)' }}>{att.confidence}%</span>
                      </div>
                      <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${att.confidence}%`, background: att.confidence > 90 ? 'var(--dash-accent-green)' : 'var(--dash-accent-orange)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Webhook Timeline */}
              <div style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--dash-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px' }}>
                  Integration Timeline
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                       <CheckCircle2 size={14} color="var(--dash-accent-green)" />
                       <div style={{ width: 1, height: 20, background: 'var(--dash-card-border)' }} />
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--dash-text-secondary)' }}>AI Classification Complete</div>
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                       {selectedMail.webhook_status === 'delivered' ? <ShieldCheck size={14} color="var(--dash-accent-blue)" /> : <Clock size={14} color="var(--dash-accent-orange)" />}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--dash-text-secondary)' }}>
                      {selectedMail.webhook_status === 'delivered' ? 'Data Sent to ERP Webhook' : 'Pending ERP Sync'}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
          </>
          )}

        </div>

      </div>
    </div>
  );
}
