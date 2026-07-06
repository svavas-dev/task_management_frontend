// src/pages/GuestView/StakeholdersSection.tsx

import React, { useState, useEffect, useRef } from "react";
import { Check, Landmark, Users, GraduationCap, ClipboardList, Star } from "lucide-react";

export const StakeholdersSection: React.FC = () => {
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold: 0.05 }
    );
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section 
      ref={sectionRef}
      id="stakeholders" 
      className="relative -mt-6 pt-0 pb-14 sm:pb-16 bg-[#FAF7F5] overflow-hidden border-b border-[#EEDDCC]/40 animate-fade-in"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {/* Background accents: Warm clay and gold glowing orbs */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-[#993300]/5 to-transparent blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-[1550px] mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className={`text-center max-w-3xl mx-auto mb-10 transition-all duration-1000 transform ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>


          <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-black text-transparent bg-clip-text bg-gradient-to-r from-[#993300] via-[#5E4B42] to-[#1B4332] leading-tight tracking-tight mb-3">
            One Ecosystem. Every Stakeholder. Infinite Impact.
          </h2>
          <p className="text-xs sm:text-sm text-[#5E4B42] font-semibold leading-relaxed">
            Sthitih unifies people, projects and processes to build a sustainable innovation culture across your entire institution.
          </p>
        </div>

        {/* --- Responsive Bento Grid: 4 horizontal columns visible AT ONCE with no vertical stacking on desktop --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch w-full">
          
          {/* Card 1: University & HEI (Brown Accent) */}
          <div className={`transition-all duration-1000 delay-[150ms] transform ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
            <div className="relative h-full rounded-3xl bg-[#BFB09C]/35 border border-[#BFB09C]/50 shadow-md p-5 hover:shadow-xl hover:bg-[#BFB09C]/45 transition-all duration-300 flex flex-col justify-between group">
              
              <div className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-[#993300] shadow-sm group-hover:rotate-[15deg] transition-transform duration-300">
                    <Landmark size={16} />
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-[#993300] uppercase tracking-wide">University & HEI</h3>
                </div>

                <ul className="space-y-2 text-left pt-2 border-t border-[#BFB09C]/35">
                  {[
                    "Centre of Excellence & Performance monitoring",
                    "Research & Publications tracking and support",
                    "IPR & Technology Transfer to Industry",
                    "Start-Up Ecosystem Management",
                    "Faculty & Student Development",
                    "Grant-Fund Deployment & Monitoring"
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[11.5px] font-bold text-[#3E2C20]/95 leading-tight hover:translate-x-0.5 transition-transform duration-200">
                      <Check size={11} className="mt-0.5 flex-shrink-0 text-[#993300] stroke-[3.5]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-4 pt-2.5 border-t border-[#BFB09C]/20">
                <p className="text-[9.5px] font-black text-[#993300] bg-white/40 rounded-lg py-1 text-center uppercase tracking-wide">
                  Real-time growth insights
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: School/Department (Green Accent) */}
          <div className={`transition-all duration-1000 delay-[300ms] transform ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
            <div className="relative h-full rounded-3xl bg-[#BFB09C]/25 border border-[#BFB09C]/40 shadow-md p-5 hover:shadow-xl hover:bg-[#BFB09C]/35 transition-all duration-300 flex flex-col justify-between group">
              
              <div className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-[#1B4332] shadow-sm group-hover:rotate-[15deg] transition-transform duration-300">
                    <Users size={16} />
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-[#1B4332] uppercase tracking-wide">School / Department</h3>
                </div>

                <ul className="space-y-2 text-left pt-2 border-t border-[#BFB09C]/35">
                  {[
                    "Project & Course Outcomes Tracking",
                    "Student Skill & Performance Analytics",
                    "Faculty Development & Workload",
                    "Budget & Resource Management",
                    "Industry Connect & Outreach"
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[11.5px] font-bold text-[#3E2C20]/90 leading-tight hover:translate-x-0.5 transition-transform duration-200">
                      <Check size={11} className="mt-0.5 flex-shrink-0 text-[#1B4332] stroke-[3.5]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-4 pt-2.5 border-t border-[#BFB09C]/20">
                <p className="text-[9.5px] font-black text-[#1B4332] bg-white/40 rounded-lg py-1 text-center uppercase tracking-wide">
                  Visibility & alignment
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Faculty/Staff (Slate Accent) */}
          <div className={`transition-all duration-1000 delay-[450ms] transform ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
            <div className="relative h-full rounded-3xl bg-[#BFB09C]/25 border border-[#BFB09C]/40 shadow-md p-5 hover:shadow-xl hover:bg-[#BFB09C]/35 transition-all duration-300 flex flex-col justify-between group">
              
              <div className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-[#A89888] shadow-sm group-hover:rotate-[15deg] transition-transform duration-300">
                    <ClipboardList size={16} />
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-[#5E4B42] uppercase tracking-wide">Faculty / Staff</h3>
                </div>

                <ul className="space-y-2 text-left pt-2 border-t border-[#BFB09C]/35">
                  {[
                    "Research & Publication Management",
                    "Learning Outcomes Design & Mapping",
                    "Student Project Mentoring & Support",
                    "Professional Growth & Recognition",
                    "Collaboration & Knowledge Sharing"
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[11.5px] font-bold text-[#3E2C20]/90 leading-tight hover:translate-x-0.5 transition-transform duration-200">
                      <Check size={11} className="mt-0.5 flex-shrink-0 text-[#A89888] stroke-[3.5]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-4 pt-2.5 border-t border-[#BFB09C]/20">
                <p className="text-[9.5px] font-black text-[#5E4B42] bg-white/40 rounded-lg py-1 text-center uppercase tracking-wide">
                  Empowering educators
                </p>
              </div>
            </div>
          </div>

          {/* Card 4: Students (Brown Accent) */}
          <div className={`transition-all duration-1000 delay-[600ms] transform ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
            <div className="relative h-full rounded-3xl bg-[#BFB09C]/35 border border-[#BFB09C]/50 shadow-md p-5 hover:shadow-xl hover:bg-[#BFB09C]/45 transition-all duration-300 flex flex-col justify-between group">
              
              <div className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-[#993300] shadow-sm group-hover:rotate-[15deg] transition-transform duration-300">
                    <GraduationCap size={16} />
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-[#993300] uppercase tracking-wide">Students</h3>
                </div>

                <ul className="space-y-2 text-left pt-2 border-t border-[#BFB09C]/35">
                  {[
                    "Professional Project Management",
                    "Idea Validation & Guidance",
                    "Alignment to Industry Readiness",
                    "Development of Technical Skills",
                    "Project & Opportunity Discovery",
                    "Startup & Career Pathways"
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[11.5px] font-bold text-[#3E2C20]/95 leading-tight hover:translate-x-0.5 transition-transform duration-200">
                      <Check size={11} className="mt-0.5 flex-shrink-0 text-[#993300] stroke-[3.5]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-4 pt-2.5 border-t border-[#BFB09C]/20">
                <p className="text-[9.5px] font-black text-[#993300] bg-white/40 rounded-lg py-1 text-center uppercase tracking-wide">
                  From idea to launch
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default StakeholdersSection;
