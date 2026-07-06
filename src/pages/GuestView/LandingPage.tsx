// src/pages/GuestView/LandingPage.tsx

import React, { useEffect } from "react";
import Navbar from "@/pages/GuestView/Navbar";
import HeroSection from "@/pages/GuestView/HeroSection";
import ShowcaseSection from "@/pages/GuestView/ShowcaseSection";
import FeaturesSection from "@/pages/GuestView/FeaturesSection";
import PricingSection from "@/pages/GuestView/PricingSection";
import StorySection from "@/pages/GuestView/StorySection";
import FooterSection from "@/pages/GuestView/FooterSection";
import "@/pages/GuestView/landingPage.css";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { routes } from "@/config/routes";
import LoadingSpinner from "@/components/loadingSpinner";

const FadeInSection: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isVisible, setVisible] = React.useState(false);
  const domRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const currentRef = domRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -50px 0px" }
    );

    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  return (
    <div
      ref={domRef}
      className={`fade-in-section ${isVisible ? "is-visible" : ""}`}
    >
      {children}
    </div>
  );
};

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
        <FadeInSection>
          <HeroSection />
        </FadeInSection>

        <FadeInSection>
          <StorySection />
        </FadeInSection>
        
        <FadeInSection>
          <ShowcaseSection />
        </FadeInSection>
        
        <FadeInSection>
          <FeaturesSection />
        </FadeInSection>
        
        <FadeInSection>
          <PricingSection />
        </FadeInSection>
      </main>

      {/* Footer */}
      <FooterSection />
    </div>
  );
};

export default LandingPage;
