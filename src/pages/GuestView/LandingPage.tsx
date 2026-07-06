// src/pages/GuestView/LandingPage.tsx

import React, { useEffect } from "react";
import Navbar from "@/pages/GuestView/Navbar";
import HeroSection from "@/pages/GuestView/HeroSection";
import ShowcaseSection from "@/pages/GuestView/ShowcaseSection";
import FeaturesSection from "@/pages/GuestView/FeaturesSection";
import PricingSection from "@/pages/GuestView/PricingSection";
import FooterSection from "@/pages/GuestView/FooterSection";
import "@/pages/GuestView/landingPage.css";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { routes } from "@/config/routes";
import LoadingSpinner from "@/components/loadingSpinner";

const LandingPage: React.FC = () => {
  const auth = useAuth();
  const navigate = useNavigate();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (!auth.isLoading && auth.isAuthenticated) {
      navigate(routes.dashboard, { replace: true });
    }
  }, [auth.isLoading, auth.isAuthenticated, navigate]);

  if (auth.isLoading || auth.isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="landing-page-root min-h-screen bg-[#FAF9F6]">
      {/* Sticky Header */}
      <Navbar />

      {/* Page Sections */}
      <main>
        <HeroSection />
        <ShowcaseSection />
        <FeaturesSection />
        <PricingSection />
      </main>

      {/* Footer */}
      <FooterSection />
    </div>
  );
};

export default LandingPage;
