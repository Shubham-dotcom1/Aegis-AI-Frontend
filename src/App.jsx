import React, { useEffect, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import OdooAppShowcase from './components/OdooAppShowcase';
import DashboardPreview from './components/DashboardPreview';
import PricingSection from './components/PricingSection';
import ReviewsSection from './components/ReviewsSection';
import IntegrationsSection from './components/IntegrationsSection';
import Footer from './components/Footer';

// Auth & Dashboard Layout / Odoo Modular Apps
import AuthPage from './pages/AuthPage';
import DashboardLayout from './pages/DashboardLayout';
import AppLauncher from './pages/AppLauncher';
import DashboardHome from './pages/DashboardHome';
import Analytics from './pages/Analytics';
import ContactsApp from './pages/ContactsApp';
import Documents from './pages/Documents';
import DocumentRequestsPage from './pages/DocumentRequestsPage';
import InvoicesLedger from './pages/InvoicesLedger';
import Deals from './pages/Deals';
import Notes from './pages/Notes';
import CalendarApp from './pages/CalendarApp';
import ReportsPage from './pages/ReportsPage';
import ProjectsPage from './pages/ProjectsPage';
import EmailInbox from './pages/EmailInbox';
import AICommandCenter from './pages/AICommandCenter';
import AIWorkflows from './pages/AIWorkflows';
import LedgersERPs from './pages/LedgersERPs';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import GlobalChatbot from './components/GlobalChatbot';
import { RequireAuth, RequireAdmin } from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

const PortalGate = React.lazy(() => import('./ops/PortalGate'));
const Organizations = React.lazy(() => import('./pages/Organizations'));
const ComplianceAudit = React.lazy(() => import('./pages/ComplianceAudit'));
const Settings = React.lazy(() => import('./pages/Settings'));

function LandingPage() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  return (
    <div className="min-h-screen bg-[#F6F5EC] text-[#111111] antialiased selection:bg-[#FAD337]/50 selection:text-[#0B0B0B]">
      <Navbar />
      <Hero />
      <OdooAppShowcase />
      <div id="preview">
        <DashboardPreview />
      </div>
      <PricingSection />
      <ReviewsSection />
      <IntegrationsSection />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1e1b2e',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff',
            fontSize: '13px',
            borderRadius: '10px',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Suspense fallback={<div className="min-h-screen bg-[#F6F5EC]" />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/callback" element={<AuthPage />} />
          <Route path="/portal-gate-9x7k" element={<PortalGate />} />
          <Route path="/apps" element={<Navigate to="/dashboard/apps" replace />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardLayout />
              </RequireAuth>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="apps" element={<AppLauncher />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="contacts" element={<ContactsApp />} />
            <Route path="clients" element={<ContactsApp />} />
            <Route path="companies" element={<ContactsApp />} />
            <Route
              path="organizations"
              element={
                <RequireAdmin>
                  <Organizations />
                </RequireAdmin>
              }
            />
            <Route path="notes" element={<Notes />} />
            <Route path="documents" element={<Documents />} />
            <Route path="requests" element={<DocumentRequestsPage />} />
            <Route path="calendar" element={<CalendarApp />} />
            <Route path="meetings" element={<CalendarApp />} />
            <Route path="deals" element={<Deals />} />
            <Route path="invoices" element={<InvoicesLedger />} />
            <Route path="inbox" element={<EmailInbox />} />
            <Route path="command-center" element={<AICommandCenter />} />
            <Route path="ai-command-center" element={<AICommandCenter />} />
            <Route path="workflows" element={<AIWorkflows />} />
            <Route path="ledgers" element={<LedgersERPs />} />
            <Route
              path="compliance"
              element={
                <RequireAdmin>
                  <ComplianceAudit />
                </RequireAdmin>
              }
            />
            <Route path="notifications" element={<Notifications />} />
            <Route
              path="settings"
              element={
                <RequireAdmin>
                  <Settings />
                </RequireAdmin>
              }
            />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <GlobalChatbot />
    </>
  );
}
