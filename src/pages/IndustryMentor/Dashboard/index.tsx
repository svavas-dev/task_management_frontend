// src/pages/IndustryMentor/Dashboard/index.tsx
import React from "react";
import { motion } from "framer-motion";
import {
  Award,
  Globe,
  ShieldAlert,
  Sliders,
  Briefcase,
  Compass,
  Zap,
} from "lucide-react";

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
};

const FeatureCard = ({ title, icon: Icon, description }: any) => {
  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      className="p-6 rounded-3xl bg-white border border-transparent hover:border-[#C66B3D]/30 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col text-left group"
    >
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[#FDF6E9] group-hover:bg-[#C66B3D]/10 transition-colors mb-5">
        <Icon className="w-6 h-6 text-[#8B5A2B] group-hover:text-[#C66B3D] transition-colors" />
      </div>
      <h3 className="font-bold text-lg mb-2" style={{ color: colors.espresso }}>
        {title}
      </h3>
      <p className="text-xs leading-relaxed" style={{ color: colors.weatheredSaddle }}>
        {description}
      </p>
    </motion.div>
  );
};

const IndustryMentorDashboard: React.FC = () => {
  return (
    <div className="min-h-screen">
      <div className="max-w-[2000px] mx-auto">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="flex items-center space-x-6">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl"
              style={{ backgroundColor: colors.espresso }}
            >
              <Briefcase className="w-8 h-8" style={{ color: colors.cream }} />
            </div>
            <div>
              <h1
                className="text-3xl font-bold tracking-tight text-left"
                style={{ color: colors.espresso }}
              >
                Industry Mentor Control Center
              </h1>
              <div className="flex items-center gap-2 mt-1.5">
                <p className="text-sm font-bold opacity-80" style={{ color: colors.weatheredSaddle }}>
                  Enterprise Advisory Portal
                </p>
                <div className="w-1 h-1 rounded-full bg-[#C66B3D]" />
                <p className="text-xs font-bold" style={{ color: colors.desertSaddle }}>
                  Status: Initializing Modules
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#FFF] px-5 py-3 rounded-2xl border border-[#8B5A2B]/10 flex items-center gap-3 shadow-sm">
            <div className="w-2.5 h-2.5 rounded-full bg-[#C66B3D] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.espresso }}>
              Portal Version 1.0 (Beta)
            </span>
          </div>
        </motion.div>

        {/* Coming Soon Hero Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative rounded-3xl p-8 md:p-12 mb-12 overflow-hidden shadow-xl border text-left"
          style={{
            background: `linear-gradient(135deg, ${colors.espresso}, #422518)`,
            borderColor: `${colors.weatheredSaddle}30`,
          }}
        >
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#C66B3D]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-[#8B5A2B]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6"
              style={{
                backgroundColor: `${colors.desertSaddle}20`,
                border: `1px solid ${colors.desertSaddle}40`,
              }}
            >
              <Zap className="w-4 h-4" style={{ color: colors.desertSaddle }} />
              <span className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.desertSaddle }}>
                Coming Soon
              </span>
            </div>

            <h2 className="text-3xl md:text-5xl font-['Cormorant_Garamond'] font-light text-[#FDF6E9] mb-4 leading-tight">
              Bridging academic brilliance with <br />
              <span className="italic font-medium" style={{ color: colors.desertSaddle }}>
                industry excellence
              </span>
            </h2>

            <p className="text-sm md:text-base text-[#FDF6E9]/80 mb-8 max-w-lg leading-relaxed">
              We are currently establishing your custom Industry Mentor workspace. This portal will allow you to direct standard compliance, manage enterprise alignments, and monitor strategic project outcomes.
            </p>

            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/95 text-xs font-semibold">
                <Compass className="w-4 h-4 text-[#C66B3D]" />
                Industry Alignment Engine
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/95 text-xs font-semibold">
                <Sliders className="w-4 h-4 text-[#C66B3D]" />
                Strategic Compliance Control
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature Cards Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <FeatureCard
            title="Enterprise Alignment"
            icon={Globe}
            description="Align project milestones with commercial goals, trade frameworks, and actual enterprise expectations to optimize real-world impact."
          />
          <FeatureCard
            title="Standard Verification"
            icon={ShieldAlert}
            description="Validate structural architecture choices against industrial benchmarks, protocols, and standard corporate guidelines."
          />
          <FeatureCard
            title="Mentorship Milestones"
            icon={Award}
            description="Give formal recommendations, assess project directions, and approve industrial validation requirements for the team."
          />
        </motion.div>
      </div>
    </div>
  );
};

export default IndustryMentorDashboard;
