// src/pages/GuestView/HowItWorksSection.tsx

import React from "react";
import { motion } from "framer-motion";
import { FolderPlus, Users, FileText, Rocket } from "lucide-react";

const steps = [
  {
    icon: FolderPlus,
    number: "01",
    title: "Create Project",
    description: "Set up your project in seconds with a name, description, and team structure.",
    color: "#FF8C42",
    bgColor: "bg-[#FF8C42]/10",
  },
  {
    icon: Users,
    number: "02",
    title: "Build Your Team",
    description: "Invite members, mentors, and advisors. Define roles and responsibilities clearly.",
    color: "#2A9D8F",
    bgColor: "bg-[#2A9D8F]/10",
  },
  {
    icon: FileText,
    number: "03",
    title: "Define Charter",
    description: "Establish your project charter with objectives, success factors, KRAs, and milestones.",
    color: "#2D6A4F",
    bgColor: "bg-[#2D6A4F]/10",
  },
  {
    icon: Rocket,
    number: "04",
    title: "Execute & Track",
    description: "Use Kanban boards, sprints, and analytics to deliver your project with precision.",
    color: "#E76F51",
    bgColor: "bg-[#E76F51]/10",
  },
];

const HowItWorksSection: React.FC = () => {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#264653] via-[#1B4332] to-[#264653]" />

      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 sm:mb-20"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-[#E9C46A] text-xs font-bold uppercase tracking-widest mb-4">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            From Idea to{" "}
            <span className="bg-gradient-to-r from-[#E9C46A] to-[#FF8C42] bg-clip-text text-transparent">
              Delivery
            </span>
          </h2>
          <p className="text-lg text-white/50 max-w-2xl mx-auto font-medium">
            Four simple steps to take your project from concept to completion.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`relative group ${index < steps.length - 1 ? "landing-step-connector" : ""}`}
              >
                <div className="relative rounded-2xl p-6 sm:p-8 bg-white/5 backdrop-blur-sm border border-white/10
                               hover:bg-white/10 hover:border-white/20
                               transition-all duration-500 h-full">
                  {/* Step Number */}
                  <div className="absolute -top-3 -right-2 text-6xl font-black opacity-5 text-white select-none">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div
                    className={`w-14 h-14 rounded-2xl ${step.bgColor} flex items-center justify-center mb-5
                               group-hover:scale-110 transition-transform duration-500`}
                  >
                    <IconComponent style={{ color: step.color }} size={26} />
                  </div>

                  {/* Number Badge */}
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-4 text-xs font-bold"
                    style={{
                      background: `${step.color}15`,
                      color: step.color,
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: step.color }} />
                    Step {step.number}
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-white mb-3">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-white/50 leading-relaxed font-medium">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
