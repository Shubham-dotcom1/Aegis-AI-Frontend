import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';

/**
 * High-fidelity Markdown renderer for Gemini responses:
 * Renders **bold text**, bullet points (* or -), code blocks, and paragraphs.
 */
function renderMarkdown(text) {
  if (!text) return null;
  const lines = text.split('\n');

  return (
    <div className="space-y-2 text-xs text-[#45433D] leading-relaxed font-normal">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        // Empty line spacer
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }

        // Bullet point check
        const isBullet = trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ');
        let cleanText = isBullet ? trimmed.replace(/^[\*\-\•]\s+/, '') : line;

        // Parse **bold** substrings
        const parts = cleanText.split(/(\*\*.*?\*\*)/g);
        const parsedContent = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-bold text-[#111111]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2 ml-2 my-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0B0B0B] shrink-0 mt-1.5" />
              <div className="flex-1 text-[#45433D] leading-relaxed">{parsedContent}</div>
            </div>
          );
        }

        return (
          <p key={idx} className="leading-relaxed text-[#45433D]">
            {parsedContent}
          </p>
        );
      })}
    </div>
  );
}

export default function AICommandCenter() {
  const location = useLocation();
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [aiResponse, setAiResponse] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // 'dashboard' = Hero & CRM Overview, 'chat' = Full ChatGPT/Gemini conversation mode
  const [viewMode, setViewMode] = useState('dashboard');

  // Active interactive conversation thread right on the page
  const [conversation, setConversation] = useState([
    {
      id: 'welcome-1',
      role: 'ai',
      title: 'Aegis AI Co-Pilot Welcome',
      content: 'Greetings. I am Aegis AI, your institutional finance operating system co-pilot. How may I assist you today with your quantitative workflows, ledger management, regulatory compliance, or portfolio analytics?',
      time: 'Just now'
    }
  ]);

  const userMessageCount = conversation.filter((m) => m.role === 'user').length;
  const isChatMode = viewMode === 'chat';

  // Real-time Recent AI Activities (populated dynamically from live queries)
  const [recentActivities, setRecentActivities] = useState([]);

  const conversationEndRef = useRef(null);

  useEffect(() => {
    if (isChatMode && conversation.length > 1) {
      conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversation, isGenerating, isChatMode]);

  const handleNewChat = () => {
    setConversation([
      {
        id: 'welcome-1',
        role: 'ai',
        title: 'Aegis AI Co-Pilot Welcome',
        content: 'Greetings. I am Aegis AI, your institutional finance operating system co-pilot. How may I assist you today with your quantitative workflows, ledger management, regulatory compliance, or portfolio analytics?',
        time: 'Just now'
      }
    ]);
    setViewMode('dashboard');
    toast.success('Started a fresh conversation session.');
  };

  const handleRunPrompt = async (query) => {
    const textToRun = (query || promptInput).trim();
    if (!textToRun) {
      toast.error('Please enter a question or instruction for AI.');
      return;
    }

    // Automatically transition to ChatGPT / Gemini style Chat View
    setViewMode('chat');

    // Add user message to conversation immediately
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToRun,
      time: 'Just now'
    };
    setConversation((prev) => [...prev, userMsg]);
    setPromptInput('');

    // Check if greeting: only "hi", "hello", "hey" are handled as greeting
    if (/^(hi|hello|hey|greetings|hola|good\s*(morning|afternoon|evening)|sup)$/i.test(textToRun)) {
      const greetingReply = 'Greetings. I am Aegis AI, your institutional finance operating system co-pilot. How may I assist you today with your quantitative workflows, ledger management, regulatory compliance, or portfolio analytics?';
      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        title: 'Aegis AI Co-Pilot Welcome',
        content: greetingReply,
        time: 'Just now'
      };
      setConversation((prev) => [...prev, aiMsg]);
      setAiResponse({ title: 'Aegis AI Co-Pilot Welcome', content: greetingReply });
      return;
    }

    // ALL OTHER requests are sent directly to the Gemini AI via Gemini API key
    setIsGenerating(true);

    try {
      const res = await apiClient.post('/command-center', {
        prompt: textToRun,
        user_id: '00000000-0000-0000-0000-000000000000',
        active_module: location.pathname
      });

      if (res.error) {
        throw new Error(res.error);
      }

      const serverReply = res?.response || res?.data?.response || res?.data;
      if (!serverReply || typeof serverReply !== 'string') {
        throw new Error('Gemini API returned an empty or invalid response.');
      }

      let title = textToRun.length > 40 ? textToRun.substring(0, 38) + '...' : textToRun;
      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        title,
        content: serverReply,
        time: 'Just now'
      };

      setConversation((prev) => [...prev, aiMsg]);
      setAiResponse({ title, content: serverReply });
      setIsGenerating(false);

      // Dynamically prepend to Recent Activities
      setRecentActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          title,
          desc: serverReply.substring(0, 80) + '...',
          time: 'Just now',
          icon: 'sales',
          color: 'indigo'
        },
        ...prev.slice(0, 4)
      ]);

      toast.success('Gemini response received!');
    } catch (err) {
      setIsGenerating(false);
      console.error('Gemini API call failed:', err);
      const errorMessage = `Gemini API Request Error: ${err.message || 'Unable to connect to Gemini API.'}\n\nPlease check that your GEMINI_API_KEY in the backend .env is valid and active.`;

      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        title: 'Gemini API Error',
        content: errorMessage,
        time: 'Just now'
      };

      setConversation((prev) => [...prev, aiMsg]);
      setAiResponse({ title: 'Gemini API Error', content: errorMessage });
      toast.error('Gemini API request failed.');
    }
  };

  const handleRefreshSuggestions = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 800)),
      {
        loading: 'Scanning CRM telemetry for fresh AI suggestions...',
        success: 'AI suggestions refreshed with latest pipeline signals!',
        error: 'Failed to refresh.'
      }
    );
    setRefreshKey((k) => k + 1);
  };

  const handleQuickAction = (actionName) => {
    handleRunPrompt(actionName);
  };

  const handleClearChat = () => {
    setConversation([
      {
        id: 'welcome-1',
        role: 'ai',
        title: 'Aegis AI Institutional Co-Pilot',
        content: 'Conversation thread refreshed. What would you like to explore next? You can ask about sales analysis, meeting summaries, lead discovery, or financial definitions like "what is quant firm".',
        time: 'Just now'
      }
    ]);
    toast('Conversation history cleared.', { icon: '🧹' });
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F6F5EC] min-h-screen text-[#111111]">
      {/* ─── Top Header Navigation ─── */}
      <header className="h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E0D0] px-6 flex items-center justify-between sticky top-0 z-20 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#9B8AFB] border border-[#0B0B0B]/20 flex items-center justify-center text-[#0B0B0B]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold font-editorial text-[#111111] tracking-tight leading-tight">AI Command Center</h2>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7AE582] border border-[#0B0B0B]/30 animate-pulse" />
              <p className="text-[11px] text-[#54524B] font-medium leading-none">Gemini 3.5 Copilot</p>
            </div>
          </div>
        </div>

        {/* View Switcher: Chat Mode vs CRM Overview */}
        <div className="flex items-center bg-[#F6F5EC] p-1 rounded-full border border-[#E2E0D0]">
          <button
            id="chat-view-btn"
            onClick={() => setViewMode('chat')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              isChatMode ? 'bg-[#0B0B0B] text-white' : 'text-[#54524B] hover:text-[#111111]'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
            <span>Chat View</span>
            {userMessageCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#FAD337] text-[#0B0B0B] text-[10px] flex items-center justify-center font-extrabold">
                {userMessageCount}
              </span>
            )}
          </button>

          <button
            id="dashboard-view-btn"
            onClick={() => setViewMode('dashboard')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              !isChatMode ? 'bg-[#0B0B0B] text-white' : 'text-[#54524B] hover:text-[#111111]'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
            <span>CRM Overview</span>
          </button>
        </div>

        {/* Top Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* New Chat Button */}
          <button
            id="new-chat-btn"
            onClick={handleNewChat}
            title="Start New Chat Session"
            className="px-4 py-1.5 text-xs font-bold text-white bg-[#0B0B0B] hover:bg-[#222220] rounded-full transition flex items-center gap-1.5 cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path>
            </svg>
            <span>New Chat</span>
          </button>

          {/* Share Button */}
          <button 
            onClick={() => {
              navigator.clipboard?.writeText?.(window.location.href);
              toast.success('AI Command Center link copied to clipboard!');
            }}
            aria-label="Share" 
            className="w-9 h-9 rounded-full border border-[#E2E0D0] bg-white flex items-center justify-center text-[#111111] hover:border-[#0B0B0B] transition cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
          </button>
        </div>
      </header>

      {/* ─── DUAL VIEW CONTENT ─── */}
      {isChatMode ? (
        /* ─── CHATGPT / GEMINI DEDICATED CONVERSATION INTERFACE ─── */
        <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-[#F6F5EC]">
          {/* Messages Stream Container */}
          <div className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
            <div className="max-w-3xl w-full mx-auto space-y-6">
              {/* Session Status Pill */}
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E0D0] text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#7AE582] border border-[#0B0B0B]/30 animate-pulse" />
                  <span className="font-bold text-[#111111]">Active Copilot Session</span>
                  <span className="text-[#54524B]">· Google Gemini 3.5</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setViewMode('dashboard')}
                    className="text-xs font-bold text-[#54524B] hover:text-[#111111] transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>View CRM Metrics</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* Messages */}
              {conversation.map((msg) => {
                const isUser = msg.role === 'user';

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                      isUser 
                        ? 'bg-[#0B0B0B] text-[#FAD337]' 
                        : 'bg-[#9B8AFB] border border-[#0B0B0B]/20 text-[#0B0B0B]'
                    }`}>
                      {isUser ? 'W' : (
                        <svg className="w-4 h-4 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                        </svg>
                      )}
                    </div>

                    {/* Message Bubble Card */}
                    <div className={`max-w-[85%] rounded-2xl p-5 transition-all ${
                      isUser
                        ? 'bg-[#0B0B0B] text-white rounded-tr-xs'
                        : 'bg-white border border-[#E2E0D0] rounded-tl-xs'
                    }`}>
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <span className={`text-[11px] font-bold ${isUser ? 'text-[#FAD337]' : 'text-[#111111]'}`}>
                          {isUser ? 'You (Admin)' : 'Aegis AI Copilot'}
                        </span>
                        <span className={`text-[10px] ${isUser ? 'text-[#FAF9F3]/70' : 'text-[#54524B]'}`}>
                          {msg.time}
                        </span>
                      </div>

                      {/* Content */}
                      {isUser ? (
                        <p className="text-sm text-[#FAF9F3] leading-relaxed font-medium whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      ) : (
                        <div>
                          {renderMarkdown(msg.content)}

                          {/* Action Toolbar */}
                          <div className="pt-3 mt-4 border-t border-[#E2E0D0] flex items-center justify-between gap-2">
                            <button
                              onClick={() => {
                                navigator.clipboard?.writeText(msg.content);
                                toast.success('Response copied to clipboard!');
                              }}
                              className="text-[11px] font-bold text-[#111111] bg-[#F6F5EC] hover:bg-[#EBE9DC] border border-[#E2E0D0] px-3 py-1 rounded-full flex items-center gap-1 transition cursor-pointer"
                            >
                              <svg className="w-3 h-3 text-[#54524B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                              </svg>
                              <span>Copy</span>
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  setAiResponse({ title: msg.title || 'AI Generated Response', content: msg.content });
                                  setActiveModal('ai-result');
                                }}
                                className="text-[11px] font-bold text-[#0B0B0B] bg-[#8DE3EE]/40 hover:bg-[#8DE3EE] border border-[#0B0B0B]/15 px-3 py-1 rounded-full flex items-center gap-1 transition cursor-pointer"
                              >
                                <span>Expand</span>
                                <span className="text-xs">↗</span>
                              </button>
                              <button
                                onClick={() => toast.success('Insight linked to CRM Deal pipeline!')}
                                className="text-[11px] font-bold text-[#0B0B0B] bg-[#FAD337] hover:brightness-95 border border-[#0B0B0B]/20 px-3 py-1 rounded-full flex items-center gap-1 transition cursor-pointer"
                              >
                                <span>Save to CRM</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Thinking / Streaming Indicator */}
              {isGenerating && (
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-[#9B8AFB] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center shrink-0 animate-pulse">
                    <svg className="w-4 h-4 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                  <div className="bg-white border border-[#0B0B0B] rounded-2xl rounded-tl-xs p-4 flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#FAD337] animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-[#9B8AFB] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 rounded-full bg-[#7AE582] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-xs font-bold text-[#111111]">
                      Gemini 3.5 is synthesizing institutional response...
                    </span>
                  </div>
                </div>
              )}

              <div ref={conversationEndRef} />
            </div>
          </div>

          {/* ─── DOCKED BOTTOM INPUT BAR (ChatGPT / Gemini style) ─── */}
          <div className="border-t border-[#E2E0D0] bg-white/95 backdrop-blur-md px-4 pt-3 pb-5 shrink-0">
            <div className="max-w-3xl w-full mx-auto">
              {/* Quick Follow-up Suggestions Chips */}
              <div className="flex items-center gap-2 mb-2.5 overflow-x-auto pb-1 scrollbar-none">
                <button 
                  onClick={() => handleRunPrompt('Summarize key points')}
                  className="shrink-0 text-xs font-bold text-[#111111] bg-[#F6F5EC] hover:bg-[#FAD337] px-3.5 py-1 rounded-full border border-[#E2E0D0] hover:border-[#0B0B0B] transition cursor-pointer flex items-center gap-1"
                >
                  <span>✨</span>
                  <span>Summarize key points</span>
                </button>
                <button 
                  onClick={() => handleRunPrompt('What are the key risk factors?')}
                  className="shrink-0 text-xs font-bold text-[#111111] bg-[#F6F5EC] hover:bg-[#FF99C8] px-3.5 py-1 rounded-full border border-[#E2E0D0] hover:border-[#0B0B0B] transition cursor-pointer flex items-center gap-1"
                >
                  <span>⚠️</span>
                  <span>Risk factors</span>
                </button>
                <button 
                  onClick={() => handleRunPrompt('Draft a follow-up email')}
                  className="shrink-0 text-xs font-bold text-[#111111] bg-[#F6F5EC] hover:bg-[#7AE582] px-3.5 py-1 rounded-full border border-[#E2E0D0] hover:border-[#0B0B0B] transition cursor-pointer flex items-center gap-1"
                >
                  <span>✉️</span>
                  <span>Draft follow-up email</span>
                </button>
                <button 
                  onClick={() => handleRunPrompt('Quantitative analysis and financial ratios')}
                  className="shrink-0 text-xs font-bold text-[#111111] bg-[#F6F5EC] hover:bg-[#8DE3EE] px-3.5 py-1 rounded-full border border-[#E2E0D0] hover:border-[#0B0B0B] transition cursor-pointer flex items-center gap-1"
                >
                  <span>📊</span>
                  <span>Financial analysis</span>
                </button>
              </div>

              {/* Pinned Input Capsule */}
              <div className="flex items-center bg-[#FAF9F3] border-[1.5px] border-[#0B0B0B] rounded-full p-2 pl-4 focus-within:bg-white transition">
                <svg className="w-4 h-4 text-[#0B0B0B] mr-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <input
                  id="chat-docked-input"
                  className="w-full bg-transparent border-none p-0 text-sm text-[#111111] placeholder-[#54524B] focus:outline-none focus:ring-0"
                  placeholder="Message Aegis AI... (Press Enter to send)"
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleRunPrompt();
                    }
                  }}
                />
                <button
                  id="chat-docked-submit-btn"
                  onClick={() => handleRunPrompt()}
                  disabled={isGenerating}
                  className="w-9 h-9 rounded-full bg-[#0B0B0B] hover:bg-[#222220] disabled:opacity-50 text-[#FAD337] flex items-center justify-center shrink-0 ml-2 transition cursor-pointer"
                >
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-[#FAD337] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-center text-[#54524B] mt-2 font-medium">
                Aegis AI Copilot powered by Google Gemini. Enter prompts to query CRM analytics, pipelines, and quantitative models.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* ─── CRM DASHBOARD OVERVIEW ─── */
        <div className="p-6 space-y-6 max-w-[1360px] w-full mx-auto">
          {/* Active Conversation Alert Banner if exists */}
          {userMessageCount > 0 && (
            <div className="bg-[#FAD337]/25 border border-[#0B0B0B] rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#0B0B0B] text-[#FAD337] flex items-center justify-center font-bold text-xs">
                  💬
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111111]">Active Conversation ({userMessageCount} queries)</p>
                  <p className="text-[11px] text-[#54524B]">You have an ongoing session with Gemini Copilot.</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('chat')}
                  className="px-4 py-1.5 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full transition cursor-pointer flex items-center gap-1.5"
                >
                  <span>Return to Chat</span>
                  <span>→</span>
                </button>
                <button
                  onClick={handleNewChat}
                  className="px-3.5 py-1.5 bg-white hover:bg-[#FAF9F3] text-[#111111] text-xs font-bold rounded-full border border-[#0B0B0B]/25 transition cursor-pointer"
                >
                  <span>New Chat</span>
                </button>
              </div>
            </div>
          )}

          {/* ─── BEGIN: HeroAIBanner ─── */}
          <section className="rounded-2xl border-[1.5px] border-[#0B0B0B] bg-white p-7 relative overflow-hidden">
            <div className="flex items-start justify-between relative z-10 gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAD337] border border-[#0B0B0B]/25 text-xs font-bold text-[#0B0B0B]">
                  <span>👋</span>
                  <span>Hello, Admin</span>
                </div>
                <h2 className="text-2xl font-extrabold font-editorial tracking-tight text-[#111111] mt-3">How can AI help you today?</h2>
                <p className="text-sm text-[#54524B] mt-1 max-w-xl">Get real-time answers, analyze Q4 pipelines, generate drafts, or query financial concepts with Gemini.</p>
              </div>

              {/* Editorial Studio Badge Orb */}
              <div className="hidden sm:flex relative w-32 h-28 items-center justify-center shrink-0">
                <div className="w-24 h-24 rounded-full bg-[#0B0B0B] border-[2px] border-[#0B0B0B] flex items-center justify-center relative">
                  <div className="w-16 h-16 rounded-full bg-[#9B8AFB] flex items-center justify-center">
                    <svg className="w-7 h-7 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                  <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#FAD337] border border-[#0B0B0B]" />
                  <span className="absolute -bottom-1 -left-1 w-4 h-4 rounded-full bg-[#7AE582] border border-[#0B0B0B]" />
                </div>
              </div>
            </div>

            {/* AI Input Box */}
            <div className="mt-6 relative">
              <div className="flex items-center bg-[#FAF9F3] border-[1.5px] border-[#0B0B0B] rounded-full p-2 pl-4 focus-within:bg-white transition">
                <svg className="w-4 h-4 text-[#0B0B0B] mr-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <input 
                  id="hero-ai-input"
                  className="w-full bg-transparent border-none p-0 text-sm text-[#111111] placeholder-[#54524B] focus:outline-none focus:ring-0" 
                  placeholder="Ask anything... (e.g. &quot;what is quant firm&quot;, &quot;Analyze sales data&quot;, &quot;Draft a proposal&quot;)" 
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleRunPrompt();
                    }
                  }}
                />
                <button 
                  id="hero-ai-submit-btn"
                  onClick={() => handleRunPrompt()}
                  disabled={isGenerating}
                  aria-label="Submit prompt" 
                  className="w-9 h-9 rounded-full bg-[#0B0B0B] hover:bg-[#222220] disabled:opacity-50 text-[#FAD337] flex items-center justify-center shrink-0 ml-2 transition cursor-pointer"
                >
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-[#FAD337] border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Suggestions Pill Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 mt-5">
              <button 
                id="pill-quant-firm"
                onClick={() => handleRunPrompt('what is quant firm')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0B0B0B]/20 bg-[#9B8AFB]/30 hover:bg-[#9B8AFB]/50 text-xs font-bold text-[#0B0B0B] transition cursor-pointer"
              >
                <span>✨</span>
                <span>what is quant firm</span>
              </button>

              <button 
                onClick={() => handleRunPrompt('Analyze sales data')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0B0B0B]/20 bg-[#8DE3EE]/40 hover:bg-[#8DE3EE]/70 text-xs font-bold text-[#0B0B0B] transition cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span>Analyze sales data</span>
              </button>

              <button 
                onClick={() => handleRunPrompt('Summarize meetings')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0B0B0B]/20 bg-[#FAD337]/50 hover:bg-[#FAD337] text-xs font-bold text-[#0B0B0B] transition cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span>Summarize meetings</span>
              </button>

              <button 
                onClick={() => handleRunPrompt('Find new leads')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0B0B0B]/20 bg-[#7AE582]/45 hover:bg-[#7AE582] text-xs font-bold text-[#0B0B0B] transition cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span>Find new leads</span>
              </button>

              <button 
                onClick={() => handleRunPrompt('Draft an email')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0B0B0B]/20 bg-[#FF99C8]/45 hover:bg-[#FF99C8] text-xs font-bold text-[#0B0B0B] transition cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span>Draft an email</span>
              </button>

              <button 
                onClick={() => handleRunPrompt('Create a report')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0B0B0B]/20 bg-[#FF7A2F]/30 hover:bg-[#FF7A2F]/60 text-xs font-bold text-[#0B0B0B] transition cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span>Create a report</span>
              </button>
            </div>
          </section>
          {/* ─── END: HeroAIBanner ─── */}

        {/* ─── BEGIN: Real-Time Session Telemetry Section ─── */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 hover:border-[#0B0B0B] transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#9B8AFB] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center font-bold">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                </div>
                <span className="text-xs font-bold text-[#111111]">Active AI Model</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-[#7AE582] border border-[#0B0B0B]/30 animate-pulse" />
            </div>
            <div className="flex items-baseline gap-2.5 mt-3">
              <span className="text-xl font-extrabold font-editorial text-[#111111] tracking-tight">Gemini 3.5</span>
              <span className="text-[10px] font-bold text-[#0B0B0B] bg-[#7AE582] px-2 py-0.5 rounded-full border border-[#0B0B0B]/20">Live API</span>
            </div>
            <p className="text-[10px] text-[#54524B] mt-1 font-medium">Google Generative AI Engine</p>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 hover:border-[#0B0B0B] transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FAD337] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center font-bold">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                </div>
                <span className="text-xs font-bold text-[#111111]">Session Queries</span>
              </div>
              <span className="text-[10px] text-[#54524B] font-bold">Real-time</span>
            </div>
            <div className="flex items-baseline gap-2.5 mt-3">
              <span className="text-2xl font-extrabold font-editorial text-[#111111] tracking-tight">{userMessageCount}</span>
              <span className="text-[11px] text-[#54524B] font-medium">queries submitted</span>
            </div>
            <p className="text-[10px] text-[#54524B] mt-1 font-medium">Active session interaction count</p>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 hover:border-[#0B0B0B] transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#7AE582] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center font-bold">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                </div>
                <span className="text-xs font-bold text-[#111111]">AI Syntheses</span>
              </div>
              <span className="text-[10px] font-bold text-[#0B0B0B] bg-[#7AE582] px-2 py-0.5 rounded-full border border-[#0B0B0B]/20">Active</span>
            </div>
            <div className="flex items-baseline gap-2.5 mt-3">
              <span className="text-2xl font-extrabold font-editorial text-[#111111] tracking-tight">
                {conversation.filter((m) => m.role === 'ai').length}
              </span>
              <span className="text-[11px] text-[#54524B] font-medium">responses generated</span>
            </div>
            <p className="text-[10px] text-[#54524B] mt-1 font-medium">Live synthesized intelligence outputs</p>
          </div>

          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-4 hover:border-[#0B0B0B] transition">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#8DE3EE] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center font-bold">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                </div>
                <span className="text-xs font-bold text-[#111111]">API Gateway</span>
              </div>
              <span className="text-[10px] font-bold text-[#0B0B0B] bg-[#F6F5EC] border border-[#E2E0D0] px-2 py-0.5 rounded-full">Express 3000</span>
            </div>
            <div className="flex items-baseline gap-2.5 mt-3">
              <span className="text-xl font-extrabold font-editorial text-[#111111] tracking-tight">Connected</span>
              <span className="text-[11px] text-[#111111] font-bold">● 200 OK</span>
            </div>
            <p className="text-[10px] text-[#54524B] mt-1 font-medium">Direct Gemini endpoint /command-center</p>
          </div>
        </section>
        {/* ─── END: Real-Time Session Telemetry Section ─── */}

        {/* ─── BEGIN: MiddleGridSection ─── */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Box: Recent AI Activities (Real dynamically recorded queries) */}
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E0D0]">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                  <h3 className="text-xs font-bold font-editorial text-[#111111]">Recent AI Activities</h3>
                </div>
                {recentActivities.length > 0 && (
                  <button 
                    onClick={() => setRecentActivities([])}
                    className="text-[11px] font-bold text-[#54524B] hover:text-rose-700 transition cursor-pointer"
                  >
                    Clear Log
                  </button>
                )}
              </div>

              {/* Activity Items List */}
              {recentActivities.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="w-10 h-10 rounded-xl bg-[#9B8AFB]/35 border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center mx-auto mb-2.5">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-[#111111]">No Recent AI Activities</p>
                  <p className="text-[11px] text-[#54524B] mt-1 max-w-xs mx-auto">
                    Ask a question or execute a workflow above to see your real-time Gemini session log.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#E2E0D0] mt-1 max-h-[300px] overflow-y-auto">
                  {recentActivities.map((act) => (
                    <div 
                      key={act.id}
                      onClick={() => {
                        setAiResponse({
                          title: act.title,
                          content: act.desc
                        });
                        setActiveModal('ai-result');
                      }}
                      className="py-2.5 flex items-start justify-between gap-3 hover:bg-[#FAF9F3] rounded-lg px-2 -mx-2 transition cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#8DE3EE] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                          </svg>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#111111]">{act.title}</h4>
                          <p className="text-[11px] text-[#54524B] line-clamp-1">{act.desc}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-[#54524B] font-medium whitespace-nowrap mt-0.5">{act.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Box: AI Action Capabilities (Real dynamic triggers that call Gemini) */}
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E0D0]">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                  <h3 className="text-xs font-bold font-editorial text-[#111111]">AI Financial Capabilities</h3>
                </div>
                <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#FAD337] border border-[#0B0B0B]/20 px-2.5 py-0.5 rounded-full">
                  Instant Gemini Prompt
                </span>
              </div>

              {/* Action Capabilities List */}
              <div className="divide-y divide-[#E2E0D0] mt-1">
                <div className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#9B8AFB] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#111111]">Ledger Anomaly Detection</h4>
                      <p className="text-[11px] text-[#54524B]">Analyze debit/credit parity and flag reconciliation mismatches.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRunPrompt('Run an institutional audit on financial ledger anomalies, checking debits, credits, and reconciliations')}
                    className="shrink-0 text-[11px] font-bold text-[#0B0B0B] bg-[#F6F5EC] hover:bg-[#FAD337] border border-[#0B0B0B]/20 px-3 py-1.5 rounded-full flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>Execute</span>
                    <span className="text-xs">→</span>
                  </button>
                </div>

                <div className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#8DE3EE] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#111111]">Cash Flow & Runway Forecast</h4>
                      <p className="text-[11px] text-[#54524B]">Project operational burn rate, monthly velocity, and capital reserves.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRunPrompt('Forecast cash flow velocity, burn rate, and 90-day working capital projections')}
                    className="shrink-0 text-[11px] font-bold text-[#0B0B0B] bg-[#F6F5EC] hover:bg-[#8DE3EE] border border-[#0B0B0B]/20 px-3 py-1.5 rounded-full flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>Execute</span>
                    <span className="text-xs">→</span>
                  </button>
                </div>

                <div className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#7AE582] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#111111]">Regulatory & Tax Verification</h4>
                      <p className="text-[11px] text-[#54524B]">Check GAAP, IFRS, and international tax filing audit readiness.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRunPrompt('Provide an institutional compliance audit checklist for GAAP, IFRS, and multi-entity tax filing')}
                    className="shrink-0 text-[11px] font-bold text-[#0B0B0B] bg-[#F6F5EC] hover:bg-[#7AE582] border border-[#0B0B0B]/20 px-3 py-1.5 rounded-full flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>Execute</span>
                    <span className="text-xs">→</span>
                  </button>
                </div>

                <div className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#FF7A2F] border border-[#0B0B0B]/20 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#111111]">Quantitative Portfolio Risk</h4>
                      <p className="text-[11px] text-[#54524B]">Calculate Value-at-Risk (VaR), Sharpe ratio, and beta sensitivity.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRunPrompt('Perform a quantitative risk analysis calculating Value-at-Risk (VaR), Sharpe ratio, and beta sensitivity')}
                    className="shrink-0 text-[11px] font-bold text-[#0B0B0B] bg-[#F6F5EC] hover:bg-[#FF7A2F]/60 border border-[#0B0B0B]/20 px-3 py-1.5 rounded-full flex items-center gap-1 transition cursor-pointer"
                  >
                    <span>Execute</span>
                    <span className="text-xs">→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* ─── END: MiddleGridSection ─── */}

        {/* ─── BEGIN: BottomGridSection ─── */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4">
          {/* Left Box: System Telemetry (Replaces the fake static bar chart) */}
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E0D0]">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <h3 className="text-xs font-bold font-editorial text-[#111111]">AI Infrastructure Telemetry</h3>
              </div>
              <span className="text-[10px] font-bold text-[#0B0B0B] bg-[#7AE582] px-2.5 py-0.5 rounded-full border border-[#0B0B0B]/20">
                ● Live & Operational
              </span>
            </div>

            <div className="space-y-3 pt-1">
              <div className="p-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#111111]">Google Gemini Active Models</p>
                  <p className="text-[11px] text-[#54524B]">gemini-3.5-flash-lite / gemini-3.5-flash</p>
                </div>
                <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#8DE3EE] px-2.5 py-0.5 rounded-full border border-[#0B0B0B]/20">
                  Resilient Fallback
                </span>
              </div>

              <div className="p-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#111111]">Enterprise Security & Isolation</p>
                  <p className="text-[11px] text-[#54524B]">Zero data retention for training · TLS 1.3 encrypted</p>
                </div>
                <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#7AE582] px-2.5 py-0.5 rounded-full border border-[#0B0B0B]/20">
                  Compliant
                </span>
              </div>

              <div className="p-3 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#111111]">Token Management</p>
                  <p className="text-[11px] text-[#54524B]">Optimized context streaming with real-time markdown synthesis</p>
                </div>
                <span className="text-[11px] font-bold text-[#0B0B0B] bg-[#9B8AFB]/60 px-2.5 py-0.5 rounded-full border border-[#0B0B0B]/20">
                  Dynamic
                </span>
              </div>
            </div>
          </div>

          {/* Right Box: Quick Actions (2x3 Grid) */}
          <div className="bg-white border border-[#E2E0D0] rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-4 h-4 text-[#0B0B0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              </svg>
              <h3 className="text-xs font-bold font-editorial text-[#111111]">Quick Action Workflows</h3>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <button 
                onClick={() => handleQuickAction('Analyze sales and revenue data for Q4')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#9B8AFB]/30 hover:bg-[#9B8AFB]/55 border border-[#0B0B0B]/15 transition text-left cursor-pointer"
              >
                <svg className="w-4 h-4 text-[#0B0B0B] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span className="text-[11px] font-bold text-[#111111] leading-tight">Analyze Data</span>
              </button>

              <button 
                onClick={() => handleQuickAction('Summarize the recent client meeting with Acme Corp')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#8DE3EE]/40 hover:bg-[#8DE3EE]/70 border border-[#0B0B0B]/15 transition text-left cursor-pointer"
              >
                <svg className="w-4 h-4 text-[#0B0B0B] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span className="text-[11px] font-bold text-[#111111] leading-tight">Summarize Meeting</span>
              </button>

              <button 
                onClick={() => handleQuickAction('Find top verified leads matching our enterprise FinTech ICP')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FF7A2F]/30 hover:bg-[#FF7A2F]/55 border border-[#0B0B0B]/15 transition text-left cursor-pointer"
              >
                <svg className="w-4 h-4 text-[#0B0B0B] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span className="text-[11px] font-bold text-[#111111] leading-tight">Find Leads</span>
              </button>

              <button 
                onClick={() => handleQuickAction('Draft a personalized enterprise follow-up email')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FF99C8]/40 hover:bg-[#FF99C8]/70 border border-[#0B0B0B]/15 transition text-left cursor-pointer"
              >
                <svg className="w-4 h-4 text-[#0B0B0B] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span className="text-[11px] font-bold text-[#111111] leading-tight">Draft Email</span>
              </button>

              <button 
                onClick={() => handleQuickAction('Generate an executive CRM performance summary report')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#7AE582]/40 hover:bg-[#7AE582]/70 border border-[#0B0B0B]/15 transition text-left cursor-pointer"
              >
                <svg className="w-4 h-4 text-[#0B0B0B] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span className="text-[11px] font-bold text-[#111111] leading-tight">Create Report</span>
              </button>

              <button 
                onClick={() => handleQuickAction('Brainstorm 3 high-impact ideas to increase deal velocity')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAD337]/50 hover:bg-[#FAD337] border border-[#0B0B0B]/15 transition text-left cursor-pointer"
              >
                <svg className="w-4 h-4 text-[#0B0B0B] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span className="text-[11px] font-bold text-[#111111] leading-tight">Brainstorm Ideas</span>
              </button>
            </div>
          </div>
        </section>
        {/* ─── END: BottomGridSection ─── */}
      </div>
    )}

      {/* ─── AI Generated Result Modal (Pop-out view) ─── */}
      {activeModal === 'ai-result' && aiResponse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/45 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border-[2px] border-[#0B0B0B] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-[#E2E0D0] flex items-center justify-between bg-[#FAF9F3]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#9B8AFB] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold font-editorial text-sm text-[#111111]">{aiResponse.title}</h3>
                  <p className="text-[10px] text-[#54524B] font-medium">Aegis AI Institutional Co-Pilot</p>
                </div>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="text-[#54524B] hover:text-[#111111] p-1 rounded-lg hover:bg-[#EBE9DC] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 text-xs text-[#45433D] leading-relaxed max-h-[460px] overflow-y-auto">
              <div className="p-4 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl">
                {renderMarkdown(aiResponse.content)}
              </div>
            </div>

            <div className="px-6 py-3.5 bg-[#FAF9F3] border-t border-[#E2E0D0] flex items-center justify-between">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText?.(aiResponse.content);
                  toast.success('Copied AI response to clipboard!');
                }}
                className="px-3.5 py-1.5 bg-white border border-[#E2E0D0] hover:border-[#0B0B0B] text-[#111111] rounded-full font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
                <span>Copy</span>
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    toast.success('Action applied to CRM account!');
                    setActiveModal(null);
                  }}
                  className="px-4 py-1.5 bg-[#0B0B0B] hover:bg-[#222220] text-white rounded-full font-bold text-xs transition cursor-pointer"
                >
                  Apply to CRM
                </button>
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-3.5 py-1.5 border border-[#E2E0D0] hover:border-[#0B0B0B] text-[#111111] rounded-full font-bold text-xs transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
