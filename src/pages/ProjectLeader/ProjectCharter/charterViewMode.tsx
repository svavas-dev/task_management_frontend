// @/pages/ProjectLeader/ProjectCharter/charterViewMode.tsx
//
// Professional charter view — matches the platform's dashboard design language exactly.

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target,
  CheckCircle,
  XCircle,
  Send,
  Briefcase,
  FileEdit,
  Trash2,
  Plus,
  AlertTriangle,
  ArrowLeft,
  History,
  X,
  Info,
} from "lucide-react";
import {
  CharterVersion,
  ProjectCharterState,
  UserRole,
  ProjectMentor,
  KRA,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { VersionHistory } from "@/pages/ProjectLeader/ProjectCharter/versionHistory";
import { getNicCodes } from "@/services/pis.service";

/* ═══════════════════════════════════════
   Color system — matching overviewTab
   ═══════════════════════════════════════ */

const colors = {
  primary: { main: "#2D6A4F", light: "#1B4332", bg: "#EAF2EE" },
  success: { main: "#10B981", bg: "#ECFDF5" },
  warning: { main: "#F59E0B", bg: "#FFFBEB" },
  danger: { main: "#EF4444", bg: "#FEF2F2" },
  info: { main: "#8FA4B3", bg: "#F4F7F9" },
  text: { primary: "#111827", secondary: "#4B5563", tertiary: "#6B7280", disabled: "#9CA3AF" },
  border: "#E5E7EB",
};

/* ═══════════════════════════════════════
   Helpers
   ═══════════════════════════════════════ */

const fmt = (d: string | null | undefined): string => {
  if (!d) return "N/A";
  try {
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch { return String(d); }
};

const fmtCurrency = (n: number | undefined): string => {
  if (!n) return "N/A";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
};

/* ═══════════════════════════════════════
   Status config
   ═══════════════════════════════════════ */

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  DRAFT:          { label: "Draft",           color: colors.text.tertiary, bg: "#F3F4F6" },
  SUBMITTED:      { label: "Under Review",   color: colors.info.main,     bg: colors.info.bg },
  NEEDS_REVISION: { label: "Needs Revision", color: colors.warning.main,  bg: colors.warning.bg },
  REJECTED:       { label: "Rejected",       color: colors.danger.main,   bg: colors.danger.bg },
  ACCEPTED:       { label: "Accepted",       color: colors.success.main,  bg: colors.success.bg },
  ARCHIVED:       { label: "Archived",       color: colors.text.tertiary, bg: "#F3F4F6" },
};

const typeLabels: Record<string, string> = {
  PRODUCT: "Product Development",
  SERVICE: "Service Delivery",
  RESEARCH_INNOVATION: "Research & Innovation",
};

/* ═══════════════════════════════════════
   Feedback Modal
   ═══════════════════════════════════════ */

const FeedbackModal: React.FC<{
  onSubmit: (text: string) => void;
  onClose: () => void;
}> = ({ onSubmit, onClose }) => {
  const [text, setText] = useState("");
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.96, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 12 }}
        className="relative w-full max-w-md bg-white rounded-2xl p-6 z-10 border border-gray-200 shadow-xl"
      >
        <h3 className="text-base font-bold text-gray-900 mb-1">Request Revision</h3>
        <p className="text-xs text-gray-500 mb-4">Provide feedback for the project leader.</p>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)} autoFocus
          className="w-full rounded-xl p-4 text-sm text-gray-700 min-h-[120px] resize-none border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300]/30"
          placeholder="What needs to change?"
        />
        <div className="flex justify-end gap-3 mt-4">
          <button onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-colors"
          >Cancel</button>
          <button onClick={() => onSubmit(text)} disabled={!text.trim()}
            className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-30"
          >Submit Feedback</button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const KRAViewerNode: React.FC<{ kra: KRA; level: number }> = ({ kra, level }) => {
  // If the item is completely blank, do not render it
  if (!kra.title?.trim() && !kra.description?.trim()) return null;

  const indentationStyle = {
    marginLeft: level > 0 ? "14px" : "0px",
    borderLeft: level > 0 ? "1.5px solid rgba(45, 106, 79, 0.12)" : "none",
    paddingLeft: level > 0 ? "10px" : "0px",
  };

  return (
    <div style={indentationStyle} className="mt-1.5 space-y-1 relative">
      {/* Small connector line for child elements */}
      {level > 0 && (
        <div 
          className="absolute left-0 top-[9px] w-2 h-[1.5px] bg-[#2D6A4F]/15" 
          style={{ transform: "translateY(-50%)" }}
        />
      )}

      <div className="flex items-start gap-2 group">
        {/* Customized subtle bullet dot based on level */}
        <div 
          className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5"
          style={{
            backgroundColor: level === 0 ? "#2D6A4F" : level === 1 ? "#52B788" : "#95D5B2",
            opacity: level === 0 ? 0.85 : level === 1 ? 0.7 : 0.5,
          }}
        />

        <div className="flex-1 min-w-0">
          <div className="text-[11px] leading-relaxed">
            {kra.title?.trim() && (
              <span className="font-bold text-gray-800 uppercase tracking-wide text-[10px]">
                {kra.title}:{" "}
              </span>
            )}
            <span className="text-gray-600 font-medium">{kra.description}</span>
            {kra.weight > 0 && (
              <span className="ml-1.5 inline-flex items-center px-1 py-0.5 rounded text-[9px] font-black bg-[#E2ECE9] text-[#2D6A4F] border border-[#2D6A4F]/10">
                {kra.weight}%
              </span>
            )}
          </div>
        </div>
      </div>

      {kra.subKras && kra.subKras.length > 0 && (
        <div className="space-y-0.5">
          {kra.subKras.map((subKra, idx) => (
            <KRAViewerNode key={subKra.id || idx} kra={subKra} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════
   Card wrapper — consistent with platform
   ═══════════════════════════════════════ */

interface CharterViewModeProps {
  projectId: string;
  projectName: string;
  userRole: UserRole;
  state: ProjectCharterState;
  displayVersion: CharterVersion;
  onEdit: () => void;
  onCreateNewVersion: () => void;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
  onGoToDashboard: () => void;
  projectMentors?: ProjectMentor[];
  onSendToReview?: (versionId: string, mentorIds: string[]) => void;
  onReviewDecision?: (versionId: string, decision: "APPROVED" | "FEEDBACK", comments?: string) => void;
}

export const CharterViewMode: React.FC<CharterViewModeProps> = ({
  state,
  displayVersion,
  userRole,
  onEdit,
  onCreateNewVersion,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
  onGoToDashboard,
  projectMentors = [],
  onSendToReview,
  onReviewDecision,
}) => {
  const [showVersionDrawer, setShowVersionDrawer] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [isIndustryModalOpen, setIsIndustryModalOpen] = useState(false);
  const [nicCodesList, setNicCodesList] = useState<any[]>([]);

  useEffect(() => {
    getNicCodes().then((res) => {
      if (res && Array.isArray(res.data)) {
        setNicCodesList(res.data);
      }
    }).catch((err) => console.error("Failed to fetch NIC codes", err));
  }, []);

  /* ── Computed ── */
  const st = statusConfig[displayVersion.status] || statusConfig.DRAFT;
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";
  const isMentor = userRole === "MENTOR";
  const isActive = displayVersion.id === state.activeVersionId;

  const canEdit = isLeader;
  const canAccept =
    (isMentor && displayVersion.status === "SUBMITTED") ||
    (isLeader && projectMentors.length === 0 && displayVersion.status === "DRAFT");
  const canMakeActive = isLeader && displayVersion.status === "ACCEPTED" && !isActive;
  const canDelete = isLeader && displayVersion.status === "DRAFT";
  const canSendToReview = isLeader && displayVersion.status === "DRAFT" && projectMentors.length > 0;
  const isMentorReview = displayVersion.status === "SUBMITTED" && isMentor;

  const resolvedNicObj = nicCodesList.find(
    (item: any) =>
      (displayVersion.nicCode && String(item.code || item.nicCode || "").trim() === String(displayVersion.nicCode).trim()) ||
      (displayVersion.industry && item.description && item.description.toLowerCase().trim() === displayVersion.industry.toLowerCase().trim())
  );
  const resolvedIndustryDesc = resolvedNicObj?.description || displayVersion.industry || "No industry description available.";
  const displayNicCode = displayVersion.nicCode || resolvedNicObj?.code || resolvedNicObj?.nicCode || "Not Set";

  const totalWeight = displayVersion.successFactors?.reduce((s, c) => s + c.weight, 0) || 0;
  const totalBudget = displayVersion.successFactors?.reduce((s, c) => s + (c.budget || 0), 0) || 0;
  const aim = displayVersion.projectAim || displayVersion.aim;

  const risksArray: string[] = (() => {
    const r: any = displayVersion.risksAndAssumptions || displayVersion.risksAndChallenges;
    if (!r) return [];
    if (typeof r === "string") return r.split("\n").filter((s: string) => s.trim());
    if (Array.isArray(r))
      return r.map((x: any) => (typeof x === "string" ? x : x.description || x.risk || "")).filter(Boolean);
    return [];
  })();

  const duration = (() => {
    const s = displayVersion.timeline?.startDate;
    const e = displayVersion.timeline?.endDate;
    if (!s || !e) return "N/A";
    const d = Math.ceil((new Date(e).getTime() - new Date(s).getTime()) / (1000 * 60 * 60 * 24));
    return d >= 30 ? `${Math.round(d / 30)} months` : `${d} days`;
  })();

  /* ── Handlers ── */
  const handleSendToReview = () => {
    if (onSendToReview && isLeader) {
      onSendToReview(displayVersion.id, projectMentors.map((m) => m.userId || m.id));
    }
  };
  const handleApprove = () => {
    if (onReviewDecision && isMentor) onReviewDecision(displayVersion.id, "APPROVED");
    else if (canAccept) onAcceptVersion(displayVersion.id);
  };
  const handleFeedbackSubmit = (feedback: string) => {
    if (onReviewDecision && isMentor) onReviewDecision(displayVersion.id, "FEEDBACK", feedback);
    setShowFeedbackModal(false);
  };

  return (
    <div className="w-full lg:h-[calc(100vh-112px)] flex flex-col rounded-3xl border border-[#B8A790] overflow-hidden bg-[#F5F0E9] shadow-xl">
      {/* ── Top Bar: Project Title + Version Selector + Actions ── */}
      <div 
        className="px-6 py-4 border-b border-[#B8A790]/35 flex items-center justify-between flex-wrap gap-4 shadow-sm bg-white"
        style={{ background: "linear-gradient(135deg, rgba(45,106,79,0.06), rgba(45,106,79,0.02))" }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2D6A4F]/10 flex items-center justify-center text-[#2D6A4F] flex-shrink-0">
              <Briefcase size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#1B4332] truncate">
                {displayVersion.projectName || "Project Charter"}
              </h2>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-[10px] font-bold text-gray-400">
                  Version {displayVersion.versionNumber || "1.0"}
                </span>
                {isActive && (
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                    Active
                  </span>
                )}
                <span
                  className="text-[9px] font-black px-2 py-0.5 rounded-full border"
                  style={{ backgroundColor: st.bg, color: st.color, borderColor: `${st.color}30` }}
                >
                  {st.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={onGoToDashboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-gray-700 bg-white border border-[#B8A790]/35 hover:bg-gray-50 transition-all shadow-sm"
          >
            <ArrowLeft size={13} /> Dashboard
          </button>
          
          <button onClick={() => setShowVersionDrawer(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2D6A4F] bg-white border border-[#2D6A4F]/20 hover:bg-gray-50 transition-all shadow-sm"
          >
            <History size={13} /> Version Log ({state.versions.length})
          </button>

          {canEdit && (
            <button onClick={onEdit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2D6A4F] bg-white border border-[#2D6A4F]/20 hover:bg-gray-50 transition-all shadow-sm"
            >
              <FileEdit size={13} /> Edit
            </button>
          )}
          {canSendToReview && (
            <button onClick={handleSendToReview}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-all shadow-sm"
            >
              <Send size={13} /> Submit
            </button>
          )}
          {(canAccept || isMentorReview) && (
            <button onClick={handleApprove}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 transition-all shadow-sm"
            >
              <CheckCircle size={13} /> Approve
            </button>
          )}
          {isMentorReview && (
            <button onClick={() => setShowFeedbackModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 transition-all shadow-sm"
            >
              <XCircle size={13} /> Revision
            </button>
          )}
          {canMakeActive && (
            <button onClick={() => onMakeActive(displayVersion.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-[#2D6A4F] hover:bg-[#1B4332] transition-all shadow-sm"
            >
              <CheckCircle size={13} /> Make Active
            </button>
          )}
          {canDelete && (
            <button onClick={() => onDeleteVersion(displayVersion.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-500 bg-white border border-red-200 hover:bg-red-50 transition-all shadow-sm"
            >
              <Trash2 size={13} /> Delete
            </button>
          )}
          {isLeader && (
            <button onClick={onCreateNewVersion}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2D6A4F] bg-[#2D6A4F]/10 border border-[#2D6A4F]/20 hover:bg-[#2D6A4F]/15 transition-all shadow-sm"
            >
              <Plus size={13} /> New Version
            </button>
          )}
        </div>
      </div>

      {/* Scrollable details view */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* ── Canvas Grid Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Strategic Core */}
          <div className="space-y-6">
            {/* Aim Card */}
            <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-[#2D6A4F]">
                <div className="w-7 h-7 rounded-lg bg-[#2D6A4F]/10 flex items-center justify-center text-[#2D6A4F]">
                  <Target size={15} />
                </div>
                <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332]">Project Aim</h3>
              </div>
              {aim ? (
                <div className="pl-3.5 border-l-4 border-[#2D6A4F] py-0.5 bg-[#E2ECE9]/25 rounded-r-xl">
                  <p className="text-sm font-bold text-gray-800 leading-relaxed font-serif italic text-justify">
                    "{aim}"
                  </p>
                </div>
              ) : (
                <p className="text-xs italic text-gray-400">No project aim defined.</p>
              )}
            </div>

            {/* Problem Statement Card */}
            <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-amber-600">
                <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100">
                  <AlertTriangle size={15} />
                </div>
                <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">Problem Statement</h3>
              </div>
              {displayVersion.problemIdentified ? (
                <div className="pl-3.5 border-l-4 border-amber-500 py-0.5 bg-amber-50/40 rounded-r-xl">
                  <p className="text-sm font-extrabold text-gray-800 leading-relaxed italic text-justify">
                    "{displayVersion.problemIdentified}"
                  </p>
                </div>
              ) : (
                <p className="text-xs italic text-gray-400">No problem statement defined.</p>
              )}
            </div>

            {/* Mission & Vision Card */}
            <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-5">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-[#2D6A4F] mb-2 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#2D6A4F]" />
                  Our Mission
                </h3>
                {displayVersion.mission ? (
                  <p className="text-xs font-bold text-gray-700 leading-relaxed bg-[#E2ECE9]/20 p-3 rounded-xl border border-[#2D6A4F]/10 text-justify">
                    {displayVersion.mission}
                  </p>
                ) : (
                  <p className="text-xs italic text-gray-400">No mission statement defined.</p>
                )}
              </div>
              <div className="border-t border-gray-100 pt-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332] mb-2 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#1B4332]" />
                  Our Vision
                </h3>
                {displayVersion.vision ? (
                  <p className="text-xs font-bold text-gray-700 leading-relaxed bg-[#EAE3DB]/40 p-3 rounded-xl border border-[#BFB09C]/25 text-justify">
                    {displayVersion.vision}
                  </p>
                ) : (
                  <p className="text-xs italic text-gray-400">No vision statement defined.</p>
                )}
              </div>
            </div>
          </div>

          {/* Column 2: Parameters, Timelines & Risks */}
          <div className="space-y-6">
            {/* Metadata Card */}
            <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-5">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332]">Project Lifeline</h3>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-xs border-b border-gray-100 pb-4">
                <div>
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Type</span>
                  <span className="text-sm font-extrabold text-[#1B4332] mt-0.5 block">
                    {typeLabels[displayVersion.projectType] || displayVersion.projectType || "PRODUCT"}
                  </span>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">NIC Code</span>
                    <button
                      type="button"
                      onClick={() => setIsIndustryModalOpen(true)}
                      className="p-0.5 rounded text-[#2D6A4F] hover:bg-emerald-50 transition-colors"
                      title="View NIC Code & Industry Info"
                    >
                      <Info size={13} />
                    </button>
                  </div>
                  <span className="text-sm font-extrabold text-gray-800 mt-0.5 block font-mono">
                    {displayNicCode}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Duration</span>
                  <span className="text-sm font-extrabold text-[#2D6A4F] mt-0.5 block">{duration}</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Timeline Schedule</span>
                <div className="flex items-center gap-3 bg-gray-50 p-2.5 rounded-xl border border-gray-150">
                  <div className="flex-1 bg-white p-2 rounded-lg border border-gray-200 text-center shadow-sm">
                    <span className="text-[9px] font-black text-[#2D6A4F]/60 uppercase tracking-wider block">Start Date</span>
                    <span className="text-xs font-black text-gray-800 mt-0.5 block">{fmt(displayVersion.timeline?.startDate)}</span>
                  </div>
                  <div className="text-gray-400 font-bold text-xs">➔</div>
                  <div className="flex-1 bg-white p-2 rounded-lg border border-gray-200 text-center shadow-sm">
                    <span className="text-[9px] font-black text-red-600/60 uppercase tracking-wider block">Victory End</span>
                    <span className="text-xs font-black text-red-700 mt-0.5 block">{fmt(displayVersion.timeline?.endDate)}</span>
                  </div>
                </div>
              </div>

              {totalBudget > 0 && (
                <div className="border-t border-gray-100 pt-4">
                  <div className="bg-[#E2ECE9] p-4 rounded-xl border border-[#2D6A4F]/25 flex items-center justify-between">
                    <span className="text-[10px] font-black text-[#1B4332] uppercase tracking-wider">Project Budget</span>
                    <span className="text-xl font-black text-[#1B4332] tracking-tight">{fmtCurrency(totalBudget)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Risks & Assumptions Card */}
            <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-amber-600">
                <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100">
                  <AlertTriangle size={15} />
                </div>
                <h3 className="text-xs font-black uppercase tracking-wider text-amber-800">Risks & Assumptions</h3>
              </div>
              {risksArray.length > 0 ? (
                <div className="space-y-2">
                  {risksArray.map((risk, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-amber-50/20 border border-amber-200/50">
                      <span className="text-[10px] font-black text-amber-700 bg-amber-100 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 border border-amber-200/40">
                        {idx + 1}
                      </span>
                      <p className="text-xs font-bold text-gray-700 leading-relaxed text-justify">{risk}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-gray-400">No risks documented.</p>
              )}
            </div>
          </div>

          {/* Column 3: Success Factors & Execution Team */}
          <div className="space-y-6">
            {/* Success Factors Card */}
            <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332] flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#1B4332]" />
                  Success Drivers
                </h3>
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Sum: {totalWeight}%
                </span>
              </div>
              {displayVersion.successFactors?.length > 0 ? (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {displayVersion.successFactors.map((csf, idx) => (
                    <div key={csf.id || idx} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200/80 space-y-2.5 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-xs font-extrabold text-gray-900 leading-snug">{csf.csf}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#2D6A4F] text-white text-[9px] font-black flex-shrink-0">
                          {csf.weight}%
                        </span>
                      </div>
                      {csf.kras?.length > 0 && (
                        <div className="pl-1 space-y-2 mt-2">
                          {csf.kras.map((k, ki) => (
                            <KRAViewerNode key={k.id || ki} kra={k} level={0} />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-gray-400">No success factors defined.</p>
              )}
            </div>

            {/* Team Roles Card */}
            <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332] flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#1B4332]" />
                Execution Team
              </h3>
              {displayVersion.rolesAndResponsibilities?.length > 0 ? (
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                  {displayVersion.rolesAndResponsibilities.map((role, idx) => (
                    <div key={role.id || idx} className="p-3.5 bg-[#EAE3DB]/25 rounded-xl border border-[#BFB09C]/40 space-y-2">
                      <span className="text-xs font-black text-[#1B4332] uppercase tracking-wider block">{role.role}</span>
                      <div className="pl-3.5 border-l border-[#BFB09C] space-y-1.5 text-xs text-gray-750 font-semibold leading-relaxed">
                        <div>
                          <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-0.5">Responsibilities</span>
                          <span className="text-gray-700 font-bold">{role.responsibilities?.join(", ") || "None"}</span>
                        </div>
                        {role.expectations && role.expectations.length > 0 && (
                          <div className="pt-1.5 border-t border-[#BFB09C]/20">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-0.5">Victory Expectations</span>
                            <span className="text-gray-600 italic">{role.expectations?.join(", ") || "None"}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-gray-400">No roles defined.</p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom grid removed and moved to top bar version drawer */}
      </div>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedbackModal && (
          <FeedbackModal onSubmit={handleFeedbackSubmit} onClose={() => setShowFeedbackModal(false)} />
        )}
      </AnimatePresence>

      {/* Industry Info Modal */}
      {createPortal(
        <AnimatePresence>
          {isIndustryModalOpen && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsIndustryModalOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative bg-white rounded-2xl border border-[#B8A790] shadow-2xl p-6 max-w-md w-full z-10 space-y-4"
                style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#2D6A4F] flex items-center justify-center">
                      <Info size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#1B4332]">Industry Information</h3>
                      <p className="text-[11px] text-gray-500 font-medium">National Industrial Classification Detail</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsIndustryModalOpen(false)}
                    className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                      NIC Code
                    </span>
                    <span className="text-xs font-black bg-[#2D6A4F] text-white px-2.5 py-0.5 rounded-full font-mono">
                      {displayNicCode}
                    </span>
                  </div>
                  <div className="pt-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                      Industry Description
                    </span>
                    <p className="text-xs text-gray-800 font-semibold leading-relaxed text-justify">
                      {resolvedIndustryDesc}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsIndustryModalOpen(false)}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Slide-over Version Drawer Mounted at document.body via Portal */}
      {createPortal(
        <AnimatePresence>
          {showVersionDrawer && (
            <div className="fixed inset-0 z-[99999] flex justify-end">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowVersionDrawer(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm z-[99998]"
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 220 }}
                className="relative w-full max-w-md h-full bg-[#F5F0E9] border-l border-[#B8A790] shadow-2xl p-6 flex flex-col z-[99999]"
              >
                <div className="flex items-center justify-between border-b border-[#B8A790]/35 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <History className="text-[#2D6A4F]" size={20} />
                    <h3 className="text-base font-black text-[#1B4332]">Version History Log</h3>
                  </div>
                  <button
                    onClick={() => setShowVersionDrawer(false)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-150 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-1">
                  <VersionHistory
                    versions={state.versions}
                    activeVersionId={state.activeVersionId}
                    userRole={userRole}
                    onViewVersion={(id) => {
                      onViewVersion(id);
                      setShowVersionDrawer(false);
                    }}
                    onEditVersion={(id) => {
                      onEditVersion(id);
                      setShowVersionDrawer(false);
                    }}
                    onAcceptVersion={onAcceptVersion}
                    onMakeActive={onMakeActive}
                    onDeleteVersion={onDeleteVersion}
                  />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};
