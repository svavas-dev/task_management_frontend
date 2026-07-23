// @/pages/ProgramManagement/Faculty/facultyEngagement.tsx

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  Search,
  Plus,
  X,
  ChevronRight,
  Star,
  Folder,
  MessageSquare,
  Filter,
} from "lucide-react";
import PageTransition from "@/components/pageTransition";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

interface FacultyMember {
  id: string;
  name: string;
  specialization: string;
  expertise: string;
  designation: string;
  activeProjects: number;
  certStatus: "Level 1 Certified" | "Level 2 Certified" | "In Training" | "Pending";
  hoursLogged: number;
  workshopsAttended: number;
  studentFeedback: number;
  projects: string[];
  recentComments: string[];
}

/* ═══════════════════════════════════════
   Faculty Profile Drawer (Slide-Over)
   ═══════════════════════════════════════ */

const FacultyDrawer: React.FC<{ faculty: FacultyMember | null; onClose: () => void }> = ({ faculty, onClose }) => {
  if (!faculty) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex justify-end">
        <div className="absolute inset-0 bg-black/25 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="relative w-full max-w-md bg-white shadow-2xl z-10 flex flex-col overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-pbl-green-dark text-white p-5 space-y-3 z-10">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-pbl-green-medium text-white flex items-center justify-center font-bold text-lg border-2 border-pbl-sand-light/30">
                  {faculty.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold leading-tight">{faculty.name}</h3>
                  <p className="text-[10px] text-pbl-green-light font-semibold">{faculty.designation}</p>
                  <p className="text-[10px] text-pbl-sand-light/70 font-medium">Spec: {faculty.specialization} &bull; Exp: {faculty.expertise}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-pbl-green-main/40 rounded-lg transition-colors">
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Hours", val: `${faculty.hoursLogged} hrs` },
                { label: "Rating", val: `${faculty.studentFeedback}/5.0` },
                { label: "Workshops", val: `${faculty.workshopsAttended}` },
              ].map((s, i) => (
                <div key={i} className="bg-pbl-green-main/40 rounded-lg p-2 text-center">
                  <p className="text-[9px] text-pbl-green-light/80 font-bold uppercase tracking-wider">{s.label}</p>
                  <p className="text-sm font-extrabold text-white">{s.val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-5 space-y-5 flex-1">
            {/* Projects */}
            <div>
              <h4 className="text-xs font-bold text-pbl-sand-dark uppercase tracking-wider mb-3 flex items-center">
                <Folder className="w-3.5 h-3.5 mr-1.5" /> Active Projects ({faculty.activeProjects})
              </h4>
              <div className="space-y-2">
                {faculty.projects.map((proj, i) => (
                  <motion.div
                    key={i}
                    className="p-3 border border-pbl-sand-light/50 rounded-xl hover:bg-pbl-sand-bg/30 transition-colors flex items-center justify-between"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-pbl-green-main rounded-full" />
                      <span className="text-xs font-bold text-pbl-green-dark">{proj}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-pbl-sand-dark" />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Student Comments */}
            <div>
              <h4 className="text-xs font-bold text-pbl-sand-dark uppercase tracking-wider mb-3 flex items-center">
                <MessageSquare className="w-3.5 h-3.5 mr-1.5" /> Student Team Comments
              </h4>
              <div className="space-y-2">
                {faculty.recentComments.map((comment, i) => (
                  <motion.div
                    key={i}
                    className="p-3 bg-pbl-sand-bg/40 border border-pbl-sand-light/40 rounded-xl"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 + 0.2 }}
                  >
                    <p className="text-xs text-pbl-green-dark/80 font-semibold italic leading-relaxed">"{comment}"</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ═══════════════════════════════════════
   Workshop Scheduler Modal
   ═══════════════════════════════════════ */

interface Workshop {
  title: string;
  date: string;
  time: string;
  status: string;
}

const WorkshopModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (ws: Workshop) => void;
}> = ({ isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const handleSubmit = () => {
    if (!title) return;
    onSubmit({ title, date: date || "15-Jul-2026", time: time || "14:00 - 16:00", status: "Open" });
    setTitle(""); setDate(""); setTime("");
    onClose();
  };

  if (!isOpen) return null;

  const inputClass = "w-full bg-pbl-sand-bg/40 border border-pbl-sand-border rounded-xl px-3 py-2 text-xs font-semibold text-pbl-green-dark focus:outline-none focus:ring-1 focus:ring-pbl-green-main focus:bg-white transition-all";

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }} className="relative w-full max-w-md bg-white rounded-2xl p-6 z-10 border border-pbl-sand-border/40 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-pbl-sand-light pb-3">
            <h3 className="text-sm font-extrabold text-pbl-green-dark">Schedule Mentorship Workshop</h3>
            <button onClick={onClose} className="p-1.5 hover:bg-pbl-sand-bg rounded-lg"><X className="w-4 h-4 text-pbl-sand-dark" /></button>
          </div>
          <div>
            <label className="text-[10px] font-bold text-pbl-sand-dark uppercase tracking-wider mb-1 block">Workshop Title</label>
            <input className={inputClass} placeholder="e.g., Advanced Rubric Design" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-pbl-sand-dark uppercase tracking-wider mb-1 block">Date</label>
              <input className={inputClass} placeholder="e.g., 20-Jul-2026" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label className="text-[10px] font-bold text-pbl-sand-dark uppercase tracking-wider mb-1 block">Time Slot</label>
              <input className={inputClass} placeholder="e.g., 10:00 - 12:00" value={time} onChange={e => setTime(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button onClick={handleSubmit} className="bg-pbl-green-main hover:bg-pbl-green-dark text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center transition-colors">
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Schedule
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ═══════════════════════════════════════
   Main Page
   ═══════════════════════════════════════ */

export const FacultyEngagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSpec, setFilterSpec] = useState("All");
  const [filterExpertise, setFilterExpertise] = useState("All");
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null);
  const [workshopModalOpen, setWorkshopModalOpen] = useState(false);

  const facultyList: FacultyMember[] = [
    { id: "fac-201", name: "Dr. Amit Sharma", specialization: "AI/ML", expertise: "Cloud Computing", designation: "Associate Professor", activeProjects: 4, certStatus: "Level 2 Certified", hoursLogged: 42, workshopsAttended: 3, studentFeedback: 4.8, projects: ["Solar Grid Optimizer", "Blockchain Ledger", "IoT Smart Campus", "AI Chatbot"], recentComments: ["Very responsive mentor, always available for discussions.", "Helped us pivot our approach midway — great insight."] },
    { id: "fac-204", name: "Dr. Rajesh Gupta", specialization: "Software Eng", expertise: "Embedded Systems", designation: "Associate Professor", activeProjects: 5, certStatus: "In Training", hoursLogged: 15, workshopsAttended: 1, studentFeedback: 4.1, projects: ["E-Commerce Platform", "Secure Auth System", "Data Pipeline", "Mobile App", "Analytics Dashboard"], recentComments: ["Good mentor but scheduling can be challenging.", "Knowledgeable in backend systems."] },
    { id: "fac-205", name: "Dr. Priya Patel", specialization: "Blockchain", expertise: "Cybersecurity", designation: "Assistant Professor", activeProjects: 3, certStatus: "Level 1 Certified", hoursLogged: 28, workshopsAttended: 2, studentFeedback: 4.3, projects: ["Medical Imaging Bot", "Signal Processing Unit", "Embedded IoT"], recentComments: ["Great technical depth in hardware-software integration.", "Helped us source lab equipment efficiently."] },
    { id: "fac-206", name: "Prof. Sandeep Verma", specialization: "Data Science", expertise: "Pedagogy", designation: "Professor", activeProjects: 3, certStatus: "Level 2 Certified", hoursLogged: 34, workshopsAttended: 3, studentFeedback: 4.7, projects: ["Autonomous Grid Allocator", "Smart Traffic Gateway"], recentComments: ["Thorough reviews, great focus on scalability."] },
  ];

  const [workshops, setWorkshops] = useState<Workshop[]>([
    { title: "Rubrics for Problem Solving Outcomes", date: "15-Jul-2026", time: "14:00 - 16:00", status: "Open" },
    { title: "Connecting Student Prototypes with Sponsors", date: "28-Jul-2026", time: "10:30 - 12:30", status: "Registration Full" },
    { title: "Accreditation Assessment Guide", date: "10-Aug-2026", time: "15:00 - 17:00", status: "Open" },
  ]);

  const filteredFaculty = facultyList.filter((fac) => {
    const matchesSearch = fac.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpec = filterSpec === "All" || fac.specialization === filterSpec;
    const matchesExpertise = filterExpertise === "All" || fac.expertise === filterExpertise;
    return matchesSearch && matchesSpec && matchesExpertise;
  });

  const getCertColor = (status: string) => {
    switch (status) {
      case "Level 2 Certified": return "text-pbl-success-main bg-pbl-success-bg border-pbl-success-main/20";
      case "Level 1 Certified": return "text-[#FA9D5A] bg-[#FA9D5A]/10 border border-[#FA9D5A]/20";
      case "In Training": return "text-pbl-warning-main bg-pbl-warning-bg border-pbl-warning-main/20";
      default: return "text-gray-500 bg-gray-100";
    }
  };

  const handleScheduleWorkshop = (newWS: Workshop) => {
    setWorkshops(prev => [newWS, ...prev]);
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        
        {/* Controls Bar */}
        <div className="bg-white border border-pbl-sand-border/40 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-pbl-sand-dark" />
            <input type="text" placeholder="Search faculty..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-pbl-sand-bg/40 border border-pbl-sand-border/75 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-pbl-green-dark focus:outline-none focus:ring-1 focus:ring-pbl-green-main focus:bg-white transition-all" />
          </div>
          <div className="flex items-center space-x-3 w-full md:w-auto">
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

            {/* Expertise Filter */}
            <select value={filterExpertise} onChange={(e) => setFilterExpertise(e.target.value)} className="bg-white border border-pbl-sand-border text-xs font-semibold px-3 py-1.5 rounded-xl text-pbl-green-dark focus:outline-none">
              <option value="All">All Expertise</option>
              <option value="Cloud Computing">Cloud Computing</option>
              <option value="Embedded Systems">Embedded Systems</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Pedagogy">Pedagogy</option>
            </select>

            {/* Action button inside filter row */}
            <motion.button
              onClick={() => setWorkshopModalOpen(true)}
              className="bg-pbl-green-main hover:bg-pbl-green-dark text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center transition-colors shadow cursor-pointer ml-auto"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Plus className="w-4 h-4 mr-1.5" /> Schedule Workshop
            </motion.button>
          </div>
        </div>

        {/* Info & Faculty Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Mentors Cards Grid */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-pbl-green-dark uppercase tracking-wider">Mentors List</h3>
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
              initial="initial"
              animate="animate"
              variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
            >
              {filteredFaculty.map((fac) => (
                <motion.div
                  key={fac.id}
                  variants={fadeUp}
                  onClick={() => setSelectedFaculty(fac)}
                  className="bg-white border border-pbl-sand-border/40 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between"
                  whileHover={{ y: -3 }}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-pbl-green-main text-white flex items-center justify-center font-bold text-xs shadow-sm border border-pbl-sand-light">
                          {fac.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <h4 className="text-xs font-extrabold text-pbl-green-dark leading-tight">{fac.name}</h4>
                          <span className="text-[9px] text-pbl-sand-dark font-semibold block mt-0.5">{fac.designation}</span>
                          <span className="text-[9px] text-pbl-green-main font-bold block mt-0.5">Spec: {fac.specialization}</span>
                        </div>
                      </div>
                      <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded ${getCertColor(fac.certStatus)}`}>
                        {fac.certStatus}
                      </span>
                    </div>
                  </div>

                  {/* Rating & details */}
                  <div className="mt-5 pt-3 border-t border-pbl-sand-light/50 flex justify-between items-center text-[10px] text-pbl-sand-dark font-semibold">
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" />{fac.hoursLogged} hrs</span>
                      <span className="flex items-center"><Folder className="w-3.5 h-3.5 mr-1" />{fac.activeProjects} projects</span>
                    </div>
                    <span className="flex items-center text-pbl-success-main font-bold"><Star className="w-3.5 h-3.5 mr-0.5 fill-current" />{fac.studentFeedback}</span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Right Column: Training workshops logs */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-pbl-green-dark uppercase tracking-wider">Scheduled Mentorship Training</h3>
            <div className="bg-white border border-pbl-sand-border/40 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="space-y-3">
                {workshops.map((ws, i) => (
                  <div key={i} className="p-3 border border-pbl-sand-light/50 rounded-xl space-y-1.5">
                    <div className="flex justify-between items-start gap-4">
                      <h4 className="text-xs font-extrabold text-pbl-green-dark leading-tight">{ws.title}</h4>
                      <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded flex-shrink-0 ${
                        ws.status === "Open" ? "text-pbl-success-main bg-pbl-success-bg" : "text-pbl-warning-main bg-pbl-warning-bg"
                      }`}>
                        {ws.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-pbl-sand-dark font-semibold">{ws.date} &bull; {ws.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <FacultyDrawer faculty={selectedFaculty} onClose={() => setSelectedFaculty(null)} />
      <WorkshopModal isOpen={workshopModalOpen} onClose={() => setWorkshopModalOpen(false)} onSubmit={handleScheduleWorkshop} />
    </PageTransition>
  );
};

export default FacultyEngagement;
