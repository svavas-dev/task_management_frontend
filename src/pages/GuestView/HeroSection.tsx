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
    description: "Active student mentor avenue.",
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
      "Event & Hackathon Management.",
      "Market and Industry workshops.",
      "Ideation tracking & performance analytics.",
    ],
  },
  {
    title: "Project & Startup Management",
    color: "#A89888",
    features: [
      "Project design and scope building.",
      "SMART goals development.",
      "Industry connects and assessments.",
      "Behaviour and capability analytics.",
    ],
  },
  {
    title: "Program Management",
    color: "#2D6A4F",
    features: [
      "Project and research deployment.",
      "Student and faculty milestone tracking.",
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
                <h4 className="text-sm font-bold text-[#1B4332] uppercase tracking-wide leading-none">{val.title}</h4>
                <p className="text-xs sm:text-sm font-normal text-[#2C1810]/75 leading-relaxed">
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
    >
      {/* Subtle grid background representing the institutional structure */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#FAF9F6] via-[#BFB09C]/10 to-[#FAF9F6]" />

      <div className="relative z-10 max-w-[1800px] mx-auto px-6 sm:px-10 lg:px-16 w-full">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-12 lg:gap-16">
          
          {/* Left Column: Business Vision & Sthitih Modules */}
          <div className={`flex-1 min-w-0 space-y-6 text-left transition-all duration-1000 transform ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} lg:mt-10`}>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1B4332] leading-tight tracking-tight">
              Cultivating{" "} 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2D6A4F] to-[#A89888]">
                Institutional Well-being.
              </span>
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-[#2C1810]/80 font-normal leading-relaxed text-justify">
             Sthitih enables Educational Institutions to prepare an in-depth learning deployment program, continously improve its processes and work-methods, and to develop a strong capability based ecosystem.
            </p>

            {/* The 3 Sthitih Modules: High-contrast distinct top-border cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-6">
              {modulesData.map((mod, idx) => {
                const delayStyles = [
                  "delay-[300ms]",
                  "delay-[450ms]",
                  "delay-[600ms]"
                ];
                return (
                  <div 
                    key={idx} 
                    className={`h-full rounded-2xl bg-white border border-[#2D6A4F]/15 shadow-md flex flex-col hover:shadow-lg transition-all duration-700 transform ${delayStyles[idx]} ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"} overflow-hidden border-t-[5px]`}
                    style={{ borderTopColor: mod.color }}
                  >
                    <div className="pt-3 px-4 pb-5 flex flex-col h-full">
                      <h3 className="text-xs sm:text-sm md:text-xs lg:text-sm xl:text-base font-bold text-[#1B4332] uppercase tracking-wider min-h-[64px] flex items-center justify-center text-center w-full">{mod.title}</h3>
                      
                      <div className="space-y-2 pt-3 border-t border-[#2D6A4F]/5 flex-grow">
                        {mod.features.map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-start gap-2 text-sm font-medium text-[#2C1810]/80 leading-relaxed">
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
          <div className={`flex-1 min-w-0 w-full max-w-md lg:max-w-none text-left transition-all duration-1000 delay-[200ms] transform ${isInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"} lg:mt-[58px] relative`}>
            <SavannaValuesInfographic />
            <div className="mt-6">
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1B4332] leading-tight tracking-tight break-words">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#705E4D] to-[#2D6A4F]">
                Nurturing Individuals and Teams.
                </span>
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[#5E4B42]/80 leading-relaxed font-medium">
                Sthitih provides opportunities to develop capabilities and set-up a continous improvement and learning cycle.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
