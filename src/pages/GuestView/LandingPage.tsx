// src/pages/GuestView/LandingPage.tsx

import React, { useEffect } from "react";
import Navbar from "@/pages/GuestView/Navbar";
import HeroSection from "@/pages/GuestView/HeroSection";
import ObeCycleSection from "@/pages/GuestView/ObeCycleSection";
// import PricingSection from "@/pages/GuestView/PricingSection";
import StorySection from "@/pages/GuestView/StorySection";
import StakeholdersSection from "@/pages/GuestView/StakeholdersSection";
import CTASection from "@/pages/GuestView/CTASection";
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

  // Prevent printing and downloading (Right-click, Keyboard shortcuts, Dragging)
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent Print (Ctrl + P) and Save (Ctrl + S)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P' || e.key === 's' || e.key === 'S')) {
        e.preventDefault();
      }
      // Prevent F12 and Ctrl + Shift + I (Inspect tools)
      if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'i' || e.key === 'I'))) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
      window.removeEventListener("keydown", handleKeyDown);
    };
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
          <ObeCycleSection />
        </FadeInSection>

        <FadeInSection>
          <StorySection />
        </FadeInSection>
        
        <FadeInSection>
          <StakeholdersSection />
        </FadeInSection>
        
        {/* <FadeInSection>
          <PricingSection />
        </FadeInSection> */}

        <FadeInSection>
          <CTASection />
        </FadeInSection>
      </main>

      {/* Footer */}
      <FooterSection />
    </div>
  );
};

export default LandingPage;
