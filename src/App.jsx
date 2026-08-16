import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import OperationsWorkflow from './components/OperationsWorkflow';
import TrustSection from './components/TrustSection';
import ProblemSection from './components/ProblemSection';
import SolutionSection from './components/SolutionSection';
import BentoFeatures from './components/BentoFeatures';
import DashboardPreview from './components/DashboardPreview';
import ProcessSection from './components/ProcessSection';
import StatsSection from './components/StatsSection';
import CTASection from './components/CTASection';
import Footer from './components/Footer';

// Dashboard Layout & Pages
import DashboardLayout from './pages/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import Analytics from './pages/Analytics';
import Clients from './pages/Clients';
import Organizations from './pages/Organizations';
import Documents from './pages/Documents';
import InvoicesLedger from './pages/InvoicesLedger';
import EmailInbox from './pages/EmailInbox';
import AICommandCenter from './pages/AICommandCenter';
import AIWorkflows from './pages/AIWorkflows';
import LedgersERPs from './pages/LedgersERPs';
import ComplianceAudit from './pages/ComplianceAudit';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import GlobalChatbot from './components/GlobalChatbot';
import { Toaster } from 'react-hot-toast';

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
    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FCFCFB] text-[#111111] antialiased selection:bg-blue-100 selection:text-blue-900">
      <Navbar />
      <Hero />
      <OperationsWorkflow />
      <TrustSection />
      <ProblemSection />
      <SolutionSection />
      <BentoFeatures />
      <DashboardPreview />
      <ProcessSection />
      <StatsSection />
      <CTASection />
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
            background: 'rgba(10, 10, 15, 0.85)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff',
            fontSize: '14px',
            borderRadius: '12px'
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="analytics" element={<Analytics />} />
          
          <Route path="clients" element={<Clients />} />
          <Route path="organizations" element={<Organizations />} />
          <Route path="documents" element={<Documents />} />
          <Route path="invoices" element={<InvoicesLedger />} />
          <Route path="inbox" element={<EmailInbox />} />
          <Route path="command-center" element={<AICommandCenter />} />
          <Route path="workflows" element={<AIWorkflows />} />
          <Route path="ledgers" element={<LedgersERPs />} />
          <Route path="compliance" element={<ComplianceAudit />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
      <GlobalChatbot />
    </>
  );
}

