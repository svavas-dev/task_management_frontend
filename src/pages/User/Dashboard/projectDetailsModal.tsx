import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Code,
  Cpu,
  Globe,
  Server,
  Layers,
  Workflow,
  Users as UsersIcon,
  Tag,
  TrendingUp,
  ExternalLink,
  Users,
  CheckCircle,
  XSquare,
  Clock as ClockIcon,
  FolderPlus,
} from "lucide-react";
import {
  ProjectDetailsModalProps,
  DashboardProject,
  JoinRequest,
  Invitation,
} from "@/pages/User/Dashboard/types";

// Elegant cream/beige color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
  gradientSuccess:
    "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientWarning:
    "linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))",
  gradientDanger:
    "linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))",
};

// Icon mapping
const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Software: Code,
  Hardware: Cpu,
  IoT: Globe,
  "Hardware+Iot": Server,
  "Software+IoT": Layers,
  "Hardware+Software+Iot": Workflow,
};

// Type guards
const isDashboardProject = (
  project: DashboardProject | Invitation | JoinRequest | null,
): project is DashboardProject => {
  return project !== null && "progress" in project;
};

const isInvitation = (
  project: DashboardProject | Invitation | JoinRequest | null,
): project is Invitation => {
  return project !== null && ("invitedBy" in project || "role" in project);
};

const isJoinRequest = (
  project: DashboardProject | Invitation | JoinRequest | null,
): project is JoinRequest => {
  return (
    project !== null && ("userId" in project || "requestedRole" in project)
  );
};

const getCategoryGradient = (category: string = "") => {
  switch (category) {
    case "Software":
      return colors.gradientPrimary;
    case "Hardware":
      return "linear-gradient(135deg, rgb(168, 135, 105), rgb(181, 153, 127))";
    case "IoT":
      return colors.gradientSuccess;
    case "Hardware+Iot":
      return colors.gradientWarning;
    case "Software+IoT":
      return "linear-gradient(135deg, rgb(109, 84, 60), rgb(139, 105, 73))";
    case "Hardware+Software+Iot":
      return "linear-gradient(135deg, rgb(181, 153, 127), rgb(156, 141, 124))";
    default:
      return "linear-gradient(135deg, rgb(198, 175, 154), rgb(181, 153, 127))";
  }
};

const getCategoryColor = (category: string = "") => {
  switch (category) {
    case "Software":
      return colors.primary;
    case "Hardware":
      return colors.primaryLight;
    case "IoT":
      return colors.success;
    case "Hardware+Iot":
      return colors.warning;
    case "Software+IoT":
      return colors.primaryDark;
    case "Hardware+Software+Iot":
      return colors.secondary;
    default:
      return colors.tertiary;
  }
};

const formatDate = (dateString: string | undefined): string => {
  if (!dateString) return "Unknown";
  try {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Unknown";
  }
};

const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  project,
  isOpen,
  onClose,
  type,
}) => {
  if (!project) return null;

  const CategoryIcon =
    CATEGORY_ICONS[project.projectCategory as string] || FolderPlus;
  const categoryGradient = getCategoryGradient(
    project.projectCategory as string,
  );
  const categoryColor = getCategoryColor(project.projectCategory as string);

  const isMyProject = type === "myProject";
  const isInvitationType = type === "invitation";
  const isJoinRequestType = type === "joinRequest";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(79, 60, 42, 0.6)",
            backdropFilter: "blur(8px)",
          }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl rounded-2xl overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 24px 48px rgba(79, 60, 42, 0.16)`,
            }}
          >
            {/* Top Accent Bar */}
            <div
              className="absolute top-0 left-0 right-0 h-1"
              style={{
                background: categoryGradient,
                opacity: 0.8,
              }}
            />

            {/* Header */}
            <div className="relative p-6 pb-0">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  {/* Category Icon with Gradient */}
                  <div className="relative">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center shadow-lg"
                      style={{
                        background: categoryGradient,
                        boxShadow: `0 8px 16px ${categoryColor}30`,
                      }}
                    >
                      <CategoryIcon className="w-7 h-7 text-white" />
                    </div>
                    {isMyProject && isDashboardProject(project) && (
                      <div
                        className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 flex items-center justify-center"
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.surface,
                        }}
                      >
                        <div
                          className="w-3 h-3 rounded-full animate-pulse"
                          style={{ backgroundColor: colors.success }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Title Section */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h2
                        className="text-2xl font-bold tracking-tight"
                        style={{
                          color: colors.textPrimary,
                          letterSpacing: "-0.02em",
                        }}
                      >
                        {isMyProject
                          ? "Project Details"
                          : isInvitationType
                            ? "Invitation Details"
                            : "Join Request Details"}
                      </h2>
                      <div
                        className="px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{
                          backgroundColor: `${categoryColor}12`,
                          color: categoryColor,
                          border: `1px solid ${colors.border}`,
                        }}
                      >
                        {isMyProject
                          ? "Active"
                          : isInvitationType
                            ? "Invitation"
                            : "Request"}
                      </div>
                    </div>

                    {/* Meta Row */}
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-5 h-5 rounded-md flex items-center justify-center"
                          style={{ backgroundColor: `${colors.primary}10` }}
                        >
                          <UsersIcon
                            className="w-3 h-3"
                            style={{ color: colors.primary }}
                          />
                        </div>
                        <span
                          className="text-sm"
                          style={{ color: colors.textSecondary }}
                        >
                          {project.Teamname || "Unassigned Team"}
                        </span>
                      </div>
                      <span
                        className="w-1 h-1 rounded-full"
                        style={{ backgroundColor: colors.divider }}
                      />
                      <div className="flex items-center gap-1.5">
                        <Tag
                          className="w-3.5 h-3.5"
                          style={{ color: colors.textTertiary }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: colors.textSecondary }}
                        >
                          {project.projectCategory || "Uncategorized"}
                        </span>
                      </div>
                      {isMyProject && isDashboardProject(project) && (
                        <>
                          <span
                            className="w-1 h-1 rounded-full"
                            style={{ backgroundColor: colors.divider }}
                          />
                          <div className="flex items-center gap-1.5">
                            <Users
                              className="w-3.5 h-3.5"
                              style={{ color: colors.textTertiary }}
                            />
                            <span
                              className="text-sm"
                              style={{ color: colors.textSecondary }}
                            >
                              {project.memberCount || 0} members
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Inviter Info for Invitations */}
                    {isInvitationType &&
                      isInvitation(project) &&
                      project.invitedBy && (
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1.5">
                            <Users
                              className="w-3.5 h-3.5"
                              style={{ color: colors.textTertiary }}
                            />
                            <span
                              className="text-xs"
                              style={{ color: colors.textSecondary }}
                            >
                              Invited by:{" "}
                              <span
                                style={{
                                  color: colors.textPrimary,
                                  fontWeight: 500,
                                }}
                              >
                                {project.invitedBy}
                              </span>
                            </span>
                          </div>
                          {project.role && (
                            <>
                              <span
                                className="w-1 h-1 rounded-full"
                                style={{ backgroundColor: colors.divider }}
                              />
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="text-xs"
                                  style={{ color: colors.textSecondary }}
                                >
                                  Role:{" "}
                                  <span
                                    style={{
                                      color: colors.textPrimary,
                                      fontWeight: 500,
                                    }}
                                  >
                                    {project.role}
                                  </span>
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      )}

                    {/* User Info for Join Requests */}
                    {isJoinRequestType && isJoinRequest(project) && (
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1.5">
                          <Users
                            className="w-3.5 h-3.5"
                            style={{ color: colors.textTertiary }}
                          />
                          <span
                            className="text-xs"
                            style={{ color: colors.textSecondary }}
                          >
                            Requested by:{" "}
                            <span
                              style={{
                                color: colors.textPrimary,
                                fontWeight: 500,
                              }}
                            >
                              {project.userName || "You"}
                            </span>
                          </span>
                        </div>
                        {project.requestedRole && (
                          <>
                            <span
                              className="w-1 h-1 rounded-full"
                              style={{ backgroundColor: colors.divider }}
                            />
                            <div className="flex items-center gap-1.5">
                              <span
                                className="text-xs"
                                style={{ color: colors.textSecondary }}
                              >
                                Requested Role:{" "}
                                <span
                                  style={{
                                    color: colors.textPrimary,
                                    fontWeight: 500,
                                  }}
                                >
                                  {project.requestedRole}
                                </span>
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Close Button */}
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="p-2 rounded-lg transition-all"
                  style={{
                    backgroundColor: `${colors.primary}08`,
                    color: colors.textSecondary,
                  }}
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              {/* Project Overview Card - Only for My Projects */}
              {isMyProject && isDashboardProject(project) && (
                <div
                  className="relative rounded-xl p-5 overflow-hidden"
                  style={{
                    backgroundColor: `${colors.primary}04`,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  {/* Subtle Pattern */}
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: `radial-gradient(${colors.primary}20 1px, transparent 1px)`,
                      backgroundSize: "20px 20px",
                    }}
                  />

                  <div className="relative">
                    <h4
                      className="text-sm font-semibold mb-3 flex items-center gap-1.5"
                      style={{ color: colors.textPrimary }}
                    >
                      <TrendingUp
                        className="w-4 h-4"
                        style={{ color: colors.primary }}
                      />
                      Project Overview
                    </h4>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        {
                          label: "Progress",
                          value: `${project.progress || 65}%`,
                          color: colors.primary,
                        },
                        {
                          label: "Members",
                          value: project.memberCount || 8,
                          color: colors.secondary,
                        },
                      ].map((stat, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg"
                          style={{ backgroundColor: `${stat.color}08` }}
                        >
                          <div className="flex items-center gap-1.5 mb-1">
                            <span
                              className="text-xs"
                              style={{ color: colors.textTertiary }}
                            >
                              {stat.label}
                            </span>
                          </div>
                          <p
                            className="text-lg font-bold"
                            style={{ color: colors.textPrimary }}
                          >
                            {stat.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span style={{ color: colors.textSecondary }}>
                          Completion
                        </span>
                        <span
                          className="font-semibold"
                          style={{ color: colors.textPrimary }}
                        >
                          {project.progress || 65}%
                        </span>
                      </div>
                      <div
                        className="h-2 w-full rounded-full overflow-hidden"
                        style={{ backgroundColor: `${colors.primary}10` }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            background: colors.gradientPrimary,
                            width: `${project.progress || 65}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Project Description - Only for My Projects */}
              {isMyProject &&
                isDashboardProject(project) &&
                project.description && (
                  <div
                    className="p-5 rounded-xl"
                    style={{
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <h4
                      className="text-sm font-semibold mb-3 flex items-center gap-1.5"
                      style={{ color: colors.textPrimary }}
                    >
                      <FolderPlus
                        className="w-4 h-4"
                        style={{ color: colors.primary }}
                      />
                      About the Project
                    </h4>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: colors.textSecondary }}
                    >
                      {project.description}
                    </p>
                  </div>
                )}

              {/* Invitation Message - Only for Invitations */}
              {isInvitationType &&
                isInvitation(project) &&
                (project.message || project.description) && (
                  <div
                    className="p-5 rounded-xl"
                    style={{
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <h4
                      className="text-sm font-semibold mb-3 flex items-center gap-1.5"
                      style={{ color: colors.textPrimary }}
                    >
                      <FolderPlus
                        className="w-4 h-4"
                        style={{ color: colors.primary }}
                      />
                      Invitation Message
                    </h4>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: colors.textSecondary }}
                    >
                      {project.message || project.description}
                    </p>
                  </div>
                )}

              {/* Join Request Message - Only for Join Requests */}
              {isJoinRequestType &&
                isJoinRequest(project) &&
                project.message && (
                  <div
                    className="p-5 rounded-xl"
                    style={{
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <h4
                      className="text-sm font-semibold mb-3 flex items-center gap-1.5"
                      style={{ color: colors.textPrimary }}
                    >
                      <FolderPlus
                        className="w-4 h-4"
                        style={{ color: colors.primary }}
                      />
                      Request Message
                    </h4>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: colors.textSecondary }}
                    >
                      {project.message}
                    </p>
                  </div>
                )}

              {/* Status Card for Invitations */}
              {isInvitationType && isInvitation(project) && (
                <div
                  className="p-5 rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, ${colors.surface}, ${colors.cardBg})`,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="p-2.5 rounded-xl"
                        style={{
                          background:
                            project.status === "pending"
                              ? colors.gradientWarning
                              : project.status === "accepted"
                                ? colors.gradientSuccess
                                : colors.gradientDanger,
                        }}
                      >
                        {project.status === "pending" ? (
                          <ClockIcon className="w-5 h-5 text-white" />
                        ) : project.status === "accepted" ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <XSquare className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div>
                        <p
                          className="text-sm font-medium"
                          style={{ color: colors.textPrimary }}
                        >
                          Status:{" "}
                          <span
                            style={{
                              color:
                                project.status === "pending"
                                  ? colors.warning
                                  : project.status === "accepted"
                                    ? colors.success
                                    : colors.danger,
                              fontWeight: 600,
                              textTransform: "capitalize",
                            }}
                          >
                            {project.status}
                          </span>
                        </p>
                        {project.sentAt && (
                          <p
                            className="text-xs mt-1"
                            style={{ color: colors.textTertiary }}
                          >
                            Invited on {formatDate(project.sentAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Status Card for Join Requests */}
              {isJoinRequestType && isJoinRequest(project) && (
                <div
                  className="p-5 rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, ${colors.surface}, ${colors.cardBg})`,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="p-2.5 rounded-xl"
                        style={{
                          background:
                            project.status === "pending"
                              ? colors.gradientWarning
                              : project.status === "accepted"
                                ? colors.gradientSuccess
                                : colors.gradientDanger,
                        }}
                      >
                        {project.status === "pending" ? (
                          <ClockIcon className="w-5 h-5 text-white" />
                        ) : project.status === "accepted" ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <XSquare className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div>
                        <p
                          className="text-sm font-medium"
                          style={{ color: colors.textPrimary }}
                        >
                          Status:{" "}
                          <span
                            style={{
                              color:
                                project.status === "pending"
                                  ? colors.warning
                                  : project.status === "accepted"
                                    ? colors.success
                                    : colors.danger,
                              fontWeight: 600,
                              textTransform: "capitalize",
                            }}
                          >
                            {project.status}
                          </span>
                        </p>
                        {project.sentAt && (
                          <p
                            className="text-xs mt-1"
                            style={{ color: colors.textTertiary }}
                          >
                            Requested on {formatDate(project.sentAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 pt-0 flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                style={{
                  backgroundColor: `${colors.primary}08`,
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                }}
              >
                Close
              </motion.button>

              {isMyProject ? (
                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    // Navigate to project detail page
                    onClose();
                  }}
                  className="flex-1 px-4 py-3 rounded-xl text-sm font-medium shadow-lg flex items-center justify-center gap-2"
                  style={{
                    background: colors.gradientPrimary,
                    color: "white",
                    boxShadow: `0 8px 16px ${colors.primary}30`,
                  }}
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Project
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    // Handle invitation/request action
                    onClose();
                  }}
                  className="flex-1 px-4 py-3 rounded-xl text-sm font-medium shadow-lg flex items-center justify-center gap-2"
                  style={{
                    background: isInvitationType
                      ? colors.gradientSuccess
                      : colors.gradientWarning,
                    color: "white",
                    boxShadow: `0 8px 16px ${isInvitationType ? colors.success : colors.warning}30`,
                  }}
                >
                  {isInvitationType ? (
                    <>
                      <Users className="w-4 h-4" />
                      Manage Invitation
                    </>
                  ) : (
                    <>
                      <ClockIcon className="w-4 h-4" />
                      View Request
                    </>
                  )}
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectDetailsModal;
