import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { routes } from "@/config/routes";
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  CheckCircle2,
  Building,
  Plus,
  X,
  User,
  Mail,
  Award,
} from "lucide-react";
import PageTransition from "@/components/pageTransition";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

/* ═══════════════════════════════════════
   Mentor Log Modal
   ═══════════════════════════════════════ */

interface MentorSession {
  date: string;
  duration: string;
  topic: string;
}

const MentorLogModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (session: MentorSession) => void;
}> = ({ isOpen, onClose, onSubmit }) => {
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [topic, setTopic] = useState("");

  const handleSubmit = () => {
    if (!topic) return;
    onSubmit({ date: date || "09-Jul-2026", duration: duration || "1 hour", topic });
    setDate(""); setDuration(""); setTopic("");
    onClose();
  };

  if (!isOpen) return null;

  const inputClass = "w-full bg-[#FAF8F5] border border-[#E8DFD1] rounded-xl px-3 py-2 text-xs font-semibold text-[#3D342E] focus:outline-none focus:ring-1 focus:ring-[#688E75] focus:bg-white transition-all";

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }} className="relative w-full max-w-md bg-white rounded-2xl p-6 z-10 border border-[#E8DFD1] shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-[#E8DFD1] pb-3">
            <h3 className="text-sm font-extrabold text-[#2A2B2A]">Log Mentoring Session</h3>
            <button onClick={onClose} className="p-1.5 hover:bg-[#FAF8F5] rounded-lg"><X className="w-4 h-4 text-[#8B7E74]" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider mb-1 block">Date</label>
              <input type="text" className={inputClass} placeholder="e.g., 09-Jul-2026" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider mb-1 block">Duration</label>
              <input type="text" className={inputClass} placeholder="e.g., 2 hours" value={duration} onChange={e => setDuration(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider mb-1 block">Session Topic</label>
            <textarea className={`${inputClass} min-h-[60px] resize-none`} placeholder="What was discussed..." value={topic} onChange={e => setTopic(e.target.value)} />
          </div>
          <div className="flex justify-end pt-2">
            <button onClick={handleSubmit} className="bg-[#688E75] hover:bg-[#435C4A] text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center transition-colors">
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Log Session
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

export const ProgramProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [logModalOpen, setLogModalOpen] = useState(false);

  const project = {
    id: id || "proj-101",
    name: "Solar Powered Grid Optimizer",
    department: "Computer Science & Engineering",
    term: "2026-2027",
    type: "Product Development",
    sponsor: "Tata Power Delhi",
    mentor: "Dr. Amit Sharma",
    mentorDesignation: "Associate Professor, Electrical & CS Dept.",
    status: "COMPLETED",
    description: "An AI-powered grid balancing software that allocates stored solar power to peak load sectors. The prototype uses a decentralized blockchain consensus to manage energy sharing nodes without central delays.",
    competencies: [
      { name: "Critical Thinking", score: 92, target: 80 },
      { name: "Problem Solving", score: 94, target: 80 },
      { name: "Communication", score: 88, target: 80 },
      { name: "Teamwork", score: 96, target: 80 },
      { name: "Professional Ethics", score: 90, target: 80 },
      { name: "Innovation", score: 85, target: 80 },
    ],
    students: [
      { name: "Aarav Mehta", role: "Team Leader / ML Dev", marks: "94/100", email: "aarav@inst.edu", avatar: "AM" },
      { name: "Ishaan Iyer", role: "Blockchain Developer", marks: "91/100", email: "ishaan@inst.edu", avatar: "II" },
      { name: "Meera Nair", role: "Frontend UI/UX", marks: "89/100", email: "meera@inst.edu", avatar: "MN" },
      { name: "Kabir Sen", role: "Simulation Engineer", marks: "95/100", email: "kabir@inst.edu", avatar: "KS" },
    ],
    milestones: [
      { title: "Project Plan Approved", date: "15-Aug-2026", validator: "Dr. Amit Sharma" },
      { title: "Mid-Term Review & Demo", date: "24-Oct-2026", validator: "Review Committee" },
      { title: "Final Evaluation & Presentation", date: "18-Dec-2026", validator: "Tata Power Panel" },
      { title: "Program Quality Audit", date: "04-Jan-2027", validator: "Dean Office" },
    ],
  };

  const [mentorSessions, setMentorSessions] = useState<MentorSession[]>([
    { date: "12-Dec-2026", duration: "2 hours", topic: "Final Demo review & Presentation deck practice" },
    { date: "28-Nov-2026", duration: "1.5 hours", topic: "Blockchain grid bottleneck resolution" },
    { date: "14-Nov-2026", duration: "2 hours", topic: "ML prediction accuracy and dataset tuning" },
    { date: "31-Oct-2026", duration: "1 hour", topic: "Mid-term committee feedback review" },
  ]);

  const evidences = [
    { name: "Approved Project Charter (V2.0)", type: "Charter Document" },
    { name: "Final Prototype Software Link", type: "GitHub Repository" },
    { name: "Tata Power Evaluation Letter", type: "Industry Assessment" },
    { name: "Student Video Summary", type: "Video Summary" },
  ];

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="bg-white border border-[#E8DFD1] p-4 rounded-2xl shadow-sm flex items-center space-x-3">
          <Link to={routes.programProjects} className="p-2 bg-[#FAF8F5] border border-[#E8DFD1] text-[#688E75] hover:bg-[#E8F3EC] rounded-xl transition-colors cursor-pointer">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <span className="text-xs font-bold text-[#2A2B2A]">Project Board &bull; {project.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview Card */}
            <motion.div className="bg-white border border-[#E8DFD1] rounded-2xl p-5 shadow-sm space-y-4" variants={fadeUp} initial="initial" animate="animate">
              <h3 className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1] pb-2">Project Description</h3>
              <p className="text-xs text-[#2A2B2A]/80 leading-relaxed font-semibold">{project.description}</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                {[
                  { label: "Academic Term", value: project.term },
                  { label: "Sponsor", value: project.sponsor, icon: <Building className="w-3.5 h-3.5 mr-1 text-[#8B7E74]" /> },
                  { label: "Faculty Mentor", value: project.mentor, sub: project.mentorDesignation },
                ].map((info, i) => (
                  <motion.div key={i} className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E8DFD1]" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 + 0.2 }}>
                    <span className="text-[9px] text-[#8B7E74] font-bold uppercase tracking-wider">{info.label}</span>
                    <p className="text-xs font-extrabold text-[#2A2B2A] mt-1 flex items-center">{info.icon}{info.value}</p>
                    {info.sub && <span className="text-[9px] text-[#8B7E74] font-semibold">{info.sub}</span>}
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Student Profile Cards */}
            <motion.div className="bg-white border border-[#E8DFD1] rounded-2xl p-5 shadow-sm space-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h3 className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1] pb-2">Student Creators & Grading</h3>
              <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-4" initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.08 } } }}>
                {project.students.map((std, index) => (
                  <motion.div
                    key={index}
                    variants={fadeUp}
                    className="p-4 border border-[#E8DFD1] rounded-xl hover:border-[#688E75]/30 hover:bg-[#E8F3EC]/20 transition-all flex items-start space-x-3 group cursor-pointer"
                    whileHover={{ y: -2 }}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#688E75] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm border-2 border-[#E8DFD1]">
                      {std.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-extrabold text-[#2A2B2A] leading-tight">{std.name}</p>
                      <p className="text-[10px] text-[#8B7E74] font-semibold mt-0.5 flex items-center">
                        <User className="w-3 h-3 mr-1" />{std.role}
                      </p>
                      <p className="text-[10px] text-[#2A2B2A]/50 font-medium mt-0.5 flex items-center">
                        <Mail className="w-3 h-3 mr-1" />{std.email}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-lg font-extrabold text-[#688E75]">{std.marks.split("/")[0]}</p>
                      <p className="text-[9px] text-[#8B7E74] font-bold">/ 100</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Competency Animated Bars */}
            <motion.div className="bg-white border border-[#E8DFD1] rounded-2xl p-5 shadow-sm space-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h3 className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1] pb-2">Competency Attainment</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.competencies.map((comp, idx) => (
                  <div key={idx} className="p-3 border border-[#E8DFD1] rounded-xl space-y-2">
                    <div className="flex justify-between text-xs font-bold text-[#2A2B2A]">
                      <span className="flex items-center"><Award className="w-3.5 h-3.5 mr-1.5 text-[#688E75]" />{comp.name}</span>
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.1 + 0.4 }}>
                        {comp.score}% <span className="text-[10px] text-[#8B7E74] font-normal">/ {comp.target}%</span>
                      </motion.span>
                    </div>
                    <div className="w-full bg-[#FAF8F5] rounded-full h-2.5 overflow-hidden border border-[#E8DFD1]">
                      <motion.div
                        className={`h-full rounded-full ${comp.score >= comp.target ? "bg-[#688E75]" : "bg-[#C66344]"}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${comp.score}%` }}
                        transition={{ type: "spring", stiffness: 60, damping: 16, delay: idx * 0.08 + 0.3 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Milestones */}
            <motion.div className="bg-white border border-[#E8DFD1] rounded-2xl p-5 shadow-sm space-y-4" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <h3 className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1] pb-2">Project Gates & Milestones</h3>
              <div className="relative border-l-2 border-[#E8DFD1] ml-2.5 pl-6 space-y-5 py-2">
                {project.milestones.map((ms, idx) => (
                  <motion.div key={idx} className="relative" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.12 + 0.3 }}>
                    <span className="absolute -left-[32px] top-0.5 bg-[#E8F3EC] p-0.5 rounded-full text-[#435C4A] border-2 border-white shadow-sm">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                    <h4 className="text-xs font-bold text-[#2A2B2A] leading-snug">{ms.title}</h4>
                    <div className="flex justify-between text-[10px] text-[#8B7E74] mt-1 font-semibold">
                      <span className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1" />{ms.date}</span>
                      <span>{ms.validator}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Mentor Sessions */}
            <motion.div className="bg-white border border-[#E8DFD1] rounded-2xl p-5 shadow-sm space-y-4" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <div className="flex items-center justify-between border-b border-[#E8DFD1] pb-2">
                <h3 className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider">Mentorship Logs</h3>
                <motion.button
                  onClick={() => setLogModalOpen(true)}
                  className="text-[10px] font-bold text-[#688E75] hover:text-[#435C4A] flex items-center transition-colors"
                  whileHover={{ scale: 1.05 }}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Log Session
                </motion.button>
              </div>
              <AnimatePresence>
                <div className="space-y-3">
                  {mentorSessions.map((session, idx) => (
                    <motion.div
                      key={`${session.date}-${idx}`}
                      className="p-3 border border-[#E8DFD1] rounded-xl hover:bg-[#FAF8F5] transition-colors space-y-1.5"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      layout
                    >
                      <div className="flex justify-between items-center text-[10px] text-[#8B7E74] font-bold">
                        <span className="flex items-center text-[#2A2B2A]/70"><Clock className="w-3.5 h-3.5 mr-1" />{session.duration}</span>
                        <span>{session.date}</span>
                      </div>
                      <h4 className="text-xs font-semibold text-[#2A2B2A] leading-tight">{session.topic}</h4>
                    </motion.div>
                  ))}
                </div>
              </AnimatePresence>
            </motion.div>

            {/* Evidence Links */}
            <motion.div className="bg-white border border-[#E8DFD1] rounded-2xl p-5 shadow-sm space-y-4" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
              <h3 className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider border-b border-[#E8DFD1] pb-2">Attachments</h3>
              <div className="space-y-2">
                {evidences.map((ev, i) => (
                  <motion.button
                    key={i}
                    onClick={() => alert(`Opening: ${ev.name}`)}
                    className="w-full text-left p-3 border border-[#E8DFD1] rounded-xl hover:bg-[#E8F3EC] hover:border-[#688E75]/30 group transition-all flex items-center justify-between"
                    whileHover={{ x: 4 }}
                  >
                    <div>
                      <p className="text-[10px] text-[#8B7E74] group-hover:text-[#688E75] font-bold uppercase tracking-wider">{ev.type}</p>
                      <p className="text-xs font-bold text-[#2A2B2A] mt-0.5 leading-snug">{ev.name}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#8B7E74] group-hover:text-[#688E75] transition-colors" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <MentorLogModal isOpen={logModalOpen} onClose={() => setLogModalOpen(false)} onSubmit={(s) => setMentorSessions(prev => [s, ...prev])} />
    </PageTransition>
  );
};

export default ProgramProjectDetail;
