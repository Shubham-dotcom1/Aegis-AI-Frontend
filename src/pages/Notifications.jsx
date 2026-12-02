import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchNotifs();
  }, []);

  const fetchNotifs = async () => {
    try {
      const res = await apiClient.get('/notifications');
      if (res.data && Array.isArray(res.data)) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.warn('Notifications API degraded gracefully:', err);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read.');
  };

  const handleClearAll = () => {
    setNotifications([]);
    toast('Notification center cleared.', { icon: '🧹' });
  };

  const handleToggleRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const handleDelete = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast.success('Notification dismissed.');
  };

  const filteredNotifs = useMemo(() => {
    return notifications.filter(n => {
      if (filter === 'Unread') return !n.read;
      if (filter !== 'All' && n.category !== filter) return false;
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F6F5EC] min-h-screen text-[#111111] font-sans">
      {/* ─── Top Header Bar ─── */}
      <header className="h-16 px-6 bg-white border-b border-[#E2E0D0] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#7AE582] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center font-bold">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold font-editorial text-[#111111] tracking-tight">Notification Center</h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF99C8] text-[#0B0B0B] border border-[#0B0B0B]/20">
                {unreadCount} new
              </span>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button 
            onClick={handleMarkAllRead}
            className="px-3.5 py-1.5 text-xs font-bold rounded-full bg-[#F6F5EC] hover:bg-[#EBE9DC] text-[#111111] border border-[#0B0B0B]/20 transition cursor-pointer"
          >
            Mark all as read
          </button>
          <button 
            onClick={handleClearAll}
            className="px-3.5 py-1.5 text-xs font-bold rounded-full hover:bg-[#FF99C8]/25 text-rose-700 border border-transparent transition cursor-pointer"
          >
            Clear all
          </button>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <div className="p-6 space-y-5 max-w-[900px] w-full mx-auto">
        {/* Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {['All', 'Unread', 'Deals', 'Compliance', 'Security', 'Billing'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                filter === cat
                  ? 'bg-[#FAD337] text-[#0B0B0B] border border-[#0B0B0B]'
                  : 'bg-white border border-[#E2E0D0] text-[#54524B] hover:border-[#0B0B0B] hover:text-[#111111]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Notifications List Card */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl divide-y divide-[#E2E0D0] overflow-hidden">
          {filteredNotifs.length === 0 ? (
            <div className="p-12 text-center text-[#54524B] text-xs">
              <div className="w-12 h-12 rounded-full bg-[#F6F5EC] border border-[#E2E0D0] text-[#54524B] mx-auto flex items-center justify-center mb-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
              </div>
              <p className="font-bold font-editorial text-[#111111]">All caught up!</p>
              <p className="mt-1">No notifications matching this filter.</p>
            </div>
          ) : (
            filteredNotifs.map((item) => (
              <div 
                key={item.id} 
                className={`p-4 flex items-start justify-between gap-4 transition hover:bg-[#FAF9F3] ${
                  !item.read ? 'bg-[#FAD337]/10' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 mt-0.5 border border-[#0B0B0B]/10`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs text-[#111111]">{item.title}</h4>
                      {!item.read && <span className="w-2 h-2 rounded-full bg-[#0B0B0B] shrink-0"></span>}
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F6F5EC] border border-[#E2E0D0] text-[#54524B] font-bold">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-[#54524B] mt-1 leading-relaxed">{item.desc}</p>
                    <span className="text-[10px] text-[#54524B] font-medium mt-1 inline-block">{item.time}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button 
                    onClick={() => handleToggleRead(item.id)}
                    className="p-1.5 rounded-lg text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#FAD337]/40 transition cursor-pointer"
                    title={item.read ? 'Mark as unread' : 'Mark as read'}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg text-[#54524B] hover:text-rose-700 hover:bg-[#FF99C8]/30 transition cursor-pointer"
                    title="Dismiss"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
