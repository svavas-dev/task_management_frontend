// src/pages/IndustryMentor/Dashboard/index.tsx
import React from "react";
import { motion } from "framer-motion";
import {
  Award,
  Globe,
  ShieldAlert,
  Briefcase,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMentorProjects } from "@/hooks/useMentorProjects";
import OverviewTab from "@/pages/FunctionalMentor/Dashboard/overviewTab";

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
  const auth = useAuth();
  const { projects, loading, refresh } = useMentorProjects("Industry Mentor");

  const userName = auth.user?.name || "Mentor";
  const userRole = auth.user?.role || "Industry Mentor";

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F9FAFB" }}>
      <div className="w-full px-3 pt-3 pb-2">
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
                  {userRole}
                </p>
                <div className="w-1 h-1 rounded-full bg-[#C66B3D]" />
                <p className="text-xs font-bold" style={{ color: colors.desertSaddle }}>
                  {userName}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#FFF] px-5 py-3 rounded-2xl border border-[#8B5A2B]/10 flex items-center gap-3 shadow-sm">
            <div className="w-2.5 h-2.5 rounded-full bg-[#C66B3D] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.espresso }}>
              System Active
            </span>
          </div>
        </motion.div>

        {/* Live Projects Overview Dashboard */}
        <div className="min-h-[500px] mb-12">
          <OverviewTab colors={colors} projects={projects} isLoading={loading} refreshProjects={refresh} />
        </div>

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
