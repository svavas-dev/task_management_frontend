// src/pages/GuestView/ShowcaseSection.tsx

import React from "react";
import { motion } from "framer-motion";
import { Target, Layers } from "lucide-react";

const ShowcaseSection: React.FC = () => {
  return (
    <section id="showcase" className="relative py-16 sm:py-24 bg-[#F4F1DE]/40 overflow-hidden" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      {/* Decorative background grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 sm:space-y-28">
        
        {/* Showcase 1: Project Charter (Text Left, Mockup Right) */}
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex-1 space-y-5 text-left"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2D6A4F]/10 text-[#1B4332] text-xs font-black uppercase tracking-wider">
              <Target size={14} /> Ecosystem Alignment
            </span>
            <h2 className="text-3xl font-black text-[#1B4332] leading-tight">
              Establish a Clear Vision with the{" "}
              <span className="text-[#2D6A4F]">Project Charter</span>
            </h2>
            <p className="text-sm sm:text-base text-[#2C1810] font-bold leading-relaxed">
              Every successful launch starts with consensus. Establish targets, assign mentor roles, set budget guidelines, and track success factors in a version-controlled collaborative hub.
            </p>
            <div className="space-y-3 pt-2">
              {[
                "Target key objectives with high precision",
                "Define stakeholder ownership and roles",
                "Direct connection to project success factors",
              ].map((point, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#2D6A4F]/15 flex items-center justify-center text-[#2D6A4F]">
                    <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-xs sm:text-sm font-black text-[#1B4332]">{point}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Interactive Mockup (Project Charter) */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="flex-1 w-full text-left"
          >
            <div className="relative p-6 rounded-3xl bg-[#BFB09C] border border-[#2D6A4F]/15 shadow-xl shadow-[#1B4332]/5">
              {/* Header inside the mockup */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#2D6A4F]/10">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#1B4332]" />
                  <span className="text-xs font-black text-[#1B4332] uppercase tracking-wider">Project Charter v1.0</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#2D6A4F]/20 text-[#1B4332] text-[10px] font-black uppercase">Approved</span>
              </div>

              {/* Mockup Form Fields */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#1B4332] uppercase tracking-widest">Aim & Objectives</label>
                  <div className="px-4 py-2.5 rounded-xl bg-white/40 border border-[#2D6A4F]/10 text-xs font-bold text-[#1B4332]">
                    Build a resilient, responsive task board emphasizing savanna design cues.
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white/40 border border-[#2D6A4F]/15 flex flex-col">
                    <span className="text-[10px] font-extrabold text-[#2C1810]/60">Target TRL</span>
                    <span className="text-lg font-black text-[#1B4332] mt-0.5">Level 9</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/40 border border-[#2D6A4F]/15 flex flex-col">
                    <span className="text-[10px] font-extrabold text-[#2C1810]/60">Allocated Budget</span>
                    <span className="text-lg font-black text-[#1B4332] mt-0.5">$45,000</span>
                  </div>
                </div>

                {/* Team nodes in green */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#1B4332] uppercase tracking-widest text-left block">Stakeholders</label>
                  <div className="flex -space-x-2">
                    {["AM", "PS", "RV", "SP"].map((user, i) => (
                      <div
                        key={i}
                        className={`w-8 h-8 rounded-full border border-[#BFB09C] flex items-center justify-center text-[10px] font-black text-white bg-gradient-to-r ${
                          i % 2 === 0 ? "from-[#2D6A4F] to-[#1B4332]" : "from-[#A89888] to-[#1B4332]"
                        }`}
                      >
                        {user}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Showcase 2: Initiative Pipelines (Mockup Left, Text Right) */}
        <div className="flex flex-col-reverse lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Interactive Mockup (Initiative Board) */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="flex-1 w-full text-left"
          >
            <div className="p-5 rounded-3xl bg-[#BFB09C]/80 border border-[#2D6A4F]/15 shadow-xl shadow-[#1B4332]/5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#2D6A4F]/10">
                <span className="text-xs font-black text-[#1B4332] uppercase tracking-wider">Visual Initiative Workspace</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#2D6A4F]" />
              </div>

              {/* Columns */}
              <div className="grid grid-cols-3 gap-2.5 text-[10px]">
                {/* Column 1 */}
                <div className="space-y-2">
                  <div className="flex justify-between font-black text-[#1B4332] uppercase tracking-wider">
                    <span>Ideation</span>
                    <span className="px-1.5 rounded-md bg-[#A89888]/50">3</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/70 shadow-sm border border-[#2D6A4F]/10 flex flex-col gap-1.5 cursor-default">
                    <span className="font-bold text-[#1B4332] text-[10px] leading-tight">Draft state logic</span>
                    <div className="flex items-center justify-between text-[8px] font-black mt-1">
                      <span className="text-[#E76F51]">High</span>
                      <span className="text-[#1B4332]/60">AM</span>
                    </div>
                  </div>
                </div>

                {/* Column 2 */}
                <div className="space-y-2">
                  <div className="flex justify-between font-black text-[#1B4332] uppercase tracking-wider">
                    <span>In Progress</span>
                    <span className="px-1.5 rounded-md bg-[#2D6A4F]/20 text-[#1B4332]">1</span>
                  </div>
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ repeat: Infinity, duration: 2.5 }}
                    className="p-2.5 rounded-xl bg-[#2D6A4F] text-white shadow-md border border-[#2D6A4F]/30 flex flex-col gap-1.5 cursor-default"
                  >
                    <span className="font-black text-[10px] leading-tight">Create phase assets</span>
                    <div className="flex items-center justify-between text-[8px] font-black mt-1">
                      <span className="text-[#E9C46A]">Medium</span>
                      <span className="text-white/80">RV</span>
                    </div>
                  </motion.div>
                </div>

                {/* Column 3 */}
                <div className="space-y-2">
                  <div className="flex justify-between font-black text-[#1B4332] uppercase tracking-wider">
                    <span>Done</span>
                    <span className="px-1.5 rounded-md bg-[#2D6A4F]/20 text-[#1B4332]">4</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#1B4332] text-white opacity-85 shadow-sm flex flex-col gap-1.5 cursor-default">
                    <span className="font-bold text-[10px] leading-tight line-through">Configure metrics</span>
                    <div className="flex items-center justify-between text-[8px] font-black mt-1">
                      <span className="text-[#E9C46A]/80">Low</span>
                      <span className="text-white/80">PS</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Text */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex-1 space-y-6 text-left"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2D6A4F]/10 text-[#1B4332] text-xs font-black uppercase tracking-wider">
              <Layers size={14} /> Fluid Velocity
            </span>
            <h2 className="text-3xl font-black text-[#1B4332] leading-tight">
              Coordinate Initiatives on the{" "}
              <span className="text-[#2D6A4F]">Pipeline Workspace</span>
            </h2>
            <p className="text-sm sm:text-base text-[#2C1810] font-bold leading-relaxed">
              Track project development phases smoothly. Map deliverables, evaluate priority status indexes, and verify team progress using visual parameters and interactive logs.
            </p>
            <div className="space-y-3 pt-2">
              {[
                "Visual workflow status mapping templates",
                "Custom status metrics to prevent ecosystem delays",
                "Instant phase trackers for real-time validation",
              ].map((point, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#2D6A4F]/15 flex items-center justify-center text-[#2D6A4F]">
                    <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-xs sm:text-sm font-black text-[#1B4332]">{point}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ShowcaseSection;
