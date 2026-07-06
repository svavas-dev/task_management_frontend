// src/pages/GuestView/HeroSection.tsx

import React, { useState, useEffect } from "react";
import { 
  Eye, 
  MessageSquare, 
  Network, 
  GraduationCap, 
  Users, 
  Layers, 
  Compass, 
  Lightbulb, 
  ShieldAlert, 
  Target, 
  Check 
} from "lucide-react";

// Sthitih Core Meerkat Savannah Values - Clean and extremely concise for one-view scanning
const coreValues = [
  {
    title: "Sentinel Behaviour",
    icon: Eye,
    color: "#E76F51",
    description: "Vigilant program health monitoring.",
  },
  {
    title: "Complex Communication",
    icon: MessageSquare,
    color: "#A89888",
    description: "Integrated team chat channels.",
  },
  {
    title: "Social Hierarchy",
    icon: Network,
    color: "#2D6A4F",
    description: "Structured program coordinates.",
  },
  {
    title: "Teaching the Young",
    icon: GraduationCap,
    color: "#2D6A4F",
    description: "Active student mentor portals.",
  },
  {
    title: "Foraging Cooperation",
    icon: Users,
    color: "#A89888",
    description: "Collaborative milestone pipelines.",
  },
  {
    title: "Burrow Construction",
    icon: Layers,
    color: "#A89888",
    description: "Core blueprint charter maps.",
  },
  {
    title: "Adaptability to Environment",
    icon: Compass,
    color: "#E76F51",
    description: "Flexible workspace workflows.",
  },
  {
    title: "Innovative Problem Solving",
    icon: Lightbulb,
    color: "#E76F51",
    description: "Testing proof-of-concept ideas.",
  },
  {
    title: "Survival Skills",
    icon: ShieldAlert,
    color: "#2D6A4F",
    description: "Evaluating project risk indices.",
  },
  {
    title: "Leadership",
    icon: Target,
    color: "#2D6A4F",
    description: "Driving success milestones.",
  },
];

// Three modules mirroring Slide 2 features (left side) - Launch dates removed
const modulesData = [
  {
    title: "Ideation & Event Management",
    color: "#E76F51",
    features: [
      "Conduct, evaluate, manage innovation events & hackathons.",
      "Conduct workshops on market scope & requirements.",
    ],
  },
  {
    title: "Project & Startup Management",
    color: "#A89888",
    features: [
      "Project design and scope building.",
      "CSF, KRA & KPI mapping.",
      "Readiness Assessment & analytics.",
      "Industry-investor connects.",
    ],
  },
  {
    title: "Program Management",
    color: "#2D6A4F",
    features: [
      "Project and research deployment.",
      "Separate student and faculty tracking.",
      "Assessments, surveys & repositories.",
    ],
  },
];

const SavannaValuesInfographic: React.FC = () => {
  return (
    <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white to-[#BFB09C]/10 border border-[#2D6A4F]/20 shadow-xl">
      
      {/* Blueprint Layout: 2 Columns of values with NO boxes, separated by a clean dashed line */}
      <div className="relative grid grid-cols-2 gap-x-6 gap-y-7">
        {/* Center vertical dividing line */}
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px border-l border-dashed border-[#2D6A4F]/15 hidden sm:block" />

        {coreValues.map((val, idx) => {
          const ValIcon = val.icon;
          return (
            <div 
              key={idx}
              className="flex gap-3 items-start text-left"
            >
              {/* Minimal Colored Circle Icon Badge */}
              <div 
                className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white shadow-sm mt-0.5"
                style={{ backgroundColor: val.color }}
              >
                <ValIcon size={12} />
              </div>
              
              {/* Value Text Info */}
              <div className="space-y-1">
                <h4 className="text-xs font-black text-[#1B4332] uppercase tracking-wide leading-none">{val.title}</h4>
                <p className="text-[10.5px] font-bold text-[#2C1810]/75 leading-relaxed">
                  {val.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};

const HeroSection: React.FC = () => {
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
      className="relative overflow-hidden bg-[#FAF9F6] pt-20 sm:pt-24 pb-0"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {/* Subtle grid background representing the institutional structure */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#FAF9F6] via-[#BFB09C]/10 to-[#FAF9F6]" />

      <div className="relative z-10 max-w-[1550px] mx-auto px-6 sm:px-10 lg:px-16 w-full">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
          
          {/* Left Column: Business Vision & Sthitih Modules */}
          <div className={`flex-1 space-y-6 text-left transition-all duration-1000 transform ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            {/* Tagline */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2D6A4F]/10 border border-[#2D6A4F]/20 text-[#1B4332] text-xs font-black uppercase tracking-wider">
              <span>SVAVAS Technologies Product</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl font-black text-[#1B4332] leading-[1.15] tracking-tight">
              Nurturing the State of{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2D6A4F] to-[#A89888]">
                Institutional Well-being.
              </span>
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base text-[#2C1810] font-bold leading-relaxed">
              Sthitih helps Educational Institutes monitor the health of programs and projects, facilitating effective knowledge transfer to build a robust innovation-entrepreneurial ecosystem.
            </p>

            {/* The 3 Sthitih Modules: High-contrast distinct top-border cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
              {modulesData.map((mod, idx) => {
                const delayStyles = [
                  "delay-[300ms]",
                  "delay-[450ms]",
                  "delay-[600ms]"
                ];
                return (
                  <div 
                    key={idx} 
                    className={`rounded-2xl bg-white border border-[#2D6A4F]/15 shadow-md flex flex-col justify-between hover:shadow-lg transition-all duration-700 transform ${delayStyles[idx]} ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"} overflow-hidden border-t-[5px]`}
                    style={{ borderTopColor: mod.color }}
                  >
                    <div className="p-5 space-y-3.5 flex flex-col justify-between h-full">
                      <h3 className="text-xs sm:text-sm font-black text-[#1B4332] uppercase tracking-wider min-h-[36px] flex items-center">{mod.title}</h3>
                      
                      <div className="space-y-2 pt-3 border-t border-[#2D6A4F]/5">
                        {mod.features.map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-start gap-2 text-[11px] sm:text-xs font-semibold text-[#2C1810]/80 leading-relaxed">
                            <Check size={12} className="mt-0.5 flex-shrink-0" style={{ color: mod.color }} />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Clean Blueprint Savanna Core Values Infographic */}
          <div className={`flex-1 w-full max-w-md lg:max-w-none text-left transition-all duration-1000 delay-[200ms] transform ${isInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>
            <SavannaValuesInfographic />
          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
