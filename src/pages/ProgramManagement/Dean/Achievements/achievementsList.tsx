// @/pages/ProgramManagement/Achievements/achievementsList.tsx

import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { routes } from "@/config/routes";
import {
  ArrowLeft,
  Search,
  Filter,
  Lightbulb,
  FileText,
  Calendar,
  Building,
} from "lucide-react";
import PageTransition from "@/components/pageTransition";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

interface AchievementItem {
  id: string;
  type: "PATENT" | "PUBLICATION";
  title: string;
  spec: string;
  details: string;
  team: string;
  date: string;
  status: string;
}

export const AchievementsList: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get("type") || "All";

  const [searchTerm, setSearchTerm] = useState("");
  const [filterSpec, setFilterSpec] = useState("All");
  const [filterType, setFilterType] = useState(initialType === "All" ? "All" : initialType);

  const achievements: AchievementItem[] = [
    { id: "pat-01", type: "PATENT", title: "Decentralized Microgrid Balancing Algorithm", spec: "Blockchain", details: "Filing patent algorithm layout designed for peak demand sharing networks.", team: "Solar Grid Optimizer team", date: "Oct 2026", status: "Published" },
    { id: "pat-02", type: "PATENT", title: "Automated Mechanical Weed Recognition System", spec: "AI/ML", details: "Vision model harvesters based system designed to harvest selective plants.", team: "Smart Farm Harvester team", date: "Dec 2026", status: "Filed" },
    { id: "pat-03", type: "PATENT", title: "Low-Cost Multi-Stage Watershed Filtration Layout", spec: "Data Science", details: "Multi layer filtering system design for local clean water grids.", team: "Watershed Filtration team", date: "Aug 2025", status: "Granted" },
    { id: "pap-01", type: "PUBLICATION", title: "Blockchain Solutions for Smart Microgrids", spec: "Blockchain", details: "IEEE Transactions on Smart Grid, Vol 12.", team: "Solar Grid Optimizer team", date: "Nov 2026", status: "Published" },
    { id: "pap-02", type: "PUBLICATION", title: "ML models in weed control automation", spec: "AI/ML", details: "Agritech Journal, Vol 4.", team: "Smart Farm Harvester team", date: "Sep 2026", status: "Published" },
    { id: "pap-03", type: "PUBLICATION", title: "Algal biomass conversion into biodegradable polymers", spec: "Data Science", details: "Green Chemistry Review.", team: "Green Chemistry Lab", date: "Jul 2026", status: "Under Review" },
  ];

  const filteredAchievements = achievements.filter((a) => {
    const matchesSearch = a.title.toLowerCase().includes(searchTerm.toLowerCase()) || a.team.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpec = filterSpec === "All" || a.spec === filterSpec;
    const matchesType = filterType === "All" || a.type === filterType;
    return matchesSearch && matchesSpec && matchesType;
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        
        {/* Controls Bar */}
        <div className="bg-white border border-pbl-sand-border/40 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex items-center space-x-3 w-full md:w-auto">
            <Link to={routes.deanDashboard} className="p-2 bg-pbl-sand-bg/30 border border-pbl-sand-border/50 text-pbl-green-main hover:bg-pbl-green-light rounded-xl transition-colors cursor-pointer flex-shrink-0">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-pbl-sand-dark" />
              <input
                type="text"
                placeholder="Search patents or publications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-pbl-sand-bg/40 border border-pbl-sand-border/75 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-pbl-green-dark focus:outline-none focus:ring-1 focus:ring-pbl-green-main focus:bg-white transition-all"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-2 bg-pbl-sand-bg/30 px-3 py-1.5 rounded-xl border border-pbl-sand-border/40">
              <Filter className="w-3.5 h-3.5 text-pbl-sand-dark" />
              <span className="text-[10px] font-bold text-pbl-sand-dark uppercase tracking-wider">Filter</span>
            </div>
            
            {/* Specialization Filter */}
            <select value={filterSpec} onChange={(e) => setFilterSpec(e.target.value)} className="bg-white border border-pbl-sand-border text-xs font-semibold px-3 py-1.5 rounded-xl text-pbl-green-dark focus:outline-none">
              <option value="All">All Specializations</option>
              <option value="AI/ML">AI/ML</option>
              <option value="Data Science">Data Science</option>
              <option value="Software Eng">Software Engineering</option>
              <option value="Blockchain">Blockchain</option>
            </select>

            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="bg-white border border-pbl-sand-border text-xs font-semibold px-3 py-1.5 rounded-xl text-pbl-green-dark focus:outline-none">
              <option value="All">All Types</option>
              <option value="PATENT">Patents Only</option>
              <option value="PUBLICATION">Research Papers Only</option>
            </select>
          </div>
        </div>

        {/* Cards Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          initial="initial"
          animate="animate"
          variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
        >
          {filteredAchievements.map((item) => (
            <motion.div
              key={item.id}
              variants={fadeUp}
              className="bg-white border border-pbl-sand-border/40 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              whileHover={{ y: -2 }}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                    item.type === "PATENT" ? "bg-pbl-success-bg text-pbl-success-main" : "text-[#D99B82] bg-[#D99B82]/10 border border-[#D99B82]/20"
                  }`}>
                    {item.type === "PATENT" ? <Lightbulb className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                    {item.type}
                  </span>
                  <span className="text-[10px] text-pbl-green-main font-bold uppercase">{item.spec} Spec</span>
                </div>
                <h3 className="text-sm font-extrabold text-pbl-green-dark leading-snug">{item.title}</h3>
                <p className="text-[10px] text-pbl-sand-dark font-medium leading-relaxed">{item.details}</p>
              </div>

              <div className="mt-5 pt-3 border-t border-pbl-sand-light/50 flex justify-between items-center text-[10px] text-pbl-sand-dark font-semibold">
                <span className="flex items-center"><Building className="w-3.5 h-3.5 mr-1" />{item.team}</span>
                <span className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1" />{item.date} &bull; {item.status}</span>
              </div>
            </motion.div>
          ))}

          {filteredAchievements.length === 0 && (
            <div className="col-span-full bg-white border border-pbl-sand-border/30 rounded-2xl p-10 text-center text-pbl-sand-dark font-semibold">No items matched.</div>
          )}
        </motion.div>

      </div>
    </PageTransition>
  );
};

export default AchievementsList;
