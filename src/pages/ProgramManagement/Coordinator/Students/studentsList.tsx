// @/pages/ProgramManagement/Students/studentsList.tsx

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { routes } from "@/config/routes";
import {
  ArrowLeft,
  Search,
  Filter,
  GraduationCap,
  Mail,
  Building,
} from "lucide-react";
import PageTransition from "@/components/pageTransition";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

interface StudentItem {
  id: string;
  name: string;
  specialization: string;
  year: string;
  projectName: string;
  email: string;
  avatar: string;
}

export const StudentsList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSpec, setFilterSpec] = useState("All");
  const [filterYear, setFilterYear] = useState("All");

  const students: StudentItem[] = [
    { id: "std-01", name: "Aarav Mehta", specialization: "AI/ML", year: "4th Year", projectName: "Solar Powered Grid Optimizer", email: "aarav@inst.edu", avatar: "AM" },
    { id: "std-02", name: "Ishaan Iyer", specialization: "Blockchain", year: "2nd Year", projectName: "E-Commerce Blockchain Ledger", email: "ishaan@inst.edu", avatar: "II" },
    { id: "std-03", name: "Meera Nair", specialization: "AI/ML", year: "4th Year", projectName: "Solar Powered Grid Optimizer", email: "meera@inst.edu", avatar: "MN" },
    { id: "std-04", name: "Kabir Sen", specialization: "AI/ML", year: "4th Year", projectName: "Solar Powered Grid Optimizer", email: "kabir@inst.edu", avatar: "KS" },
    { id: "std-05", name: "Rohan Patel", specialization: "Data Science", year: "3rd Year", projectName: "Student Resource Allocator", email: "rohan@inst.edu", avatar: "RP" },
    { id: "std-06", name: "Neha Sharma", specialization: "AI/ML", year: "3rd Year", projectName: "Deep Learning Medical Imaging Bot", email: "neha@inst.edu", avatar: "NS" },
    { id: "std-07", name: "Aditya Rao", specialization: "Software Eng", year: "4th Year", projectName: "IoT Smart Home Grid", email: "aditya@inst.edu", avatar: "AR" },
  ];

  const filteredStudents = students.filter((std) => {
    const matchesSearch = std.name.toLowerCase().includes(searchTerm.toLowerCase()) || std.projectName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpec = filterSpec === "All" || std.specialization === filterSpec;
    const matchesYear = filterYear === "All" || std.year === filterYear;
    return matchesSearch && matchesSpec && matchesYear;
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
                placeholder="Search students..."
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

            {/* Year Filter */}
            <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className="bg-white border border-pbl-sand-border text-xs font-semibold px-3 py-1.5 rounded-xl text-pbl-green-dark focus:outline-none">
              <option value="All">All Years</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>
          </div>
        </div>

        {/* Student Cards Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial="initial"
          animate="animate"
          variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
        >
          {filteredStudents.map((std) => (
            <motion.div
              key={std.id}
              variants={fadeUp}
              className="bg-white border border-pbl-sand-border/40 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              whileHover={{ y: -2 }}
            >
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-full bg-pbl-green-main text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm border-2 border-pbl-sand-light">
                  {std.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-extrabold text-pbl-green-dark leading-tight">{std.name}</p>
                  <p className="text-[10px] text-pbl-sand-dark font-semibold mt-0.5 flex items-center">
                    <GraduationCap className="w-3 h-3 mr-1" />{std.year} &bull; {std.specialization}
                  </p>
                  <p className="text-[10px] text-pbl-green-dark/60 font-medium mt-0.5 flex items-center">
                    <Mail className="w-3 h-3 mr-1" />{std.email}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-pbl-sand-light/50 flex flex-col space-y-1 text-[10px] font-semibold text-pbl-green-dark">
                <span className="text-pbl-sand-dark text-[9px] uppercase tracking-wider block">Assigned Project</span>
                <span className="flex items-center"><Building className="w-3.5 h-3.5 mr-1 text-pbl-green-medium" />{std.projectName}</span>
              </div>
            </motion.div>
          ))}

          {filteredStudents.length === 0 && (
            <div className="col-span-full bg-white border border-pbl-sand-border/30 rounded-2xl p-10 text-center text-pbl-sand-dark font-semibold">No students found matching current filters.</div>
          )}
        </motion.div>

      </div>
    </PageTransition>
  );
};

export default StudentsList;
