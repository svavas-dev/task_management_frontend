import React from "react";
import {
  FileText,
  Plus,
  Shield,
  History,
  GitBranch,
  Clock,
  Target,
  Briefcase,
  Eye,
  Users,
  Calendar,
  CheckCircle,
  AlertCircle,
  Rocket,
} from "lucide-react";
import { CharterVersion, UserRole, ProjectCharterState } from "./types";
import { CharterContent } from "@/pages/ProjectLeader/ProjectCharter/components/charterContent";
import { ValidationPanel } from "@/pages/ProjectLeader/ProjectCharter/components/validationPanel";
import { VersionList } from "@/pages/ProjectLeader/ProjectCharter/components/versionList";

interface Props {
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

// Color theme based on #993300
const charterColors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",
  primaryBg: "rgba(153, 51, 0, 0.08)",
  primaryBorder: "rgba(153, 51, 0, 0.15)",
  secondary: "#6366F1",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",

  textPrimary: "#111827",
  textSecondary: "#4B5563",
  textTertiary: "#6B7280",
  textMuted: "#9CA3AF",

  background: "#F9FAFB",
  surface: "#FFFFFF",
  border: "#E5E7EB",
  divider: "#F3F4F6",
  highlight: "rgba(243, 244, 246, 0.6)",

  gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)",
  gradientCard: "linear-gradient(135deg, #FFFFFF, #FEF8F5)",
};

export const ProjectCharterView: React.FC<Props> = ({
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
  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  const getDuration = () => {
    if (
      !displayVersion?.timeline?.startDate ||
      !displayVersion?.timeline?.endDate
    )
      return "—";
    const start = new Date(displayVersion.timeline.startDate).getTime();
    const end = new Date(displayVersion.timeline.endDate).getTime();
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} days` : "—";
  };

  const getProjectTypeIcon = (type: string) => {
    switch (type) {
      case "PRODUCT":
        return <Rocket size={14} />;
      case "SERVICE":
        return <Briefcase size={14} />;
      case "RESEARCH_INNOVATION":
        return <Flask size={14} />;
      default:
        return <Target size={14} />;
    }
  };

  const getProjectTypeLabel = (type: string) => {
    switch (type) {
      case "PRODUCT":
        return "Product Development";
      case "SERVICE":
        return "Service Delivery";
      case "RESEARCH_INNOVATION":
        return "Research & Innovation";
      default:
        return type;
    }
  };

  if (!displayVersion) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <div
          className="rounded-2xl p-12 text-center"
          style={{
            backgroundColor: charterColors.surface,
            border: `1px solid ${charterColors.border}`,
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: charterColors.primaryBg }}
          >
            <FileText size={40} style={{ color: charterColors.primary }} />
          </div>
          <h2
            className="text-2xl font-semibold mb-3"
            style={{ color: charterColors.textPrimary }}
          >
            No Charter Found
          </h2>
          <p
            className="text-base mb-8"
            style={{ color: charterColors.textSecondary }}
          >
            This project doesn't have a charter yet. Create one to define
            objectives and success factors.
          </p>
          {isLeader && (
            <button
              onClick={onCreateNewVersion}
              className="px-8 py-3 rounded-lg text-base font-medium flex items-center gap-2 mx-auto transition-all hover:shadow-lg"
              style={{
                background: charterColors.gradientPrimary,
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

  // Get charter title - use name or fallback
  const charterTitle =
    (displayVersion as any).charterTitle ||
    (displayVersion as any).name ||
    "Project Charter";
  const charterStatus =
    displayVersion.status || (displayVersion as any).charterStatus || "DRAFT";
  const versionNumber =
    displayVersion.versionNumber || (displayVersion as any).version || 1;

  // Get mission and vision safely
  const mission =
    (displayVersion as any).mission ||
    (displayVersion as any).projectMission ||
    "";
  const vision =
    (displayVersion as any).vision ||
    (displayVersion as any).projectVision ||
    "";

  // Get success factors
  const successFactors = displayVersion.successFactors || [];

  return (
    <div className="space-y-8">
      {/* Main Grid - 2 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Content (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div
            className="rounded-xl overflow-hidden"
            style={{
              backgroundColor: charterColors.surface,
              border: `1px solid ${charterColors.border}`,
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
            }}
          >
            <div
              className="p-6 border-b"
              style={{ borderColor: charterColors.divider }}
            >
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="p-2 rounded-lg flex-shrink-0"
                    style={{ backgroundColor: charterColors.primaryBg }}
                  >
                    <FileText
                      size={20}
                      style={{ color: charterColors.primary }}
                    />
                  </div>
                  <div className="min-w-0">
                    <h1
                      className="text-xl font-semibold truncate"
                      style={{ color: charterColors.textPrimary }}
                    >
                      {charterTitle}
                    </h1>
                    <p
                      className="text-sm mt-0.5"
                      style={{ color: charterColors.textTertiary }}
                    >
                      Version {versionNumber} • Status: {charterStatus}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {charterStatus === "DRAFT" && isLeader && (
                    <button
                      onClick={onEditDraft}
                      className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:opacity-90"
                      style={{
                        background: charterColors.gradientPrimary,
                        color: "white",
                      }}
                    >
                      <Edit3 size={14} />
                      Edit Draft
                    </button>
                  )}
                  {isLeader && charterStatus === "ACCEPTED" && (
                    <button
                      onClick={onCreateNewVersion}
                      className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:opacity-90"
                      style={{
                        background: charterColors.gradientPrimary,
                        color: "white",
                      }}
                    >
                      <Plus size={14} />
                      New Version
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Mission & Vision Row - FIXED OVERFLOW */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x p-6"
              style={{ borderColor: charterColors.divider }}
            >
              <div className="pr-0 sm:pr-6 pb-4 sm:pb-0 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <Target size={14} style={{ color: charterColors.primary }} />
                  <h3
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: charterColors.textTertiary }}
                  >
                    Mission
                  </h3>
                </div>
                <p
                  className="text-sm leading-relaxed break-words whitespace-normal overflow-wrap-anywhere"
                  style={{ color: charterColors.textSecondary }}
                >
                  {mission || "Not defined"}
                </p>
              </div>
              <div className="pl-0 sm:pl-6 pt-4 sm:pt-0 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <Eye size={14} style={{ color: charterColors.primary }} />
                  <h3
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: charterColors.textTertiary }}
                  >
                    Vision
                  </h3>
                </div>
                <p
                  className="text-sm leading-relaxed break-words whitespace-normal overflow-wrap-anywhere"
                  style={{ color: charterColors.textSecondary }}
                >
                  {vision || "Not defined"}
                </p>
              </div>
            </div>
          </div>

          {/* Charter Content */}
          <CharterContent charter={displayVersion} />

          {/* Validation Panel */}
          {(displayVersion as any).validationFeedback &&
            (displayVersion as any).validationFeedback.length > 0 && (
              <ValidationPanel
                validation={{
                  validatedAt: new Date().toISOString(),
                  smartScore: 85,
                  status: "passed",
                  feedback: (displayVersion as any).validationFeedback,
                  validatedBy: "System",
                }}
              />
            )}
        </div>

        {/* Right Column - Sidebar (1/3) */}
        <div className="space-y-6">
          {/* Key Stats - 2x2 Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className="rounded-xl p-4 overflow-hidden"
              style={{
                backgroundColor: charterColors.surface,
                border: `1px solid ${charterColors.border}`,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
              }}
            >
              <Target size={16} style={{ color: charterColors.primary }} />
              <p
                className="text-2xl font-bold mt-2 truncate"
                style={{ color: charterColors.textPrimary }}
              >
                {successFactors.length}
              </p>
              <p
                className="text-xs truncate"
                style={{ color: charterColors.textTertiary }}
              >
                Success Factors
              </p>
            </div>

            <div
              className="rounded-xl p-4 overflow-hidden"
              style={{
                backgroundColor: charterColors.surface,
                border: `1px solid ${charterColors.border}`,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
              }}
            >
              <Users size={16} style={{ color: charterColors.primary }} />
              <p
                className="text-2xl font-bold mt-2 truncate"
                style={{ color: charterColors.textPrimary }}
              >
                {displayVersion.rolesAndResponsibilities?.length || 0}
              </p>
              <p
                className="text-xs truncate"
                style={{ color: charterColors.textTertiary }}
              >
                Roles Defined
              </p>
            </div>

            <div
              className="rounded-xl p-4 overflow-hidden"
              style={{
                backgroundColor: charterColors.surface,
                border: `1px solid ${charterColors.border}`,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
              }}
            >
              <GitBranch size={16} style={{ color: charterColors.primary }} />
              <p
                className="text-2xl font-bold mt-2 truncate"
                style={{ color: charterColors.textPrimary }}
              >
                {state.versions.length}
              </p>
              <p
                className="text-xs truncate"
                style={{ color: charterColors.textTertiary }}
              >
                Total Versions
              </p>
            </div>

            <div
              className="rounded-xl p-4 overflow-hidden"
              style={{
                backgroundColor: charterColors.surface,
                border: `1px solid ${charterColors.border}`,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
              }}
            >
              <Calendar size={16} style={{ color: charterColors.primary }} />
              <p
                className="text-2xl font-bold mt-2 truncate"
                style={{ color: charterColors.textPrimary }}
              >
                {getDuration()}
              </p>
              <p
                className="text-xs truncate"
                style={{ color: charterColors.textTertiary }}
              >
                Duration
              </p>
            </div>
          </div>

          {/* Project Type & Industry */}
          {(displayVersion.projectType || displayVersion.industry) && (
            <div
              className="rounded-xl overflow-hidden"
              style={{
                backgroundColor: charterColors.surface,
                border: `1px solid ${charterColors.border}`,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
              }}
            >
              <div
                className="px-5 py-3 border-b"
                style={{
                  borderColor: charterColors.divider,
                  backgroundColor: charterColors.highlight,
                }}
              >
                <h3
                  className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2"
                  style={{ color: charterColors.textTertiary }}
                >
                  <Briefcase
                    size={14}
                    style={{ color: charterColors.primary }}
                  />
                  Project Overview
                </h3>
              </div>
              <div className="p-5 space-y-4">
                {displayVersion.projectType && (
                  <div>
                    <p
                      className="text-xs font-medium mb-1"
                      style={{ color: charterColors.textTertiary }}
                    >
                      Project Type
                    </p>
                    <div className="flex items-center gap-2">
                      {getProjectTypeIcon(displayVersion.projectType)}
                      <p
                        className="text-sm break-words"
                        style={{ color: charterColors.textPrimary }}
                      >
                        {getProjectTypeLabel(displayVersion.projectType)}
                      </p>
                    </div>
                  </div>
                )}
                {displayVersion.industry && (
                  <div>
                    <p
                      className="text-xs font-medium mb-1"
                      style={{ color: charterColors.textTertiary }}
                    >
                      Industry
                    </p>
                    <p
                      className="text-sm break-words"
                      style={{ color: charterColors.textPrimary }}
                    >
                      {displayVersion.industry}
                    </p>
                  </div>
                )}
                {displayVersion.timeline?.startDate &&
                  displayVersion.timeline?.endDate && (
                    <div>
                      <p
                        className="text-xs font-medium mb-1"
                        style={{ color: charterColors.textTertiary }}
                      >
                        Timeline
                      </p>
                      <p
                        className="text-sm break-words"
                        style={{ color: charterColors.textPrimary }}
                      >
                        {new Date(
                          displayVersion.timeline.startDate,
                        ).toLocaleDateString()}{" "}
                        -{" "}
                        {new Date(
                          displayVersion.timeline.endDate,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  )}
              </div>
            </div>
          )}

          {/* Version History */}
          <div
            className="rounded-xl overflow-hidden"
            style={{
              backgroundColor: charterColors.surface,
              border: `1px solid ${charterColors.border}`,
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
            }}
          >
            <div
              className="px-5 py-3 border-b flex items-center justify-between"
              style={{
                borderColor: charterColors.divider,
                backgroundColor: charterColors.highlight,
              }}
            >
              <h3
                className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2"
                style={{ color: charterColors.textTertiary }}
              >
                <History size={14} style={{ color: charterColors.primary }} />
                Version History
              </h3>
              <span
                className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: charterColors.primaryBg,
                  color: charterColors.primary,
                }}
              >
                {state.versions.length}
              </span>
            </div>
            <div className="p-4 max-h-[400px] overflow-y-auto">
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
          <div
            className="rounded-xl p-5"
            style={{
              backgroundColor: charterColors.surface,
              border: `1px solid ${charterColors.border}`,
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Shield size={14} style={{ color: charterColors.primary }} />
              <h4
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: charterColors.textTertiary }}
              >
                Guidelines
              </h4>
            </div>
            <ul className="space-y-2">
              {[
                "Only accepted versions can be made active",
                "CSF weights must total 100%",
                "Draft versions can be edited or deleted",
                "Create new versions from accepted ones",
                "Define roles and responsibilities",
                "Mission and vision help align team objectives",
              ].map((item, i) => (
                <li key={i} className="flex items-start text-xs">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1.5 mr-2 flex-shrink-0"
                    style={{ backgroundColor: charterColors.primary }}
                  />
                  <span
                    className="break-words"
                    style={{ color: charterColors.textSecondary }}
                  >
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Status Indicator */}
          {charterStatus && (
            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor:
                  charterStatus === "ACCEPTED"
                    ? `${charterColors.success}10`
                    : charterStatus === "DRAFT"
                      ? `${charterColors.warning}10`
                      : `${charterColors.info}10`,
                border: `1px solid ${
                  charterStatus === "ACCEPTED"
                    ? `${charterColors.success}20`
                    : charterStatus === "DRAFT"
                      ? `${charterColors.warning}20`
                      : `${charterColors.info}20`
                }`,
              }}
            >
              <div className="flex items-center gap-2">
                {charterStatus === "ACCEPTED" ? (
                  <CheckCircle
                    size={16}
                    style={{ color: charterColors.success }}
                  />
                ) : charterStatus === "DRAFT" ? (
                  <AlertCircle
                    size={16}
                    style={{ color: charterColors.warning }}
                  />
                ) : (
                  <Clock size={16} style={{ color: charterColors.info }} />
                )}
                <span
                  className="text-sm font-medium"
                  style={{ color: charterColors.textPrimary }}
                >
                  Status: {charterStatus}
                </span>
              </div>
              {charterStatus === "ACCEPTED" && (
                <p
                  className="text-xs mt-2"
                  style={{ color: charterColors.textTertiary }}
                >
                  This charter has been accepted and can be used as the active
                  version.
                </p>
              )}
              {charterStatus === "DRAFT" && (
                <p
                  className="text-xs mt-2"
                  style={{ color: charterColors.textTertiary }}
                >
                  This is a draft. Review and accept to make it active.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper component for Flask icon (Research)
const Flask = ({ size }: { size: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 2v4M14 2v4M12 6v12M8 12h8M6 18h12a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2Z" />
  </svg>
);

// Helper component for Edit icon
const Edit3 = ({ size }: { size: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17 3l4 4-7 7H10v-4l7-7z" />
    <path d="M4 20h16" />
  </svg>
);
