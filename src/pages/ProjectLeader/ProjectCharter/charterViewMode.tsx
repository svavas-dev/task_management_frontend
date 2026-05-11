// @/pages/ProjectLeader/ProjectCharter/charterViewMode.tsx

import React from "react";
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
  DollarSign,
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
} from "lucide-react";
import {
  CharterVersion,
  UserRole,
  ProjectCharterState,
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
          bg: "#10B98110",
          icon: CheckCircle,
          label: "Accepted",
        };
      case "DRAFT":
        return { color: "#6B7280", bg: "#F9FAFB", icon: Edit2, label: "Draft" };
      case "NEEDS_REVISION":
        return {
          color: "#F59E0B",
          bg: "#F59E0B10",
          icon: RotateCcw,
          label: "Needs Revision",
        };
      case "REJECTED":
        return {
          color: "#EF4444",
          bg: "#EF444410",
          icon: X,
          label: "Rejected",
        };
      case "SUBMITTED":
        return {
          color: "#CC4400",
          bg: "#CC440010",
          icon: Check,
          label: "Submitted",
        };
      case "ARCHIVED":
        return {
          color: "#6B7280",
          bg: "#F9FAFB",
          icon: History,
          label: "Archived",
        };
      default:
        return {
          color: "#6B7280",
          bg: "#F9FAFB",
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
    <div
      className="rounded-lg p-4"
      style={{ backgroundColor: "#F9FAFB", border: `1px solid #E5E7EB` }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Calendar size={16} style={{ color: "#993300" }} />
        <h3 className="text-sm font-medium text-[#111827]">Project Timeline</h3>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-3">
        <div>
          <p className="text-xs font-medium mb-1 text-[#6B7280]">Start Date</p>
          <p className="text-sm font-medium text-[#111827]">
            {formatDate(timeline?.startDate)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium mb-1 text-[#6B7280]">End Date</p>
          <p className="text-sm font-medium text-[#111827]">
            {formatDate(timeline?.endDate)}
          </p>
        </div>
      </div>
      {duration && (
        <div className="pt-3 border-t border-[#E5E7EB]">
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
const CSFItem: React.FC<{ csf: any; index: number }> = ({ csf, index }) => {
  const isWeightHighlight = csf.weight >= 30;
  return (
    <div
      className="rounded-lg border p-4 hover:shadow-sm transition-all"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E5E7EB" }}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0"
          style={{ backgroundColor: "#99330010", color: "#993300" }}
        >
          {index + 1}
        </div>
        <div className="flex-1">
          <h4 className="text-base font-semibold mb-2 text-[#111827]">
            {csf.csf}
          </h4>
          <div className="flex flex-wrap items-center gap-4 mb-3 text-xs">
            <div className="flex items-center gap-1.5">
              <TrendingUp size={12} style={{ color: "#993300" }} />
              <span className="text-[#6B7280]">
                Weight: <strong>{csf.weight}%</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={12} style={{ color: "#CC4400" }} />
              <span className="text-[#6B7280]">
                {formatDate(csf.startDate)} — {formatDate(csf.deadline)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign size={12} style={{ color: "#10B981" }} />
              <span className="text-[#6B7280]">{formatBudget(csf.budget)}</span>
            </div>
          </div>
          {csf.kras?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} style={{ color: "#CC4400" }} />
                <span className="text-xs font-medium text-[#4B5563]">
                  Key Result Areas ({csf.kras.length})
                </span>
              </div>
              <ul className="space-y-1.5 pl-2">
                {csf.kras.map((kra: any) => (
                  <li key={kra.id} className="flex items-start gap-2">
                    <span className="text-xs mt-0.5 text-[#CC4400]">•</span>
                    <p className="text-sm text-[#4B5563]">{kra.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="flex flex-col items-end min-w-[80px]">
          <div
            className="text-2xl font-semibold"
            style={{ color: isWeightHighlight ? "#10B981" : "#993300" }}
          >
            {csf.weight}%
          </div>
          <div className="w-full h-1.5 mt-2 rounded-full overflow-hidden bg-[#99330010]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${csf.weight}%`,
                backgroundColor: isWeightHighlight ? "#10B981" : "#993300",
              }}
            />
          </div>
          <div className="text-[10px] mt-1.5 text-[#6B7280]">
            of total weight
          </div>
        </div>
      </div>
    </div>
  );
};

// ========== Stakeholder Card Component ==========
const StakeholderCard: React.FC<{ role: any }> = ({ role }) => {
  const [expanded, setExpanded] = React.useState(false);
  return (
    <div
      className="rounded-lg border p-4 transition-all"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E5E7EB" }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3 flex-1">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "#99330010", color: "#993300" }}
          >
            <UserCheck size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#111827]">{role.role}</p>
            <p className="text-xs mt-0.5 text-[#6B7280]">
              {role.stakeholderName}
            </p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-1 rounded hover:bg-gray-100"
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>
      {expanded && (
        <div className="mt-4 space-y-4">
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
                  className="text-xs flex items-start gap-2 text-[#4B5563]"
                >
                  <span className="text-green-500 mt-0.5">•</span>
                  <span>{resp}</span>
                </li>
              ))}
            </ul>
          </div>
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
                  className="text-xs flex items-start gap-2 text-[#4B5563]"
                >
                  <span className="text-blue-500 mt-0.5">→</span>
                  <span>{exp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

// ========== Charter Header Component ==========
// UPDATED: Button logic now directly calls the props without local state
const CharterHeader: React.FC<{
  charter: CharterVersion;
  userRole: UserRole;
  onEdit: () => void;
  onCreateNewVersion: () => void;
}> = ({ charter, userRole, onEdit, onCreateNewVersion }) => {
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  // Determine if the current version is editable (DRAFT or NEEDS_REVISION)
  const isEditable =
    charter.status === "DRAFT" || charter.status === "NEEDS_REVISION";

  return (
    <div
      className="bg-white rounded-lg border overflow-hidden"
      style={{ borderColor: "#E5E7EB" }}
    >
      <div
        className="relative px-6 py-8"
        style={{
          background: `linear-gradient(135deg, #F9FAFB 0%, #FFFFFF 100%)`,
        }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5">
          <Award size={256} style={{ color: "#993300" }} />
        </div>
        <div className="relative">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-white shadow-sm">
                  <FileText size={24} style={{ color: "#993300" }} />
                </div>
                <div>
                  <h1 className="text-2xl font-light tracking-tight text-[#111827]">
                    Project Charter
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge
                      status={charter.status}
                      isActive={charter.isActive}
                    />
                    <span className="text-xs text-[#6B7280]">
                      v{charter.versionNumber} • Updated{" "}
                      {new Date(charter.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {isLeader && (
              <div className="flex gap-2">
                {isEditable ? (
                  <button
                    onClick={onEdit}
                    className="px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 hover:shadow-md"
                    style={{
                      background: "linear-gradient(135deg, #993300, #CC4400)",
                      color: "white",
                    }}
                  >
                    <PenLine size={16} />
                    Edit Charter
                  </button>
                ) : (
                  <button
                    onClick={onCreateNewVersion}
                    className="px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 hover:shadow-md"
                    style={{ backgroundColor: "#662200", color: "white" }}
                  >
                    <Copy size={16} />
                    New Version
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border border-[#E5E7EB]">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase size={14} style={{ color: "#993300" }} />
                <span className="text-xs font-medium uppercase text-[#6B7280]">
                  Project Name
                </span>
              </div>
              <p className="font-semibold text-[#111827]">
                {charter.projectName || "Untitled Project"}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border border-[#E5E7EB]">
              <div className="flex items-center gap-2 mb-2">
                <Layers size={14} style={{ color: "#993300" }} />
                <span className="text-xs font-medium uppercase text-[#6B7280]">
                  Project Type
                </span>
              </div>
              <p className="font-semibold text-[#111827]">
                {getProjectTypeLabel(charter.projectType || "PRODUCT")}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border border-[#E5E7EB]">
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} style={{ color: "#993300" }} />
                <span className="text-xs font-medium uppercase text-[#6B7280]">
                  Industry
                </span>
              </div>
              <p className="font-semibold text-[#111827]">
                {charter.industry || "Not specified"}
              </p>
            </div>
          </div>
          {charter.aim && (
            <div className="mb-6 p-5 rounded-lg bg-white/60 backdrop-blur-sm border border-[#E5E7EB]">
              <div className="flex items-center gap-2 mb-3">
                <Target size={16} style={{ color: "#CC4400" }} />
                <span className="text-sm font-medium uppercase text-[#4B5563]">
                  Project Aim
                </span>
              </div>
              <p className="text-base font-light leading-relaxed text-[#4B5563]">
                {charter.aim}
              </p>
            </div>
          )}
          {charter.problemIdentified && (
            <div
              className="p-5 rounded-lg border"
              style={{ backgroundColor: "#F59E0B10", borderColor: "#F59E0B30" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} style={{ color: "#F59E0B" }} />
                <span className="text-sm font-medium uppercase text-[#F59E0B]">
                  Problem Identified
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#4B5563]">
                {charter.problemIdentified}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ========== Charter Content Component ==========
const CharterContent: React.FC<{ charter: CharterVersion }> = ({ charter }) => {
  const totalWeight = charter.successFactors.reduce(
    (sum, csf) => sum + csf.weight,
    0,
  );
  const totalBudget = charter.successFactors.reduce(
    (sum, csf) => sum + csf.budget,
    0,
  );
  const risksArray =
    charter.risksAndChallenges?.split("\n").filter((r) => r.trim()) || [];

  return (
    <div className="space-y-6">
      {/* Timeline */}
      {(charter.timeline?.startDate || charter.timeline?.endDate) && (
        <div
          className="bg-white rounded-lg border overflow-hidden"
          style={{ borderColor: "#E5E7EB" }}
        >
          <div
            className="px-5 py-4 border-b bg-[#F9FAFB]"
            style={{ borderColor: "#E5E7EB" }}
          >
            <h3 className="text-sm font-medium flex items-center gap-2 text-[#4B5563]">
              <Calendar size={16} style={{ color: "#993300" }} />
              Project Timeline
            </h3>
          </div>
          <div className="p-5">
            <TimelineSection timeline={charter.timeline} />
          </div>
        </div>
      )}

      {/* Roles & Responsibilities */}
      <div
        className="bg-white rounded-lg border overflow-hidden"
        style={{ borderColor: "#E5E7EB" }}
      >
        <div
          className="px-5 py-4 border-b bg-[#F9FAFB]"
          style={{ borderColor: "#E5E7EB" }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium flex items-center gap-2 text-[#4B5563]">
              <UserCheck size={16} style={{ color: "#CC4400" }} />
              Roles & Responsibilities
            </h3>
            <span className="text-xs px-2 py-1 rounded-md bg-[#E5E7EB] text-[#6B7280]">
              {charter.rolesAndResponsibilities?.length || 0} Role
              {(charter.rolesAndResponsibilities?.length || 0) !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="p-5">
          {charter.rolesAndResponsibilities?.length > 0 ? (
            <div className="space-y-3">
              {charter.rolesAndResponsibilities.map((role) => (
                <StakeholderCard key={role.id} role={role} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <UserCheck size={32} className="mx-auto mb-3 text-[#6B7280]" />
              <p className="text-sm text-[#4B5563]">No roles defined yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Risks & Challenges */}
      {risksArray.length > 0 && (
        <div
          className="bg-white rounded-lg border overflow-hidden"
          style={{ borderColor: "#E5E7EB" }}
        >
          <div
            className="px-5 py-4 border-b bg-[#F9FAFB]"
            style={{ borderColor: "#E5E7EB" }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium flex items-center gap-2 text-[#4B5563]">
                <AlertCircle size={16} style={{ color: "#F59E0B" }} />
                Risks & Challenges
              </h3>
              <span className="text-xs px-2 py-1 rounded-md bg-[#E5E7EB] text-[#6B7280]">
                {risksArray.length}
              </span>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-2">
              {risksArray.map((risk, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 p-3 rounded-lg bg-[#F9FAFB]"
                >
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 bg-[#F59E0B]" />
                  <p className="text-sm flex-1 text-[#4B5563]">{risk}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CSFs */}
      <div
        className="bg-white rounded-lg border overflow-hidden"
        style={{ borderColor: "#E5E7EB" }}
      >
        <div
          className="px-5 py-4 border-b bg-[#F9FAFB]"
          style={{ borderColor: "#E5E7EB" }}
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h3 className="text-sm font-medium flex items-center gap-2 text-[#4B5563]">
              <GitBranch size={16} style={{ color: "#993300" }} />
              Critical Success Factors
            </h3>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-xs block text-[#6B7280]">
                  Total Weight
                </span>
                <span
                  className={`text-base font-semibold ${totalWeight === 100 ? "text-green-600" : "text-red-600"}`}
                >
                  {totalWeight}%
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs block text-[#6B7280]">
                  Total Budget
                </span>
                <div className="flex items-center gap-1">
                  <DollarSign size={12} className="text-[#4B5563]" />
                  <span className="text-base font-semibold text-[#111827]">
                    {formatBudget(totalBudget)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="p-5 space-y-4">
          {charter.successFactors.map((csf, index) => (
            <CSFItem key={csf.id} csf={csf} index={index} />
          ))}
          {charter.successFactors.length === 0 && (
            <div className="text-center py-8">
              <Target size={32} className="mx-auto mb-3 text-[#6B7280]" />
              <p className="text-sm text-[#4B5563]">
                No critical success factors defined yet.
              </p>
            </div>
          )}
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
}

export const CharterViewMode: React.FC<CharterViewModeProps> = ({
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
}) => {
  const getDuration = () => {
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
  };

  return (
    <div className="w-full bg-[#F9FAFB]">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg border border-[#E5E7EB] p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-[#993300] bg-opacity-10">
                  <Target size={18} className="text-[#993300]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#111827]">
                    {displayVersion.successFactors.length}
                  </p>
                  <p className="text-xs text-[#6B7280]">Success Factors</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg border border-[#E5E7EB] p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-[#10B981] bg-opacity-10">
                  <Users size={18} className="text-[#10B981]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#111827]">
                    {displayVersion.rolesAndResponsibilities?.length || 0}
                  </p>
                  <p className="text-xs text-[#6B7280]">Roles Defined</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg border border-[#E5E7EB] p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-[#662200] bg-opacity-10">
                  <GitBranch size={18} className="text-[#662200]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#111827]">
                    {state.versions.length}
                  </p>
                  <p className="text-xs text-[#6B7280]">Total Versions</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg border border-[#E5E7EB] p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-[#CC4400] bg-opacity-10">
                  <Calendar size={18} className="text-[#CC4400]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#111827]">
                    {getDuration()}
                  </p>
                  <p className="text-xs text-[#6B7280]">Duration (Days)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Charter Header */}
          <CharterHeader
            charter={displayVersion}
            userRole={userRole}
            onEdit={onEdit}
            onCreateNewVersion={onCreateNewVersion}
          />

          {/* Charter Content */}
          <CharterContent charter={displayVersion} />
        </div>

        {/* Sidebar - 1 column */}
        <div className="space-y-6">
          {/* Mission */}
          {displayVersion.mission && (
            <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F9FAFB]">
                <h3 className="text-sm font-semibold flex items-center gap-2 text-[#111827]">
                  <Flag size={16} className="text-[#CC4400]" />
                  Mission
                </h3>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-[#4B5563]">
                  {displayVersion.mission}
                </p>
              </div>
            </div>
          )}

          {/* Vision */}
          {displayVersion.vision && (
            <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F9FAFB]">
                <h3 className="text-sm font-semibold flex items-center gap-2 text-[#111827]">
                  <EyeIcon size={16} className="text-[#662200]" />
                  Vision
                </h3>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-[#4B5563]">
                  {displayVersion.vision}
                </p>
              </div>
            </div>
          )}

          {/* Version History */}
          <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F9FAFB]">
              <h3 className="text-sm font-semibold flex items-center gap-2 text-[#111827]">
                <History size={16} className="text-[#993300]" />
                Version History
              </h3>
            </div>
            <div className="p-4 max-h-[500px] overflow-y-auto">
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

          {/* Guidelines */}
          <div className="bg-[#F5F0E9] rounded-lg border border-[#E5E7EB] p-5">
            <div className="flex items-start gap-3">
              <Shield size={18} className="text-[#993300] mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-[#111827] mb-3">
                  Guidelines
                </h4>
                <ul className="space-y-2">
                  {[
                    "Only ACCEPTED versions can be active",
                    "CSF weights must total 100%",
                    "DRAFT versions can be edited/deleted",
                    "Create new versions from ACCEPTED ones",
                    "Define roles and responsibilities for project success",
                    "Mission & vision help align team objectives",
                  ].map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start text-xs text-[#4B5563]"
                    >
                      <div className="w-1 h-1 rounded-full mt-1.5 mr-2 bg-[#993300]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
