// @/pages/ProgramManagement/Outcomes/outcomeAssessment.tsx

import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getOutcomeDetailUrl } from "@/config/routes";
import {
  Award,
  TrendingUp,
  BarChart3,
  Download,
  ChevronRight,
  Target,
  BookOpen,
  Layers,
  CheckCircle,
} from "lucide-react";
import PageTransition from "@/components/pageTransition";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

/* ═══════════════════════════════════════
   Animated Radial Ring
   ═══════════════════════════════════════ */

const RadialRing: React.FC<{ value: number; size?: number; strokeWidth?: number; color?: string; label: string }> = ({
  value,
  size = 80,
  strokeWidth = 6,
  color = "#8B5A2B",
  label,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center space-y-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E8E0D4" strokeWidth={strokeWidth} />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ type: "spring", stiffness: 40, damping: 12, delay: 0.4 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            className="text-sm font-extrabold text-pbl-green-dark"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {value}%
          </motion.span>
        </div>
      </div>
      <span className="text-[10px] font-bold text-pbl-green-dark/80 text-center leading-tight max-w-[80px]">{label}</span>
    </div>
  );
};

export const OutcomeAssessment: React.FC = () => {
  const navigate = useNavigate();

  const competencies = [
    { id: "critical-thinking", name: "Critical Thinking & Analysis", score: 88, target: 80, trend: "+3.1%", icon: <Target className="w-4 h-4" /> },
    { id: "design-problem-solving", name: "Design & Problem Solving", score: 84, target: 80, trend: "+2.6%", icon: <Layers className="w-4 h-4" /> },
    { id: "communication", name: "Professional Communication", score: 82, target: 80, trend: "+1.8%", icon: <BookOpen className="w-4 h-4" /> },
    { id: "teamwork", name: "Teamwork & Collaboration", score: 91, target: 80, trend: "+4.2%", icon: <Award className="w-4 h-4" /> },
    { id: "ethics", name: "Ethics & Professionalism", score: 80, target: 80, trend: "+0.5%", icon: <CheckCircle className="w-4 h-4" /> },
    { id: "innovation", name: "Innovation & Creativity", score: 76, target: 80, trend: "-1.2%", icon: <TrendingUp className="w-4 h-4" /> },
  ];

  return (
    <PageTransition>
      <div className="space-y-6">
        
        {/* Top Control Bar */}
        <div className="bg-white border border-pbl-sand-border/40 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <span className="text-xs font-bold text-pbl-green-dark">Student Outcomes Assessments</span>
          <button onClick={() => alert("Export started...")} className="bg-pbl-green-main hover:bg-pbl-green-dark text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center transition-colors shadow cursor-pointer">
            <Download className="w-4 h-4 mr-1.5" /> Export Report
          </button>
        </div>

        {/* Radial Rings Overview */}
        <motion.div className="bg-white border border-pbl-sand-border/40 rounded-2xl p-6 shadow-sm" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h3 className="text-xs font-bold text-pbl-green-dark uppercase tracking-wider mb-5 flex items-center"><BarChart3 className="w-4 h-4 mr-2 text-pbl-green-main" />Overall Skills</h3>
          <div className="flex flex-wrap justify-center md:justify-between gap-6">
            {competencies.map((comp, idx) => (
              <RadialRing key={idx} value={comp.score} label={comp.name} color={comp.score >= comp.target ? "#8B5A2B" : "#C66B3D"} />
            ))}
          </div>
        </motion.div>

        {/* Competency Cards Grid */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-pbl-green-dark uppercase tracking-wider">Outcomes List</h3>
          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.06 } } }}>
            {competencies.map((comp, idx) => (
              <motion.div
                key={idx}
                variants={fadeUp}
                onClick={() => navigate(getOutcomeDetailUrl(comp.id))}
                className="bg-white border border-pbl-sand-border/40 rounded-2xl p-5 shadow-sm cursor-pointer hover:shadow-md transition-all flex flex-col justify-between"
                whileHover={{ y: -2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2.5">
                    <div className="text-pbl-green-main bg-pbl-green-light p-2 rounded-xl">{comp.icon}</div>
                    <h4 className="text-xs font-extrabold text-pbl-green-dark leading-tight">{comp.name}</h4>
                  </div>
                  <ChevronRight className="w-4 h-4 text-pbl-sand-dark" />
                </div>

                {/* Score bar */}
                <div className="space-y-1 mb-3">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-pbl-green-dark">Score</span>
                    <span className={comp.score >= comp.target ? "text-pbl-success-main" : "text-pbl-warning-main"}>
                      {comp.score}% <span className="text-pbl-sand-dark font-normal">/ Target {comp.target}%</span>
                    </span>
                  </div>
                  <div className="w-full bg-pbl-sand-bg rounded-full h-2 overflow-hidden border border-pbl-sand-light/40">
                    <motion.div
                      className={`h-full rounded-full ${comp.score >= comp.target ? "bg-pbl-green-main" : "bg-pbl-sand-main"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${comp.score}%` }}
                      transition={{ type: "spring", stiffness: 80, damping: 18, delay: idx * 0.06 + 0.2 }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className={comp.score >= comp.target ? "text-pbl-success-main" : "text-pbl-warning-main"}>
                    <TrendingUp className="w-3.5 h-3.5 inline mr-1" />{comp.trend} vs last term
                  </span>
                  <span className="text-pbl-green-main font-bold">Analyze Outcome &rarr;</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
};

export default OutcomeAssessment;
