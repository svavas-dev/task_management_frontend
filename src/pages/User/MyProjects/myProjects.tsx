// @/pages/User/MyProjects/index.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderKanban,
  Search,
  Plus,
  LogIn,
  X,
  Loader2,
  ChevronRight,
  Users as UsersIcon,
  Clock,
  Target,
  Star,
} from "lucide-react";
import { getMyProjects, registerProject } from "@/services/pis.service";
import { DashboardProject } from "@/pages/User/Dashboard/types";
import CreateProjectModal from "@/pages/User/Dashboard/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/joinProjectModal";

// Elegant brown color palette (same as Dashboard)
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
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
};

// Get category icon
const getCategoryIcon = (category: string): string => {
  switch (category) {
    case "Software":
      return "💻";
    case "Hardware":
      return "🔧";
    case "IoT":
      return "🌐";
    case "Hardware+Iot":
      return "⚙️";
    case "Software+IoT":
      return "📱";
    case "Hardware+Software+Iot":
      return "🤖";
    default:
      return "📁";
  }
};

const getCategoryGradient = (category: string): string => {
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

// Deterministic metrics generator (same as projectsSection.tsx)
const getProjectMetrics = (projectId: string, index: number) => {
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

const getProjectProgress = (projectId: string, progress?: number): number => {
  if (progress) return progress;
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

const MyProjects: React.FC = () => {
  const navigate = useNavigate();

  // State
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<DashboardProject[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Modal states (same as Dashboard)
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form states for create modal
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects();
  }, []);

  // Filter projects when search or filters change
  useEffect(() => {
    let filtered = [...projects];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (project) =>
          project.projectTitle
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          project.Teamname?.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((project) => {
        const progress = getProjectProgress(project.id);
        if (statusFilter === "active") return progress > 0 && progress < 100;
        if (statusFilter === "completed") return progress === 100;
        if (statusFilter === "planning") return progress === 0;
        return true;
      });
    }

    // Apply category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter(
        (project) => project.projectCategory === categoryFilter,
      );
    }

    setFilteredProjects(filtered);
  }, [searchQuery, statusFilter, categoryFilter, projects]);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const projectsRes = await getMyProjects();
      const projectData: DashboardProject[] = projectsRes.data.data || [];
      const normalizedProjects = projectData.map((project) => ({
        ...project,
        memberCount:
          typeof project.memberCount === "number" ? project.memberCount : 1,
      }));
      setProjects(normalizedProjects);
      setFilteredProjects(normalizedProjects);
    } catch (err) {
      console.error("Failed to fetch projects", err);
      setProjects([]);
      setFilteredProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProjectClick = (project: DashboardProject) => {
    navigate(`/projects/${project.id}`);
  };

  const handleCreateProjectSubmit = async () => {
    if (!teamName.trim() || !projectTitle.trim() || !projectCategory.trim())
      return;

    setIsCreating(true);

    try {
      const payload = {
        Teamname: teamName,
        projectTitle,
        projectCategory,
      };

      await registerProject(payload);

      setShowCreateModal(false);
      setTeamName("");
      setProjectTitle("");
      setProjectCategory("");

      // Refresh projects after creation
      await fetchProjects();
    } catch (err) {
      console.error(err);
      alert("Failed to create project");
    } finally {
      setIsCreating(false);
    }
  };

  // Get unique categories for filter dropdown
  const categories = Array.from(
    new Set(projects.map((p) => p.projectCategory).filter(Boolean)),
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF0E6] via-white to-[#F5DEB3] p-4 md:p-6">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-gradient-to-r from-[#8B4513]/5 to-[#D2691E]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-gradient-to-r from-[#228B22]/5 to-[#32CD32]/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="p-3 rounded-xl"
                style={{
                  background: colors.gradientLight,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <FolderKanban
                  className="w-6 h-6"
                  style={{ color: colors.primary }}
                />
              </div>
              <div>
                <h1
                  className="text-2xl font-bold"
                  style={{ color: colors.textPrimary }}
                >
                  My Projects
                </h1>
                <p
                  className="text-sm mt-1"
                  style={{ color: colors.textSecondary }}
                >
                  Manage and track all your projects
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowJoinModal(true)}
                className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2"
                style={{
                  backgroundColor: "transparent",
                  border: `1px solid ${colors.primary}`,
                  color: colors.primary,
                }}
              >
                <LogIn className="w-4 h-4" />
                Join Project
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 text-white"
                style={{
                  background: colors.gradientPrimary,
                  boxShadow: `0 4px 12px ${colors.primary}30`,
                }}
              >
                <Plus className="w-4 h-4" />
                New Project
              </motion.button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-4 mt-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 rounded-xl"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${colors.primary}10` }}
                >
                  <FolderKanban
                    className="w-4 h-4"
                    style={{ color: colors.primary }}
                  />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>
                    Total Projects
                  </p>
                  <p
                    className="text-xl font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    {projects.length}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-4 rounded-xl"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${colors.success}10` }}
                >
                  <Target
                    className="w-4 h-4"
                    style={{ color: colors.success }}
                  />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>
                    Active
                  </p>
                  <p
                    className="text-xl font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    {
                      projects.filter((p) => {
                        const progress = getProjectProgress(p.id);
                        return progress > 0 && progress < 100;
                      }).length
                    }
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 rounded-xl"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${colors.warning}10` }}
                >
                  <Clock
                    className="w-4 h-4"
                    style={{ color: colors.warning }}
                  />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>
                    Categories
                  </p>
                  <p
                    className="text-xl font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    {categories.length}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="p-4 rounded-xl"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${colors.primary}10` }}
                >
                  <UsersIcon
                    className="w-4 h-4"
                    style={{ color: colors.primary }}
                  />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>
                    Team Members
                  </p>
                  <p
                    className="text-xl font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    {projects.reduce((sum, p) => sum + (p.memberCount || 1), 0)}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-3 mt-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
                style={{ color: colors.textTertiary }}
              />
              <input
                type="text"
                placeholder="Search projects by name or team..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                }}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 text-sm rounded-lg"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textPrimary,
              }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="planning">Planning</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 text-sm rounded-lg"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textPrimary,
              }}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {(searchQuery ||
              statusFilter !== "all" ||
              categoryFilter !== "all") && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setCategoryFilter("all");
                }}
                className="px-3 py-2 rounded-lg text-sm flex items-center gap-1"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                }}
              >
                <X className="w-4 h-4" />
                Clear
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Projects Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: colors.primary }}
              />
            </div>
          ) : filteredProjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20 rounded-xl"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div
                className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ backgroundColor: colors.background }}
              >
                <FolderKanban
                  className="w-8 h-8"
                  style={{ color: colors.textTertiary }}
                />
              </div>
              <h3
                className="text-lg font-medium mb-2"
                style={{ color: colors.textPrimary }}
              >
                No projects found
              </h3>
              <p
                className="text-sm mb-4"
                style={{ color: colors.textSecondary }}
              >
                {searchQuery ||
                statusFilter !== "all" ||
                categoryFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Create or join a project to get started"}
              </p>
              {searchQuery ||
              statusFilter !== "all" ||
              categoryFilter !== "all" ? (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                    setCategoryFilter("all");
                  }}
                  className="px-4 py-2 text-sm rounded-lg text-white"
                  style={{ background: colors.gradientPrimary }}
                >
                  Clear filters
                </button>
              ) : (
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 text-sm rounded-lg text-white flex items-center gap-2"
                    style={{ background: colors.gradientPrimary }}
                  >
                    <Plus className="w-4 h-4" />
                    Create Project
                  </button>
                  <button
                    onClick={() => setShowJoinModal(true)}
                    className="px-4 py-2 text-sm rounded-lg flex items-center gap-2"
                    style={{
                      backgroundColor: "transparent",
                      border: `1px solid ${colors.primary}`,
                      color: colors.primary,
                    }}
                  >
                    <LogIn className="w-4 h-4" />
                    Join Project
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence>
                {filteredProjects.map((project, index) => {
                  const categoryGradient = getCategoryGradient(
                    project.projectCategory,
                  );
                  const metrics = getProjectMetrics(project.id, index);
                  const progress = getProjectProgress(
                    project.id,
                    project.progress,
                  );

                  return (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{
                        y: -6,
                        boxShadow: `0 16px 32px ${colors.shadowStrong}`,
                      }}
                      onClick={() => handleProjectClick(project)}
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
                        <div className="flex items-start justify-between mb-4">
                          {/* Category Icon */}
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-md"
                            style={{
                              background: categoryGradient,
                              boxShadow: `0 8px 16px ${colors.primary}30`,
                            }}
                          >
                            <span>
                              {
                                getCategoryIcon(
                                  project.projectCategory,
                                ) as string
                              }
                            </span>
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
                              {project.Teamname?.toString() ||
                                project.teamName?.toString() ||
                                "Unassigned Team"}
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
                              transition={{
                                duration: 1,
                                delay: 0.2 + index * 0.1,
                              }}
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

                          {/* Status */}
                          <div className="flex items-center gap-1.5">
                            <div className="relative">
                              <div
                                className="w-2 h-2 rounded-full animate-pulse"
                                style={{
                                  backgroundColor:
                                    progress === 100
                                      ? colors.primary
                                      : colors.success,
                                }}
                              />
                              <div
                                className="absolute -inset-1 rounded-full animate-ping opacity-20"
                                style={{
                                  backgroundColor:
                                    progress === 100
                                      ? colors.primary
                                      : colors.success,
                                }}
                              />
                            </div>
                            <span
                              className="text-xs font-medium"
                              style={{
                                color:
                                  progress === 100
                                    ? colors.primary
                                    : colors.success,
                              }}
                            >
                              {progress === 100 ? "Completed" : "Active"}
                            </span>
                          </div>
                        </div>

                        {/* Hover indicator */}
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
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>

      {/* Modals - Using exact same ones from Dashboard */}
      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        teamName={teamName}
        setTeamName={setTeamName}
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        projectCategory={projectCategory}
        setProjectCategory={setProjectCategory}
        isCreating={isCreating}
        setIsCreating={setIsCreating}
        handleCreateProjectSubmit={handleCreateProjectSubmit}
      />

      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        isJoining={isJoining}
        setIsJoining={setIsJoining}
        setUserHasProjects={() => {
          // This will refresh projects after joining
          fetchProjects();
        }}
      />
    </div>
  );
};

export default MyProjects;
