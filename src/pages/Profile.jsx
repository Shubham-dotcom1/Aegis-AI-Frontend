import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { getStoredSession, isAdminSession } from '../services/apiClient';

export default function Profile() {
  const session = getStoredSession();
  const isAdmin = isAdminSession(session);
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('aegis_user_profile');
      if (saved) return JSON.parse(saved);
    } catch {}
    const nameParts = (session?.full_name || session?.email?.split('@')[0] || 'Workspace User').split(' ');
    return {
      firstName: nameParts[0] || 'Workspace',
      lastName: nameParts.slice(1).join(' ') || (isAdmin ? 'Admin' : 'User'),
      email: session?.email || 'user@aegis.ai',
      phone: '+1 (800) 555-0199',
      jobTitle: isAdmin ? 'Workspace Administrator' : 'Workspace User',
      department: session?.org_name || 'Finance Operations',
      location: session?.org_name || 'Workspace',
      bio: 'Using Aegis AI for isolated financial workflows, invoicing, CRM pipeline management, and document intelligence.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
    };
  });

  const handleSave = (e) => {
    e?.preventDefault();
    try { localStorage.setItem('aegis_user_profile', JSON.stringify(profile)); } catch {}
    toast.success('Profile updated successfully!');
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F6F5EC] min-h-screen text-[#111111] font-sans">
      {/* ─── Top Header Bar ─── */}
      <header className="h-16 px-6 bg-white border-b border-[#E2E0D0] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#FAD337] border border-[#0B0B0B]/20 text-[#0B0B0B] flex items-center justify-center font-bold">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold font-editorial text-[#111111] tracking-tight">Account Profile</h2>
          </div>
        </div>

        <button 
          onClick={handleSave}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold transition cursor-pointer"
        >
          <span>Save Changes</span>
        </button>
      </header>

      {/* ─── Profile Content ─── */}
      <div className="p-6 space-y-6 max-w-[1000px] w-full mx-auto">
        {/* Profile Card Banner */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl overflow-hidden">
          {/* Editorial Accent Top Banner */}
          <div className="h-28 bg-[#0B0B0B] border-b border-[#E2E0D0] relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-[#FAD337]/90"></div>
            <div className="absolute right-24 top-10 w-16 h-16 rounded-full bg-[#7AE582]/85"></div>
          </div>

          <div className="px-6 pb-6 pt-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative z-10">
            <div className="flex items-end gap-4">
              <img 
                src={profile.avatar} 
                alt={`${profile.firstName} ${profile.lastName}`} 
                className="w-24 h-24 rounded-2xl border-4 border-white object-cover bg-[#FAF9F3] shrink-0" 
              />
              <div className="mb-1">
                <h3 className="text-lg font-bold font-editorial text-[#111111] leading-tight">{profile.firstName} {profile.lastName}</h3>
                <p className="text-xs text-[#54524B]">{profile.jobTitle} • {profile.department}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#7AE582] text-[#0B0B0B] border border-[#0B0B0B]/20">
                    Active • Workspace Owner
                  </span>
                  <span className="text-[11px] text-[#54524B] font-medium">{profile.location}</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => toast('Profile photo upload dialog triggered')}
              className="px-4 py-1.5 border border-[#0B0B0B]/25 hover:border-[#0B0B0B] bg-[#F6F5EC] text-xs font-bold text-[#111111] rounded-full transition cursor-pointer self-start sm:self-end"
            >
              Change Avatar
            </button>
          </div>
        </div>

        {/* Profile Form Card */}
        <div className="bg-white border border-[#E2E0D0] rounded-2xl p-6 space-y-5">
          <h4 className="font-bold font-editorial text-sm text-[#111111] border-b border-[#E2E0D0] pb-3">Personal Information</h4>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-[#111111] block mb-1.5">First Name</label>
                <input 
                  type="text" 
                  value={profile.firstName} 
                  onChange={e => setProfile({ ...profile, firstName: e.target.value })}
                  className="w-full h-9 px-3 border border-[#E2E0D0] rounded-xl text-xs focus:border-[#0B0B0B] outline-none" 
                />
              </div>
              <div>
                <label className="font-bold text-[#111111] block mb-1.5">Last Name</label>
                <input 
                  type="text" 
                  value={profile.lastName} 
                  onChange={e => setProfile({ ...profile, lastName: e.target.value })}
                  className="w-full h-9 px-3 border border-[#E2E0D0] rounded-xl text-xs focus:border-[#0B0B0B] outline-none" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-[#111111] block mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  value={profile.email} 
                  onChange={e => setProfile({ ...profile, email: e.target.value })}
                  className="w-full h-9 px-3 border border-[#E2E0D0] rounded-xl text-xs focus:border-[#0B0B0B] outline-none" 
                />
              </div>
              <div>
                <label className="font-bold text-[#111111] block mb-1.5">Phone Number</label>
                <input 
                  type="text" 
                  value={profile.phone} 
                  onChange={e => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full h-9 px-3 border border-[#E2E0D0] rounded-xl text-xs focus:border-[#0B0B0B] outline-none" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-[#111111] block mb-1.5">Job Title</label>
                <input 
                  type="text" 
                  value={profile.jobTitle} 
                  onChange={e => setProfile({ ...profile, jobTitle: e.target.value })}
                  className="w-full h-9 px-3 border border-[#E2E0D0] rounded-xl text-xs focus:border-[#0B0B0B] outline-none" 
                />
              </div>
              <div>
                <label className="font-bold text-[#111111] block mb-1.5">Department</label>
                <input 
                  type="text" 
                  value={profile.department} 
                  onChange={e => setProfile({ ...profile, department: e.target.value })}
                  className="w-full h-9 px-3 border border-[#E2E0D0] rounded-xl text-xs focus:border-[#0B0B0B] outline-none" 
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-[#111111] block mb-1.5">Location</label>
              <input 
                type="text" 
                value={profile.location} 
                onChange={e => setProfile({ ...profile, location: e.target.value })}
                className="w-full h-9 px-3 border border-[#E2E0D0] rounded-xl text-xs focus:border-[#0B0B0B] outline-none" 
              />
            </div>

            <div>
              <label className="font-bold text-[#111111] block mb-1.5">Bio / Profile Summary</label>
              <textarea 
                rows="3" 
                value={profile.bio} 
                onChange={e => setProfile({ ...profile, bio: e.target.value })}
                className="w-full p-3 border border-[#E2E0D0] rounded-xl text-xs focus:border-[#0B0B0B] outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E0D0]">
              <button 
                type="button" 
                onClick={() => toast('Changes discarded')}
                className="px-4 py-2 border border-[#E2E0D0] text-xs font-bold rounded-full text-[#111111] hover:border-[#0B0B0B] transition cursor-pointer"
              >
                Discard
              </button>
              <button 
                type="submit" 
                className="px-5 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full transition cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
