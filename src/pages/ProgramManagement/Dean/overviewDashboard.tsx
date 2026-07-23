// @/pages/ProgramManagement/Dean/overviewDashboard.tsx

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  Users,
  Briefcase,
  Lightbulb,
  Building,
  ChevronRight,
  RefreshCw,
  FileText,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { routes } from "@/config/routes";
import PageTransition from "@/components/pageTransition";

const MENTORS_DB = [
  { id: "fac-201", name: "Dr. Amit Sharma", spec: "AI/ML", expertise: "Cloud Computing", hours: 42, certified: true, rating: 4.8, dept: "CSE", activeProjects: 3, papers: 2 },
  { id: "fac-204", name: "Dr. Rajesh Gupta", spec: "Software Eng", expertise: "Embedded Systems", hours: 15, certified: false, rating: 4.1, dept: "ECE", activeProjects: 3, papers: 1 },
  { id: "fac-205", name: "Dr. Priya Patel", spec: "Blockchain", expertise: "Cybersecurity", hours: 28, certified: true, rating: 4.3, dept: "IT", activeProjects: 4, papers: 2 },
  { id: "fac-206", name: "Prof. Sandeep Verma", spec: "Data Science", expertise: "Pedagogy", hours: 34, certified: true, rating: 4.7, dept: "ME", activeProjects: 2, papers: 1 },
];

const mapSpecToQueryParam = (name: string) => {
  switch (name) {
    case "AI / Machine Learning": return "AI / ML";
    case "Software Engineering": return "Software Eng";
    case "Blockchain Ledger": return "Blockchain";
    case "Cybersecurity & Trust": return "Cybersecurity";
    case "Cloud & DevOps": return "Cloud & DevOps";
    case "IoT & Embedded Systems": return "IoT & Embedded";
    case "Full-Stack Development": return "Full-Stack Dev";
    case "Data Science": return "Data Science";
    default: return "All";
  }
};

export const OverviewDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTerm, setSelectedTerm] = useState("2026-2027");
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  const handleCounterClick = (key: string) => {
    switch (key) {
      case "projects":
        navigate(routes.programProjects);
        break;
      case "students":
        navigate(routes.students);
        break;
      case "mentors":
        navigate(routes.faculty);
        break;
      case "patents":
        navigate(`${routes.achievements}?type=PATENT`);
        break;
      case "papers":
        navigate(`${routes.achievements}?type=PUBLICATION`);
        break;
      case "sponsors":
        navigate(`${routes.programProjects}?sponsor=external`);
        break;
      default:
        break;
    }
  };

  return (
    <PageTransition>
      <div className="space-y-6 text-pbl-green-dark">

        {/* Top Control Bar */}
        <div className="bg-white border border-pbl-sand-border/40 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <span className="text-sm font-bold text-pbl-green-dark">Overview Metrics & Controls</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(routes.requestQuote)}
              className="bg-pbl-green-main text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-pbl-green-dark transition-colors"
            >
              Request Quote
            </button>
            <motion.button
              onClick={handleRefresh}
              className="p-2 bg-pbl-sand-bg/30 border border-pbl-sand-border/50 rounded-xl text-pbl-green-main hover:bg-pbl-green-light transition-colors cursor-pointer"
              animate={refreshing ? { rotate: 360 } : {}}
              transition={{ duration: 0.8, ease: "linear" }}
              title="Refresh Dashboard Data"
            >
              <RefreshCw className="w-4 h-4" />
            </motion.button>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-pbl-sand-dark uppercase tracking-wider">Academic Year</span>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                className="bg-pbl-sand-bg/40 border border-pbl-sand-border text-pbl-green-dark text-sm font-semibold px-3 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-pbl-green-main"
              >
                <option value="2026-2027">2026-2027</option>
                <option value="2025-2026">2025-2026</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Metric Counter Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { key: "projects", label: "Active Projects", val: 1000, icon: <Briefcase className="w-5 h-5" /> },
            { key: "students", label: "Student Members", val: 7000, icon: <Users className="w-5 h-5" /> },
            { key: "mentors", label: "Faculty Mentors", val: 150, icon: <Award className="w-5 h-5" /> },
            { key: "patents", label: "Patents Filed", val: 20, icon: <Lightbulb className="w-5 h-5" /> },
            { key: "papers", label: "Research Papers", val: 125, icon: <FileText className="w-5 h-5" /> },
            { key: "sponsors", label: "Industry Mentors", val: 50, icon: <Building className="w-5 h-5" /> },
          ].map((c) => {
            return (
              <motion.div
                key={c.key}
                onClick={() => handleCounterClick(c.key)}
                className="bg-white border border-pbl-sand-border/40 p-4 rounded-2xl shadow-sm hover:shadow-md hover:border-pbl-green-main/30 transition-all duration-200 cursor-pointer flex flex-col justify-between select-none"
                whileHover={{ y: -2 }}
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-pbl-sand-dark uppercase tracking-wider leading-tight">
                    {c.label}
                  </span>
                  <div className="text-pbl-green-main bg-pbl-green-light p-1.5 rounded-lg">
                    {c.icon}
                  </div>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <p className="text-2xl font-extrabold text-pbl-green-dark">
                    {c.val}
                  </p>
                  <span className="text-xs text-pbl-green-main font-bold">
                    View &rarr;
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Specialization Segregation Widget */}
        <div className="grid grid-cols-1 gap-6">
          <motion.div
            className="bg-white border border-pbl-sand-border/40 rounded-2xl p-6 shadow-sm space-y-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-pbl-sand-border/30 pb-4">
              <div>
                <h3 className="text-sm font-bold text-pbl-green-dark uppercase tracking-wider">Specialization Segregation & Proportional Distribution</h3>
                <p className="text-xs text-pbl-sand-dark font-semibold mt-0.5">Project distributions and student alignments across key focus areas</p>
              </div>
              <div className="text-xs font-extrabold bg-pbl-green-light text-pbl-green-main px-3 py-1.5 rounded-xl border border-pbl-sand-border/30 shadow-sm">
                1,000 Active Projects
              </div>
            </div>

            {(() => {
              const specData = [
                { name: "AI / Machine Learning", count: 250, color: "#C66B3D" },
                { name: "Software Engineering", count: 200, color: "#8B5A2B" },
                { name: "Blockchain Ledger", count: 100, color: "#2C1810" },
                { name: "Cybersecurity & Trust", count: 120, color: "#E76F51" },
                { name: "Cloud & DevOps", count: 80, color: "#BC6C25" },
                { name: "IoT & Embedded Systems", count: 110, color: "#606C38" },
                { name: "Full-Stack Development", count: 90, color: "#E9C46A" },
                { name: "Data Science", count: 50, color: "#C6B49D" },
              ];

              const totalProjectsCount = 1000;
              
              const getPiePath = (startPercent: number, endPercent: number, radius: number) => {
                const startAngle = (startPercent / 100) * 360 - 90;
                const endAngle = (endPercent / 100) * 360 - 90;

                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;

                const cx = 270;
                const cy = 180;

                const x1 = cx + radius * Math.cos(startRad);
                const y1 = cy + radius * Math.sin(startRad);
                const x2 = cx + radius * Math.cos(endRad);
                const y2 = cy + radius * Math.sin(endRad);

                const largeArcFlag = (endPercent - startPercent) > 50 ? 1 : 0;

                return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
              };

              let accumulatedPct = 0;

              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
                  
                  {/* Left Column: Proper Solid SVG Pie Chart with Callouts */}
                  <div className="col-span-12 lg:col-span-7 flex flex-col items-center justify-center">
                    <div className="w-full aspect-[16/10] sm:aspect-[16/9] flex items-center justify-center bg-pbl-green-light/10 border border-pbl-sand-border/20 rounded-3xl p-3 shadow-inner">
                      <svg viewBox="0 0 540 360" className="w-full h-full">
                        {specData.map((spec, i) => {
                          const pct = (spec.count / totalProjectsCount) * 100;
                          const currentStart = accumulatedPct;
                          accumulatedPct += pct;

                          const midPct = currentStart + pct / 2;
                          const midAngle = (midPct / 100) * 360 - 90;
                          const midRad = (midAngle * Math.PI) / 180;

                          const cx = 270;
                          const cy = 180;
                          const r = 90;

                          const x1 = cx + r * Math.cos(midRad);
                          const y1 = cy + r * Math.sin(midRad);
                          const x2 = cx + (r + 20) * Math.cos(midRad);
                          const y2 = cy + (r + 20) * Math.sin(midRad);
                          
                          const isRight = Math.cos(midRad) >= 0;
                          const x3 = x2 + (isRight ? 25 : -25);
                          const y3 = y2;

                          const textAnchor = isRight ? "start" : "end";
                          const xText = x3 + (isRight ? 6 : -6);

                          return (
                            <g 
                              key={i} 
                              className="group cursor-pointer"
                              onClick={() => {
                                const queryParam = mapSpecToQueryParam(spec.name);
                                navigate(`${routes.programProjects}?spec=${encodeURIComponent(queryParam)}`);
                              }}
                            >
                              <title>Click to view projects matching {spec.name}</title>
                              <motion.path
                                d={getPiePath(currentStart, currentStart + pct, r)}
                                fill={spec.color}
                                stroke="white"
                                strokeWidth="1.5"
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                whileHover={{ scale: 1.04 }}
                                transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.04 }}
                                style={{
                                  transformOrigin: `${cx}px ${cy}px`,
                                  cursor: "pointer",
                                }}
                              />

                              <motion.path
                                d={`M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3}`}
                                stroke={spec.color}
                                strokeWidth="1.2"
                                fill="none"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 0.7 }}
                                transition={{ duration: 0.6, delay: 0.3 + i * 0.04 }}
                              />

                              <motion.text
                                x={xText}
                                y={y3 - 4}
                                textAnchor={textAnchor}
                                className="text-[9px] font-black fill-pbl-green-dark uppercase tracking-tight select-none pointer-events-none"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.4, delay: 0.5 + i * 0.04 }}
                              >
                                {spec.name}
                              </motion.text>

                              <motion.text
                                x={xText}
                                y={y3 + 7}
                                textAnchor={textAnchor}
                                className="text-[8px] font-bold fill-pbl-sand-dark select-none pointer-events-none"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.4, delay: 0.5 + i * 0.04 }}
                              >
                                {spec.count} Projects ({Math.round(pct)}%)
                              </motion.text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>

                  {/* Right Column: Student Outcomes achieved */}
                  <div className="col-span-12 lg:col-span-5 space-y-4">
                    <div 
                      className="border-b border-pbl-sand-border/30 pb-3 flex items-center justify-between cursor-pointer group"
                      onClick={() => navigate(routes.outcomes)}
                      title="Click to view detailed metrics report"
                    >
                      <div>
                        <h4 className="text-sm font-black text-pbl-green-dark uppercase tracking-wider group-hover:text-pbl-green-main transition-colors font-display">
                          Student Outcomes Achieved
                        </h4>
                        <p className="text-xs text-pbl-sand-dark font-semibold mt-0.5 italic">
                          Interactive list. Click any row to view detailed evidence metrics.
                        </p>
                      </div>
                      <div className="flex items-center space-x-1 text-pbl-green-main group-hover:translate-x-1 transition-transform">
                        <span className="text-xs font-extrabold uppercase tracking-wider">Report</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        { label: "Critical Thinking & Analysis", val: 88, color: "#C66B3D" },
                        { label: "Design & Problem Solving", val: 84, color: "#8B5A2B" },
                        { label: "Professional Communication", val: 82, color: "#2C1810" },
                        { label: "Teamwork & Collaboration", val: 91, color: "#E76F51" },
                      ].map((comp, i) => (
                        <motion.div
                          key={i}
                          onClick={() => navigate(routes.outcomes)}
                          className="flex items-center justify-between p-3.5 bg-white border border-pbl-sand-border/30 rounded-2xl cursor-pointer hover:bg-pbl-green-light/40 hover:border-pbl-green-main/30 hover:shadow-md transition-all select-none group"
                          whileHover={{ y: -1 }}
                          title={`Click to view metrics for ${comp.label}`}
                        >
                          <div className="flex items-center space-x-3">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: comp.color }} />
                            <span className="text-sm font-extrabold text-pbl-green-dark group-hover:text-pbl-green-main transition-colors font-body">
                              {comp.label}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <span 
                              className="text-xs font-black px-2.5 py-1 rounded-xl shadow-sm border"
                              style={{ 
                                color: comp.color, 
                                backgroundColor: "#FDF6E9",
                                borderColor: `${comp.color}20`
                              }}
                            >
                              {comp.val}%
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-pbl-sand-dark group-hover:text-pbl-green-main group-hover:translate-x-0.5 transition-all opacity-60 group-hover:opacity-100" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                </div>
              );
            })()}
          </motion.div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Faculty Performance Overview */}
          <motion.div
            className="bg-white border border-pbl-sand-border/40 rounded-2xl p-5 shadow-sm lg:col-span-2 space-y-4 cursor-pointer hover:border-pbl-green-main/30 group transition-all"
            onClick={() => navigate(routes.faculty)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            title="Click to view detailed faculty insights"
          >
            <div className="flex items-center justify-between border-b border-pbl-sand-light/50 pb-3">
              <div>
                <h3 className="text-sm font-bold text-pbl-green-dark uppercase tracking-wider group-hover:text-pbl-green-main transition-colors">
                  Faculty Performance Overview
                </h3>
                <p className="text-xs text-pbl-sand-dark font-semibold mt-0.5">
                  Overview of mentor alignments, hours logged, and research outputs. Click to view deep insights.
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-pbl-sand-dark group-hover:text-pbl-green-main transition-all group-hover:translate-x-1" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm font-semibold text-pbl-green-dark border-collapse">
                <thead>
                  <tr className="border-b border-pbl-sand-border/30 text-xs text-pbl-sand-dark uppercase tracking-wider font-bold">
                    <th className="py-2.5 font-bold">Faculty Mentor</th>
                    <th className="py-2.5 font-bold text-center">Dept</th>
                    <th className="py-2.5 font-bold text-center">Active Projects</th>
                    <th className="py-2.5 font-bold text-center">Hours Logged</th>
                    <th className="py-2.5 font-bold text-center">Research Papers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pbl-sand-border/10">
                  {MENTORS_DB.map((m, i) => (
                    <tr 
                      key={i} 
                      className="hover:bg-pbl-green-light/20 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(routes.faculty);
                      }}
                    >
                      <td className="py-3 flex items-center space-x-2.5">
                        <div className="w-7 h-7 rounded-full bg-pbl-green-light border border-pbl-sand-border/30 flex items-center justify-center font-black text-xs text-pbl-green-dark">
                          {m.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <div className="font-extrabold text-sm">{m.name}</div>
                          <div className="text-[10px] text-pbl-sand-dark">ID: {m.id}</div>
                        </div>
                      </td>
                      <td className="py-3 text-center font-bold text-pbl-sand-dark">{m.dept}</td>
                      <td className="py-3 text-center font-extrabold">{m.activeProjects}</td>
                      <td className="py-3 text-center">
                        <span className="bg-pbl-green-light text-pbl-green-main border border-pbl-sand-border/20 px-2 py-0.5 rounded-full font-black text-xs">
                          {m.hours} hrs
                        </span>
                      </td>
                      <td className="py-3 text-center font-black text-pbl-green-medium">{m.papers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Recent Activity Log */}
          <motion.div
            className="bg-white border border-pbl-sand-border/40 rounded-2xl p-5 shadow-sm space-y-4 cursor-pointer hover:border-pbl-green-main/30 group transition-all"
            onClick={() => navigate(routes.notifications)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between border-b border-pbl-sand-light/50 pb-3">
              <div>
                <h3 className="text-sm font-bold text-pbl-green-dark uppercase tracking-wider group-hover:text-pbl-green-main transition-colors">
                  Recent Program Activity
                </h3>
                <p className="text-xs text-pbl-sand-dark font-semibold mt-0.5">Click to view notifications center.</p>
              </div>
              <ChevronRight className="w-5 h-5 text-pbl-sand-dark group-hover:text-pbl-green-main transition-all group-hover:translate-x-1" />
            </div>

            <div className="space-y-3">
              {[
                { title: "Project Plan Onboarded", desc: "CSE Dept - Delivery Bot", status: "NEW", color: "text-pbl-green-medium bg-pbl-green-light/40 border border-pbl-green-medium/20" },
                { title: "Faculty Hours Logged", desc: "Dr. Amit Sharma logged 12 hours", status: "SUCCESS", color: "text-pbl-green-main bg-pbl-green-light/40 border border-pbl-green-main/20" },
                { title: "Term Audit Notice", desc: "Upcoming evaluation scheduled", status: "NOTICE", color: "text-pbl-green-dark bg-pbl-green-light/40 border border-pbl-green-dark/20" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 border border-pbl-sand-border/40 rounded-2xl bg-pbl-green-light/50 hover:bg-pbl-green-light hover:border-pbl-sand-border/70 transition-all space-y-1.5 text-sm shadow-sm"
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-extrabold text-pbl-green-dark leading-tight">{item.title}</h4>
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${item.color}`}>{item.status}</span>
                  </div>
                  <p className="text-xs text-pbl-sand-dark font-semibold">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

      </div>
    </PageTransition>
  );
};

export default OverviewDashboard;
