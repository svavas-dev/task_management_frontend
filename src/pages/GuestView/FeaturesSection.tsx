// src/pages/GuestView/FeaturesSection.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  FileText,
  LayoutGrid,
  Zap,
  MessageCircle,
  ClipboardList,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Project Charter",
    description:
      "Define project objectives, milestone benchmarks, and success metrics in a joint framework.",
    gradient: "from-[#2D6A4F] to-[#1B4332]",
    iconBg: "bg-[#2D6A4F]/20",
    iconColor: "text-[#1B4332]",
  },
  {
    icon: LayoutGrid,
    title: "Initiative Pipeline",
    description:
      "Track milestones visually. Monitor deliverables, evaluate workflow stages, and verify task speed indices.",
    gradient: "from-[#2D6A4F] to-[#1B4332]",
    iconBg: "bg-[#2D6A4F]/20",
    iconColor: "text-[#1B4332]",
  },
  {
    icon: Zap,
    title: "Phase Coordinator",
    description:
      "Coordinate project execution timelines. Set targets, allocate phases, and monitor project speed in real time.",
    gradient: "from-[#2D6A4F] to-[#1B4332]",
    iconBg: "bg-[#2D6A4F]/20",
    iconColor: "text-[#1B4332]",
  },
  {
    icon: MessageCircle,
    title: "Collaboration Channels",
    description:
      "Integrated secure chat channels for teammates, mentors, and advisors to coordinate decisions.",
    gradient: "from-[#2D6A4F] to-[#1B4332]",
    iconBg: "bg-[#2D6A4F]/20",
    iconColor: "text-[#1B4332]",
  },
  {
    icon: ClipboardList,
    title: "Feedback Forms",
    description:
      "Design target assessments, survey responses, and project logs to capture verification data.",
    gradient: "from-[#2D6A4F] to-[#1B4332]",
    iconBg: "bg-[#2D6A4F]/20",
    iconColor: "text-[#1B4332]",
  },
  {
    icon: BarChart3,
    title: "Ecosystem Analytics",
    description:
      "Evaluate progress tracking statistics. Export project metrics and active participant logs easily.",
    gradient: "from-[#2D6A4F] to-[#1B4332]",
    iconBg: "bg-[#2D6A4F]/20",
    iconColor: "text-[#1B4332]",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

const FeaturesSection: React.FC = () => {
  return (
    <section id="features" className="relative py-16 sm:py-24 bg-[#FAF9F6]">
      {/* Background decoration elements */}
      <div className="absolute inset-0 bg-[#FAF9F6]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 sm:mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#1B4332]/25 text-[#1B4332] text-xs font-black uppercase tracking-widest mb-3">
            Custom Workspace Tools
          </span>
          <h2 className="text-3xl font-black text-[#1B4332] tracking-tight mb-3">
            Ecosystem Features Designed to{" "}
            <span className="bg-gradient-to-r from-[#1B4332] to-[#2D6A4F] bg-clip-text text-transparent">
              Excel
            </span>
          </h2>
          <p className="text-base text-[#1B4332] max-w-2xl mx-auto font-extrabold">
            A comprehensive custom toolkit designed for student hubs and institutional ecosystems.
          </p>
        </motion.div>

        {/* Feature Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <motion.div
                key={index}
                variants={cardVariants}
                className="landing-card-shine group relative rounded-2xl p-6 sm:p-8
                           bg-[#BFB09C] border border-[#2D6A4F]/20
                           hover:bg-[#BFB09C]/90 hover:border-[#1B4332]/40
                           hover:shadow-xl hover:shadow-[#1B4332]/10
                           hover:-translate-y-1
                           transition-all duration-500 cursor-default shadow-md text-left"
              >
                {/* Top gradient accent */}
                <div
                  className={`absolute top-0 left-6 right-6 h-1 rounded-b-full bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />

                {/* Icon */}
                <div
                  className={`w-12 h-12 rounded-xl ${feature.iconBg} flex items-center justify-center mb-4
                             group-hover:scale-110 transition-transform duration-500 border border-[#2D6A4F]/10`}
                >
                  <IconComponent className={`${feature.iconColor}`} size={22} />
                </div>

                {/* Title */}
                <h3 className="text-lg font-black text-[#1B4332] mb-2 group-hover:text-[#1B4332] transition-colors">
                  {feature.title}
                </h3>

                {/* Description - Espresso color for excellent readability and contrast */}
                <p className="text-xs sm:text-sm text-[#2C1810] leading-relaxed font-bold">
                  {feature.description}
                </p>

                {/* Bottom Hover Arrow */}
                <div className="mt-4 flex items-center gap-1.5 text-xs font-black text-[#1B4332] opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400">
                  <span>Learn more</span>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="group-hover:translate-x-1 transition-transform">
                    <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesSection;
