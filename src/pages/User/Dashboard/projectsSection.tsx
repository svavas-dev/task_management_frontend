// @/pages/User/Dashboard/projectsSection.tsx
import React from "react";
import { motion } from "framer-motion";
import {
  Code,
  Cpu,
  Globe,
  Server,
  Layers,
  Workflow,
  FolderPlus,
  Star,
  ChevronRight,
  Users as UsersIcon,
  FileText,
  Clock,
  TrendingUp,
  Award,
} from "lucide-react";
import { ProjectsSectionProps } from "@/pages/User/Dashboard/types";
import { routes } from "@/config/routes";

// Your elegant cream/beige color palette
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
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Software":
      return Code;
    case "Hardware":
      return Cpu;
    case "IoT":
      return Globe;
    case "Hardware+Iot":
      return Server;
    case "Software+IoT":
      return Layers;
    case "Hardware+Software+Iot":
      return Workflow;
    default:
      return FolderPlus;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case "Software":
      return colors.primary;
    case "Hardware":
      return colors.primaryLight;
    case "IoT":
      return colors.success;
    case "Hardware+Iot":
      return colors.accentWarm;
    case "Software+IoT":
      return colors.primaryDark;
    case "Hardware+Software+Iot":
      return colors.secondary;
    default:
      return colors.tertiary;
  }
};

const getCategoryGradient = (category: string) => {
  switch (category) {
    case "Software":
      return "linear-gradient(135deg, rgb(139, 105, 73), rgb(168, 135, 105))";
    case "Hardware":
      return "linear-gradient(135deg, rgb(168, 135, 105), rgb(181, 153, 127))";
    case "IoT":
      return "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))";
    case "Hardware+Iot":
      return "linear-gradient(135deg, rgb(206, 158, 106), rgb(181, 153, 127))";
    case "Software+IoT":
      return "linear-gradient(135deg, rgb(109, 84, 60), rgb(139, 105, 73))";
    case "Hardware+Software+Iot":
      return "linear-gradient(135deg, rgb(181, 153, 127), rgb(156, 141, 124))";
    default:
      return "linear-gradient(135deg, rgb(198, 175, 154), rgb(181, 153, 127))";
  }
};

// Deterministic mock data generator (pure function)
const getProjectMetrics = (projectId: string, index: number) => {
  // Use deterministic values based on project ID and index to avoid Math.random
  const hash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  };

  const idHash = projectId ? hash(projectId) : index * 12345;

  return {
    tasks: (idHash % 30) + 15,
    completed: (idHash % 40) + 30,
    daysLeft: (idHash % 20) + 5,
    rating: ((idHash % 10) / 10 + 4).toFixed(1),
  };
};

const getProjectProgress = (projectId: string, progress?: number) => {
  if (progress) return progress;
  // Deterministic default progress based on project ID
  const hash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  };
  const idHash = projectId ? hash(projectId) : 12345;
  return (idHash % 40) + 40;
};

const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  navigate,
  setShowCreateModal,
  onProjectClick,
}) => {
  // Show only first 3 projects
  const displayProjects = projects.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="space-y-6"
    >
      {/* Section Header */}
      <div className="flex items-end justify-between">
        <div className="flex items-end gap-3">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2
                className="text-2xl font-bold tracking-tight"
                style={{
                  color: colors.textPrimary,
                  letterSpacing: "-0.02em",
                }}
              >
                Your Projects
              </h2>
              <div
                className="px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: `${colors.primary}12`,
                  color: colors.primaryDark,
                  border: `1px solid ${colors.border}`,
                }}
              >
                {projects.length} Total
              </div>
            </div>
            <p style={{ color: colors.textSecondary }} className="text-sm">
              {projects.length > 0
                ? `You have ${projects.length} active project${projects.length !== 1 ? "s" : ""} in progress`
                : "No active projects at the moment"}
            </p>
          </div>
        </div>

        {projects.length > 3 && (
          <motion.button
            whileHover={{ x: 4 }}
            onClick={() => navigate(routes.projects)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg transition-all"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
          >
            <span
              className="text-sm font-medium"
              style={{ color: colors.textPrimary }}
            >
              View All
            </span>
            <ChevronRight
              className="w-4 h-4"
              style={{ color: colors.primary }}
            />
          </motion.button>
        )}
      </div>

      {displayProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayProjects.map((project, index) => {
            const CategoryIcon = getCategoryIcon(project.projectCategory);
            const categoryColor = getCategoryColor(project.projectCategory);
            const categoryGradient = getCategoryGradient(
              project.projectCategory,
            );
            const metrics = getProjectMetrics(project.id, index);
            const progress = getProjectProgress(project.id, project.progress);

            return (
              <motion.div
                key={project.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{
                  y: -6,
                  boxShadow: `0 16px 32px ${colors.shadowStrong}`,
                }}
                onClick={() => onProjectClick(project)}
                className="group relative rounded-2xl cursor-pointer transition-all duration-300"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  boxShadow: `0 4px 12px ${colors.shadow}`,
                }}
              >
                {/* Top Accent Bar */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{
                    background: categoryGradient,
                    opacity: 0.8,
                  }}
                />

                <div className="p-6">
                  {/* Header Section */}
                  {/* Header Section */}
                  <div className="flex items-start justify-between mb-4">
                    {/* Icon with gradient background */}
                    <div className="relative">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center shadow-md"
                        style={{
                          background: categoryGradient,
                          boxShadow: `0 8px 16px ${categoryColor}30`,
                        }}
                      >
                        <CategoryIcon className="w-7 h-7 text-white" />
                      </div>
                    </div>

                    {/* Category Badge - CENTERED BETWEEN ICON AND RATING */}
                    <div
                      className="px-3 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider shadow-sm"
                      style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        color: colors.textSecondary,
                        marginLeft: "auto",
                        marginRight: "auto",
                        position: "absolute",
                        left: "50%",
                        transform: "translateX(-50%)",
                      }}
                    >
                      {project.projectCategory || "Project"}
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-1.5">
                      <Star
                        className="w-4 h-4 fill-current"
                        style={{ color: colors.warning }}
                      />
                      <span
                        className="text-sm font-semibold"
                        style={{ color: colors.textPrimary }}
                      >
                        {metrics.rating}
                      </span>
                    </div>
                  </div>

                  {/* Title & Team */}
                  <div className="mb-4">
                    <h3
                      className="text-lg font-bold mb-1.5 line-clamp-1 group-hover:translate-x-0.5 transition-transform"
                      style={{ color: colors.textPrimary }}
                    >
                      {project.projectTitle || "Untitled Project"}
                    </h3>
                    <div className="flex items-center gap-2">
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
                        className="text-sm truncate"
                        style={{ color: colors.textSecondary }}
                      >
                        {String(
                          project.Teamname ||
                            project.teamName ||
                            "Unassigned Team",
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Progress Section */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className="text-xs font-medium"
                        style={{ color: colors.textTertiary }}
                      >
                        Overall Progress
                      </span>
                      <span
                        className="text-sm font-bold"
                        style={{ color: colors.primary }}
                      >
                        {progress}%
                      </span>
                    </div>
                    <div className="h-2 bg-[#8B4513]/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1, delay: 0.2 + index * 0.1 }}
                        className="h-full rounded-full"
                        style={{
                          background: categoryGradient,
                        }}
                      />
                    </div>
                  </div>

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div
                      className="p-2 rounded-lg text-center"
                      style={{ backgroundColor: `${colors.primary}08` }}
                    >
                      <span
                        className="text-xs font-medium block"
                        style={{ color: colors.textTertiary }}
                      >
                        Tasks
                      </span>
                      <span
                        className="text-sm font-bold"
                        style={{ color: colors.textPrimary }}
                      >
                        {metrics.tasks}
                      </span>
                    </div>
                    <div
                      className="p-2 rounded-lg text-center"
                      style={{ backgroundColor: `${colors.success}08` }}
                    >
                      <span
                        className="text-xs font-medium block"
                        style={{ color: colors.textTertiary }}
                      >
                        Done
                      </span>
                      <span
                        className="text-sm font-bold"
                        style={{ color: colors.success }}
                      >
                        {metrics.completed}%
                      </span>
                    </div>
                    <div
                      className="p-2 rounded-lg text-center"
                      style={{ backgroundColor: `${colors.warning}08` }}
                    >
                      <span
                        className="text-xs font-medium block"
                        style={{ color: colors.textTertiary }}
                      >
                        Days Left
                      </span>
                      <span
                        className="text-sm font-bold"
                        style={{ color: colors.warning }}
                      >
                        {metrics.daysLeft}
                      </span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div
                    className="flex items-center justify-between pt-3"
                    style={{ borderTop: `1px solid ${colors.divider}` }}
                  >
                    {/* Members */}
                    <div className="flex items-center gap-1.5">
                      <div className="flex -space-x-2">
                        {[1, 2, 3]
                          .slice(0, Math.min(project.memberCount || 3, 3))
                          .map((_, i) => (
                            <div
                              key={i}
                              className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[9px] font-bold"
                              style={{
                                backgroundColor:
                                  i === 0
                                    ? colors.primary
                                    : i === 1
                                      ? colors.secondary
                                      : colors.tertiary,
                                borderColor: colors.surface,
                                color: "white",
                                zIndex: 3 - i,
                              }}
                            >
                              {String.fromCharCode(65 + i)}
                            </div>
                          ))}
                        {(project.memberCount || 0) > 3 && (
                          <div
                            className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-[9px] font-medium"
                            style={{
                              backgroundColor: colors.surface,
                              borderColor: colors.border,
                              color: colors.textSecondary,
                            }}
                          >
                            +{(project.memberCount || 3) - 3}
                          </div>
                        )}
                      </div>
                      <span
                        className="text-xs"
                        style={{ color: colors.textSecondary }}
                      >
                        {project.memberCount || 1} members
                      </span>
                    </div>

                    {/* Status with tooltip-like indicator */}
                    <div className="flex items-center gap-1.5">
                      <div className="relative">
                        <div
                          className="w-2 h-2 rounded-full animate-pulse"
                          style={{ backgroundColor: colors.success }}
                        />
                        <div
                          className="absolute -inset-1 rounded-full animate-ping opacity-20"
                          style={{ backgroundColor: colors.success }}
                        />
                      </div>
                      <span
                        className="text-xs font-medium"
                        style={{ color: colors.success }}
                      >
                        Active
                      </span>
                    </div>
                  </div>

                  {/* Hover indicator arrow */}
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    whileHover={{ opacity: 1, x: 0 }}
                    className="absolute bottom-4 right-4"
                  >
                    <ChevronRight
                      className="w-5 h-5"
                      style={{ color: colors.primary }}
                    />
                  </motion.div>
                </div>
              </motion.div>
            );
          })}

          {/* Add Project Card - Only shown if projects < 3 */}
          {displayProjects.length < 3 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: displayProjects.length * 0.1 }}
              whileHover={{ y: -6 }}
              onClick={() => setShowCreateModal(true)}
              className="relative rounded-2xl cursor-pointer transition-all duration-300 flex flex-col items-center justify-center p-8 border-2 border-dashed"
              style={{
                backgroundColor: `${colors.surface}80`,
                borderColor: colors.border,
                backdropFilter: "blur(4px)",
                minHeight: "360px",
              }}
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                style={{
                  background: colors.gradientLight,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <FolderPlus
                  className="w-8 h-8"
                  style={{ color: colors.primary }}
                />
              </div>
              <h3
                className="text-lg font-bold mb-2"
                style={{ color: colors.textPrimary }}
              >
                Start New Project
              </h3>
              <p
                className="text-sm text-center mb-4"
                style={{ color: colors.textSecondary }}
              >
                Create a new project and start collaborating with your team
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className="px-5 py-2.5 rounded-lg font-medium text-sm"
                style={{
                  background: colors.gradientPrimary,
                  color: "white",
                  boxShadow: `0 4px 12px ${colors.primary}30`,
                }}
              >
                Create Project
              </motion.button>
            </motion.div>
          )}
        </div>
      ) : (
        /* Empty State */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 8px 24px ${colors.shadow}`,
          }}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(${colors.primary}20 1px, transparent 1px)`,
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative p-12 text-center">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div
                  className="w-24 h-24 rounded-3xl flex items-center justify-center"
                  style={{
                    background: colors.gradientLight,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <FileText
                    className="w-12 h-12"
                    style={{ color: colors.primary }}
                  />
                </div>
                <div
                  className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: colors.gradientPrimary,
                    boxShadow: `0 4px 12px ${colors.primary}30`,
                  }}
                >
                  <FolderPlus className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>

            <h3
              className="text-2xl font-bold mb-3"
              style={{ color: colors.textPrimary }}
            >
              No Active Projects
            </h3>
            <p
              className="text-base mb-8 max-w-md mx-auto"
              style={{ color: colors.textSecondary }}
            >
              You haven't joined or created any projects yet. Start by creating
              your first project or join an existing one.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.button
                whileHover={{
                  y: -2,
                  boxShadow: `0 8px 16px ${colors.primary}40`,
                }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 rounded-xl font-semibold text-white shadow-lg flex items-center gap-2"
                style={{
                  background: colors.gradientPrimary,
                  boxShadow: `0 4px 12px ${colors.primary}30`,
                }}
              >
                <FolderPlus className="w-5 h-5" />
                Create New Project
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick Stats Footer - Only shows when projects exist */}
      {displayProjects.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex items-center gap-6 pt-4 text-sm"
          style={{ color: colors.textTertiary }}
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" style={{ color: colors.primary }} />
            <span>
              Avg. progress:{" "}
              <span
                className="font-semibold"
                style={{ color: colors.textPrimary }}
              >
                58%
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4" style={{ color: colors.warning }} />
            <span>
              Completion rate:{" "}
              <span
                className="font-semibold"
                style={{ color: colors.textPrimary }}
              >
                72%
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" style={{ color: colors.secondary }} />
            <span>
              Last active:{" "}
              <span
                className="font-semibold"
                style={{ color: colors.textPrimary }}
              >
                Today
              </span>
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ProjectsSection;
