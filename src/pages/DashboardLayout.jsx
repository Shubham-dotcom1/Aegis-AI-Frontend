import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  LayoutGrid,
  Clock,
  MessageSquare,
  Building2,
  Sparkles,
  LogOut,
  User,
  Settings,
  Globe,
  Menu,
  X,
} from 'lucide-react';
import {
  apiClient,
  clearWorkspaceCaches,
  getStoredSession,
  isAdminSession
} from '../services/apiClient';
import { ODOO_MODULES, resolveModuleByPath } from '../config/odooModules';
import AegisLogo from '../components/AegisLogo';

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const session = getStoredSession();
  const isAdmin = isAdminSession(session);
  const visibleModules = ODOO_MODULES.filter((mod) => !mod.adminOnly || isAdmin);

  const [orgName, setOrgName] = useState(session?.org_name || 'Workspace');
  const [notificationCount, setNotificationCount] = useState(0);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAppDrawer, setShowAppDrawer] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeModule = resolveModuleByPath(location.pathname);

  useEffect(() => {
    async function loadShellMeta() {
      try {
        const [orgRes, notifRes, reqRes] = await Promise.all([
          apiClient.get('/organizations'),
          apiClient.get('/notifications'),
          apiClient.get('/requests'),
        ]);

        const rawOrgs = Array.isArray(orgRes?.data) ? orgRes.data : [];
        const rawNotifs = Array.isArray(notifRes?.data) ? notifRes.data : [];
        const rawReqs = Array.isArray(reqRes?.data) ? reqRes.data : [];

        if (rawOrgs.length > 0 && rawOrgs[0].name) {
          setOrgName(rawOrgs[0].name);
        }
        setNotificationCount(rawNotifs.filter((n) => !n.is_read).length);
        setPendingRequestsCount(rawReqs.filter((r) => r.status !== 'completed').length);
      } catch (err) {
        console.error('Failed to load workspace header metadata:', err);
      }
    }
    loadShellMeta();
  }, [location.pathname]);

  const handleSignOut = () => {
    clearWorkspaceCaches();
    setShowProfileMenu(false);
    toast.success('Signed out of account');
    navigate('/auth');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5EC] text-[#111111] antialiased font-sans">
      {/* ─── Editorial Warm Cream & Black Top Module Bar ─── */}
      <header className="h-14 bg-[#F6F5EC]/95 backdrop-blur-md border-b border-[#E2E0D0] px-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2 min-w-0">
          {/* 9-dot App Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                if (location.pathname === '/dashboard/apps') {
                  navigate('/dashboard');
                } else {
                  setShowAppDrawer((v) => !v);
                }
              }}
              onDoubleClick={() => {
                setShowAppDrawer(false);
                navigate('/dashboard/apps');
              }}
              title="App Switcher"
              className="p-2 rounded-lg bg-[#EAE7D7] hover:bg-[#DFDCC9] text-[#0B0B0B] transition-colors flex items-center justify-center cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>

            {showAppDrawer && (
              <div className="absolute left-0 top-full mt-2 w-80 bg-white text-[#111111] border-[1.5px] border-[#0B0B0B] rounded-2xl shadow-xl p-3 z-50">
                <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-[#EFECE0]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E6C64]">
                    Switch Application
                  </span>
                  <button
                    onClick={() => {
                      setShowAppDrawer(false);
                      navigate('/dashboard/apps');
                    }}
                    className="text-[11px] font-bold text-[#0B0B0B] hover:underline cursor-pointer"
                  >
                    Full App Grid →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {visibleModules.map((mod) => (
                    <button
                      key={mod.id}
                      onClick={() => {
                        setShowAppDrawer(false);
                        navigate(mod.homePath);
                      }}
                      className={`flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                        activeModule?.id === mod.id
                          ? 'bg-[#0B0B0B] text-white'
                          : 'hover:bg-[#F6F5EC] text-[#222220]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#0B0B0B]/20"
                        style={{ backgroundColor: mod.swatch || '#FAD337' }}
                      />
                      <span className="truncate">{mod.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Active Module Brand / Title */}
          <button
            onClick={() => navigate(activeModule ? activeModule.homePath : '/dashboard/apps')}
            className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-[#EAE7D7]/60 transition-colors cursor-pointer shrink-0"
          >
            <AegisLogo className="w-4 h-4 shrink-0" />
            <span className="font-extrabold text-sm tracking-tight text-[#0B0B0B]">
              {activeModule ? activeModule.name : 'Aegis AI'}
            </span>
          </button>

          <div className="hidden md:block h-4 w-px bg-[#DFDDD0] mx-1" />

          {/* Module Horizontal Menus */}
          {activeModule && (
            <nav className="hidden md:flex items-center gap-1 overflow-x-auto">
              {activeModule.menus.map((menu) => (
                <NavLink
                  key={menu.path}
                  to={menu.path}
                  end={Boolean(menu.end)}
                  className={({ isActive }) =>
                    `px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#0B0B0B] text-white font-semibold'
                        : 'text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#EAE7D7]/70'
                    }`
                  }
                >
                  {menu.label}
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        {/* Right Utilities */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => navigate('/dashboard/command-center')}
            title="AI Command Center"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAD337] hover:bg-[#F4C81A] border border-[#0B0B0B] text-xs font-bold text-[#0B0B0B] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">AI Copilot</span>
          </button>

          <button
            onClick={() => navigate('/dashboard/requests')}
            title="Client Document Requests & Reminders"
            className="relative p-2 rounded-lg text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#EAE7D7]/70 transition-colors cursor-pointer"
          >
            <Clock className="w-4 h-4" />
            {pendingRequestsCount > 0 && (
              <span className="absolute top-1 right-1 bg-[#FF7A2F] text-[#0B0B0B] text-[9px] font-extrabold px-1 rounded-full leading-tight">
                {pendingRequestsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => navigate('/dashboard/inbox')}
            title="Discuss & Email Inbox"
            className="relative p-2 rounded-lg text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#EAE7D7]/70 transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 bg-[#0B0B0B] text-white text-[9px] font-bold px-1 rounded-full leading-tight">
                {notificationCount}
              </span>
            )}
          </button>

          {isAdmin && (
            <button
              onClick={() => navigate('/dashboard/organizations')}
              title="Manage Companies"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white border border-[#DFDDD0] hover:border-[#0B0B0B] text-xs font-semibold text-[#111111] transition-colors cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-[#54524B]" />
              <span className="max-w-[120px] truncate">{orgName}</span>
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setShowProfileMenu((v) => !v)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full hover:bg-[#EAE7D7]/70 transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[#0B0B0B] text-[#FAD337] flex items-center justify-center text-[11px] font-bold">
                {(session?.full_name || session?.email || orgName).substring(0, 2).toUpperCase()}
              </div>
              <span className="hidden lg:inline text-xs font-bold text-[#111111] max-w-[120px] truncate">
                {session?.email || 'Account'}
              </span>
              {isAdmin && (
                <span className="hidden sm:inline px-2 py-0.5 rounded-full text-[9.5px] font-extrabold border border-[#0B0B0B]/20 bg-[#FAD337] text-[#0B0B0B]">
                  ADMIN
                </span>
              )}
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 top-full mt-2 w-60 bg-white text-[#111111] border-[1.5px] border-[#0B0B0B] rounded-2xl shadow-xl p-1.5 z-50 text-xs">
                <div className="px-3 py-2 border-b border-[#EFECE0] mb-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#111111] truncate">{orgName}</p>
                    {isAdmin && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-[#FAD337] text-[#0B0B0B]">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#54524B] truncate mt-0.5">
                    {session?.email || 'Signed-in Account'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/dashboard/apps');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-[#F6F5EC] rounded-xl text-[#111111] font-medium flex items-center gap-2 cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#54524B]" />
                  <span>All Applications</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/dashboard/profile');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-[#F6F5EC] rounded-xl text-[#111111] font-medium flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#54524B]" />
                  <span>My Profile</span>
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/dashboard/settings');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#F6F5EC] rounded-xl text-[#111111] font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#54524B]" />
                    <span>Settings &amp; Team</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-[#F6F5EC] rounded-xl text-[#111111] font-medium flex items-center gap-2 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#54524B]" />
                  <span>Public Website</span>
                </button>
                <div className="border-t border-[#EFECE0] my-1" />
                <button
                  onClick={handleSignOut}
                  className="w-full text-left px-3 py-2 hover:bg-rose-50 rounded-xl text-rose-600 font-bold flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-nearblack cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && activeModule && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 py-2 flex flex-wrap gap-1.5">
          {activeModule.menus.map((menu) => (
            <NavLink
              key={menu.path}
              to={menu.path}
              end={Boolean(menu.end)}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3 py-1 rounded-full text-xs font-semibold ${
                  isActive ? 'bg-nearblack text-white' : 'bg-gray-100 text-gray-700'
                }`
              }
            >
              {menu.label}
            </NavLink>
          ))}
        </div>
      )}

      <main className="flex-1 flex flex-col min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
