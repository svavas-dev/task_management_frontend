import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getProgramProjectDetailUrl } from "@/config/routes";
import {
  Search,
  Filter,
  Star,
  Users,
  Building,
  Plus,
  X,
  ChevronRight,
  CheckCircle,
  Cpu,
} from "lucide-react";
import PageTransition from "@/components/pageTransition";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

interface ProjectItem {
  id: string;
  name: string;
  type: "PRODUCT" | "SERVICE" | "RESEARCH_INNOVATION";
  sponsor: string;
  tech: string;
  mentor: string;
  membersCount: number;
  completionRate: number;
  qualityRating: number;
  status: "ACTIVE" | "COMPLETED" | "REVIEW_REQUIRED";
  spec?: string;
}

/* ═══════════════════════════════════════
   Onboarding Wizard Modal
   ═══════════════════════════════════════ */

interface OnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (project: ProjectItem) => void;
}

const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ isOpen, onClose, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    tech: "IoT",
    type: "PRODUCT" as ProjectItem["type"],
    sponsor: "",
    students: [{ name: "", role: "" }],
    mentor: "",
  });

  const addStudent = () => {
    setFormData(prev => ({ ...prev, students: [...prev.students, { name: "", role: "" }] }));
  };

  const updateStudent = (idx: number, field: "name" | "role", value: string) => {
    setFormData(prev => {
      const students = [...prev.students];
      students[idx] = { ...students[idx], [field]: value };
      return { ...prev, students };
    });
  };

  const handleFinish = () => {
    const newProject: ProjectItem = {
      id: `proj-${Date.now()}`,
      name: formData.name || "Untitled Project",
      type: formData.type,
      tech: formData.tech,
      sponsor: formData.sponsor || "Self-Sponsored",
      mentor: formData.mentor || "Unassigned",
      membersCount: formData.students.filter(s => s.name).length,
      completionRate: 0,
      qualityRating: 0,
      status: "ACTIVE",
    };
    onSubmit(newProject);
    setStep(1);
    setFormData({ name: "", tech: "IoT", type: "PRODUCT", sponsor: "", students: [{ name: "", role: "" }], mentor: "" });
    onClose();
  };

  if (!isOpen) return null;

  const inputClass = "w-full bg-[#FAF8F5] border border-[#E8DFD1] rounded-xl px-3 py-2 text-xs font-semibold text-[#3D342E] focus:outline-none focus:ring-1 focus:ring-[#688E75] focus:bg-white transition-all";
  const labelClass = "text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider mb-1 block";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.92, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.92, y: 20 }}
          className="relative w-full max-w-lg bg-white rounded-2xl p-6 z-10 border border-[#E8DFD1] shadow-xl space-y-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E8DFD1] pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#2A2B2A]">Onboard New Project</h3>
              <p className="text-[10px] text-[#8B7E74] font-medium">Step {step} of 3</p>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-[#FAF8F5] rounded-lg transition-colors">
              <X className="w-4 h-4 text-[#8B7E74]" />
            </button>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center space-x-2">
            {[1, 2, 3].map(s => (
              <div key={s} className="flex-1 flex items-center space-x-2">
                <motion.div
                  className={`w-full h-1.5 rounded-full ${s <= step ? "bg-[#688E75]" : "bg-[#FAF8F5]"}`}
                  initial={false}
                  animate={{ scaleX: s <= step ? 1 : 0.5 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  style={{ originX: 0 }}
                />
              </div>
            ))}
          </div>

          {/* Step 1: Metadata */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div>
                <label className={labelClass}>Project Title</label>
                <input className={inputClass} placeholder="e.g., Smart Campus IoT Network" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Technology</label>
                  <select className={inputClass} value={formData.tech} onChange={e => setFormData(p => ({ ...p, tech: e.target.value }))}>
                    <option value="IoT">IoT</option>
                    <option value="Blockchain">Blockchain</option>
                    <option value="Deep Learning">Deep Learning</option>
                    <option value="Python">Python</option>
                    <option value="Web App">Web App</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Type</label>
                  <select className={inputClass} value={formData.type} onChange={e => setFormData(p => ({ ...p, type: e.target.value as ProjectItem["type"] }))}>
                    <option value="PRODUCT">Product Development</option>
                    <option value="SERVICE">Service Delivery</option>
                    <option value="RESEARCH_INNOVATION">Research & Innovation</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={labelClass}>Industry Sponsor (optional)</label>
                <input className={inputClass} placeholder="e.g., Tata Power" value={formData.sponsor} onChange={e => setFormData(p => ({ ...p, sponsor: e.target.value }))} />
              </div>
            </motion.div>
          )}

          {/* Step 2: Students */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <p className="text-xs text-[#2A2B2A] font-bold">Add Student Team Members</p>
              <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                {formData.students.map((s, i) => (
                  <div key={i} className="grid grid-cols-2 gap-2">
                    <input className={inputClass} placeholder="Student Name" value={s.name} onChange={e => updateStudent(i, "name", e.target.value)} />
                    <input className={inputClass} placeholder="Role (e.g., ML Dev)" value={s.role} onChange={e => updateStudent(i, "role", e.target.value)} />
                  </div>
                ))}
              </div>
              <button onClick={addStudent} className="text-xs font-bold text-[#688E75] hover:text-[#435C4A] flex items-center transition-colors">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Another
              </button>
            </motion.div>
          )}

          {/* Step 3: Faculty */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div>
                <label className={labelClass}>Faculty Mentor</label>
                <select className={inputClass} value={formData.mentor} onChange={e => setFormData(p => ({ ...p, mentor: e.target.value }))}>
                  <option value="">Select Mentor...</option>
                  <option value="Dr. Amit Sharma">Dr. Amit Sharma</option>
                  <option value="Dr. Rajesh Gupta">Dr. Rajesh Gupta</option>
                  <option value="Dr. Priya Patel">Dr. Priya Patel</option>
                  <option value="Prof. Sandeep Verma">Prof. Sandeep Verma</option>
                </select>
              </div>
              <div className="bg-[#E8F3EC] rounded-xl p-4 space-y-2 border border-[#688E75]/20">
                <p className="text-xs font-bold text-[#2A2B2A] flex items-center"><CheckCircle className="w-4 h-4 mr-2 text-[#688E75]" />Review Summary</p>
                <p className="text-[11px] text-[#2A2B2A]/80 font-semibold">{formData.name || "Untitled"} &bull; {formData.tech} &bull; {formData.students.filter(s => s.name).length} members</p>
                <p className="text-[10px] text-[#8B7E74] font-medium">Sponsor: {formData.sponsor || "Self-Sponsored"}</p>
              </div>
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-[#E8DFD1]">
            {step > 1 ? (
              <button onClick={() => setStep(s => s - 1)} className="text-xs font-bold text-[#8B7E74] hover:text-[#2A2B2A] transition-colors">Back</button>
            ) : <div />}
            {step < 3 ? (
              <button onClick={() => setStep(s => s + 1)} className="bg-[#688E75] hover:bg-[#435C4A] text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center transition-colors">
                Next <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </button>
            ) : (
              <button onClick={handleFinish} className="bg-[#688E75] hover:bg-[#435C4A] text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center transition-colors">
                <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Onboard Project
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ═══════════════════════════════════════
   Main Page
   ═══════════════════════════════════════ */

export const ProgramProjectsList: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialStatus = searchParams.get("status") || "All";
  const sponsorParam = searchParams.get("sponsor");
  const specParam = searchParams.get("spec") || "All";

  const [searchTerm, setSearchTerm] = useState("");
  const [filterSponsor, setFilterSponsor] = useState(sponsorParam ? "external" : "All");
  const [filterTech, setFilterTech] = useState("All");
  const [filterSpec, setFilterSpec] = useState(specParam);
  const [filterStatus, setFilterStatus] = useState(initialStatus === "All" ? "All" : initialStatus);
  const [wizardOpen, setWizardOpen] = useState(false);

  const [projects, setProjects] = useState<ProjectItem[]>([
    { id: "proj-101", name: "Solar Powered Grid Optimizer", type: "PRODUCT", sponsor: "Tata Power", tech: "IoT", mentor: "Dr. Amit Sharma", membersCount: 4, completionRate: 95, qualityRating: 4.8, status: "COMPLETED", spec: "AI / ML" },
    { id: "proj-102", name: "Autonomous Campus Delivery Bot", type: "RESEARCH_INNOVATION", sponsor: "Agritech Ltd.", tech: "Python", mentor: "Dr. Rajesh Gupta", membersCount: 5, completionRate: 75, qualityRating: 4.5, status: "ACTIVE", spec: "Software Eng" },
    { id: "proj-103", name: "E-Commerce Blockchain Ledger", type: "PRODUCT", sponsor: "Self-Sponsored", tech: "Blockchain", mentor: "Dr. Rajesh Gupta", membersCount: 4, completionRate: 30, qualityRating: 3.9, status: "ACTIVE", spec: "Blockchain" },
    { id: "proj-104", name: "Student Resource Allocator", type: "SERVICE", sponsor: "Municipal Corp.", tech: "Web App", mentor: "Prof. Sandeep Verma", membersCount: 3, completionRate: 100, qualityRating: 4.9, status: "COMPLETED", spec: "Data Science" },
    { id: "proj-105", name: "Deep Learning Medical Imaging Bot", type: "RESEARCH_INNOVATION", sponsor: "MedTech India", tech: "Deep Learning", mentor: "Dr. Priya Patel", membersCount: 4, completionRate: 85, qualityRating: 4.2, status: "REVIEW_REQUIRED", spec: "AI / ML" },
    { id: "proj-106", name: "Secure Multi-Auth Gateway", type: "PRODUCT", sponsor: "Self-Sponsored", tech: "Python", mentor: "Dr. Rajesh Gupta", membersCount: 4, completionRate: 60, qualityRating: 4.1, status: "ACTIVE", spec: "Software Eng" },
    { id: "proj-107", name: "IoT Smart Home Grid", type: "PRODUCT", sponsor: "Eco-Labs", tech: "IoT", mentor: "Dr. Priya Patel", membersCount: 3, completionRate: 45, qualityRating: 4.0, status: "ACTIVE", spec: "IoT & Embedded" },
    { id: "proj-109", name: "Decentralized Identity Vault", type: "PRODUCT", sponsor: "SecureCorp", tech: "Cryptography", mentor: "Dr. Priya Patel", membersCount: 4, completionRate: 40, qualityRating: 4.3, status: "ACTIVE", spec: "Cybersecurity" },
    { id: "proj-110", name: "Containerized Microservices Mesh", type: "PRODUCT", sponsor: "Infosys Labs", tech: "Kubernetes", mentor: "Prof. Sandeep Verma", membersCount: 5, completionRate: 70, qualityRating: 4.6, status: "ACTIVE", spec: "Cloud & DevOps" },
    { id: "proj-111", name: "Next-Gen EdTech Portal", type: "PRODUCT", sponsor: "E-Learn Initiative", tech: "Next.js", mentor: "Prof. Sandeep Verma", membersCount: 6, completionRate: 90, qualityRating: 4.7, status: "ACTIVE", spec: "Full-Stack Dev" },
    { id: "proj-112", name: "Smart Water Quality Sentinel", type: "PRODUCT", sponsor: "National Water Board", tech: "Hardware", mentor: "Dr. Amit Sharma", membersCount: 3, completionRate: 80, qualityRating: 4.4, status: "ACTIVE", spec: "IoT & Embedded" },
    { id: "proj-113", name: "Zero-Trust Threat Predictor", type: "RESEARCH_INNOVATION", sponsor: "DefendTech", tech: "AI", mentor: "Dr. Amit Sharma", membersCount: 4, completionRate: 55, qualityRating: 4.2, status: "ACTIVE", spec: "Cybersecurity" },
  ]);

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) || project.mentor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSponsor = filterSponsor === "All"
      ? true
      : filterSponsor === "external"
        ? project.sponsor !== "Self-Sponsored"
        : project.sponsor === filterSponsor;
    const matchesTech = filterTech === "All" || project.tech === filterTech;
    const matchesStatus = filterStatus === "All" || project.status === filterStatus;
    const matchesSpec = filterSpec === "All" || project.spec === filterSpec;
    return matchesSearch && matchesSponsor && matchesTech && matchesStatus && matchesSpec;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED": return "text-[#435C4A] bg-[#E8F3EC] border border-[#688E75]/20";
      case "ACTIVE": return "text-[#FA9D5A] bg-[#FA9D5A]/10 border border-[#FA9D5A]/20";
      case "REVIEW_REQUIRED": return "text-[#C66344] bg-[#F9EFEA] border border-[#C66344]/20";
      default: return "text-gray-500 bg-gray-100";
    }
  };

  const getTypeName = (type: string) => {
    switch (type) {
      case "PRODUCT": return "Product Development";
      case "SERVICE": return "Service Delivery";
      case "RESEARCH_INNOVATION": return "Research & Innovation";
      default: return type;
    }
  };

  const handleOnboard = (newProject: ProjectItem) => {
    setProjects(prev => [newProject, ...prev]);
  };

  return (
    <PageTransition>
      <div className="space-y-6">

        {/* Controls Bar */}
        <div className="bg-white border border-[#E8DFD1] p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8B7E74]" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E8DFD1] rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-[#3D342E] focus:outline-none focus:ring-1 focus:ring-[#688E75] focus:bg-white transition-all"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-2 bg-[#FAF8F5] px-3 py-1.5 rounded-xl border border-[#E8DFD1]">
              <Filter className="w-3.5 h-3.5 text-[#8B7E74]" />
              <span className="text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider">Filter</span>
            </div>

            {/* Industry Sponsor Filter */}
            <select value={filterSponsor} onChange={(e) => setFilterSponsor(e.target.value)} className="bg-white border border-[#E8DFD1] text-xs font-semibold px-3 py-1.5 rounded-xl text-[#3D342E] focus:outline-none">
              <option value="All">All Sponsors</option>
              <option value="external">External Only</option>
              <option value="Tata Power">Tata Power</option>
              <option value="Agritech Ltd.">Agritech Ltd.</option>
              <option value="MedTech India">MedTech India</option>
              <option value="Eco-Labs">Eco-Labs</option>
              <option value="Self-Sponsored">Self-Sponsored</option>
            </select>

            {/* Specialization Filter */}
            <select value={filterSpec} onChange={(e) => setFilterSpec(e.target.value)} className="bg-white border border-[#E8DFD1] text-xs font-semibold px-3 py-1.5 rounded-xl text-[#3D342E] focus:outline-none">
              <option value="All">All Specializations</option>
              <option value="AI / ML">AI / ML</option>
              <option value="Software Eng">Software Eng</option>
              <option value="Blockchain">Blockchain</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Cloud & DevOps">Cloud & DevOps</option>
              <option value="IoT & Embedded">IoT & Embedded</option>
              <option value="Full-Stack Dev">Full-Stack Dev</option>
              <option value="Data Science">Data Science</option>
            </select>

            {/* Technology Filter */}
            <select value={filterTech} onChange={(e) => setFilterTech(e.target.value)} className="bg-white border border-[#E8DFD1] text-xs font-semibold px-3 py-1.5 rounded-xl text-[#3D342E] focus:outline-none">
              <option value="All">All Technologies</option>
              <option value="IoT">IoT</option>
              <option value="Blockchain">Blockchain</option>
              <option value="Deep Learning">Deep Learning</option>
              <option value="Python">Python</option>
              <option value="Web App">Web App</option>
              <option value="Kubernetes">Kubernetes</option>
              <option value="Next.js">Next.js</option>
              <option value="Hardware">Hardware</option>
              <option value="Cryptography">Cryptography</option>
              <option value="AI">AI</option>
            </select>

            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-white border border-[#E8DFD1] text-xs font-semibold px-3 py-1.5 rounded-xl text-[#3D342E] focus:outline-none">
              <option value="All">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="ACTIVE">Active</option>
              <option value="REVIEW_REQUIRED">Review Required</option>
            </select>

            {/* Onboard Project Button */}
            <motion.button
              onClick={() => setWizardOpen(true)}
              className="bg-[#688E75] hover:bg-[#435C4A] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center transition-colors shadow cursor-pointer ml-auto"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Plus className="w-4 h-4 mr-1.5" /> Onboard Project
            </motion.button>
          </div>
        </div>

        {/* Project Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial="initial"
          animate="animate"
          variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
        >
          {filteredProjects.map((project) => (
            <motion.div
              key={project.id}
              variants={fadeUp}
              className="bg-white border border-[#E8DFD1] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              whileHover={{ y: -3 }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold text-[#8B7E74] uppercase tracking-wider">{getTypeName(project.type)}</span>
                  <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-md ${getStatusBadge(project.status)}`}>{project.status}</span>
                </div>
                <h3 className="text-sm font-extrabold text-[#2A2B2A] leading-snug">{project.name}</h3>

                <div className="flex flex-col space-y-1.5 pt-1.5">
                  <div className="flex items-center space-x-2 text-[10px] text-[#8B7E74] font-semibold">
                    <Building className="w-3.5 h-3.5" />
                    <span>Sponsor: {project.sponsor}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[10px] text-[#8B7E74] font-semibold">
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Technology: {project.tech}</span>
                  </div>
                  {project.spec && (
                    <div className="flex items-center space-x-2 text-[10px] text-[#8B7E74] font-semibold">
                      <Cpu className="w-3.5 h-3.5 text-[#C66344]" />
                      <span>Specialization: {project.spec}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress and indicators */}
              <div className="mt-5 space-y-3.5">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-semibold text-[#2A2B2A]">
                    <span>Completeness</span>
                    <span>{project.completionRate}%</span>
                  </div>
                  <div className="w-full bg-[#FAF8F5] rounded-full h-1.5 overflow-hidden">
                    <motion.div
                      className="bg-[#688E75] h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${project.completionRate}%` }}
                      transition={{ type: "spring", stiffness: 80, damping: 18 }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E8DFD1] flex justify-between items-center text-[10px] text-[#8B7E74] font-semibold">
                  <div className="flex items-center space-x-3">
                    <span className="flex items-center"><Users className="w-3.5 h-3.5 mr-1" />{project.membersCount} stds</span>
                    <span className="flex items-center"><Cpu className="w-3.5 h-3.5 mr-1" />{project.tech}</span>
                  </div>
                  {project.qualityRating > 0 ? (
                    <span className="flex items-center text-[#435C4A] font-bold"><Star className="w-3.5 h-3.5 mr-0.5 fill-current" />{project.qualityRating}</span>
                  ) : <span className="text-[#8B7E74] italic font-medium">Ungraded</span>}
                </div>
              </div>

              {/* Action row */}
              <div className="mt-4 pt-2.5 border-t border-[#E8DFD1] flex justify-end">
                <Link to={getProgramProjectDetailUrl(project.id)} className="text-[10px] font-bold text-[#688E75] hover:text-[#435C4A] flex items-center transition-colors">
                  Open Project Board <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <OnboardingWizard isOpen={wizardOpen} onClose={() => setWizardOpen(false)} onSubmit={handleOnboard} />
    </PageTransition>
  );
};

export default ProgramProjectsList;
