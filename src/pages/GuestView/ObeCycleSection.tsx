// src/pages/GuestView/ObeCycleSection.tsx

import React, { useState, useEffect } from "react";
import { GraduationCap, Layers, RefreshCw, BookOpen, Target, CheckCircle2 } from "lucide-react";

export const ObeCycleSection: React.FC = () => {
  const [isInView, setIsInView] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold: 0.05 }
    );
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative mt-8 sm:mt-12 pt-8 pb-2 sm:pt-12 sm:pb-3 bg-black-50/50 overflow-hidden border-b border-[#EEDDCC]/40"  
    >
      <div className="max-w-[1800px] mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

          {/* Left Column: Educational Context & Core Copy (5/12 width) */}
          <div className={`lg:col-span-5 space-y-6 text-left flex flex-col justify-center transition-all duration-1000 transform ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>

            {/* Headline */}
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#1B4332] leading-tight tracking-tight">
              Outcome based education. <br />
              <span className="text-[#a75d33]">Learning while building.</span>
            </h2>

            {/* Description */}
            <p className="text-base sm:text-lg text-[#3E2C20]/80 font-normal leading-relaxed text-justify">
              Outcome-Based Education (OBE) centers the educational ecosystem around students' actual capabilities. Rather than tracking inputs, OBE defines clear, measurable expectations for graduates, mapping activities and assessments dynamically to ensure continuous curriculum quality improvement.
            </p>

            {/* Structured Process Highlights */}
            <div className="space-y-6 pt-5 border-t border-[#EEDDCC]/50">

              {/* Student Centric Methods */}
              <div className="flex items-start gap-3.5">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#2D6A4F]/10 flex items-center justify-center text-[#2D6A4F] mt-0.5 shadow-sm">
                  <CheckCircle2 size={13} className="stroke-[2.5]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[#1B4332] leading-snug">
                    Student Centric Methods
                  </h4>
                  <p className="text-sm text-[#5E4B42]/90 font-normal leading-relaxed text-justify">
                    Implementation of experiential, participative, and problem-based learning to foster deep practical understanding.
                  </p>
                </div>
              </div>

              {/* Mentoring Systems */}
              <div className="flex items-start gap-3.5">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#a75d33]/10 flex items-center justify-center text-[#a75d33] mt-0.5 shadow-sm">
                  <CheckCircle2 size={13} className="stroke-[2.5]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[#1B4332] leading-snug">
                    Mentoring Systems
                  </h4>
                  <p className="text-sm text-[#5E4B42]/90 font-normal leading-relaxed text-justify">
                    Documented evidence of full-time teachers acting as mentors for students to guide them through diverse learning cycles.
                  </p>
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Visual Continuous Cycle Diagram Container (7/12 width) */}
          <div className={`lg:col-span-7 w-full flex items-center justify-center transition-all duration-1000 delay-[200ms] transform ${isInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>

            {/* The Main Container Card with Dotted Background */}
            <div className="w-full bg-[#FAF8F5] bg-dot-pattern border border-[#EEDDCC] rounded-3xl p-6 sm:p-8 md:p-10 shadow-xl shadow-[#a75d33]/5 relative overflow-hidden flex flex-col items-center">

              {/* 1. Desktop version: Interactive 4-Way Circular Cycle (768px and up) */}
              <div className="hidden md:flex w-full justify-center items-center h-[460px] lg:h-[480px] overflow-hidden">
                <div className="relative w-[620px] h-[460px] shrink-0 scale-[0.8] lg:scale-[0.85] xl:scale-100 origin-center transition-transform duration-300">

                  {/* Connection Lines behind cards */}
                  <div className="absolute top-[60px] bottom-[60px] left-1/2 -translate-x-1/2 w-0.5 border-l-2 border-dashed border-[#7b6b5d]/25 z-0" />
                  <div className="absolute left-[95px] right-[95px] top-[230px] -translate-y-1/2 h-0.5 border-t-2 border-dashed border-[#7b6b5d]/25 z-0" />

                  {/* Central Node: Learning Outcomes */}
                  <div className="absolute top-[230px] left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-gradient-to-br from-[#2D6A4F] to-[#1B4332] flex flex-col items-center justify-center text-center p-4 z-20 shadow-xl shadow-[#1B4332]/30 border-[6px] border-[#FAF8F5] hover:scale-105 transition-transform duration-500 group">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[#E9C46A] mb-1.5 transition-transform duration-500 group-hover:rotate-45">
                      <Target size={20} className="stroke-[2.5]" />
                    </div>
                    <span className="text-[10px] font-bold tracking-widest text-[#E9C46A] uppercase leading-none">LEARNING</span>
                    <h3 className="text-base font-black tracking-wide text-white uppercase mt-0.5 leading-none">OUTCOMES</h3>
                    <p className="text-[10px] text-white/80 font-normal leading-tight mt-1.5 max-w-[124px] mx-auto text-center">
                      What students should know and do
                    </p>
                  </div>

                  {/* Top Card: Graduate Attributes */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[270px] bg-[#F5EFEB] border border-[#E5D5C5] rounded-2xl shadow-md p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg z-10">
                    <div className="flex items-center justify-center gap-1.5 mb-1 text-[#a75d33]">
                      <GraduationCap size={16} className="stroke-[2.5]" />
                      <h4 className="text-xs sm:text-[13px] font-bold tracking-wider uppercase">GRADUATE ATTRIBUTES</h4>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#5E4B42]/90 text-center font-normal leading-relaxed">
                      Competencies developed through learning.
                    </p>
                  </div>

                  {/* Bottom Card: Continuous Improvement */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[270px] bg-[#F5EFEB] border border-[#E5D5C5] rounded-2xl shadow-md p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg z-10">
                    <div className="flex items-center justify-center gap-1.5 mb-1 text-[#7b6b5d]">
                      <RefreshCw size={14} className="stroke-[2.5]" />
                      <h4 className="text-xs sm:text-[13px] font-bold tracking-wider uppercase">CONTINUOUS IMPROVEMENT</h4>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#5E4B42]/90 text-center font-normal leading-relaxed">
                      Refining curriculum using assessment evidence.
                    </p>
                  </div>

                  {/* Left Card: Assessment */}
                  <div className="absolute left-0 top-[230px] -translate-y-1/2 w-[190px] bg-[#F5EFEB] border border-[#E5D5C5] rounded-2xl shadow-md p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg z-10">
                    <div className="flex items-center justify-center gap-1.5 mb-1 text-[#a75d33]">
                      <BookOpen size={14} className="stroke-[2.5]" />
                      <h4 className="text-xs sm:text-[13px] font-bold tracking-wider uppercase">ASSESSMENT</h4>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#5E4B42]/90 text-center font-normal leading-relaxed">
                      Measuring attainment of outcomes.
                    </p>
                  </div>

                  {/* Right Card: Learning Activities */}
                  <div className="absolute right-0 top-[230px] -translate-y-1/2 w-[190px] bg-[#F5EFEB] border border-[#E5D5C5] rounded-2xl shadow-md p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg z-10">
                    <div className="flex items-center justify-center gap-1.5 mb-1 text-[#3a9c96]">
                      <Layers size={14} className="stroke-[2.5]" />
                      <h4 className="text-xs sm:text-[13px] font-bold tracking-wider uppercase">LEARNING ACTIVITIES</h4>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#5E4B42]/90 text-center font-normal leading-relaxed">
                      Experiences designed to achieve outcomes.
                    </p>
                  </div>

                </div>
              </div>

              {/* 2. Mobile version: Stack Timeline (below 768px) */}
              <div className="flex md:hidden flex-col items-center gap-6 w-full py-4">

                {/* Central Concept Node */}
                <div className="w-40 h-40 rounded-full bg-gradient-to-br from-[#2D6A4F] to-[#1B4332] flex flex-col items-center justify-center text-center p-3 shadow-lg shadow-[#1B4332]/25 border-4 border-white">
                  <Target size={18} className="text-[#E9C46A] mb-1 stroke-[2.5]" />
                  <span className="text-[8px] font-bold tracking-wider text-[#E9C46A] uppercase leading-none">LEARNING</span>
                  <h3 className="text-sm font-extrabold text-white uppercase mt-0.5 leading-none">OUTCOMES</h3>
                  <p className="text-[9px] text-white/80 mt-1 max-w-[100px] leading-tight">
                    What students should know and do
                  </p>
                </div>

                {/* Dashed connector */}
                <div className="w-0.5 h-6 border-l-2 border-dashed border-[#7b6b5d]/30" />

                {/* Stack Cards */}
                <div className="w-full space-y-4">
                  {/* Card 1: Graduate Attributes */}
                  <div className="bg-[#F5EFEB] border border-[#E5D5C5] rounded-2xl shadow-sm p-4 w-full">
                    <div className="flex items-center gap-2 mb-1 text-[#a75d33]">
                      <GraduationCap size={16} className="stroke-[2.5]" />
                      <h4 className="text-xs font-bold tracking-wider uppercase">GRADUATE ATTRIBUTES</h4>
                    </div>
                    <p className="text-xs text-[#5E4B42]/90 font-normal leading-relaxed">
                      Competencies developed through learning.
                    </p>
                  </div>

                  {/* Card 2: Learning Activities */}
                  <div className="bg-[#F5EFEB] border border-[#E5D5C5] rounded-2xl shadow-sm p-4 w-full">
                    <div className="flex items-center gap-2 mb-1 text-[#3a9c96]">
                      <Layers size={14} className="stroke-[2.5]" />
                      <h4 className="text-xs font-bold tracking-wider uppercase">LEARNING ACTIVITIES</h4>
                    </div>
                    <p className="text-xs text-[#5E4B42]/90 font-normal leading-relaxed">
                      Experiences designed to achieve outcomes.
                    </p>
                  </div>

                  {/* Card 3: Assessment */}
                  <div className="bg-[#F5EFEB] border border-[#E5D5C5] rounded-2xl shadow-sm p-4 w-full">
                    <div className="flex items-center gap-2 mb-1 text-[#a75d33]">
                      <BookOpen size={14} className="stroke-[2.5]" />
                      <h4 className="text-xs font-bold tracking-wider uppercase">ASSESSMENT</h4>
                    </div>
                    <p className="text-xs text-[#5E4B42]/90 font-normal leading-relaxed">
                      Measuring attainment of outcomes.
                    </p>
                  </div>

                  {/* Card 4: Continuous Improvement */}
                  <div className="bg-[#F5EFEB] border border-[#E5D5C5] rounded-2xl shadow-sm p-4 w-full">
                    <div className="flex items-center gap-2 mb-1 text-[#7b6b5d]">
                      <RefreshCw size={14} className="stroke-[2.5]" />
                      <h4 className="text-xs font-bold tracking-wider uppercase">CONTINUOUS IMPROVEMENT</h4>
                    </div>
                    <p className="text-xs text-[#5E4B42]/90 font-normal leading-relaxed">
                      Refining curriculum using assessment evidence.
                    </p>
                  </div>
                </div>

              </div>

              {/* Bottom footer text and line inside container */}
              <div className="w-full border-t border-[#EEDDCC]/60 mt-6 pt-4 flex justify-center">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#7b6b5d]/85 text-center leading-none">
                  THE HEART OF OUTCOME-BASED EDUCATION
                </span>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default ObeCycleSection;
