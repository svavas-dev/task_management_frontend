import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Search,
  Filter,
  Upload,
  Lock,
  X,
  Eye,
  Calendar,
  Download,
  Shield,
  CheckCircle,
  ChevronRight,
  AlertTriangle,
  FolderLock,
} from "lucide-react";
import PageTransition from "@/components/pageTransition";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

interface DocumentItem {
  id: string;
  title: string;
  category: string;
  uploadedBy: string;
  uploadDate: string;
  status: "APPROVED" | "REVIEWED" | "PENDING" | "LOCKED";
  fileSize: string;
  description: string;
}

/* ═══════════════════════════════════════
   Document Preview Modal
   ═══════════════════════════════════════ */

const DocPreviewModal: React.FC<{ doc: DocumentItem | null; onClose: () => void }> = ({ doc, onClose }) => {
  if (!doc) return null;

  const statusColor: Record<string, string> = {
    APPROVED: "text-pbl-success-main bg-pbl-success-bg",
    REVIEWED: "text-[#D99B82] bg-[#D99B82]/10 border border-[#D99B82]/20",
    PENDING: "text-pbl-warning-main bg-pbl-warning-bg",
    LOCKED: "text-pbl-green-dark bg-pbl-sand-light",
  };

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }} className="relative w-full max-w-lg bg-white rounded-2xl z-10 border border-pbl-sand-border/40 shadow-xl overflow-hidden">
          <div className="bg-pbl-green-dark text-white p-5 flex justify-between items-start">
            <div className="space-y-1 flex-1 mr-4">
              <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded ${statusColor[doc.status]}`}>{doc.status}</span>
              <h3 className="text-sm font-extrabold leading-tight mt-1">{doc.title}</h3>
              <p className="text-[10px] text-pbl-green-light font-semibold">{doc.category}</p>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-pbl-green-main/40 rounded-lg"><X className="w-4 h-4 text-white" /></button>
          </div>
          <div className="p-5 space-y-4">
            <div className="bg-pbl-sand-bg/50 border border-pbl-sand-border/40 rounded-xl p-6 min-h-[160px] flex flex-col items-center justify-center space-y-3">
              <FileText className="w-12 h-12 text-pbl-sand-dark" />
              <p className="text-xs text-pbl-green-dark font-bold text-center">Document Preview</p>
              <p className="text-[10px] text-pbl-sand-dark font-semibold text-center max-w-xs">{doc.description}</p>
              <div className="flex items-center space-x-4 text-[10px] text-pbl-sand-dark font-medium">
                <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" />{doc.uploadDate}</span>
                <span>{doc.fileSize}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-pbl-sand-bg/30 rounded-xl border border-pbl-sand-light/30">
                <p className="text-[9px] text-pbl-sand-dark font-bold uppercase tracking-wider">Uploaded By</p>
                <p className="text-xs font-extrabold text-pbl-green-dark mt-1">{doc.uploadedBy}</p>
              </div>
              <div className="p-3 bg-pbl-sand-bg/30 rounded-xl border border-pbl-sand-light/30">
                <p className="text-[9px] text-pbl-sand-dark font-bold uppercase tracking-wider">Category</p>
                <p className="text-xs font-extrabold text-pbl-green-dark mt-1">{doc.category}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 pt-2">
              <button onClick={() => alert(`Downloading: ${doc.title}`)} className="flex-1 bg-pbl-green-main hover:bg-pbl-green-dark text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center transition-colors">
                <Download className="w-4 h-4 mr-1.5" /> Download
              </button>
              <button onClick={() => alert("Sending for review...")} className="flex-1 border border-pbl-green-main text-pbl-green-main hover:bg-pbl-green-light text-xs font-bold py-2.5 rounded-xl flex items-center justify-center transition-colors">
                <Shield className="w-4 h-4 mr-1.5" /> Send for Review
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ═══════════════════════════════════════
   Term Lock Wizard
   ═══════════════════════════════════════ */

const TermLockWizard: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [confirmText, setConfirmText] = useState("");

  const handleLock = () => {
    alert("Term documents have been locked. No further modifications allowed.");
    setStep(1);
    setConfirmText("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }} className="relative w-full max-w-md bg-white rounded-2xl p-6 z-10 border border-pbl-sand-border/40 shadow-xl space-y-5">
          <div className="flex justify-between items-center border-b border-pbl-sand-light pb-3">
            <div className="flex items-center space-x-2">
              <FolderLock className="w-5 h-5 text-pbl-danger-main" />
              <h3 className="text-sm font-extrabold text-pbl-green-dark">Lock Term Documents</h3>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-pbl-sand-bg rounded-lg"><X className="w-4 h-4 text-pbl-sand-dark" /></button>
          </div>
          <div className="flex items-center space-x-2">
            {[1, 2].map(s => (
              <div key={s} className="flex-1">
                <motion.div className={`h-1.5 rounded-full ${s <= step ? "bg-pbl-danger-main" : "bg-pbl-sand-light"}`} initial={false} animate={{ scaleX: s <= step ? 1 : 0.5 }} style={{ originX: 0 }} />
              </div>
            ))}
          </div>
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="bg-pbl-warning-bg/50 border border-pbl-warning-main/20 rounded-xl p-4 flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-pbl-warning-main flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-pbl-green-dark">Locking this term will:</p>
                  <ul className="text-[10px] text-pbl-sand-dark font-semibold mt-1 space-y-1 list-disc list-inside">
                    <li>Freeze all uploaded documents for this term</li>
                    <li>Prevent modifications to existing files</li>
                    <li>Enable submission for review</li>
                    <li>Create an immutable snapshot</li>
                  </ul>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-bold text-pbl-green-dark">Pre-lock Checklist</p>
                {["All project documents uploaded", "Faculty reports complete", "Student evaluation data submitted", "Industry assessments collected"].map((item, i) => (
                  <div key={i} className="flex items-center space-x-2 p-2 border border-pbl-sand-light/40 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-pbl-success-main" />
                    <span className="text-[11px] text-pbl-green-dark/80 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <p className="text-xs font-bold text-pbl-green-dark">Type "LOCK TERM" to confirm this action.</p>
              <input className="w-full bg-pbl-sand-bg/40 border border-pbl-sand-border rounded-xl px-3 py-2.5 text-xs font-bold text-pbl-green-dark focus:outline-none focus:ring-1 focus:ring-pbl-danger-main focus:bg-white transition-all text-center tracking-wider" placeholder="LOCK TERM" value={confirmText} onChange={e => setConfirmText(e.target.value)} />
            </motion.div>
          )}
          <div className="flex items-center justify-between pt-3 border-t border-pbl-sand-light/50">
            {step > 1 ? (
              <button onClick={() => setStep(1)} className="text-xs font-bold text-pbl-sand-dark hover:text-pbl-green-dark transition-colors">Back</button>
            ) : <div />}
            {step === 1 ? (
              <button onClick={() => setStep(2)} className="bg-pbl-danger-main hover:bg-pbl-danger-main/80 text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center transition-colors">
                Proceed <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </button>
            ) : (
              <button onClick={handleLock} disabled={confirmText !== "LOCK TERM"} className={`text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center transition-colors ${confirmText === "LOCK TERM" ? "bg-pbl-danger-main hover:bg-pbl-danger-main/80" : "bg-pbl-sand-dark/40 cursor-not-allowed"}`}>
                <Lock className="w-3.5 h-3.5 mr-1.5" /> Confirm Lock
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

export const DocumentCenter: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [lockWizardOpen, setLockWizardOpen] = useState(false);

  const documents: DocumentItem[] = [
    { id: "doc-301", title: "Program Implementation Report - CSE", category: "Reports", uploadedBy: "Dean Office", uploadDate: "04-Jul-2026", status: "APPROVED", fileSize: "2.4 MB", description: "Comprehensive report documenting program implementation across CSE department." },
    { id: "doc-302", title: "Faculty Mentoring Session Logs", category: "Training", uploadedBy: "HR Department", uploadDate: "02-Jul-2026", status: "REVIEWED", fileSize: "1.1 MB", description: "Consolidated mentoring session logs including hours, topics, and outcomes for 42 faculty members." },
    { id: "doc-303", title: "Student Capstone Portfolio Pack", category: "Deliverables", uploadedBy: "Exam Cell", uploadDate: "28-Jun-2026", status: "PENDING", fileSize: "18.6 MB", description: "Portfolio compilation containing 32 student capstone projects with evaluation sheets." },
    { id: "doc-304", title: "Industry Partner Survey Results", category: "Collaboration", uploadedBy: "Industry Cell", uploadDate: "25-Jun-2026", status: "APPROVED", fileSize: "800 KB", description: "Feedback survey results from 14 industry partners on student project quality." },
    { id: "doc-305", title: "Innovation Cell Patent Filings", category: "Research", uploadedBy: "IPR Office", uploadDate: "20-Jun-2026", status: "REVIEWED", fileSize: "3.2 MB", description: "Patent filing documentation for 3 student-originated inventions." },
    { id: "doc-306", title: "Self-Assessment Draft", category: "Reports", uploadedBy: "IQAC", uploadDate: "15-Jun-2026", status: "PENDING", fileSize: "5.4 MB", description: "Draft self-assessment report with program-specific KPI appendices." },
  ];

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = filterCategory === "All" || doc.category === filterCategory;
    const matchesStatus = filterStatus === "All" || doc.status === filterStatus;
    return matchesSearch && matchesCat && matchesStatus;
  });

  const statusColor: Record<string, string> = {
    APPROVED: "text-pbl-success-main bg-pbl-success-bg border-pbl-success-main/20",
    REVIEWED: "text-[#D99B82] bg-[#D99B82]/10 border-[#D99B82]/20",
    PENDING: "text-pbl-warning-main bg-pbl-warning-bg border-pbl-warning-main/20",
    LOCKED: "text-pbl-green-dark bg-pbl-sand-light border-pbl-sand-dark/20",
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "Reports": return <Shield className="w-4 h-4" />;
      case "Training": return <Upload className="w-4 h-4" />;
      case "Deliverables": return <FileText className="w-4 h-4" />;
      case "Research": return <Eye className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const stats = [
    { label: "Total Documents", value: documents.length.toString(), sub: "Uploaded this term" },
    { label: "Approved", value: documents.filter(d => d.status === "APPROVED").length.toString(), sub: "Passed review" },
    { label: "Pending Review", value: documents.filter(d => d.status === "PENDING").length.toString(), sub: "Awaiting review" },
    { label: "Completeness", value: "98.2%", sub: "Repository score" },
  ];

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-xl font-extrabold text-pbl-green-dark tracking-tight">Documents & Reports</h2>
            <p className="text-xs text-pbl-sand-dark font-medium mt-1">Centralized document repository with review workflows.</p>
          </div>
          <div className="flex items-center space-x-3">
            <motion.button onClick={() => alert("Upload dialog opening...")} className="border border-pbl-green-main text-pbl-green-main hover:bg-pbl-green-light text-xs font-bold px-4 py-2 rounded-xl flex items-center transition-colors" whileHover={{ scale: 1.03 }}>
              <Upload className="w-4 h-4 mr-1.5" /> Upload Document
            </motion.button>
            <motion.button onClick={() => setLockWizardOpen(true)} className="bg-pbl-danger-main/90 hover:bg-pbl-danger-main text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center transition-colors shadow" whileHover={{ scale: 1.03 }}>
              <Lock className="w-4 h-4 mr-1.5" /> Lock Term
            </motion.button>
          </div>
        </div>

        {/* Stats */}
        <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-4" initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.08 } } }}>
          {stats.map((stat, idx) => (
            <motion.div key={idx} variants={fadeUp} className="bg-white border border-pbl-sand-border/40 rounded-2xl p-4 shadow-sm text-center space-y-1" whileHover={{ y: -2 }}>
              <span className="text-[10px] text-pbl-sand-dark font-bold uppercase tracking-wider">{stat.label}</span>
              <motion.p className="text-2xl font-extrabold text-pbl-green-dark" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 + 0.3 }}>
                {stat.value}
              </motion.p>
              <span className="text-[9px] text-pbl-green-dark/50 font-semibold">{stat.sub}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Search / Filter */}
        <div className="bg-white border border-pbl-sand-border/40 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-pbl-sand-dark" />
            <input type="text" placeholder="Search documents..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-pbl-sand-bg/40 border border-pbl-sand-border/75 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-pbl-green-dark focus:outline-none focus:ring-1 focus:ring-pbl-green-main focus:bg-white transition-all" />
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-2 bg-pbl-sand-bg/30 px-3 py-1.5 rounded-xl border border-pbl-sand-border/40">
              <Filter className="w-3.5 h-3.5 text-pbl-sand-dark" />
              <span className="text-[10px] font-bold text-pbl-sand-dark uppercase tracking-wider">Filter</span>
            </div>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="bg-white border border-pbl-sand-border text-xs font-semibold px-3 py-1.5 rounded-xl text-pbl-green-dark focus:outline-none">
              <option value="All">All Categories</option>
              <option value="Reports">Reports</option>
              <option value="Training">Training</option>
              <option value="Deliverables">Deliverables</option>
              <option value="Collaboration">Collaboration</option>
              <option value="Research">Research</option>
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-white border border-pbl-sand-border text-xs font-semibold px-3 py-1.5 rounded-xl text-pbl-green-dark focus:outline-none">
              <option value="All">All Statuses</option>
              <option value="APPROVED">Approved</option>
              <option value="REVIEWED">Reviewed</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>
        </div>

        {/* Document Cards */}
        <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.06 } } }}>
          {filteredDocs.map((doc) => (
            <motion.div
              key={doc.id}
              variants={fadeUp}
              onClick={() => setPreviewDoc(doc)}
              className="bg-white border border-pbl-sand-border/40 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
              whileHover={{ y: -3 }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-pbl-green-light rounded-xl text-pbl-green-main">
                    {getCategoryIcon(doc.category)}
                  </div>
                  <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-md border ${statusColor[doc.status]}`}>{doc.status}</span>
                </div>
                <h4 className="text-sm font-extrabold text-pbl-green-dark leading-snug group-hover:text-pbl-green-main transition-colors min-h-[36px]">{doc.title}</h4>
                <p className="text-[10px] text-pbl-sand-dark font-semibold leading-relaxed line-clamp-2">{doc.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-pbl-sand-light/50 flex items-center justify-between text-[10px] text-pbl-sand-dark font-semibold">
                <div className="flex items-center space-x-3">
                  <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" />{doc.uploadDate}</span>
                  <span>{doc.fileSize}</span>
                </div>
                <span className="text-pbl-green-main font-bold flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Eye className="w-3 h-3 mr-0.5" /> View
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <DocPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
      <TermLockWizard isOpen={lockWizardOpen} onClose={() => setLockWizardOpen(false)} />
    </PageTransition>
  );
};

export default DocumentCenter;
