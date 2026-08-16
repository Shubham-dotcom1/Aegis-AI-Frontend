import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Mic,
  Sparkles,
  Command,
  FileText,
  AlertCircle,
  Copy,
  Check,
  Bot,
  User,
  History,
  Pin,
  ShieldCheck
} from 'lucide-react';
import { apiClient } from '../services/apiClient';

const QUICK_COMMANDS = [
  { icon: AlertCircle, text: 'Show overdue invoices', color: '#ef4444' },
  { icon: FileText, text: 'Generate GST report', color: '#10b981' },
  { icon: Copy, text: 'Find duplicate invoices', color: '#f59e0b' },
  { icon: FileText, text: 'Pending bank statements', color: '#3b82f6' },
  { icon: AlertCircle, text: 'Export unpaid invoices', color: '#8b5cf6' },
  { icon: ShieldCheck, text: 'Generate audit summary', color: '#06b6d4' },
]; // Wait, ShieldCheck is not imported, let's fix imports

export default function AICommandCenter() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'ai',
      content: 'Hello! I am Aegis AI, your finance operating system co-pilot. How can I assist you with your ledgers, documents, or compliance today?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    const res = await apiClient.get('/command-center/history?user_id=00000000-0000-0000-0000-000000000000');
    if (res.data && res.data.length > 0) {
      const history = res.data.reverse().map(row => [
        { id: row.id + 'u', role: 'user', content: row.prompt, timestamp: row.created_at },
        { id: row.id + 'a', role: 'ai', content: row.response, timestamp: row.created_at }
      ]).flat();
      
      if (history.length > 0) {
        setMessages(history);
      }
    }
  };

  const handleSend = async (text) => {
    if (!text.trim()) return;

    const userMsg = { id: Date.now(), role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // Call actual backend endpoint
      const response = await apiClient.post('/command-center', { 
        prompt: text, 
        user_id: '00000000-0000-0000-0000-000000000000' 
      });

      setIsTyping(false);
      
      // Extract the response (from either data.response if saved successfully, or response directly)
      const aiContent = response?.data?.response || response?.response || 'I encountered an error processing your request.';
      
      const aiMsg = {
        id: Date.now() + 1,
        role: 'ai',
        content: aiContent,
        timestamp: new Date().toISOString()
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      setIsTyping(false);
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        content: 'Failed to connect to Aegis AI OS backend.',
        timestamp: new Date().toISOString()
      }]);
    }
  };

  return (
    <div className="dash-content-animate" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '0 32px 32px' }}>
      
      {/* Header */}
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>AI Command Center</h1>
          <p>Your flagship AI finance co-pilot for autonomous operations</p>
        </div>
        <div className="dash-header-actions">
          <button className="dash-btn-stripe">
            <History size={14} /> History
          </button>
          <button className="dash-btn-webhook">
            <Pin size={14} /> Pinned Prompts
          </button>
        </div>
      </header>

      {/* Main Chat Layout */}
      <div style={{ display: 'flex', gap: '24px', flex: 1, minHeight: 0 }}>
        
        {/* Left: Chat Window */}
        <div className="dash-ledger-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}>
          
          {/* Messages Area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex',
                    gap: '16px',
                    flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                  }}
                >
                  {/* Avatar */}
                  <div style={{
                    width: 36, height: 36, borderRadius: '10px', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: msg.role === 'ai' ? 'linear-gradient(135deg, var(--dash-accent-blue), var(--dash-accent-purple))' : 'rgba(255,255,255,0.05)',
                    color: msg.role === 'ai' ? '#fff' : 'var(--dash-text-secondary)',
                    boxShadow: msg.role === 'ai' ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none'
                  }}>
                    {msg.role === 'ai' ? <Bot size={20} /> : <User size={20} />}
                  </div>

                  {/* Bubble */}
                  <div style={{
                    maxWidth: '75%',
                    background: msg.role === 'user' ? 'rgba(255,255,255,0.03)' : 'transparent',
                    border: msg.role === 'user' ? '1px solid var(--dash-card-border)' : 'none',
                    padding: msg.role === 'user' ? '12px 16px' : '8px 0',
                    borderRadius: '12px',
                    color: 'var(--dash-text-primary)',
                    fontSize: '14px',
                    lineHeight: '1.6'
                  }}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: '16px' }}>
                 <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, var(--dash-accent-blue), var(--dash-accent-purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                    <Bot size={20} />
                  </div>
                  <div style={{ padding: '8px 0', display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--dash-text-muted)' }} />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--dash-text-muted)' }} />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--dash-text-muted)' }} />
                  </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '20px', borderTop: '1px solid var(--dash-card-border)', background: 'rgba(0,0,0,0.2)' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'var(--dash-bg)',
              border: '1px solid var(--dash-card-border)',
              borderRadius: '12px',
              padding: '8px 16px',
              transition: 'border-color 0.2s'
            }}>
              <Sparkles size={20} color="var(--dash-accent-blue)" />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
                placeholder="Ask Aegis to analyze ledgers, find anomalies, or generate reports..."
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--dash-text-primary)',
                  fontSize: '14px'
                }}
              />
              <button style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer' }}>
                <Mic size={20} />
              </button>
              <button 
                onClick={() => handleSend(input)}
                style={{ 
                  background: 'var(--dash-accent-blue)', 
                  border: 'none', 
                  color: '#fff', 
                  width: 32, 
                  height: 32, 
                  borderRadius: '8px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}>
                <Send size={16} style={{ marginLeft: -2 }} />
              </button>
            </div>
          </div>

        </div>

        {/* Right: Quick Commands & Suggestions */}
        <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div className="dash-ledger-card">
            <h3 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--dash-text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.05em' }}>
              Quick Commands
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd.text}
                  onClick={() => handleSend(cmd.text)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    color: 'var(--dash-text-secondary)',
                    fontSize: '12.5px',
                    textAlign: 'left',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'var(--dash-text-primary)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.color = 'var(--dash-text-secondary)'; }}
                >
                  <cmd.icon size={16} color={cmd.color} />
                  {cmd.text}
                </button>
              ))}
            </div>
          </div>

          <div className="dash-ledger-card" style={{ flex: 1 }}>
             <h3 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--dash-text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.05em' }}>
              AI Summary Context
            </h3>
            <div style={{ fontSize: '12.5px', color: 'var(--dash-text-secondary)', lineHeight: '1.6' }}>
              <p style={{ marginBottom: '12px' }}>Aegis currently has access to:</p>
              <ul style={{ paddingLeft: '16px', listStyleType: 'disc', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li><span style={{ color: 'var(--dash-accent-green)' }}>4,821</span> synced ledger entries</li>
                <li><span style={{ color: 'var(--dash-accent-blue)' }}>128</span> unprocessed invoices</li>
                <li><span style={{ color: 'var(--dash-accent-orange)' }}>3</span> compliance risk flags</li>
              </ul>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
