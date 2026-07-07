import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, Zap } from "lucide-react";
import valleyOfDeathImg from "@/assets/valley_of_death.png";

export const StorySection: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);

  return (
    <section
      id="story"
      className="relative pt-0 pb-16 sm:pb-24 bg-[#FAF7F5] overflow-hidden border-b border-[#EEDDCC]/40"
    >
      {/* Subtle decorative background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />  <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[450px] h-[100px] rounded-full bg-gradient-to-br from-[#993300]/5 via-transparent to-transparent blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-[1550px] mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* Left Column: Vision & Emotional Copy (5/12 width) */}
          <div className="lg:col-span-5 space-y-6 text-left flex flex-col justify-center">

            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#993300]/10 border border-[#993300]/20 text-[#993300] text-xs sm:text-sm font-semibold uppercase tracking-wider w-fit">
              <Zap size={11} className="animate-pulse" />
              <span>Innovation Lifecycle & Continuity</span>
            </div>

            {/* Headline */}
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#1B4332] leading-tight tracking-tight">
              Every Abandoned Project is a Lost Opportunity. <br />
              <span className="text-[#993300]">We Make Sure It Isn't.</span>
            </h2>

            {/* Core Paragraphs */}
            <div className="space-y-4 text-base sm:text-lg text-[#3E2C20]/80 font-normal leading-relaxed">
              <p>
                Every year, institutions invest significant effort into student and research projects, yet many promising innovations are abandoned before they reach real-world impact. Whether due to graduating teams, fragmented documentation, funding gaps, or the well-known Innovation Valley of Death (TRL 4–7), valuable ideas often disappear despite demonstrating strong technical and market potential.
              </p>
              <p className="text-[#5E4B42]/80 text-sm sm:text-base font-normal leading-relaxed">
                Sthitih transforms these abandoned innovations into institutional assets by evaluating their commercialization readiness, preserving project knowledge, recommending the right skills and resources at the right time, and enabling future teams to continue where others left off—ensuring innovation evolves instead of starting over.
              </p>
            </div>

            {/* Supporting Points List with full subtext detail */}
            <div className="space-y-4 pt-5 border-t border-[#EEDDCC]/50">

              {/* Point 1 */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5.5 h-5.5 rounded-full bg-[#2D6A4F]/15 flex items-center justify-center text-[#2D6A4F] mt-0.5 shadow-sm">
                  <Check size={11} className="stroke-[3]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm sm:text-base font-bold text-[#1B4332] leading-snug">
                    Preserve institutional innovation beyond graduating teams
                  </h4>
                  <p className="text-xs sm:text-sm text-[#5E4B42]/75 font-normal">
                    Capture, document and retain valuable projects before they're lost.
                  </p>
                </div>
              </div>

              {/* Point 2 */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5.5 h-5.5 rounded-full bg-[#2D6A4F]/15 flex items-center justify-center text-[#2D6A4F] mt-0.5 shadow-sm">
                  <Check size={11} className="stroke-[3]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm sm:text-base font-bold text-[#1B4332] leading-snug">
                    Identify high-potential projects ready for revival
                  </h4>
                  <p className="text-xs sm:text-sm text-[#5E4B42]/75 font-normal">
                    Expert evaluation, market potential analysis and TRL assessment.
                  </p>
                </div>
              </div>

              {/* Point 3 */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5.5 h-5.5 rounded-full bg-[#2D6A4F]/15 flex items-center justify-center text-[#2D6A4F] mt-0.5 shadow-sm">
                  <Check size={11} className="stroke-[3]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm sm:text-base font-bold text-[#1B4332] leading-snug">
                    Bridge research to commercialization through intelligent mapping
                  </h4>
                  <p className="text-xs sm:text-sm text-[#5E4B42]/75 font-normal">
                    Right skills. Right time. Right resources. Right impact.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Large Infographic Card (7/12 width) */}
          <div className="lg:col-span-7 w-full flex items-center justify-center">
            <div
              className="bg-white border border-[#EEDDCC] rounded-3xl p-1.5 sm:p-2 shadow-xl shadow-[#993300]/5 overflow-hidden w-full flex items-center justify-center cursor-zoom-in hover:shadow-2xl hover:shadow-[#993300]/10 transition-all duration-300"
              onClick={() => setIsModalOpen(true)}
            >
              <img
                src={valleyOfDeathImg}
                alt="Sthitih Project Continuity Journey"
                className="w-full h-auto object-contain rounded-[22px] hover:scale-[1.005] transition-transform duration-300"
              />
            </div>
          </div>

        </div>
      </div>

      {/* Fullscreen Blur Lightbox Modal */}
      {isModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/20 backdrop-blur-md cursor-zoom-out"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="relative max-w-[95vw] max-h-[95vh] flex items-center justify-center p-4 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={valleyOfDeathImg}
              alt="Sthitih Project Continuity Journey Fullscreen"
              className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl border border-white/10"
            />
            <button
              className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-full p-2.5 transition-all focus:outline-none"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(false);
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};

export default StorySection;
