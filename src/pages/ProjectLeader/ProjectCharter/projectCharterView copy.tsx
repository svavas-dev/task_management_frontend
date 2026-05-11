// ConsolidatedProjectCharter.tsx
import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  GitBranch,
  Target,
  Calendar,
  UserCheck,
  Clock,
  DollarSign,
  FileText,
  Award,
  PenLine,
  Copy,
  Briefcase,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  CheckCircle,
  AlertCircle as AlertCircleIcon,
  ChevronDown,
  ChevronUp,
  Eye,
  History,
  Users,
  Shield,
  RotateCcw,
  TrendingUp,
  Eye as EyeIcon,
  Layers,
  AlertTriangle,
  Save,
  Flag,
  CheckSquare,
} from "lucide-react";
import {
  CharterVersion,
  UserRole,
  ProjectCharterState,
  RoleResponsibility,
  CriticalSuccessFactor,
  ProjectTimeline,
  getProjectTypeLabel,
  ProjectType,
  KRA,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { getProjectmeta } from "@/services/pis.service";

// ============================================================================
// NEW COLOR THEME
// ============================================================================

const colors = {
  // Primary brand colors
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",

  // Text colors
  textPrimary: "#111827",
  textSecondary: "#4B5563",
  textTertiary: "#6B7280",

  // Background colors
  surface: "#FFFFFF",
  background: "#F9FAFB",
  earthy: "#F5F0E9",

  // Border colors
  border: "#E5E7EB",
  borderLight: "#F3F4F6",
  divider: "#E5E7EB",

  // Semantic colors
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",

  // Additional
  highlight: "#F9FAFB",
  gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)",
};

interface ValidationData {
  validatedAt: string;
  smartScore: number;
  status?: "passed" | "failed" | "pending";
  feedback?: string[];
  validatedBy?: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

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

// ============================================================================
// STATUS BADGE COMPONENT
// ============================================================================

const StatusBadge: React.FC<{
  status: CharterVersion["status"];
  isActive?: boolean;
}> = ({ status, isActive }) => {
  const getStatusConfig = () => {
    switch (status) {
      case "ACCEPTED":
        return {
          color: colors.success,
          bg: `${colors.success}10`,
          icon: CheckCircle,
          label: "Accepted",
        };
      case "DRAFT":
        return {
          color: colors.textTertiary,
          bg: colors.highlight,
          icon: Edit2,
          label: "Draft",
        };
      case "NEEDS_REVISION":
        return {
          color: colors.warning,
          bg: `${colors.warning}10`,
          icon: RotateCcw,
          label: "Needs Revision",
        };
      case "REJECTED":
        return {
          color: colors.danger,
          bg: `${colors.danger}10`,
          icon: X,
          label: "Rejected",
        };
      case "SUBMITTED":
        return {
          color: colors.primaryLight,
          bg: `${colors.primaryLight}10`,
          icon: Check,
          label: "Submitted",
        };
      case "ARCHIVED":
        return {
          color: colors.textTertiary,
          bg: colors.highlight,
          icon: History,
          label: "Archived",
        };
      default:
        return {
          color: colors.textTertiary,
          bg: colors.highlight,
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

// ============================================================================
// TIMELINE SECTION COMPONENT
// ============================================================================

const TimelineSection: React.FC<{ timeline?: ProjectTimeline }> = ({
  timeline,
}) => {
  if (!timeline?.startDate && !timeline?.endDate) return null;

  const getDuration = () => {
    if (!timeline?.startDate || !timeline?.endDate) return null;
    const start = new Date(timeline.startDate).getTime();
    const end = new Date(timeline.endDate).getTime();
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days;
  };

  const duration = getDuration();

  return (
    <div
      className="rounded-lg"
      style={{
        backgroundColor: colors.highlight,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={16} style={{ color: colors.primary }} />
          <h3
            className="text-sm font-medium"
            style={{ color: colors.textPrimary }}
          >
            Project Timeline
          </h3>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p
                className="text-xs font-medium mb-1"
                style={{ color: colors.textTertiary }}
              >
                Start Date
              </p>
              <p
                className="text-sm font-medium"
                style={{ color: colors.textPrimary }}
              >
                {formatDate(timeline?.startDate)}
              </p>
            </div>
            <div>
              <p
                className="text-xs font-medium mb-1"
                style={{ color: colors.textTertiary }}
              >
                End Date
              </p>
              <p
                className="text-sm font-medium"
                style={{ color: colors.textPrimary }}
              >
                {formatDate(timeline?.endDate)}
              </p>
            </div>
          </div>
          {duration && (
            <div
              className="pt-3 border-t"
              style={{ borderColor: colors.divider }}
            >
              <div className="flex items-center gap-2">
                <Clock size={14} style={{ color: colors.primaryLight }} />
                <span
                  className="text-xs"
                  style={{ color: colors.textSecondary }}
                >
                  Duration:{" "}
                  <span
                    className="font-semibold"
                    style={{ color: colors.primary }}
                  >
                    {duration} days
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// CSF ITEM COMPONENT (Read-only)
// ============================================================================

const CSFItem: React.FC<{ csf: CriticalSuccessFactor; index: number }> = ({
  csf,
  index,
}) => {
  const isWeightHighlight = csf.weight >= 30;
  const isWeightLow = csf.weight <= 10;

  return (
    <div
      className="group relative rounded-lg border transition-all hover:shadow-sm"
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0"
            style={{
              backgroundColor: `${colors.primary}10`,
              color: colors.primary,
            }}
          >
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <h4
              className="text-base font-semibold mb-2"
              style={{ color: colors.textPrimary }}
            >
              {csf.csf}
            </h4>
            <div className="flex flex-wrap items-center gap-4 mb-3 text-xs">
              <div className="flex items-center gap-1.5">
                <TrendingUp size={12} style={{ color: colors.primary }} />
                <span style={{ color: colors.textTertiary }}>
                  Weight: <strong>{csf.weight}%</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={12} style={{ color: colors.primaryLight }} />
                <span style={{ color: colors.textTertiary }}>
                  {formatDate(csf.startDate)} — {formatDate(csf.deadline)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <DollarSign size={12} style={{ color: colors.success }} />
                <span style={{ color: colors.textTertiary }}>
                  {formatBudget(csf.budget)}
                </span>
              </div>
            </div>
            {csf.kras && csf.kras.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target size={14} style={{ color: colors.primaryLight }} />
                  <span
                    className="text-xs font-medium"
                    style={{ color: colors.textSecondary }}
                  >
                    Key Result Areas ({csf.kras.length})
                  </span>
                </div>
                <ul className="space-y-1.5 pl-2">
                  {csf.kras.map((kra) => (
                    <li key={kra.id} className="flex items-start gap-2">
                      <span
                        className="text-xs mt-0.5"
                        style={{ color: colors.primaryLight }}
                      >
                        •
                      </span>
                      <p
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        {kra.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="flex flex-col items-end min-w-[80px]">
            <div
              className="text-2xl font-semibold"
              style={{
                color: isWeightHighlight
                  ? colors.success
                  : isWeightLow
                    ? colors.textTertiary
                    : colors.primary,
              }}
            >
              {csf.weight}%
            </div>
            <div
              className="w-full h-1.5 mt-2 rounded-full overflow-hidden"
              style={{ backgroundColor: `${colors.primary}10` }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${csf.weight}%`,
                  backgroundColor: isWeightHighlight
                    ? colors.success
                    : colors.primary,
                }}
              />
            </div>
            <div
              className="text-[10px] mt-1.5"
              style={{ color: colors.textTertiary }}
            >
              of total weight
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// STAKEHOLDER CARD COMPONENT
// ============================================================================

const StakeholderCard: React.FC<{
  role: RoleResponsibility;
  index?: number;
}> = ({ role }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="rounded-lg transition-all duration-200 hover:shadow-sm"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                backgroundColor: `${colors.primary}10`,
                color: colors.primary,
              }}
            >
              <UserCheck size={18} />
            </div>
            <div className="flex-1">
              <p
                className="text-sm font-semibold"
                style={{ color: colors.textPrimary }}
              >
                {role.role}
              </p>
              <p
                className="text-xs mt-0.5"
                style={{ color: colors.textTertiary }}
              >
                {role.stakeholderName}
              </p>
            </div>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded hover:bg-gray-100 transition-colors"
          >
            {expanded ? (
              <ChevronUp size={16} style={{ color: colors.textTertiary }} />
            ) : (
              <ChevronDown size={16} style={{ color: colors.textTertiary }} />
            )}
          </button>
        </div>

        {!expanded && (
          <div
            className="mt-3 pt-2 border-t"
            style={{ borderColor: colors.divider }}
          >
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-1">
                <Target size={12} style={{ color: colors.primaryLight }} />
                <span style={{ color: colors.textSecondary }}>
                  {role.responsibilities.length} Responsibilities
                </span>
              </div>
              <div className="flex items-center gap-1">
                <UserCheck size={12} style={{ color: colors.primaryDark }} />
                <span style={{ color: colors.textSecondary }}>
                  {role.expectations.length} Expectations
                </span>
              </div>
            </div>
          </div>
        )}

        {expanded && (
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} style={{ color: colors.primaryLight }} />
                <p
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: colors.textSecondary }}
                >
                  Responsibilities
                </p>
              </div>
              <ul className="space-y-1.5 pl-2">
                {role.responsibilities.map((resp, idx) => (
                  <li
                    key={idx}
                    className="text-xs flex items-start gap-2"
                    style={{ color: colors.textSecondary }}
                  >
                    <span className="text-green-500 mt-0.5">•</span>
                    <span className="flex-1">{resp}</span>
                  </li>
                ))}
                {role.responsibilities.length === 0 && (
                  <li
                    className="text-xs italic"
                    style={{ color: colors.textTertiary }}
                  >
                    No responsibilities defined
                  </li>
                )}
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <UserCheck size={14} style={{ color: colors.primaryDark }} />
                <p
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: colors.textSecondary }}
                >
                  Expectations
                </p>
              </div>
              <ul className="space-y-1.5 pl-2">
                {role.expectations.map((exp, idx) => (
                  <li
                    key={idx}
                    className="text-xs flex items-start gap-2"
                    style={{ color: colors.textSecondary }}
                  >
                    <span className="text-blue-500 mt-0.5">→</span>
                    <span className="flex-1">{exp}</span>
                  </li>
                ))}
                {role.expectations.length === 0 && (
                  <li
                    className="text-xs italic"
                    style={{ color: colors.textTertiary }}
                  >
                    No expectations defined
                  </li>
                )}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// CHARTER CONTENT COMPONENT
// ============================================================================

const CharterContent: React.FC<{ charter: CharterVersion }> = ({ charter }) => {
  const totalWeight = charter.successFactors.reduce(
    (sum, csf) => sum + csf.weight,
    0,
  );
  const totalBudget = charter.successFactors.reduce(
    (sum, csf) => sum + csf.budget,
    0,
  );
  const rolesAndResponsibilities = charter.rolesAndResponsibilities || [];
  const risksArray = charter.risksAndChallenges
    ? charter.risksAndChallenges.split("\n").filter((r) => r.trim() !== "")
    : [];

  return (
    <div className="space-y-6">
      {/* Timeline Section */}
      {charter.timeline &&
        (charter.timeline.startDate || charter.timeline.endDate) && (
          <div
            className="bg-white rounded-lg border overflow-hidden"
            style={{ borderColor: colors.border }}
          >
            <div
              className="px-5 py-4 border-b"
              style={{
                borderColor: colors.divider,
                backgroundColor: colors.highlight,
              }}
            >
              <h3
                className="text-sm font-medium flex items-center gap-2"
                style={{ color: colors.textSecondary }}
              >
                <Calendar size={16} style={{ color: colors.primary }} />
                Project Timeline
              </h3>
            </div>
            <div className="p-5">
              <TimelineSection timeline={charter.timeline} />
              {charter.timeline.milestones &&
                charter.timeline.milestones.length > 0 && (
                  <div
                    className="mt-4 pt-4 border-t"
                    style={{ borderColor: colors.divider }}
                  >
                    <h4
                      className="text-xs font-medium mb-3"
                      style={{ color: colors.textSecondary }}
                    >
                      Key Milestones
                    </h4>
                    <div className="space-y-2">
                      {charter.timeline.milestones.map((milestone, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-lg"
                          style={{ backgroundColor: colors.highlight }}
                        >
                          <div className="flex items-center gap-2">
                            <Clock
                              size={12}
                              style={{
                                color:
                                  milestone.status === "COMPLETED"
                                    ? colors.success
                                    : colors.textTertiary,
                              }}
                            />
                            <span
                              className="text-sm"
                              style={{ color: colors.textPrimary }}
                            >
                              {milestone.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className="text-xs"
                              style={{ color: colors.textTertiary }}
                            >
                              {new Date(milestone.date).toLocaleDateString()}
                            </span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${milestone.status === "COMPLETED" ? "bg-green-100 text-green-700" : milestone.status === "DELAYED" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"}`}
                            >
                              {milestone.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </div>
        )}

      {/* Roles & Responsibilities Section */}
      <div
        className="bg-white rounded-lg border overflow-hidden"
        style={{ borderColor: colors.border }}
      >
        <div
          className="px-5 py-4 border-b"
          style={{
            borderColor: colors.divider,
            backgroundColor: colors.highlight,
          }}
        >
          <div className="flex items-center justify-between">
            <h3
              className="text-sm font-medium flex items-center gap-2"
              style={{ color: colors.textSecondary }}
            >
              <UserCheck size={16} style={{ color: colors.primaryLight }} />
              Roles & Responsibilities
            </h3>
            <span
              className="text-xs px-2 py-1 rounded-md"
              style={{
                backgroundColor: colors.border,
                color: colors.textTertiary,
              }}
            >
              {rolesAndResponsibilities.length} Role
              {rolesAndResponsibilities.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="p-5">
          {rolesAndResponsibilities.length > 0 ? (
            <div className="space-y-3">
              {rolesAndResponsibilities.map((role) => (
                <StakeholderCard key={role.id} role={role} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <UserCheck
                size={32}
                className="mx-auto mb-3"
                style={{ color: colors.textTertiary }}
              />
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                No roles defined yet
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: colors.textTertiary }}
              >
                Roles and responsibilities will appear here once defined
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Risks & Challenges */}
      {risksArray.length > 0 && (
        <div
          className="bg-white rounded-lg border overflow-hidden"
          style={{ borderColor: colors.border }}
        >
          <div
            className="px-5 py-4 border-b"
            style={{
              borderColor: colors.divider,
              backgroundColor: colors.highlight,
            }}
          >
            <div className="flex items-center justify-between">
              <h3
                className="text-sm font-medium flex items-center gap-2"
                style={{ color: colors.textSecondary }}
              >
                <AlertCircle size={16} style={{ color: colors.warning }} />
                Risks & Challenges
              </h3>
              <span
                className="text-xs px-2 py-1 rounded-md"
                style={{
                  backgroundColor: colors.border,
                  color: colors.textTertiary,
                }}
              >
                {risksArray.length}
              </span>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-2">
              {risksArray.map((risk, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 p-3 rounded-lg"
                  style={{ backgroundColor: colors.highlight }}
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1.5"
                    style={{ backgroundColor: colors.warning }}
                  />
                  <p
                    className="text-sm flex-1"
                    style={{ color: colors.textSecondary }}
                  >
                    {risk}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CSFs Section */}
      <div
        className="bg-white rounded-lg border overflow-hidden"
        style={{ borderColor: colors.border }}
      >
        <div
          className="px-5 py-4 border-b"
          style={{
            borderColor: colors.divider,
            backgroundColor: colors.highlight,
          }}
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h3
              className="text-sm font-medium flex items-center gap-2"
              style={{ color: colors.textSecondary }}
            >
              <GitBranch size={16} style={{ color: colors.primary }} />
              Critical Success Factors
            </h3>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span
                  className="text-xs block"
                  style={{ color: colors.textTertiary }}
                >
                  Total Weight
                </span>
                <span
                  className={`text-base font-semibold ${totalWeight === 100 ? "text-green-600" : "text-red-600"}`}
                >
                  {totalWeight}%
                </span>
              </div>
              <div className="text-right">
                <span
                  className="text-xs block"
                  style={{ color: colors.textTertiary }}
                >
                  Total Budget
                </span>
                <div className="flex items-center gap-1">
                  <DollarSign
                    size={12}
                    style={{ color: colors.textSecondary }}
                  />
                  <span
                    className="text-base font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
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
              <Target
                size={32}
                className="mx-auto mb-3"
                style={{ color: colors.textTertiary }}
              />
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                No critical success factors defined yet.
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: colors.textTertiary }}
              >
                CSFs help track project success metrics
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// CHARTER HEADER COMPONENT (Reduced - removed Mission/Vision duplicates)
// ============================================================================

const CharterHeader: React.FC<{
  charter: CharterVersion;
  userRole: UserRole;
  onEdit: () => void;
  onCreateNewVersion: () => void;
}> = ({ charter, userRole, onEdit, onCreateNewVersion }) => {
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";
  const projectName = charter.projectName || "Untitled Project";
  const projectType = charter.projectType || "PRODUCT";
  const industry = charter.industry || "Not specified";
  const aim = charter.aim || charter.projectAim || "";
  const problemIdentified = charter.problemIdentified || "";

  return (
    <div
      className="bg-white rounded-lg border overflow-hidden"
      style={{ borderColor: colors.border }}
    >
      <div
        className="relative px-6 py-8"
        style={{
          background: `linear-gradient(135deg, ${colors.highlight} 0%, ${colors.surface} 100%)`,
        }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5">
          <Award size={256} style={{ color: colors.primary }} />
        </div>
        <div className="relative">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-white shadow-sm">
                  <FileText size={24} style={{ color: colors.primary }} />
                </div>
                <div>
                  <h1
                    className="text-2xl font-light tracking-tight"
                    style={{ color: colors.textPrimary }}
                  >
                    Project Charter
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge
                      status={charter.status}
                      isActive={charter.isActive}
                    />
                    <span
                      className="text-xs"
                      style={{ color: colors.textTertiary }}
                    >
                      v{charter.versionNumber} • Updated{" "}
                      {new Date(charter.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {isLeader && (
              <div className="flex gap-2">
                {charter.status === "DRAFT" ||
                charter.status === "NEEDS_REVISION" ? (
                  <button
                    onClick={onEdit}
                    className="px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md"
                    style={{
                      background: colors.gradientPrimary,
                      color: "white",
                    }}
                  >
                    <PenLine size={16} />
                    Edit Charter
                  </button>
                ) : (
                  <button
                    onClick={onCreateNewVersion}
                    className="px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md"
                    style={{
                      backgroundColor: colors.primaryDark,
                      color: "white",
                    }}
                  >
                    <Copy size={16} />
                    New Version
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div
              className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border"
              style={{ borderColor: colors.border }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Briefcase size={14} style={{ color: colors.primary }} />
                <span
                  className="text-xs font-medium uppercase tracking-wide"
                  style={{ color: colors.textTertiary }}
                >
                  Project Name
                </span>
              </div>
              <p
                className="font-semibold"
                style={{ color: colors.textPrimary }}
              >
                {projectName}
              </p>
            </div>
            <div
              className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border"
              style={{ borderColor: colors.border }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Layers size={14} style={{ color: colors.primary }} />
                <span
                  className="text-xs font-medium uppercase tracking-wide"
                  style={{ color: colors.textTertiary }}
                >
                  Project Type
                </span>
              </div>
              <p
                className="font-semibold"
                style={{ color: colors.textPrimary }}
              >
                {getProjectTypeLabel(projectType)}
              </p>
            </div>
            <div
              className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border"
              style={{ borderColor: colors.border }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} style={{ color: colors.primary }} />
                <span
                  className="text-xs font-medium uppercase tracking-wide"
                  style={{ color: colors.textTertiary }}
                >
                  Industry
                </span>
              </div>
              <p
                className="font-semibold"
                style={{ color: colors.textPrimary }}
              >
                {industry}
              </p>
            </div>
          </div>

          {aim && (
            <div
              className="mb-6 p-5 rounded-lg bg-white/60 backdrop-blur-sm border"
              style={{ borderColor: colors.border }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Target size={16} style={{ color: colors.primaryLight }} />
                <span
                  className="text-sm font-medium uppercase tracking-wide"
                  style={{ color: colors.textSecondary }}
                >
                  Project Aim
                </span>
              </div>
              <p
                className="text-base font-light leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {aim}
              </p>
            </div>
          )}

          {problemIdentified && (
            <div
              className="p-5 rounded-lg border"
              style={{
                backgroundColor: `${colors.warning}10`,
                borderColor: `${colors.warning}30`,
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} style={{ color: colors.warning }} />
                <span
                  className="text-sm font-medium uppercase tracking-wide"
                  style={{ color: colors.warning }}
                >
                  Problem Identified
                </span>
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: colors.textSecondary }}
              >
                {problemIdentified}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// VALIDATION PANEL COMPONENT
// ============================================================================

const ValidationPanel: React.FC<{ validation: ValidationData | null }> = ({
  validation,
}) => {
  if (!validation) return null;

  const getValidationConfig = () => {
    const status = validation.status || "passed";
    switch (status) {
      case "passed":
        return {
          icon: CheckCircle,
          color: colors.success,
          bg: `${colors.success}10`,
          title: "Validation Passed",
          scoreColor: colors.success,
        };
      case "failed":
        return {
          icon: X,
          color: colors.danger,
          bg: `${colors.danger}10`,
          title: "Validation Failed",
          scoreColor: colors.danger,
        };
      default:
        return {
          icon: AlertCircleIcon,
          color: colors.warning,
          bg: `${colors.warning}10`,
          title: "Pending Validation",
          scoreColor: colors.warning,
        };
    }
  };

  const config = getValidationConfig();
  const Icon = config.icon;

  return (
    <div
      className="rounded-lg"
      style={{
        backgroundColor: config.bg,
        border: `1px solid ${config.color}30`,
      }}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div
            className="p-1.5 rounded-lg flex-shrink-0"
            style={{ backgroundColor: `${config.color}20` }}
          >
            <Icon size={18} style={{ color: config.color }} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3
                  className="text-sm font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  {config.title}
                </h3>
                <p
                  className="text-xs mt-0.5"
                  style={{ color: colors.textTertiary }}
                >
                  Validated on{" "}
                  {new Date(validation.validatedAt).toLocaleDateString()}
                  {validation.validatedBy && ` by ${validation.validatedBy}`}
                </p>
              </div>
              <div className="text-right">
                <p
                  className="text-xs font-medium mb-0.5"
                  style={{ color: colors.textTertiary }}
                >
                  SMART Score
                </p>
                <p
                  className="text-2xl font-bold"
                  style={{ color: config.scoreColor }}
                >
                  {validation.smartScore}
                </p>
                <p className="text-xs" style={{ color: colors.textTertiary }}>
                  /100
                </p>
              </div>
            </div>
            {validation.feedback && validation.feedback.length > 0 && (
              <div
                className="mt-3 pt-3 border-t"
                style={{ borderColor: colors.divider }}
              >
                <p
                  className="text-xs font-medium mb-2"
                  style={{ color: colors.textSecondary }}
                >
                  Feedback:
                </p>
                <ul className="space-y-1">
                  {validation.feedback.map((item, idx) => (
                    <li
                      key={idx}
                      className="text-xs flex items-start gap-1.5"
                      style={{ color: colors.textSecondary }}
                    >
                      <span className="mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// VERSION LIST COMPONENT
// ============================================================================

const VersionList: React.FC<{
  versions: CharterVersion[];
  activeVersionId: string | null;
  userRole: UserRole;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}> = ({
  versions,
  activeVersionId,
  userRole,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
}) => {
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";
  const sortedVersions = [...versions].sort(
    (a, b) => b.versionNumber - a.versionNumber,
  );

  return (
    <div className="space-y-3">
      {sortedVersions.map((version) => {
        const isActive = version.id === activeVersionId;
        return (
          <div
            key={version.id}
            className="group relative p-4 rounded-lg border transition-all hover:shadow-sm"
            style={{
              backgroundColor: colors.surface,
              borderColor: isActive ? colors.primary : colors.border,
              boxShadow: isActive ? `0 0 0 1px ${colors.primary}` : "none",
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="text-sm font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  Version {version.versionNumber}
                </span>
                <StatusBadge status={version.status} isActive={isActive} />
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={12} style={{ color: colors.textTertiary }} />
                <span
                  className="text-xs"
                  style={{ color: colors.textTertiary }}
                >
                  {new Date(version.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <p
              className="text-sm line-clamp-2 mb-3"
              style={{ color: colors.textSecondary }}
            >
              {version.projectAim || version.aim || "No description provided"}
            </p>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4 text-xs">
                <span
                  className="flex items-center gap-1.5"
                  style={{ color: colors.textTertiary }}
                >
                  <GitBranch size={12} style={{ color: colors.primary }} />
                  <span>{version.successFactors.length} CSFs</span>
                </span>
                <span
                  className="flex items-center gap-1.5"
                  style={{ color: colors.textTertiary }}
                >
                  <Users size={12} style={{ color: colors.primaryDark }} />
                  <span>{version.rolesAndResponsibilities.length} Roles</span>
                </span>
              </div>
              {version.versionDate && (
                <span
                  className="text-xs"
                  style={{ color: colors.textTertiary }}
                >
                  Updated: {new Date(version.versionDate).toLocaleDateString()}
                </span>
              )}
            </div>
            <div
              className="flex items-center justify-end gap-1 pt-3 border-t opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ borderColor: colors.divider }}
            >
              <button
                onClick={() => onViewVersion(version.id)}
                className="p-1.5 rounded-md transition-all hover:scale-105"
                style={{
                  backgroundColor: colors.highlight,
                  color: colors.textSecondary,
                }}
                title="View Version"
              >
                <Eye size={14} />
              </button>
              {isLeader && (
                <>
                  {version.status === "DRAFT" && (
                    <>
                      <button
                        onClick={() => onAcceptVersion(version.id)}
                        className="p-1.5 rounded-md transition-all hover:scale-105"
                        style={{
                          backgroundColor: `${colors.success}15`,
                          color: colors.success,
                        }}
                        title="Accept Version"
                      >
                        <CheckCircle size={14} />
                      </button>
                      <button
                        onClick={() => onEditVersion(version.id)}
                        className="p-1.5 rounded-md transition-all hover:scale-105"
                        style={{
                          backgroundColor: `${colors.primary}15`,
                          color: colors.primary,
                        }}
                        title="Edit Version"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => onDeleteVersion(version.id)}
                        className="p-1.5 rounded-md transition-all hover:scale-105"
                        style={{
                          backgroundColor: `${colors.danger}15`,
                          color: colors.danger,
                        }}
                        title="Delete Version"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                  {version.status === "ACCEPTED" && !isActive && (
                    <button
                      onClick={() => onMakeActive(version.id)}
                      className="p-1.5 rounded-md transition-all hover:scale-105"
                      style={{
                        backgroundColor: `${colors.success}15`,
                        color: colors.success,
                      }}
                      title="Make Active"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
      {versions.length === 0 && (
        <div
          className="text-center py-8 rounded-lg border"
          style={{
            borderColor: colors.border,
            backgroundColor: colors.highlight,
          }}
        >
          <GitBranch
            size={32}
            className="mx-auto mb-3"
            style={{ color: colors.textTertiary }}
          />
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            No versions created yet
          </p>
          <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
            Create your first charter version to get started
          </p>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// CSF TABLE COMPONENT (Editor)
// ============================================================================

const CSFTable: React.FC<{
  successFactors: CriticalSuccessFactor[];
  readOnly?: boolean;
  onUpdate?: (csfs: CriticalSuccessFactor[]) => void;
}> = ({ successFactors, readOnly = false, onUpdate }) => {
  const [csfs, setCsfs] = useState<CriticalSuccessFactor[]>(successFactors);

  useEffect(() => {
    if (onUpdate) {
      onUpdate(csfs);
    }
  }, [csfs, onUpdate]);

  const addCSF = () => {
    const newCSF: CriticalSuccessFactor = {
      id: `csf-${Date.now()}-${Math.random()}`,
      csf: "",
      kras: [],
      weight: 0,
      startDate: "",
      deadline: "",
      budget: 0,
    };
    setCsfs([...csfs, newCSF]);
  };

  const updateCSF = (index: number, field: string, value: any) => {
    const updated = [...csfs];
    updated[index] = { ...updated[index], [field]: value };
    setCsfs(updated);
  };

  const addKRA = (csfIndex: number) => {
    const updated = [...csfs];
    const newKRA: KRA = {
      id: `kra-${Date.now()}-${Math.random()}`,
      description: "",
    };
    updated[csfIndex].kras.push(newKRA);
    setCsfs(updated);
  };

  const updateKRA = (csfIndex: number, kraIndex: number, value: string) => {
    const updated = [...csfs];
    updated[csfIndex].kras[kraIndex].description = value;
    setCsfs(updated);
  };

  const removeKRA = (csfIndex: number, kraIndex: number) => {
    const updated = [...csfs];
    updated[csfIndex].kras.splice(kraIndex, 1);
    setCsfs(updated);
  };

  const removeCSF = (index: number) => {
    const updated = csfs.filter((_, i) => i !== index);
    setCsfs(updated);
  };

  const totalWeight = csfs.reduce((sum, csf) => sum + csf.weight, 0);

  return (
    <div className="space-y-4">
      {csfs.map((csf, idx) => (
        <div
          key={csf.id}
          className="rounded-lg border p-4"
          style={{
            borderColor: colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <input
                type="text"
                value={csf.csf}
                onChange={(e) => updateCSF(idx, "csf", e.target.value)}
                disabled={readOnly}
                className="w-full text-base font-semibold p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: colors.border,
                  backgroundColor: readOnly ? colors.highlight : colors.surface,
                  color: colors.textPrimary,
                }}
                placeholder="Enter Critical Success Factor..."
              />
            </div>
            {!readOnly && (
              <button
                onClick={() => removeCSF(idx)}
                className="ml-2 p-2 rounded-md transition-colors"
                style={{ color: colors.danger }}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label
                className="block text-xs mb-1"
                style={{ color: colors.textTertiary }}
              >
                Weight (%)
              </label>
              <input
                type="number"
                value={csf.weight}
                onChange={(e) =>
                  updateCSF(idx, "weight", parseInt(e.target.value) || 0)
                }
                disabled={readOnly}
                className="w-full text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: colors.border,
                  backgroundColor: readOnly ? colors.highlight : colors.surface,
                  color: colors.textPrimary,
                }}
                min="0"
                max="100"
              />
            </div>
            <div>
              <label
                className="block text-xs mb-1"
                style={{ color: colors.textTertiary }}
              >
                Start Date
              </label>
              <input
                type="date"
                value={csf.startDate}
                onChange={(e) => updateCSF(idx, "startDate", e.target.value)}
                disabled={readOnly}
                className="w-full text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: colors.border,
                  backgroundColor: readOnly ? colors.highlight : colors.surface,
                  color: colors.textPrimary,
                }}
              />
            </div>
            <div>
              <label
                className="block text-xs mb-1"
                style={{ color: colors.textTertiary }}
              >
                Deadline
              </label>
              <input
                type="date"
                value={csf.deadline}
                onChange={(e) => updateCSF(idx, "deadline", e.target.value)}
                disabled={readOnly}
                className="w-full text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: colors.border,
                  backgroundColor: readOnly ? colors.highlight : colors.surface,
                  color: colors.textPrimary,
                }}
              />
            </div>
            <div>
              <label
                className="block text-xs mb-1"
                style={{ color: colors.textTertiary }}
              >
                Budget
              </label>
              <input
                type="number"
                value={csf.budget}
                onChange={(e) =>
                  updateCSF(idx, "budget", parseInt(e.target.value) || 0)
                }
                disabled={readOnly}
                className="w-full text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                style={{
                  borderColor: colors.border,
                  backgroundColor: readOnly ? colors.highlight : colors.surface,
                  color: colors.textPrimary,
                }}
                placeholder="Amount in INR"
              />
            </div>
          </div>

          <div>
            <label
              className="block text-xs mb-2"
              style={{ color: colors.textTertiary }}
            >
              Key Result Areas (KRAs)
            </label>
            <div className="space-y-2">
              {csf.kras.map((kra, kidx) => (
                <div key={kra.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={kra.description}
                    onChange={(e) => updateKRA(idx, kidx, e.target.value)}
                    disabled={readOnly}
                    className="flex-1 text-sm p-2 rounded-md border focus:outline-none focus:ring-2"
                    style={{
                      borderColor: colors.border,
                      backgroundColor: readOnly
                        ? colors.highlight
                        : colors.surface,
                      color: colors.textPrimary,
                    }}
                    placeholder={`KRA ${kidx + 1}`}
                  />
                  {!readOnly && csf.kras.length > 0 && (
                    <button
                      onClick={() => removeKRA(idx, kidx)}
                      className="p-2 rounded-md transition-colors"
                      style={{ color: colors.danger }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              {!readOnly && (
                <button
                  onClick={() => addKRA(idx)}
                  className="text-sm flex items-center gap-1 mt-2"
                  style={{ color: colors.primary }}
                >
                  <Plus size={14} /> Add KRA
                </button>
              )}
            </div>
          </div>
        </div>
      ))}

      {!readOnly && (
        <button
          onClick={addCSF}
          className="w-full p-3 rounded-lg border-2 border-dashed transition-all hover:shadow-sm flex items-center justify-center gap-2"
          style={{ borderColor: colors.border, color: colors.primary }}
        >
          <Plus size={16} />
          Add Critical Success Factor
        </button>
      )}

      {csfs.length > 0 && (
        <div
          className="flex justify-end pt-4 border-t"
          style={{ borderColor: colors.divider }}
        >
          <div className="text-right">
            <p className="text-xs" style={{ color: colors.textTertiary }}>
              Total Weight:{" "}
              <span
                className={`font-semibold ${
                  totalWeight === 100
                    ? "text-green-600"
                    : totalWeight > 100
                      ? "text-red-600"
                      : "text-yellow-600"
                }`}
              >
                {totalWeight}%
              </span>
            </p>
            {totalWeight !== 100 && !readOnly && (
              <p className="text-xs mt-1" style={{ color: colors.warning }}>
                {totalWeight < 100
                  ? `Need ${100 - totalWeight}% more to reach 100%`
                  : `Reduce by ${totalWeight - 100}% to reach 100%`}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// CHARTER EDITOR COMPONENT
// ============================================================================

interface CharterEditorProps {
  initialData?: CharterVersion;
  userRole: UserRole;
  isCreatingNewVersion?: boolean;
  projectId?: string;
  onSubmit: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
}

export const CharterEditor: React.FC<CharterEditorProps> = ({
  initialData,
  userRole,
  isCreatingNewVersion = false,
  projectId,
  onSubmit,
  onCancel,
}) => {
  const [fetchedProjectName, setFetchedProjectName] = useState("");
  const [fetchedIndustry, setFetchedIndustry] = useState("");
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);
  const [activeSection, setActiveSection] = useState("basic");

  const [formData, setFormData] = useState<{
    projectName: string;
    projectType: ProjectType;
    industry: string;
    aim: string;
    mission: string;
    vision: string;
    problemIdentified: string;
    timeline: {
      startDate: string;
      endDate: string;
      milestones: any[];
    };
    rolesAndResponsibilities: RoleResponsibility[];
    risksAndAssumptions: string;
    successFactors: CriticalSuccessFactor[];
  }>({
    projectName: initialData?.projectName || "",
    projectType: initialData?.projectType || "PRODUCT",
    industry: initialData?.industry || "",
    aim: initialData?.aim || initialData?.projectAim || "",
    mission: initialData?.mission || "",
    vision: initialData?.vision || "",
    problemIdentified: initialData?.problemIdentified || "",
    timeline: {
      startDate:
        initialData?.projectstart || initialData?.timeline?.startDate || "",
      endDate: initialData?.projectend || initialData?.timeline?.endDate || "",
      milestones: initialData?.timeline?.milestones || [],
    },
    rolesAndResponsibilities: initialData?.rolesAndResponsibilities || [],
    risksAndAssumptions:
      initialData?.risksAndAssumptions || initialData?.risksAndChallenges || "",
    successFactors: (() => {
      try {
        if (
          initialData?.successFactors &&
          Array.isArray(initialData.successFactors) &&
          initialData.successFactors.length > 0
        ) {
          return initialData.successFactors;
        }
        if (
          initialData?.csfs &&
          Array.isArray(initialData.csfs) &&
          initialData.csfs.length > 0
        ) {
          return initialData.csfs.map((csf: any) => ({
            id: csf.id || `csf-${Date.now()}-${Math.random()}`,
            csf: csf.objective || "",
            kras: csf.targetOutcome
              ? csf.targetOutcome.split(",").map((kd: string, idx: number) => ({
                  id: `kra-${Date.now()}-${idx}`,
                  description: kd.trim(),
                }))
              : [],
            weight: csf.weight || 0,
            startDate: csf.startDate || "",
            deadline: csf.endDate || "",
            budget: csf.projectedBudget || 0,
          }));
        }
        return [];
      } catch (error) {
        console.error("Error parsing successFactors:", error);
        return [];
      }
    })(),
  });

  const [risks, setRisks] = useState<string[]>(() => {
    const risksStr = formData.risksAndAssumptions;
    if (risksStr && typeof risksStr === "string") {
      const filtered = risksStr
        .split("\n")
        .filter((r: string) => r.trim() !== "");
      return filtered.length > 0 ? filtered : [""];
    }
    return [""];
  });

  const [newRole, setNewRole] = useState({
    role: "",
    responsibilities: [""],
    expectations: [""],
  });

  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  useEffect(() => {
    const fetchProjectMeta = async () => {
      if (!projectId) return;

      setIsLoadingMeta(true);
      try {
        const metaData = await getProjectmeta(projectId);
        if (metaData) {
          const projectNameValue = metaData.projectTitle || metaData.name || "";
          const industryValue = metaData.industry || metaData.sector || "";

          setFetchedProjectName(projectNameValue);
          setFetchedIndustry(industryValue);

          setFormData((prev) => ({
            ...prev,
            projectName: prev.projectName || projectNameValue,
            industry: prev.industry || industryValue,
          }));
        }
      } catch (error) {
        console.error("Failed to fetch project metadata:", error);
      } finally {
        setIsLoadingMeta(false);
      }
    };

    fetchProjectMeta();
  }, [projectId]);

  const formatDateForBackend = (dateString: string): string | null => {
    if (!dateString || dateString.trim() === "") {
      return null;
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date.toISOString().split("T")[0];
  };

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const handleAddRisk = () => setRisks([...risks, ""]);
  const handleUpdateRisk = (index: number, value: string) => {
    const newRisks = [...risks];
    newRisks[index] = value;
    setRisks(newRisks);
  };
  const handleRemoveRisk = (index: number) =>
    setRisks(risks.filter((_, i) => i !== index));

  const handleAddResponsibility = () =>
    setNewRole((prev) => ({
      ...prev,
      responsibilities: [...prev.responsibilities, ""],
    }));
  const handleUpdateResponsibility = (index: number, value: string) => {
    const newResponsibilities = [...newRole.responsibilities];
    newResponsibilities[index] = value;
    setNewRole((prev) => ({ ...prev, responsibilities: newResponsibilities }));
  };
  const handleRemoveResponsibility = (index: number) =>
    setNewRole((prev) => ({
      ...prev,
      responsibilities: prev.responsibilities.filter((_, i) => i !== index),
    }));

  const handleAddExpectation = () =>
    setNewRole((prev) => ({
      ...prev,
      expectations: [...prev.expectations, ""],
    }));
  const handleUpdateExpectation = (index: number, value: string) => {
    const newExpectations = [...newRole.expectations];
    newExpectations[index] = value;
    setNewRole((prev) => ({ ...prev, expectations: newExpectations }));
  };
  const handleRemoveExpectation = (index: number) =>
    setNewRole((prev) => ({
      ...prev,
      expectations: prev.expectations.filter((_, i) => i !== index),
    }));

  const handleAddRole = () => {
    if (!newRole.role) return;
    const generateId = () =>
      `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newRoleData: RoleResponsibility = {
      id: generateId(),
      role: newRole.role,
      stakeholderId: "",
      stakeholderName: "",
      responsibilities: newRole.responsibilities.filter((r) => r.trim() !== ""),
      expectations: newRole.expectations.filter((e) => e.trim() !== ""),
    };
    setFormData((prev) => ({
      ...prev,
      rolesAndResponsibilities: [...prev.rolesAndResponsibilities, newRoleData],
    }));
    setNewRole({ role: "", responsibilities: [""], expectations: [""] });
  };

  const handleRemoveRole = (id: string) =>
    setFormData((prev) => ({
      ...prev,
      rolesAndResponsibilities: prev.rolesAndResponsibilities.filter(
        (r) => r.id !== id,
      ),
    }));

  const handleUpdateCSFs = (csfs: CriticalSuccessFactor[]) =>
    setFormData((prev) => ({ ...prev, successFactors: csfs }));

  const handleSubmit = () => {
    const cleanedRisks = risks.filter((risk) => risk.trim() !== "");
    const risksText = cleanedRisks.join("\n");

    const transformedData: Partial<CharterVersion> = {
      projectName: fetchedProjectName || formData.projectName,
      projectType: formData.projectType,
      industry: fetchedIndustry || formData.industry,
      projectAim: formData.aim,
      mission: formData.mission,
      vision: formData.vision,
      problemIdentified: formData.problemIdentified,
      projectstart: formatDateForBackend(formData.timeline.startDate),
      projectend: formatDateForBackend(formData.timeline.endDate),
      rolesAndResponsibilities: formData.rolesAndResponsibilities,
      risksAndAssumptions: risksText || null,
      successFactors: formData.successFactors,
      approvalDate: new Date().toISOString(),
      stakeholders: [],
    };

    onSubmit(transformedData);
  };

  const isFormValid = formData.aim.trim() !== "";
  const displayProjectName =
    fetchedProjectName ||
    formData.projectName ||
    initialData?.projectName ||
    "";
  const displayIndustry =
    fetchedIndustry || formData.industry || initialData?.industry || "";

  const sections = [
    { id: "basic", label: "Basic Info", icon: FileText },
    { id: "timeline", label: "Timeline", icon: Calendar },
    { id: "roles", label: "Roles", icon: Users },
    { id: "risks", label: "Risks", icon: AlertTriangle },
    { id: "csfs", label: "CSFs & KRAs", icon: TrendingUp },
  ];

  if (!isLeader) {
    return (
      <div className="w-full bg-[#F9FAFB]">
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-[#993300] bg-opacity-10">
            <Shield size={40} className="text-[#993300]" />
          </div>
          <h3 className="text-xl font-semibold mb-3 text-[#111827]">
            Access Denied
          </h3>
          <p className="text-sm mb-6 text-[#4B5563]">
            Only project leaders can edit charters.
          </p>
          <button
            onClick={onCancel}
            className="px-6 py-2.5 rounded-md text-sm font-medium transition-all border border-[#E5E7EB] text-[#4B5563] hover:bg-gray-50"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F9FAFB]">
      {/* Header */}
      <div
        className="sticky top-0 z-10 border-b bg-white"
        style={{ borderColor: colors.border }}
      >
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onCancel}
                className="p-2 rounded-md transition-all text-[#6B7280] hover:bg-gray-100"
              >
                <X size={20} />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-[#111827]">
                  {isCreatingNewVersion
                    ? "Create New Version"
                    : initialData
                      ? "Edit Charter"
                      : "Create Charter"}
                </h1>
                <p className="text-xs mt-0.5 text-[#6B7280]">
                  Fill out the form below to define your project charter
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F9FAFB]">
                {isFormValid ? (
                  <CheckCircle size={14} className="text-[#10B981]" />
                ) : (
                  <AlertCircle size={14} className="text-[#EF4444]" />
                )}
                <span className="text-xs text-[#4B5563]">
                  {isFormValid ? "Ready to save" : "Project aim required"}
                </span>
              </div>
              <button
                onClick={handleSubmit}
                disabled={!isFormValid}
                className={`px-5 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${
                  isFormValid
                    ? "hover:shadow-md"
                    : "opacity-50 cursor-not-allowed"
                }`}
                style={{
                  background: colors.gradientPrimary,
                  color: "white",
                }}
              >
                <Save size={16} />
                {isCreatingNewVersion ? "Create Version" : "Save Charter"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 shrink-0 -ml-2">
            <div className="sticky top-24 space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => handleSectionClick(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all ${
                      activeSection === section.id
                        ? "shadow-sm"
                        : "hover:bg-opacity-50"
                    }`}
                    style={{
                      backgroundColor:
                        activeSection === section.id
                          ? colors.highlight
                          : "transparent",
                      color:
                        activeSection === section.id
                          ? colors.primary
                          : colors.textSecondary,
                      borderLeft:
                        activeSection === section.id
                          ? `2px solid ${colors.primary}`
                          : "2px solid transparent",
                    }}
                  >
                    <Icon size={18} />
                    {section.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Form Content */}
          <div className="flex-1 space-y-8">
            {/* Basic Information Section */}
            <div id="basic" className="scroll-mt-24">
              <div
                className="rounded-lg border overflow-hidden bg-white"
                style={{ borderColor: colors.border }}
              >
                <div
                  className="px-6 py-5 border-b"
                  style={{
                    borderColor: colors.divider,
                    backgroundColor: colors.highlight,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="p-2 rounded-md"
                      style={{ backgroundColor: `${colors.primary}10` }}
                    >
                      <Briefcase size={20} style={{ color: colors.primary }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[#111827]">
                        Basic Information
                      </h2>
                      <p className="text-xs mt-0.5 text-[#6B7280]">
                        Core project details and objectives
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide text-[#6B7280]">
                        Project Name
                      </label>
                      <div
                        className="w-full text-sm p-3 rounded-md border cursor-not-allowed bg-[#F9FAFB]"
                        style={{ borderColor: colors.border }}
                      >
                        {isLoadingMeta ? (
                          <span className="text-[#6B7280]">Loading...</span>
                        ) : (
                          <span className="text-[#111827]">
                            {displayProjectName || "Not set"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide text-[#6B7280]">
                        Project Type
                      </label>
                      <select
                        value={formData.projectType}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            projectType: e.target.value as ProjectType,
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 transition-all bg-white"
                        style={{
                          borderColor: colors.border,
                          color: colors.textPrimary,
                        }}
                      >
                        <option value="PRODUCT">Product Development</option>
                        <option value="SERVICE">Service Delivery</option>
                        <option value="RESEARCH_INNOVATION">
                          Research & Innovation
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide text-[#6B7280]">
                        Industry
                      </label>
                      <div
                        className="w-full text-sm p-3 rounded-md border cursor-not-allowed bg-[#F9FAFB]"
                        style={{ borderColor: colors.border }}
                      >
                        {isLoadingMeta ? (
                          <span className="text-[#6B7280]">Loading...</span>
                        ) : (
                          <span className="text-[#111827]">
                            {displayIndustry || "Not set"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-2 uppercase tracking-wide text-[#6B7280]">
                      Project Aim <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      value={formData.aim}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          aim: e.target.value,
                        }))
                      }
                      className="w-full text-base p-4 rounded-md border focus:outline-none focus:ring-2 transition-all bg-white"
                      style={{
                        borderColor: colors.border,
                        color: colors.textPrimary,
                        minHeight: "120px",
                      }}
                      placeholder="Describe the project's main purpose and objectives..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide items-center gap-2 text-[#6B7280]">
                        <Flag size={12} /> Mission
                      </label>
                      <textarea
                        value={formData.mission}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            mission: e.target.value,
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white"
                        style={{
                          borderColor: colors.border,
                          color: colors.textPrimary,
                          minHeight: "100px",
                        }}
                        placeholder="What is the team's mission?"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-2 uppercase tracking-wide flex items-center gap-2 text-[#6B7280]">
                        <EyeIcon size={12} /> Vision
                      </label>
                      <textarea
                        value={formData.vision}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            vision: e.target.value,
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white"
                        style={{
                          borderColor: colors.border,
                          color: colors.textPrimary,
                          minHeight: "100px",
                        }}
                        placeholder="What is the long-term vision?"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-2 uppercase tracking-wide text-[#6B7280]">
                      Problem Identified
                    </label>
                    <textarea
                      value={formData.problemIdentified}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          problemIdentified: e.target.value,
                        }))
                      }
                      className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white"
                      style={{
                        borderColor: colors.border,
                        color: colors.textPrimary,
                        minHeight: "100px",
                      }}
                      placeholder="What problem does this project solve?"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline Section */}
            <div id="timeline" className="scroll-mt-24">
              <div
                className="rounded-lg border overflow-hidden bg-white"
                style={{ borderColor: colors.border }}
              >
                <div
                  className="px-6 py-5 border-b"
                  style={{
                    borderColor: colors.divider,
                    backgroundColor: colors.highlight,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="p-2 rounded-md"
                      style={{ backgroundColor: `${colors.primary}10` }}
                    >
                      <Clock size={20} style={{ color: colors.primary }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[#111827]">
                        Project Timeline
                      </h2>
                      <p className="text-xs mt-0.5 text-[#6B7280]">
                        Key dates and milestones
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide text-[#6B7280]">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={formData.timeline.startDate}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            timeline: {
                              ...prev.timeline,
                              startDate: e.target.value,
                            },
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white"
                        style={{
                          borderColor: colors.border,
                          color: colors.textPrimary,
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide text-[#6B7280]">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={formData.timeline.endDate}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            timeline: {
                              ...prev.timeline,
                              endDate: e.target.value,
                            },
                          }))
                        }
                        className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white"
                        style={{
                          borderColor: colors.border,
                          color: colors.textPrimary,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Roles & Responsibilities Section */}
            <div id="roles" className="scroll-mt-24">
              <div
                className="rounded-lg border overflow-hidden bg-white"
                style={{ borderColor: colors.border }}
              >
                <div
                  className="px-6 py-5 border-b"
                  style={{
                    borderColor: colors.divider,
                    backgroundColor: colors.highlight,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="p-2 rounded-md"
                        style={{ backgroundColor: `${colors.primaryLight}10` }}
                      >
                        <Users
                          size={20}
                          style={{ color: colors.primaryLight }}
                        />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-[#111827]">
                          Roles & Responsibilities
                        </h2>
                        <p className="text-xs mt-0.5 text-[#6B7280]">
                          Define team roles and expectations
                        </p>
                      </div>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-[#E5E7EB] text-[#6B7280]">
                      {formData.rolesAndResponsibilities.length} Role
                      {formData.rolesAndResponsibilities.length !== 1
                        ? "s"
                        : ""}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  {/* Existing Roles */}
                  {formData.rolesAndResponsibilities.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 mb-8">
                      {formData.rolesAndResponsibilities.map((role) => (
                        <div
                          key={role.id}
                          className="p-5 rounded-lg transition-all hover:shadow-sm bg-[#F9FAFB] border border-[#E5E7EB]"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-8 h-8 rounded-md flex items-center justify-center"
                                style={{
                                  backgroundColor: `${colors.primary}15`,
                                }}
                              >
                                <UserCheck
                                  size={14}
                                  style={{ color: colors.primary }}
                                />
                              </div>
                              <h3 className="text-base font-semibold text-[#111827]">
                                {role.role}
                              </h3>
                            </div>
                            <button
                              onClick={() => handleRemoveRole(role.id)}
                              className="p-1.5 rounded-md transition-colors text-[#EF4444] hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {role.responsibilities &&
                              role.responsibilities.length > 0 && (
                                <div>
                                  <p className="text-xs font-semibold mb-3 flex items-center gap-2 text-[#4B5563]">
                                    <CheckSquare
                                      size={12}
                                      className="text-[#10B981]"
                                    />{" "}
                                    Responsibilities
                                  </p>
                                  <ul className="space-y-2">
                                    {role.responsibilities.map((resp, idx) => (
                                      <li
                                        key={idx}
                                        className="text-sm flex items-start gap-2 text-[#6B7280]"
                                      >
                                        <span className="text-[#10B981]">
                                          •
                                        </span>
                                        <span>{resp}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                            {role.expectations &&
                              role.expectations.length > 0 && (
                                <div>
                                  <p className="text-xs font-semibold mb-3 flex items-center gap-2 text-[#4B5563]">
                                    <Target
                                      size={12}
                                      className="text-[#CC4400]"
                                    />{" "}
                                    Expectations
                                  </p>
                                  <ul className="space-y-2">
                                    {role.expectations.map((exp, idx) => (
                                      <li
                                        key={idx}
                                        className="text-sm flex items-start gap-2 text-[#6B7280]"
                                      >
                                        <span className="text-[#CC4400]">
                                          →
                                        </span>
                                        <span>{exp}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add New Role Form */}
                  <div
                    className="rounded-lg p-5 bg-[#F9FAFB] border border-dashed"
                    style={{ borderColor: colors.border }}
                  >
                    <p className="text-sm font-semibold mb-5 flex items-center gap-2 text-[#4B5563]">
                      <Plus size={14} style={{ color: colors.primary }} />
                      Add New Role
                    </p>
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-medium mb-2 text-[#6B7280]">
                          Role Name *
                        </label>
                        <input
                          type="text"
                          value={newRole.role}
                          onChange={(e) =>
                            setNewRole((prev) => ({
                              ...prev,
                              role: e.target.value,
                            }))
                          }
                          className="w-full text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white"
                          style={{
                            borderColor: colors.border,
                            color: colors.textPrimary,
                          }}
                          placeholder="e.g., Project Manager, Technical Lead, QA Coordinator"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-2 text-[#6B7280]">
                          Responsibilities
                        </label>
                        {newRole.responsibilities.map((resp, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 mb-2"
                          >
                            <input
                              type="text"
                              value={resp}
                              onChange={(e) =>
                                handleUpdateResponsibility(idx, e.target.value)
                              }
                              className="flex-1 text-sm p-2.5 rounded-md border focus:outline-none focus:ring-2 bg-white"
                              style={{
                                borderColor: colors.border,
                                color: colors.textPrimary,
                              }}
                              placeholder={`Responsibility ${idx + 1}`}
                            />
                            {newRole.responsibilities.length > 1 && (
                              <button
                                onClick={() => handleRemoveResponsibility(idx)}
                                className="p-2 rounded-md transition-colors text-[#EF4444] hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          onClick={handleAddResponsibility}
                          className="text-xs flex items-center gap-1 mt-2 transition-colors hover:opacity-80"
                          style={{ color: colors.primary }}
                        >
                          <Plus size={12} /> Add Responsibility
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-2 text-[#6B7280]">
                          Expectations
                        </label>
                        {newRole.expectations.map((exp, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 mb-2"
                          >
                            <input
                              type="text"
                              value={exp}
                              onChange={(e) =>
                                handleUpdateExpectation(idx, e.target.value)
                              }
                              className="flex-1 text-sm p-2.5 rounded-md border focus:outline-none focus:ring-2 bg-white"
                              style={{
                                borderColor: colors.border,
                                color: colors.textPrimary,
                              }}
                              placeholder={`Expectation ${idx + 1}`}
                            />
                            {newRole.expectations.length > 1 && (
                              <button
                                onClick={() => handleRemoveExpectation(idx)}
                                className="p-2 rounded-md transition-colors text-[#EF4444] hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          onClick={handleAddExpectation}
                          className="text-xs flex items-center gap-1 mt-2 transition-colors hover:opacity-80"
                          style={{ color: colors.primary }}
                        >
                          <Plus size={12} /> Add Expectation
                        </button>
                      </div>

                      <button
                        onClick={handleAddRole}
                        className="w-full px-4 py-2.5 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all hover:shadow-md"
                        style={{
                          background: colors.gradientPrimary,
                          color: "white",
                        }}
                        disabled={!newRole.role}
                      >
                        <Plus size={16} />
                        Add Role
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Risks & Challenges Section */}
            <div id="risks" className="scroll-mt-24">
              <div
                className="rounded-lg border overflow-hidden bg-white"
                style={{ borderColor: colors.border }}
              >
                <div
                  className="px-6 py-5 border-b"
                  style={{
                    borderColor: colors.divider,
                    backgroundColor: colors.highlight,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="p-2 rounded-md"
                      style={{ backgroundColor: `${colors.warning}10` }}
                    >
                      <AlertTriangle
                        size={20}
                        style={{ color: colors.warning }}
                      />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[#111827]">
                        Risks & Assumptions
                      </h2>
                      <p className="text-xs mt-0.5 text-[#6B7280]">
                        Identify potential challenges and assumptions
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {risks.map((risk, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-6 text-center">
                          <span className="text-xs text-[#6B7280]">
                            {index + 1}.
                          </span>
                        </div>
                        <input
                          type="text"
                          value={risk}
                          onChange={(e) =>
                            handleUpdateRisk(index, e.target.value)
                          }
                          className="flex-1 text-sm p-3 rounded-md border focus:outline-none focus:ring-2 bg-white"
                          style={{
                            borderColor: colors.border,
                            color: colors.textPrimary,
                          }}
                          placeholder="Describe a risk or assumption..."
                        />
                        {risks.length > 1 && (
                          <button
                            onClick={() => handleRemoveRisk(index)}
                            className="p-2 rounded-md transition-colors text-[#EF4444] hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={handleAddRisk}
                      className="text-sm flex items-center gap-2 mt-3 transition-colors hover:opacity-80"
                      style={{ color: colors.primary }}
                    >
                      <Plus size={14} /> Add Risk or Assumption
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CSFs Section */}
            <div id="csfs" className="scroll-mt-24">
              <div
                className="rounded-lg border overflow-hidden bg-white"
                style={{ borderColor: colors.border }}
              >
                <div
                  className="px-6 py-5 border-b"
                  style={{
                    borderColor: colors.divider,
                    backgroundColor: colors.highlight,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="p-2 rounded-md"
                      style={{ backgroundColor: `${colors.primary}10` }}
                    >
                      <TrendingUp size={20} style={{ color: colors.primary }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-[#111827]">
                        Critical Success Factors
                      </h2>
                      <p className="text-xs mt-0.5 text-[#6B7280]">
                        Define CSFs and Key Result Areas
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <CSFTable
                    successFactors={formData.successFactors}
                    readOnly={false}
                    onUpdate={handleUpdateCSFs}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN PROJECT CHARTER VIEW COMPONENT (Consolidated)
// ============================================================================

interface ProjectCharterViewProps {
  projectId: string;
  projectName: string;
  userRole: UserRole;
  state: ProjectCharterState;
  displayVersion: CharterVersion | null;
  onBackToDashboard: () => void;
  onCreateNewVersion: () => void;
  onEditDraft: () => void;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}

export const ProjectCharterView: React.FC<ProjectCharterViewProps> = ({
  projectId,
  userRole,
  state,
  displayVersion,
  onCreateNewVersion,
  onEditDraft,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingVersion, setEditingVersion] = useState<CharterVersion | null>(
    null,
  );
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  const handleEdit = () => {
    if (displayVersion) {
      setEditingVersion(displayVersion);
      setIsEditing(true);
    }
  };

  const handleCreateNew = () => {
    setIsCreatingNew(true);
  };

  const handleEditorSubmit = () => {
    if (isCreatingNew) {
      onCreateNewVersion();
    } else if (isEditing && editingVersion) {
      onEditDraft();
    }
    setIsEditing(false);
    setEditingVersion(null);
    setIsCreatingNew(false);
  };

  const handleEditorCancel = () => {
    setIsEditing(false);
    setEditingVersion(null);
    setIsCreatingNew(false);
  };

  const getDuration = () => {
    if (
      !displayVersion?.timeline?.startDate ||
      !displayVersion?.timeline?.endDate
    )
      return "—";
    const start = new Date(displayVersion.timeline.startDate).getTime();
    const end = new Date(displayVersion.timeline.endDate).getTime();
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : "—";
  };

  // Show editor mode
  if (isEditing && editingVersion) {
    return (
      <CharterEditor
        initialData={editingVersion}
        userRole={userRole}
        projectId={projectId}
        onSubmit={handleEditorSubmit}
        onCancel={handleEditorCancel}
      />
    );
  }

  // Show create new mode
  if (isCreatingNew) {
    return (
      <CharterEditor
        userRole={userRole}
        isCreatingNewVersion={true}
        projectId={projectId}
        onSubmit={handleEditorSubmit}
        onCancel={handleEditorCancel}
      />
    );
  }

  // Show view mode
  if (!displayVersion) {
    return (
      <div className="w-full bg-[#F9FAFB]">
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-[#993300] bg-opacity-10">
            <FileText size={40} className="text-[#993300]" />
          </div>
          <h2 className="text-2xl font-semibold mb-3 text-[#111827]">
            No Charter Found
          </h2>
          <p className="text-base mb-8 text-[#4B5563]">
            This project doesn't have a charter yet. Create one to define
            objectives and success factors.
          </p>
          {isLeader && (
            <button
              onClick={handleCreateNew}
              className="px-8 py-3 rounded-md text-base font-medium flex items-center gap-2 mx-auto transition-all hover:shadow-lg"
              style={{
                background: "linear-gradient(135deg, #993300, #CC4400)",
                color: "white",
              }}
            >
              <Plus size={20} />
              Create Project Charter
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F9FAFB]">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area - 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Statistics Cards */}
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

          {/* Charter Header (without Mission/Vision - they're in sidebar now) */}
          <CharterHeader
            charter={displayVersion}
            userRole={userRole}
            onEdit={handleEdit}
            onCreateNewVersion={handleCreateNew}
          />

          {/* Charter Content */}
          <CharterContent charter={displayVersion} />

          {/* Validation Panel */}
          {displayVersion.validationFeedback &&
            displayVersion.validationFeedback.length > 0 && (
              <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
                <ValidationPanel
                  validation={{
                    validatedAt: new Date().toISOString(),
                    smartScore: 85,
                    status: "passed",
                    feedback: displayVersion.validationFeedback,
                    validatedBy: "System",
                  }}
                />
              </div>
            )}
        </div>

        {/* Sidebar - 1 column (contains Mission, Vision, etc. only once) */}
        <div className="space-y-6">
          {/* Mission - Only here, not in header */}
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

          {/* Vision - Only here, not in header */}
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
              <VersionList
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

export default ProjectCharterView;
