// src/pages/GuestView/LandingPage.tsx

import React, { useEffect } from "react";
import Navbar from "@/pages/GuestView/Navbar";
import HeroSection from "@/pages/GuestView/HeroSection";
import ShowcaseSection from "@/pages/GuestView/ShowcaseSection";
import FeaturesSection from "@/pages/GuestView/FeaturesSection";
import PricingSection from "@/pages/GuestView/PricingSection";
import FooterSection from "@/pages/GuestView/FooterSection";
import "@/pages/GuestView/landingPage.css";

const LandingPage: React.FC = () => {
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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
