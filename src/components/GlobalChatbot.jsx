import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Mic } from 'lucide-react';
import { apiClient } from '../services/apiClient';

export default function GlobalChatbot() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'ai',
      content: 'Hello! I am Aegis AI, your finance operating system co-pilot. How can I assist you today?',
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const text = input.trim();
    const userMsg = { id: Date.now(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Check if greeting: only "hi" and standard greetings are handled without Gemini API call
    if (/^(hi|hello|hey|greetings|hola|good\s*(morning|afternoon|evening)|sup)$/i.test(text)) {
      const greetingReply = 'Greetings. I am Aegis AI, your institutional finance operating system co-pilot. How may I assist you today with your quantitative workflows, ledger management, regulatory compliance, or portfolio analytics?';
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        content: greetingReply,
      }]);
      return;
    }

    // ALL OTHER requests are sent directly to the Gemini AI via Gemini API key
    setIsTyping(true);

    try {
      const response = await apiClient.post('/command-center', { 
        prompt: text, 
        user_id: '00000000-0000-0000-0000-000000000000',
        active_module: location.pathname
      });

      setIsTyping(false);

      if (response?.error) {
        throw new Error(response.error);
      }

      const aiContent = response?.data?.response || response?.response || response?.data;
      
      if (!aiContent || typeof aiContent !== 'string') {
        throw new Error('Gemini API returned an empty or invalid response.');
      }
      
      const aiMsg = {
        id: Date.now() + 1,
        role: 'ai',
        content: aiContent,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      setIsTyping(false);
      console.error('Gemini API call failed in GlobalChatbot:', error);
      const errorMessage = `Gemini API Request Error: ${error.message || 'Unable to connect to Gemini API.'}\n\nPlease verify that your GEMINI_API_KEY in the backend .env is valid and active.`;
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        content: errorMessage,
      }]);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            style={{
              width: '380px',
              maxWidth: 'calc(100vw - 32px)',
              height: '520px',
              marginBottom: '16px',
              borderRadius: '22px',
              background: '#FFFFFF',
              border: '2px solid #0B0B0B',
              boxShadow: '0 24px 48px rgba(11,11,11,0.18)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif"
            }}
          >
            {/* Header */}
            <div style={{
              padding: '15px 18px',
              borderBottom: '1px solid #E2E0D0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#F6F5EC'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: 32, height: 32, borderRadius: '10px', background: '#FAD337', border: '1.5px solid #0B0B0B', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B0B0B' }}>
                  <Bot size={17} />
                </div>
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: 800, color: '#111111', margin: 0 }}>Aegis AI Copilot</h3>
                  <p style={{ fontSize: '11px', color: '#54524B', margin: 0 }}>Finance OS Assistant</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                style={{ background: 'none', border: 'none', color: '#54524B', cursor: 'pointer', padding: '4px' }}
              >
                <X size={19} />
              </button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px', background: '#FAF9F3' }}>
              <AnimatePresence>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      display: 'flex',
                      gap: '10px',
                      flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                    }}
                  >
                    <div style={{
                      width: 28, height: 28, borderRadius: '9px', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: msg.role === 'ai' ? '#0B0B0B' : '#FAD337',
                      border: '1px solid #0B0B0B',
                      color: msg.role === 'ai' ? '#FAD337' : '#0B0B0B',
                    }}>
                      {msg.role === 'ai' ? <Bot size={14} /> : <User size={14} />}
                    </div>
                    <div style={{
                      maxWidth: '78%',
                      background: msg.role === 'user' ? '#FAD337' : '#FFFFFF',
                      border: msg.role === 'user' ? '1.5px solid #0B0B0B' : '1px solid #DFDDD0',
                      padding: '10px 13px',
                      borderRadius: '14px',
                      color: '#111111',
                      fontSize: '13px',
                      fontWeight: msg.role === 'user' ? 600 : 500,
                      lineHeight: '1.5'
                    }}>
                      {msg.role === 'ai' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {msg.content.split('\n').map((line, lIdx) => {
                            if (!line.trim()) return <div key={lIdx} style={{ height: 4 }} />;
                            const isBullet = line.trim().startsWith('* ') || line.trim().startsWith('- ');
                            const cleanText = isBullet ? line.trim().substring(2) : line;
                            const parts = cleanText.split(/(\*\*.*?\*\*)/g);
                            const parsed = parts.map((p, pIdx) => {
                              if (p.startsWith('**') && p.endsWith('**')) {
                                return <strong key={pIdx} style={{ color: '#0B0B0B', fontWeight: 700 }}>{p.slice(2, -2)}</strong>;
                              }
                              return p;
                            });

                            return (
                              <div key={lIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginLeft: isBullet ? '8px' : 0 }}>
                                {isBullet && <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#0B0B0B', marginTop: 7, flexShrink: 0 }} />}
                                <span style={{ flex: 1 }}>{parsed}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: '10px' }}>
                   <div style={{ width: 28, height: 28, borderRadius: '9px', background: '#0B0B0B', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FAD337' }}>
                      <Bot size={14} />
                    </div>
                    <div style={{ padding: '6px 0', display: 'flex', gap: '4px', alignItems: 'center' }}>
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} style={{ width: 5, height: 5, borderRadius: '50%', background: '#0B0B0B' }} />
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} style={{ width: 5, height: 5, borderRadius: '50%', background: '#0B0B0B' }} />
                      <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} style={{ width: 5, height: 5, borderRadius: '50%', background: '#0B0B0B' }} />
                    </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '14px', borderTop: '1px solid #E2E0D0', background: '#F6F5EC' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#FFFFFF',
                border: '1.5px solid #0B0B0B',
                borderRadius: '9999px',
                padding: '6px 8px 6px 14px',
              }}>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Message Aegis AI..."
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#111111',
                    fontSize: '13px'
                  }}
                />
                <button 
                  onClick={handleSend}
                  style={{ 
                    background: '#0B0B0B', 
                    border: 'none', 
                    color: '#FAD337', 
                    width: 30, 
                    height: 30, 
                    borderRadius: '9999px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}>
                  <Send size={13} style={{ marginLeft: -1 }} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          width: '54px',
          height: '54px',
          borderRadius: '28px',
          background: '#0B0B0B',
          border: '2px solid #FAD337',
          color: '#FAD337',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 10px 26px rgba(11, 11, 11, 0.25)',
        }}
      >
        {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
      </motion.button>

    </div>
  );
}
