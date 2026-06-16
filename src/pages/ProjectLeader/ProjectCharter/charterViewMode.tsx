// @/pages/ProjectLeader/ProjectCharter/charterViewMode.tsx

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target,
  Calendar,
  FileText,
  Users,
  GitBranch,
  Briefcase,
  Layers,
  AlertTriangle,
  Flag,
  Eye as EyeIcon,
  History,
  Shield,
  Award,
  PenLine,
  Copy,
  IndianRupee,
  Clock,
  UserCheck,
  TrendingUp,
  AlertCircle,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Edit2,
  RotateCcw,
  X,
  LayoutDashboard,
} from "lucide-react";
import {
  CharterVersion,
  UserRole,
  ProjectCharterState,
  ProjectMentor,
  getProjectTypeLabel,
} from "./types";
import { VersionHistory } from "@/pages/ProjectLeader/ProjectCharter/versionHistory";

// Utility functions
const formatBudget = (amount: number) => {
  if (!amount || amount === 0) return "Not set";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
};

const formatDate = (date?: string | null) => {
  if (!date) return "TBD";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// ========== Status Badge Component ==========
const StatusBadge: React.FC<{
  status: CharterVersion["status"];
  isActive?: boolean;
}> = ({ status, isActive }) => {
  const getStatusConfig = () => {
    switch (status) {
      case "ACCEPTED":
        return {
          color: "#10B981",
          bg: "#10B98115",
          icon: CheckCircle,
          label: "Accepted",
        };
      case "DRAFT":
        return { color: "#6B7280", bg: "#F3F4F6", icon: Edit2, label: "Draft" };
      case "NEEDS_REVISION":
        return {
          color: "#F59E0B",
          bg: "#FEF3C7",
          icon: RotateCcw,
          label: "Needs Revision",
        };
      case "REJECTED":
        return {
          color: "#EF4444",
          bg: "#FEE2E2",
          icon: X,
          label: "Rejected",
        };
      case "SUBMITTED":
        return {
          color: "#CC4400",
          bg: "#FEF3E8",
          icon: Check,
          label: "Submitted",
        };
      case "ARCHIVED":
        return {
          color: "#6B7280",
          bg: "#F3F4F6",
          icon: History,
          label: "Archived",
        };
      default:
        return {
          color: "#6B7280",
          bg: "#F3F4F6",
          icon: FileText,
          label: status,
        };
    }
  };
  const config = getStatusConfig();
  const Icon = config.icon;
  return (
    <div
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium"
      style={{ backgroundColor: config.bg, color: config.color }}
    >
      <Icon size={12} />
      <span>{config.label}</span>
      {isActive && (
        <>
          <span className="mx-1">•</span>
          <CheckCircle size={10} />
        </>
      )}
    </div>
  );
};

// ========== Timeline Section ==========
const TimelineSection: React.FC<{ timeline?: any }> = ({ timeline }) => {
  if (!timeline?.startDate && !timeline?.endDate) return null;
  const getDuration = () => {
    if (!timeline?.startDate || !timeline?.endDate) return null;
    const days = Math.ceil(
      (new Date(timeline.endDate).getTime() -
        new Date(timeline.startDate).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    return days;
  };
  const duration = getDuration();
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium mb-1 text-[#6B7280]">Start Date</p>
          <p className="text-sm font-semibold text-[#111827]">
            {formatDate(timeline?.startDate)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium mb-1 text-[#6B7280]">End Date</p>
          <p className="text-sm font-semibold text-[#111827]">
            {formatDate(timeline?.endDate)}
          </p>
        </div>
      </div>
      {duration && (
        <div
          className="pt-3 border-t"
          style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
        >
          <div className="flex items-center gap-2">
            <Clock size={14} style={{ color: "#CC4400" }} />
            <span className="text-xs text-[#4B5563]">
              Duration:{" "}
              <span className="font-semibold text-[#993300]">
                {duration} days
              </span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

// ========== CSF Item Component ==========
const CSFItem: React.FC<{ csf: any; index: number; isLast?: boolean }> = ({ csf, index, isLast }) => {
  const isWeightHighlight = csf.weight >= 30;
  return (
    <div
      className="py-5 transition-all"
      style={{
        borderBottom: isLast ? "none" : "1px solid rgba(139, 105, 73, 0.15)",
      }}
    >
      <div className="flex flex-col md:flex-row gap-4">
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center text-lg font-bold flex-shrink-0"
          style={{
            backgroundColor: "#99330015",
            color: "#993300",
            border: `1px solid rgba(139, 105, 73, 0.2)`,
          }}
        >
          {index + 1}
        </div>
        <div className="flex-1">
          <h4 className="text-lg font-bold mb-3 text-[#111827]">
            {csf.csf || csf.objective}
          </h4>
          <div className="flex flex-wrap items-center gap-4 mb-3 text-sm">
            <div className="flex items-center gap-1.5">
              <TrendingUp size={14} style={{ color: "#993300" }} />
              <span className="text-[#6B7280]">
                Weight:{" "}
                <strong className="text-[#111827]">{csf.weight}%</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={14} style={{ color: "#CC4400" }} />
              <span className="text-[#6B7280]">
                {formatDate(csf.startDate)} — {formatDate(csf.deadline)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <IndianRupee size={14} style={{ color: "#10B981" }} />
              <span className="text-[#6B7280]">{formatBudget(csf.budget)}</span>
            </div>
          </div>
          {(csf.kras?.length > 0 || csf.targetOutcome) && (
            <div
              className="mt-3 pt-3 border-t"
              style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} style={{ color: "#CC4400" }} />
                <span className="text-xs font-semibold uppercase text-[#4B5563]">
                  Key Result Areas
                </span>
              </div>
              <ul className="space-y-1.5">
                {csf.kras?.map((kra: any, kidx: number) => (
                  <li key={kidx} className="flex items-start gap-2">
                    <span className="text-sm mt-0.5 text-[#CC4400]">•</span>
                    <p className="text-sm text-[#4B5563]">{kra.description}</p>
                  </li>
                ))}
                {csf.targetOutcome && !csf.kras?.length && (
                  <li className="flex items-start gap-2">
                    <span className="text-sm mt-0.5 text-[#CC4400]">•</span>
                    <p className="text-sm text-[#4B5563]">
                      {csf.targetOutcome}
                    </p>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
        <div className="flex flex-col items-center min-w-[100px]">
          <div
            className="text-3xl font-bold"
            style={{ color: isWeightHighlight ? "#10B981" : "#993300" }}
          >
            {csf.weight}%
          </div>
          <div
            className="w-full h-2 mt-2 rounded-full overflow-hidden"
            style={{ backgroundColor: "rgba(139, 105, 73, 0.1)" }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${csf.weight}%`,
                backgroundColor: isWeightHighlight ? "#10B981" : "#993300",
              }}
            />
          </div>
          <div className="text-xs mt-1.5 text-[#6B7280]">of total weight</div>
        </div>
      </div>
    </div>
  );
};

// ========== Stakeholder Card Component ==========
const StakeholderCard: React.FC<{ role: any; isLast?: boolean }> = ({ role, isLast }) => {
  const [expanded, setExpanded] = React.useState(false);
  return (
    <div
      className="py-4 transition-all"
      style={{
        borderBottom: isLast ? "none" : "1px solid rgba(139, 105, 73, 0.15)",
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3 flex-1">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: "#99330015",
              color: "#993300",
              border: `1px solid rgba(139, 105, 73, 0.2)`,
            }}
          >
            <UserCheck size={18} />
          </div>
          <div>
            <p className="text-base font-semibold text-[#111827]">
              {role.role}
            </p>
            <p className="text-sm mt-0.5 text-[#6B7280]">
              {role.stakeholderName}
            </p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-1.5 rounded hover:bg-gray-100 mt-1"
        >
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>
      {expanded && (
        <div className="mt-4 pl-[52px] space-y-4">
          {role.responsibilities?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} style={{ color: "#CC4400" }} />
                <p className="text-xs font-semibold uppercase text-[#4B5563]">
                  Responsibilities
                </p>
              </div>
              <ul className="space-y-1.5 pl-2">
                {role.responsibilities.map((resp: string, idx: number) => (
                  <li
                    key={idx}
                    className="text-sm flex items-start gap-2 text-[#4B5563]"
                  >
                    <span className="text-green-500 mt-0.5">•</span>
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {role.expectations?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <UserCheck size={14} style={{ color: "#662200" }} />
                <p className="text-xs font-semibold uppercase text-[#4B5563]">
                  Expectations
                </p>
              </div>
              <ul className="space-y-1.5 pl-2">
                {role.expectations.map((exp: string, idx: number) => (
                  <li
                    key={idx}
                    className="text-sm flex items-start gap-2 text-[#4B5563]"
                  >
                    <span className="text-blue-500 mt-0.5">→</span>
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ========== Action Buttons Bar Component ==========
const ActionButtonsBar: React.FC<{
  charter: CharterVersion;
  userRole: UserRole;
  onEdit: () => void;
  onCreateNewVersion: () => void;
  onAcceptVersion?: () => void;
  onGoToDashboard?: () => void;
  isCharterActive?: boolean;
  projectMentors?: ProjectMentor[];
  onSendToReview?: (mentorIds: string[]) => void;
}> = ({
  charter,
  userRole,
  onEdit,
  onCreateNewVersion,
  onAcceptVersion,
  onGoToDashboard,
  isCharterActive = false,
  projectMentors = [],
  onSendToReview,
}) => {
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";
  const isEditable =
    charter.status === "DRAFT" || charter.status === "NEEDS_REVISION";
  const hasMentors = projectMentors.length > 0;
  const [showMentorModal, setShowMentorModal] = React.useState(false);

  // Can accept directly only if no mentors, or if already submitted
  const canDirectAccept = !hasMentors && (charter.status === "SUBMITTED" || charter.status === "DRAFT");
  // Can send to review only if has mentors and charter is DRAFT/NEEDS_REVISION
  const canSendToReview = hasMentors && isEditable;
  // Show submitted state
  const isSubmittedForReview = charter.status === "SUBMITTED" && hasMentors;

  if (!isLeader) return null;

  return (
    <>
      <div
        className="bg-white rounded-lg p-4 shadow-md"
        style={{ border: `1px solid rgba(139, 105, 73, 0.3)` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield size={18} style={{ color: "#993300" }} />
            <span className="text-sm font-medium text-[#4B5563]">
              Charter Actions
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {isEditable && (
              <button
                onClick={onEdit}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:shadow-md transition-all"
                style={{
                  background: "linear-gradient(135deg, #993300, #CC4400)",
                  color: "white",
                }}
              >
                <PenLine size={16} />
                Edit Charter
              </button>
            )}

            {/* Send to Review (when mentors exist) */}
            {canSendToReview && onSendToReview && (
              <button
                onClick={() => setShowMentorModal(true)}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:shadow-md transition-all"
                style={{
                  background: "linear-gradient(135deg, #0369A1, #0284C7)",
                  color: "white",
                }}
              >
                <EyeIcon size={16} />
                Send to Review
              </button>
            )}

            {/* Submitted badge */}
            {isSubmittedForReview && (
              <div
                className="px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2"
                style={{ backgroundColor: "#DBEAFE", color: "#1D4ED8" }}
              >
                <Clock size={16} />
                Awaiting Mentor Review
              </div>
            )}

            {/* Direct Accept (when no mentors) */}
            {canDirectAccept && onAcceptVersion && (
              <button
                onClick={onAcceptVersion}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:shadow-md transition-all"
                style={{ backgroundColor: "#10B981", color: "white" }}
              >
                <CheckCircle size={16} />
                Accept & Activate
              </button>
            )}

            <button
              onClick={onCreateNewVersion}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:shadow-md transition-all"
              style={{
                border: `1px solid rgba(139, 105, 73, 0.4)`,
                color: "#993300",
                backgroundColor: "white",
              }}
            >
              <Copy size={16} />
              Create New Version
            </button>
            {onGoToDashboard && (
              <div className="relative group">
                <button
                  disabled={!isCharterActive}
                  onClick={onGoToDashboard}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all ${
                    isCharterActive
                      ? "hover:shadow-md cursor-pointer text-[#4B5563] border-[rgba(139, 105, 73, 0.4)] bg-white"
                      : "opacity-50 cursor-not-allowed text-gray-400 border-gray-200 bg-gray-50"
                  }`}
                  style={{
                    border: "1px solid",
                  }}
                >
                  <LayoutDashboard size={16} />
                  Go to Dashboard
                </button>
                
                {!isCharterActive && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[9999] shadow-xl border border-gray-700">
                    Please mark a charter version as active
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mentor Selection Modal */}
      {showMentorModal && (
        <MentorSelectionModal
          mentors={projectMentors}
          onSelect={(mentorIds) => {
            setShowMentorModal(false);
            onSendToReview?.(mentorIds);
          }}
          onClose={() => setShowMentorModal(false)}
        />
      )}
    </>
  );
};

// ========== Mentor Selection Modal ==========
const MentorSelectionModal: React.FC<{
  mentors: ProjectMentor[];
  onSelect: (mentorIds: string[]) => void;
  onClose: () => void;
}> = ({ mentors, onSelect, onClose }) => {
  const [selectedMentorIds, setSelectedMentorIds] = React.useState<string[]>([]);

  const toggleMentor = (id: string) => {
    setSelectedMentorIds((prev) =>
      prev.includes(id) ? prev.filter((mid) => mid !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedMentorIds.length === mentors.length) {
      setSelectedMentorIds([]);
    } else {
      setSelectedMentorIds(mentors.map((m) => m.id));
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[9999] p-4 text-left">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />
      <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xl p-6 max-w-md w-full z-10">
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #0369A1, #0284C7)" }}
          >
            <Users size={20} style={{ color: "white" }} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Select Reviewers</h3>
            <p className="text-xs text-gray-500">Choose one or more mentors/advisors to review this charter</p>
          </div>
        </div>

        {mentors.length > 1 && (
          <button
            onClick={handleSelectAll}
            className="w-full mb-3 p-3 rounded-xl border border-dashed border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-left transition-all flex items-center justify-between text-xs font-bold text-gray-600"
          >
            <span>Select All Reviewers</span>
            <div className="w-5 h-5 rounded-md border border-gray-300 flex items-center justify-center bg-white">
              {selectedMentorIds.length === mentors.length && (
                <div className="w-3 h-3 rounded bg-blue-600 animate-in zoom-in duration-100" />
              )}
            </div>
          </button>
        )}

        <div className="space-y-2 max-h-[300px] overflow-y-auto mb-5">
          {mentors.map((mentor) => {
            const isSelected = selectedMentorIds.includes(mentor.id);
            return (
              <button
                key={mentor.id}
                onClick={() => toggleMentor(mentor.id)}
                className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/50 shadow-sm"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
                  style={{
                    backgroundColor: isSelected ? "#DBEAFE" : "#F3F4F6",
                    color: isSelected ? "#1D4ED8" : "#6B7280",
                  }}
                >
                  {mentor.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{mentor.name}</p>
                  <p className="text-xs text-gray-500 truncate">{mentor.role || "Mentor"}</p>
                </div>
                <div className="w-5 h-5 rounded-md border border-gray-300 flex items-center justify-center bg-white flex-shrink-0">
                  {isSelected && (
                    <div className="w-3 h-3 rounded bg-[#1D4ED8] animate-in zoom-in duration-100" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={() => selectedMentorIds.length > 0 && onSelect(selectedMentorIds)}
            disabled={selectedMentorIds.length === 0}
            className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all ${
              selectedMentorIds.length > 0
                ? "bg-gradient-to-r from-[#0369A1] to-[#0284C7] hover:shadow-lg"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            Send for Review ({selectedMentorIds.length})
          </button>
        </div>
      </div>
    </div>
  );
};

// ========== Mentor Review Bar ==========
const MentorReviewBar: React.FC<{
  charter: CharterVersion;
  onApprove: () => void;
  onRequestRevision: () => void;
}> = ({ charter, onApprove, onRequestRevision }) => {
  if (charter.status !== "SUBMITTED") return null;

  return (
    <div
      className="bg-white rounded-lg p-4 shadow-md mb-4"
      style={{ border: "1px solid rgba(3, 105, 161, 0.3)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #F59E0B, #D97706)" }}
          >
            <AlertCircle size={20} style={{ color: "white" }} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">Review Required</p>
            <p className="text-xs text-gray-500">This charter version is awaiting your approval</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onRequestRevision}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:shadow-md transition-all"
            style={{
              border: "1px solid #F59E0B",
              color: "#92400E",
              backgroundColor: "#FFFBEB",
            }}
          >
            <RotateCcw size={16} />
            Request Revision
          </button>
          <button
            onClick={onApprove}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:shadow-md transition-all text-white"
            style={{ backgroundColor: "#10B981" }}
          >
            <CheckCircle size={16} />
            Approve & Activate
          </button>
        </div>
      </div>
    </div>
  );
};

// ========== Feedback Comments Modal ==========
const FeedbackModal: React.FC<{
  onSubmit: (comments: string) => void;
  onClose: () => void;
}> = ({ onSubmit, onClose }) => {
  const [comments, setComments] = React.useState("");

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[9999] p-4">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />
      <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xl p-6 max-w-md w-full z-10">
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #F59E0B, #D97706)" }}
          >
            <AlertTriangle size={20} style={{ color: "white" }} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Request Revision</h3>
            <p className="text-xs text-gray-500">Provide feedback for the project leader</p>
          </div>
        </div>

        <textarea
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Describe what needs to be revised or improved..."
          className="w-full p-3 rounded-xl border border-gray-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400 transition-all"
          rows={5}
        />

        <div className="flex gap-3 mt-4">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (comments.trim()) {
                onSubmit(comments.trim());
              }
            }}
            disabled={!comments.trim()}
            className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all ${
              comments.trim()
                ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:shadow-lg"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            Submit Feedback
          </button>
        </div>
      </div>
    </div>
  );
};

// ========== Main View Mode Component ==========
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
  onGoToDashboard?: () => void;
  projectMentors?: ProjectMentor[];
  onSendToReview?: (versionId: string, mentorIds: string[]) => void;
  onReviewDecision?: (versionId: string, decision: 'APPROVED' | 'FEEDBACK', comments?: string) => void;
}

export const CharterViewMode: React.FC<CharterViewModeProps> = ({
  projectName,
  userRole,
  state,
  displayVersion,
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
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";
  const isMentor = userRole === "MENTOR";
  const [showFeedbackModal, setShowFeedbackModal] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"strategic" | "metrics" | "team">("strategic");

  const handleAcceptCurrentVersion = () => {
    if (
      displayVersion &&
      (displayVersion.status === "SUBMITTED" ||
        displayVersion.status === "DRAFT")
    ) {
      onAcceptVersion(displayVersion.id);
    }
  };

  const handleSendToReviewForVersion = (mentorIds: string[]) => {
    if (displayVersion && onSendToReview) {
      onSendToReview(displayVersion.id, mentorIds);
    }
  };

  const handleMentorApprove = () => {
    if (displayVersion && onReviewDecision) {
      onReviewDecision(displayVersion.id, "APPROVED");
    }
  };

  const handleMentorFeedback = (comments: string) => {
    if (displayVersion && onReviewDecision) {
      onReviewDecision(displayVersion.id, "FEEDBACK", comments);
      setShowFeedbackModal(false);
    }
  };

  const totalWeight = (displayVersion.successFactors || []).reduce(
    (sum, csf) => sum + (csf.weight || 0),
    0,
  );

  const risksArray =
    (displayVersion.risksAndAssumptions || displayVersion.risksAndChallenges)?.split("\n").filter((r) => r.trim()) || [];

  return (
    <div className="w-full space-y-6">
      {/* Leader action bar */}
      {isLeader && (
        <div className="sticky top-0 z-20 pb-3 bg-white">
          <ActionButtonsBar
            charter={displayVersion}
            userRole={userRole}
            onEdit={onEdit}
            onCreateNewVersion={onCreateNewVersion}
            onAcceptVersion={handleAcceptCurrentVersion}
            onGoToDashboard={onGoToDashboard}
            isCharterActive={state.versions.some(
              (v) => v.id === state.activeVersionId && v.status === "ACCEPTED"
            )}
            projectMentors={projectMentors}
            onSendToReview={handleSendToReviewForVersion}
          />
        </div>
      )}

      {/* Mentor review bar */}
      {isMentor && displayVersion.status === "SUBMITTED" && (
        <div className="sticky top-0 z-20 pb-3 bg-white">
          <MentorReviewBar
            charter={displayVersion}
            onApprove={handleMentorApprove}
            onRequestRevision={() => setShowFeedbackModal(true)}
          />
        </div>
      )}

      {/* Validation feedback display */}
      {displayVersion.validationFeedback && displayVersion.validationFeedback.length > 0 && (
        <div
          className="mb-4 p-4 rounded-lg"
          style={{
            backgroundColor: "#FFFBEB",
            border: "1px solid rgba(245, 158, 11, 0.3)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} style={{ color: "#F59E0B" }} />
            <span className="text-sm font-semibold text-amber-800">Review Feedback</span>
          </div>
          <ul className="space-y-1">
            {displayVersion.validationFeedback.map((fb, i) => (
              <li key={i} className="text-sm text-amber-700 flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                {fb}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Premium Redesigned Header Panel */}
      <div
        className="bg-white rounded-2xl overflow-hidden border"
        style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
      >
        <div
          className="relative px-6 py-6"
          style={{
            background: `linear-gradient(135deg, #FDF6E9 0%, #FFFFFF 100%)`,
          }}
        >
          <div className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none">
            <Award size={256} style={{ color: "#993300" }} />
          </div>
          <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div
                  className="p-2.5 rounded-xl bg-white shadow-sm border"
                  style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
                >
                  <FileText size={24} style={{ color: "#993300" }} />
                </div>
                <div className="text-left">
                  <h1 className="text-2xl font-black tracking-tight text-gray-900 leading-none">
                    Project Charter
                  </h1>
                  <div className="flex items-center gap-2 mt-2">
                    <StatusBadge
                      status={displayVersion.status}
                      isActive={displayVersion.isActive}
                    />
                    <span className="text-xs font-semibold text-gray-400">
                      v{displayVersion.versionNumber} • Updated{" "}
                      {new Date(displayVersion.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Metrics Counters */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div
                className="bg-white rounded-xl p-4 border shadow-sm transition-all hover:shadow text-left"
                style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-800">
                    <Target size={18} />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900 leading-tight">
                      {displayVersion.successFactors?.length || 0}
                    </p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Success Factors</p>
                  </div>
                </div>
              </div>

              <div
                className="bg-white rounded-xl p-4 border shadow-sm transition-all hover:shadow text-left"
                style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-50 text-green-850">
                    <Users size={18} />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900 leading-tight">
                      {displayVersion.rolesAndResponsibilities?.length || 0}
                    </p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Roles Defined</p>
                  </div>
                </div>
              </div>

              <div
                className="bg-white rounded-xl p-4 border shadow-sm transition-all hover:shadow text-left"
                style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-orange-50 text-orange-800">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900 leading-tight">
                      {(() => {
                        if (
                          !displayVersion.timeline?.startDate ||
                          !displayVersion.timeline?.endDate
                        )
                          return "—";
                        const days = Math.ceil(
                          (new Date(displayVersion.timeline.endDate).getTime() -
                            new Date(displayVersion.timeline.startDate).getTime()) /
                            (1000 * 60 * 60 * 24),
                        );
                        return days > 0 ? days : "—";
                      })()}
                    </p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Duration (Days)</p>
                  </div>
                </div>
              </div>

              <div
                className="bg-white rounded-xl p-4 border shadow-sm transition-all hover:shadow text-left"
                style={{ borderColor: "rgba(139, 105, 73, 0.15)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-rose-50 text-rose-805">
                    <IndianRupee size={18} />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900 leading-tight truncate max-w-[120px]" title={formatBudget(
                      displayVersion.successFactors?.reduce(
                        (sum, csf) => sum + (csf.budget || 0),
                        0,
                      ) || 0
                    )}>
                      {formatBudget(
                        displayVersion.successFactors?.reduce(
                          (sum, csf) => sum + (csf.budget || 0),
                          0,
                        ) || 0,
                      )}
                    </p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Budget</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Tabbed Content Panel */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 mb-6 space-x-6">
            <button
              onClick={() => setActiveTab("strategic")}
              className={`pb-4 text-sm font-bold transition-all border-b-2 relative ${
                activeTab === "strategic"
                  ? "text-[#993300] border-[#993300]"
                  : "text-gray-400 border-transparent hover:text-gray-600"
              }`}
            >
              Strategic Vision
            </button>
            <button
              onClick={() => setActiveTab("metrics")}
              className={`pb-4 text-sm font-bold transition-all border-b-2 relative ${
                activeTab === "metrics"
                  ? "text-[#993300] border-[#993300]"
                  : "text-gray-400 border-transparent hover:text-gray-600"
              }`}
            >
              Success Factors
            </button>
            <button
              onClick={() => setActiveTab("team")}
              className={`pb-4 text-sm font-bold transition-all border-b-2 relative ${
                activeTab === "team"
                  ? "text-[#993300] border-[#993300]"
                  : "text-gray-400 border-transparent hover:text-gray-600"
              }`}
            >
              Team Governance
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "strategic" && (
              <motion.div
                key="strategic"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 text-left"
              >
                {/* Project Metadata Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div
                    className="p-4 rounded-xl bg-white border shadow-sm"
                    style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                  >
                    <div className="flex items-center gap-2 mb-2 text-gray-400">
                      <Briefcase size={14} style={{ color: "#993300" }} />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider">
                        Project Name
                      </span>
                    </div>
                    <p className="font-bold text-base text-gray-800">
                      {displayVersion.projectName || projectName}
                    </p>
                  </div>
                  <div
                    className="p-4 rounded-xl bg-white border shadow-sm"
                    style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                  >
                    <div className="flex items-center gap-2 mb-2 text-gray-400">
                      <Layers size={14} style={{ color: "#993300" }} />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider">
                        Project Type
                      </span>
                    </div>
                    <p className="font-bold text-base text-gray-800">
                      {getProjectTypeLabel(displayVersion.projectType || "PRODUCT")}
                    </p>
                  </div>
                  <div
                    className="p-4 rounded-xl bg-white border shadow-sm"
                    style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                  >
                    <div className="flex items-center gap-2 mb-2 text-gray-400">
                      <Target size={14} style={{ color: "#993300" }} />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider">
                        Industry
                      </span>
                    </div>
                    <p className="font-bold text-base text-gray-800">
                      {displayVersion.industry || "Not specified"}
                    </p>
                  </div>
                </div>

                {/* Problem statement */}
                {displayVersion.problemIdentified && (
                  <div
                    className="p-5 rounded-2xl bg-amber-50/50 border shadow-inner"
                    style={{
                      borderColor: "rgba(245, 158, 11, 0.3)",
                    }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle size={16} className="text-amber-600" />
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                        Problem Identified
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-gray-700 italic">
                      "{displayVersion.problemIdentified}"
                    </p>
                  </div>
                )}

                {/* Project Aim */}
                {(displayVersion.projectAim || displayVersion.aim) && (
                  <div
                    className="p-5 rounded-2xl bg-white border shadow-sm"
                    style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Target size={18} style={{ color: "#CC4400" }} />
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-800">
                        Project Aim
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-gray-700">
                      {displayVersion.projectAim || displayVersion.aim}
                    </p>
                  </div>
                )}

                {/* Mission & Vision Row */}
                {(displayVersion.mission || displayVersion.vision) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {displayVersion.mission && (
                      <div
                        className="bg-white rounded-xl overflow-hidden border shadow-sm"
                        style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                      >
                        <div
                          className="px-4 py-3 border-b bg-gray-50/50"
                          style={{ borderColor: "rgba(139, 105, 73, 0.1)" }}
                        >
                          <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-gray-800">
                            <Flag size={14} style={{ color: "#CC4400" }} />
                            Mission
                          </h3>
                        </div>
                        <div className="p-4">
                          <p className="text-sm leading-relaxed text-gray-700">
                            {displayVersion.mission}
                          </p>
                        </div>
                      </div>
                    )}
                    {displayVersion.vision && (
                      <div
                        className="bg-white rounded-xl overflow-hidden border shadow-sm"
                        style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                      >
                        <div
                          className="px-4 py-3 border-b bg-gray-50/50"
                          style={{ borderColor: "rgba(139, 105, 73, 0.1)" }}
                        >
                          <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-gray-800">
                            <EyeIcon size={14} style={{ color: "#662200" }} />
                            Vision
                          </h3>
                        </div>
                        <div className="p-4">
                          <p className="text-sm leading-relaxed text-gray-700">
                            {displayVersion.vision}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Timeline */}
                {(displayVersion.timeline?.startDate || displayVersion.timeline?.endDate) && (
                  <div
                    className="bg-white rounded-xl overflow-hidden border shadow-sm"
                    style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                  >
                    <div
                      className="px-4 py-3 border-b bg-gray-50/50"
                      style={{ borderColor: "rgba(139, 105, 73, 0.1)" }}
                    >
                      <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-gray-800">
                        <Calendar size={14} style={{ color: "#993300" }} />
                        Timeline Configuration
                      </h3>
                    </div>
                    <div className="p-4">
                      <TimelineSection timeline={displayVersion.timeline} />
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "metrics" && (
              <motion.div
                key="metrics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 text-left"
              >
                {/* CSFs List */}
                <div
                  className="bg-white rounded-xl overflow-hidden border shadow-sm"
                  style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                >
                  <div
                    className="px-5 py-4 border-b bg-gray-50/50"
                    style={{ borderColor: "rgba(139, 105, 73, 0.1)" }}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-gray-850">
                        <GitBranch size={16} style={{ color: "#993300" }} />
                        Critical Success Factors (CSFs)
                      </h3>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-widest">
                          Total Weight
                        </span>
                        <span
                          className={`text-lg font-black ${totalWeight === 100 ? "text-green-600" : "text-red-650"}`}
                        >
                          {totalWeight}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    {displayVersion.successFactors?.length > 0 ? (
                      displayVersion.successFactors.map((csf, index) => (
                        <CSFItem
                          key={csf.id}
                          csf={csf}
                          index={index}
                          isLast={index === (displayVersion.successFactors || []).length - 1}
                        />
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <Target size={32} className="mx-auto mb-3 text-gray-300" />
                        <p className="text-sm text-gray-400 italic">No success factors defined yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "team" && (
              <motion.div
                key="team"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 text-left"
              >
                {/* Roles & Governance Collapsible List */}
                <div
                  className="bg-white rounded-xl overflow-hidden border shadow-sm"
                  style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
                >
                  <div
                    className="px-5 py-4 border-b bg-gray-50/50"
                    style={{ borderColor: "rgba(139, 105, 73, 0.1)" }}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-gray-850">
                        <UserCheck size={16} style={{ color: "#CC4400" }} />
                        Roles & Governance
                      </h3>
                      <span
                        className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-gray-100 text-gray-500 border border-gray-200"
                      >
                        {displayVersion.rolesAndResponsibilities?.length || 0} Defined Roles
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    {displayVersion.rolesAndResponsibilities?.length > 0 ? (
                      <div className="space-y-1">
                        {displayVersion.rolesAndResponsibilities.map((role, idx) => (
                          <StakeholderCard
                            key={role.id}
                            role={role}
                            isLast={idx === displayVersion.rolesAndResponsibilities.length - 1}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <UserCheck size={32} className="mx-auto mb-3 text-gray-300" />
                        <p className="text-sm text-gray-400 italic">No roles defined yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Sticky Metadata, Risks & Version History */}
        <div className="space-y-6">
          
          {/* Version History Card */}
          <div
            className="bg-white rounded-xl overflow-hidden border shadow-sm"
            style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
          >
            <div
              className="px-5 py-4 border-b bg-gray-50/50"
              style={{
                borderColor: "rgba(139, 105, 73, 0.1)",
              }}
            >
              <div className="flex items-center gap-2">
                <History size={18} style={{ color: "#993300" }} />
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-855">
                  Version History
                </h3>
                <span
                  className="ml-auto text-xs px-2 py-0.5 rounded-full font-bold bg-[#993300]/10 text-[#993300] border border-[#993300]/20"
                >
                  {state.versions.length} versions
                </span>
              </div>
            </div>
            <div className="p-4 max-h-[400px] overflow-y-auto">
              <VersionHistory
                versions={state.versions}
                activeVersionId={state.activeVersionId}
                userRole={userRole}
                onViewVersion={onViewVersion}
                onEditVersion={onEditVersion}
                onAcceptVersion={onAcceptVersion}
                onMakeActive={onMakeActive}
                onDeleteVersion={onDeleteVersion}
              />
            </div>
          </div>

          {/* Risks & Assumptions Card */}
          {risksArray.length > 0 && (
            <div
              className="bg-white rounded-xl overflow-hidden border shadow-sm text-left"
              style={{ borderColor: "rgba(139, 105, 73, 0.2)" }}
            >
              <div
                className="px-5 py-4 border-b bg-gray-50/50"
                style={{
                  borderColor: "rgba(139, 105, 73, 0.1)",
                }}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} style={{ color: "#F59E0B" }} />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-855">
                    Risks & Assumptions
                  </h3>
                  <span
                    className="ml-auto text-xs px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200"
                  >
                    {risksArray.length}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-2">
                {risksArray.map((risk, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-gray-50 border border-gray-150"
                  >
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 bg-[#F59E0B] flex-shrink-0" />
                    <p className="text-xs text-gray-650 leading-relaxed font-semibold">{risk}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Guidelines Card */}
          <div
            className="bg-[#FDF6E9] rounded-xl p-5 border shadow-sm text-left"
            style={{ borderColor: "rgba(139, 105, 73, 0.25)" }}
          >
            <div className="flex items-start gap-3">
              <Shield size={18} className="text-[#993300] mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-3">
                  Guidelines
                </h4>
                <ul className="space-y-2 text-xs">
                  {[
                    "Only ACCEPTED versions can be active",
                    "CSF weights must total 100%",
                    "DRAFT versions can be edited/deleted",
                    "Create new versions from ACCEPTED ones",
                    ...(projectMentors.length > 0
                      ? [
                          "🔄 Mentors must approve charter versions before activation",
                          "Use 'Send to Review' to submit charter for mentor approval",
                        ]
                      : [
                          "⚠️ IMPORTANT: You must have an ACCEPTED and ACTIVE charter version to proceed with project operations",
                          "After accepting a version, click 'Set Active' to make it the active charter",
                        ]),
                  ].map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start text-gray-600 font-semibold leading-relaxed"
                    >
                      <div className="w-1.5 h-1.5 rounded-full mt-1.5 mr-2 bg-[#993300] flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <FeedbackModal
          onSubmit={handleMentorFeedback}
          onClose={() => setShowFeedbackModal(false)}
        />
      )}
    </div>
  );
};
