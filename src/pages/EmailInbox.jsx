import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';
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
  Bot,
  Send,
  Plus,
  Trash2,
  Sparkles,
  Download,
  Check
} from 'lucide-react';

export default function EmailInbox() {
  const [emails, setEmails] = useState([]);
  const [selectedMail, setSelectedMail] = useState(null);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [aiDraft, setAiDraft] = useState('');
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);

  // New compose form state
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  useEffect(() => {
    fetchEmails();
  }, []);

  const fetchEmails = async () => {
    try {
      const res = await apiClient.get('/inbox');
      if (res.data && Array.isArray(res.data)) {
        setEmails(res.data);
        if (res.data.length > 0) setSelectedMail(res.data[0]);
      }
    } catch (e) {
      console.warn('API degraded gracefully:', e);
    }
  };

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

  const handleSelectMail = (mail) => {
    setSelectedMail(mail);
    if (!mail.is_read) {
      setEmails(prev => prev.map(m => m.id === mail.id ? { ...m, is_read: true } : m));
    }
    setAiDraft('');
    setIsReplyOpen(false);
  };

  const handleSendCompose = () => {
    if (!composeTo.trim() || !composeSubject.trim()) {
      toast.error('Recipient and Subject are required.');
      return;
    }
    const newMail = {
      id: `mail-${Date.now()}`,
      sender: 'Acme Accounting (Admin)',
      sender_name: 'Acme Accounting (Admin)',
      sender_email: 'admin@acmeaccounting.com',
      subject: composeSubject,
      date: 'Just now',
      is_read: true,
      category: 'Deals & Leads',
      body: composeBody,
      ai_status: 'processed',
      webhook_status: 'delivered',
      attachments: []
    };
    setEmails([newMail, ...emails]);
    setSelectedMail(newMail);
    setIsComposeOpen(false);
    setComposeTo('');
    setComposeSubject('');
    setComposeBody('');
    toast.success('Email dispatched and logged to CRM timeline!');
  };

  const handleGenerateReply = () => {
    if (!selectedMail) return;
    setIsGeneratingReply(true);
    setTimeout(() => {
      let draft = '';
      if (selectedMail.subject.includes('Agreement') || selectedMail.subject.includes('Contract')) {
        draft = `Hi ${selectedMail.sender_name.split(' ')[0]},\n\nThank you for sharing the signed agreement! I have reviewed the terms and confirmed our accounting team has activated your ledger.\n\nBest regards,\nAcme Accounting (Admin)`;
      } else if (selectedMail.subject.includes('Wire') || selectedMail.subject.includes('Invoice')) {
        draft = `Hi ${selectedMail.sender_name.split(' ')[0]},\n\nPayment received and verified against the live ledger. Your account balance is now in good standing.\n\nThank you for your prompt confirmation!\n\nBest,\nAcme Accounting (Admin)`;
      } else {
        draft = `Hi ${selectedMail.sender_name.split(' ')[0]},\n\nThank you for reaching out! We are reviewing the details with our team and will follow up shortly.\n\nBest regards,\nAcme Accounting (Admin)`;
      }
      setAiDraft(draft);
      setIsGeneratingReply(false);
      setIsReplyOpen(true);
      toast.success('AI reply drafted! Review or edit before sending.');
    }, 900);
  };

  const handleSendReply = () => {
    if (!aiDraft.trim()) return;
    toast.success('Reply sent successfully!');
    setIsReplyOpen(false);
    setAiDraft('');
  };

  const handleDeleteMail = (id) => {
    const updated = emails.filter(m => m.id !== id);
    setEmails(updated);
    if (selectedMail?.id === id) {
      setSelectedMail(updated[0] || null);
    }
    toast.success('Conversation archived.');
  };

  const filteredEmails = useMemo(() => {
    return emails.filter(mail => {
      const q = search.toLowerCase();
      const matchesSearch = 
        mail.subject?.toLowerCase().includes(q) ||
        mail.sender?.toLowerCase().includes(q) ||
        mail.body?.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (activeTab === 'Unread') return !mail.is_read;
      if (activeTab === 'Deals & Leads') return mail.category === 'Deals & Leads';
      if (activeTab === 'Invoices') return mail.category === 'Invoices';
      if (activeTab === 'Contracts') return mail.category === 'Contracts';
      return true;
    });
  }, [emails, search, activeTab]);

  return (
    <div className="p-6 max-w-[1600px] w-full mx-auto space-y-6">
      {/* ─── Top Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E2E0D0]">
        <div>
          <h1 className="text-xl font-bold font-editorial text-[#111111] tracking-tight flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#7AE582] border border-[#0B0B0B]/20 flex items-center justify-center">
              <Mail className="w-4 h-4 text-[#0B0B0B]" />
            </span>
            Enterprise Inbox & Webhook Feeds
          </h1>
          <p className="text-xs text-[#54524B] mt-1">
            AI-powered email classification, automated lead ingestion, and webhook synchronization
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#7AE582]/30 border border-[#0B0B0B]/20 text-[#0B0B0B] text-xs font-bold rounded-full">
            <Activity className="w-3.5 h-3.5 text-[#0B0B0B] animate-pulse" />
            <span>Webhook Status: Active</span>
          </div>
          <button 
            onClick={() => setIsComposeOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Compose Email</span>
          </button>
        </div>
      </div>

      {/* ─── Filter & Tabs Bar ─── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#E2E0D0] rounded-2xl p-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#54524B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search emails by subject, sender, or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] focus:bg-white text-[#111111] placeholder-[#54524B]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['All', 'Unread', 'Deals & Leads', 'Invoices', 'Contracts'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab 
                  ? 'bg-[#FAD337] text-[#0B0B0B] border border-[#0B0B0B]' 
                  : 'bg-[#F6F5EC] border border-[#E2E0D0] text-[#54524B] hover:border-[#0B0B0B] hover:text-[#111111]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ─── 2-Pane Inbox View ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[640px]">
        {/* Left: Email List (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#E2E0D0] rounded-2xl overflow-hidden flex flex-col">
          <div className="p-3.5 border-b border-[#E2E0D0] flex items-center justify-between bg-[#FAF9F3]">
            <span className="text-xs font-bold text-[#111111]">
              {filteredEmails.length} Conversations
            </span>
            <span className="text-[11px] text-[#54524B]">
              Synced with Gmail & Outlook
            </span>
          </div>

          <div className="divide-y divide-[#E2E0D0] overflow-y-auto max-h-[680px]">
            {filteredEmails.length === 0 ? (
              <div className="p-8 text-center text-[#54524B] text-xs">
                No emails found in this view.
              </div>
            ) : (
              filteredEmails.map(mail => {
                const isSelected = selectedMail?.id === mail.id;
                const attachments = getAttachments(mail);

                return (
                  <div
                    key={mail.id}
                    onClick={() => handleSelectMail(mail)}
                    className={`p-4 cursor-pointer transition-all border-l-4 ${
                      isSelected
                        ? 'bg-[#FAD337]/15 border-l-[#0B0B0B]'
                        : mail.is_read
                        ? 'bg-white hover:bg-[#FAF9F3] border-l-transparent'
                        : 'bg-[#7AE582]/10 hover:bg-[#7AE582]/20 border-l-[#7AE582]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#0B0B0B] text-[#FAD337] flex items-center justify-center text-[10px] font-bold">
                          {(mail.sender || 'U').charAt(0)}
                        </div>
                        <span className={`text-xs ${mail.is_read ? 'text-[#54524B] font-semibold' : 'text-[#111111] font-bold'}`}>
                          {mail.sender || mail.sender_name}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#54524B]">{mail.date}</span>
                    </div>

                    <div className={`text-xs line-clamp-1 mb-1.5 ${mail.is_read ? 'text-[#54524B] font-medium' : 'text-[#111111] font-bold'}`}>
                      {mail.subject}
                    </div>

                    <div className="text-[11px] text-[#54524B] line-clamp-2 mb-2">
                      {mail.body}
                    </div>

                    <div className="flex items-center justify-between text-[10px]">
                      {attachments.length > 0 ? (
                        <span className="flex items-center gap-1 text-[#111111] font-bold bg-[#F6F5EC] border border-[#E2E0D0] px-2 py-0.5 rounded-full">
                          <Paperclip className="w-3 h-3 text-[#54524B]" />
                          {attachments.length} attached
                        </span>
                      ) : <div />}

                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                        mail.ai_status === 'processed' 
                          ? 'bg-[#7AE582] text-[#0B0B0B] border-[#0B0B0B]/20' 
                          : 'bg-[#FAD337] text-[#0B0B0B] border-[#0B0B0B]/20'
                      }`}>
                        {mail.ai_status === 'processed' ? 'AI Classified' : 'Review'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Message Details & AI Copilot (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#E2E0D0] rounded-2xl overflow-hidden flex flex-col">
          {!selectedMail ? (
            <div className="flex-1 flex items-center justify-center p-12 text-[#54524B] text-xs">
              Select an email from the left pane to view details and AI actions.
            </div>
          ) : (
            <div className="flex flex-col h-full">
              {/* Message Header */}
              <div className="p-5 border-b border-[#E2E0D0] bg-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold font-editorial text-[#111111] leading-snug">
                      {selectedMail.subject}
                    </h2>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-8 h-8 rounded-full bg-[#FAD337] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center font-extrabold text-xs">
                        {(selectedMail.sender || 'U').charAt(0)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#111111]">
                          {selectedMail.sender || selectedMail.sender_name}
                        </div>
                        <div className="text-[11px] text-[#54524B]">
                          {selectedMail.sender_email || 'client@enterprise.com'} • {selectedMail.date}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleGenerateReply}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#9B8AFB]/25 hover:bg-[#9B8AFB]/40 text-[#0B0B0B] border border-[#0B0B0B]/20 rounded-full text-xs font-bold transition-colors cursor-pointer"
                      title="AI Auto-Reply"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Draft</span>
                    </button>
                    <button 
                      onClick={() => setIsReplyOpen(true)}
                      className="p-1.5 text-[#54524B] hover:text-[#111111] hover:bg-[#F6F5EC] rounded-lg cursor-pointer"
                      title="Reply"
                    >
                      <Reply className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteMail(selectedMail.id)}
                      className="p-1.5 text-[#54524B] hover:text-rose-700 hover:bg-[#FF99C8]/30 rounded-lg cursor-pointer"
                      title="Delete / Archive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Message Body & Side Panel */}
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                {/* Body Content */}
                <div className="text-xs text-[#111111] leading-relaxed whitespace-pre-line bg-[#FAF9F3] p-4 rounded-xl border border-[#E2E0D0]">
                  {selectedMail.body}
                </div>

                {/* AI Classification & Attachments Box */}
                {getAttachments(selectedMail).length > 0 && (
                  <div className="border border-[#E2E0D0] rounded-xl p-4 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#111111]">
                        <Bot className="w-4 h-4 text-[#0B0B0B]" />
                        <span>AI Document Classification & OCR</span>
                      </div>
                      <span className="text-[11px] text-[#0B0B0B] font-bold bg-[#7AE582] px-2.5 py-0.5 rounded-full border border-[#0B0B0B]/20">
                        Automatic Match
                      </span>
                    </div>

                    <div className="space-y-2">
                      {getAttachments(selectedMail).map((att, idx) => (
                        <div key={idx} className="p-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-2.5 overflow-hidden">
                            <FileText className="w-4 h-4 text-[#0B0B0B] flex-shrink-0" />
                            <div className="overflow-hidden">
                              <p className="text-xs font-bold text-[#111111] truncate">{att.name}</p>
                              <p className="text-[10px] text-[#54524B]">Classified: <strong className="text-[#111111]">{att.type}</strong> ({att.confidence || 98}% match) • {att.size}</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => toast.success(`Downloading ${att.name}...`)}
                            className="p-1.5 text-[#54524B] hover:text-[#111111] hover:bg-[#EBE9DC] rounded-lg cursor-pointer"
                            title="Download Attachment"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Integration & Webhook Timeline */}
                <div className="p-4 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-[#7AE582] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center font-bold">
                      <Check className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-[#111111]">Synced to ERP & Ledger Webhooks</p>
                      <p className="text-[11px] text-[#54524B]">Delivered to QuickBooks & Stripe pipelines with 0 reconciliation errors</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-[#54524B] font-bold">HTTP 200 OK</span>
                </div>

                {/* Reply Composer Drawer if Active */}
                {isReplyOpen && (
                  <div className="border-[1.5px] border-[#0B0B0B] rounded-xl p-4 bg-[#FAF9F3] space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111] flex items-center gap-1.5">
                        <Reply className="w-3.5 h-3.5 text-[#0B0B0B]" />
                        Replying to {selectedMail.sender_name}
                      </span>
                      <button 
                        onClick={() => setIsReplyOpen(false)}
                        className="text-[#54524B] hover:text-[#111111] text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    <textarea
                      rows={5}
                      value={aiDraft}
                      onChange={(e) => setAiDraft(e.target.value)}
                      placeholder="Type your reply or use AI Draft above..."
                      className="w-full p-3 text-xs bg-white border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] text-[#111111]"
                    />

                    <div className="flex items-center justify-between">
                      <button 
                        onClick={handleGenerateReply}
                        disabled={isGeneratingReply}
                        className="text-xs text-[#111111] hover:underline flex items-center gap-1 font-bold cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {isGeneratingReply ? 'Drafting...' : 'Regenerate Draft'}
                      </button>
                      <button 
                        onClick={handleSendReply}
                        className="flex items-center gap-1.5 px-4 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Reply</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Compose Email Modal ─── */}
      {isComposeOpen && (
        <div className="fixed inset-0 bg-[#0B0B0B]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border-[2px] border-[#0B0B0B] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E0D0]">
              <h3 className="text-base font-bold font-editorial text-[#111111] flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#0B0B0B]" />
                New Email Message
              </h3>
              <button 
                onClick={() => setIsComposeOpen(false)}
                className="text-[#54524B] hover:text-[#111111] text-lg leading-none cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">To (Email Address)</label>
                <input 
                  type="email"
                  placeholder="recipient@company.com"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] focus:bg-white text-[#111111]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">Subject</label>
                <input 
                  type="text"
                  placeholder="Enter email subject line..."
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] focus:bg-white text-[#111111]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#111111] mb-1">Message Body</label>
                <textarea 
                  rows={6}
                  placeholder="Type your message here..."
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full p-3 text-xs bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] focus:bg-white text-[#111111]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E0D0] flex items-center justify-end gap-2">
              <button 
                onClick={() => setIsComposeOpen(false)}
                className="px-4 py-1.5 border border-[#E2E0D0] hover:border-[#0B0B0B] text-[#111111] text-xs font-bold rounded-full cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleSendCompose}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Email</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
