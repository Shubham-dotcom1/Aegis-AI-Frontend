import React, { useEffect } from 'react';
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

export default function App() {
  useEffect(() => {
    // Initialize Lenis smooth scrolling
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
