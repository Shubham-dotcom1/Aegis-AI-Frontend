import React, { useState } from 'react';
import { X, MessageSquare, StickyNote, Send } from 'lucide-react';

/**
 * Standard Odoo-style Sheet + Chatter slide-over/split layout for inspecting or editing a record.
 */
export default function RecordFormLayout({
  title,
  subtitle,
  statusSteps = [],
  currentStatus,
  onClose,
  headerActions,
  children,
  chatterLogs = [],
  onAddChatterNote,
}) {
  const [noteText, setNoteText] = useState('');

  const handleSubmitNote = (e) => {
    e.preventDefault();
    if (!noteText.trim() || !onAddChatterNote) return;
    onAddChatterNote(noteText.trim());
    setNoteText('');
  };

  return (
    <div className="bg-white border-[1.5px] border-[#0B0B0B] rounded-[20px] shadow-[0_14px_34px_-12px_rgba(11,11,11,0.1)] overflow-hidden flex flex-col">
      {/* Top Status & Action Bar */}
      <div className="px-5 py-3 border-b border-[#E2E0D0] bg-[#F6F5EC] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {headerActions}
          {statusSteps.length > 0 && (
            <div className="hidden sm:flex items-center border border-[#0B0B0B] rounded-full overflow-hidden bg-white text-[11px] font-bold">
              {statusSteps.map((step) => {
                const isCurrent =
                  step.toLowerCase() === (currentStatus || '').toLowerCase();
                return (
                  <span
                    key={step}
                    className={`px-3 py-1 border-r last:border-r-0 border-[#E2E0D0] ${
                      isCurrent
                        ? 'bg-[#FAD337] text-[#0B0B0B]'
                        : 'text-[#6E6C64]'
                    }`}
                  >
                    {step}
                  </span>
                );
              })}
            </div>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#EAE7D7] rounded-full transition-colors cursor-pointer"
            title="Close Record"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Sheet + Chatter Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Odoo Paper Form Sheet */}
        <div className="lg:col-span-7 p-6 border-b lg:border-b-0 lg:border-r border-[#E2E0D0]">
          <div className="mb-5">
            <h2 className="text-lg font-extrabold text-[#111111] tracking-tight">{title}</h2>
            {subtitle && <p className="text-xs text-[#6E6C64] mt-0.5">{subtitle}</p>}
          </div>
          {children}
        </div>

        {/* Right: Chatter (Notes & Activity Timeline) */}
        <div className="lg:col-span-5 bg-[#FAF9F3] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#111111] uppercase tracking-wider">
              <MessageSquare className="w-3.5 h-3.5 text-[#0B0B0B]" />
              <span>Chatter & Activity</span>
            </div>

            {onAddChatterNote && (
              <form onSubmit={handleSubmitNote} className="space-y-2">
                <textarea
                  rows={2}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Log an internal note or update..."
                  className="w-full p-2.5 text-xs bg-white border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B] resize-none text-[#111111]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0B0B0B] hover:bg-[#222220] text-white text-[11px] font-bold rounded-full transition-colors cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Log Note</span>
                </button>
              </form>
            )}

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 pt-2">
              {chatterLogs.length === 0 ? (
                <div className="text-xs text-[#6E6C64] py-4 text-center border border-dashed border-[#DFDDD0] rounded-xl bg-white">
                  <StickyNote className="w-4 h-4 mx-auto mb-1 text-[#9E9B8F]" />
                  No activity logged yet.
                </div>
              ) : (
                chatterLogs.map((log, i) => (
                  <div key={i} className="bg-white border border-[#E2E0D0] rounded-xl p-2.5 text-xs">
                    <div className="flex items-center justify-between text-[10px] text-[#6E6C64] mb-1">
                      <span className="font-bold text-[#111111]">{log.author || 'System'}</span>
                      <span>{log.time || 'Recent'}</span>
                    </div>
                    <p className="text-[#45433D] leading-relaxed">{log.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
