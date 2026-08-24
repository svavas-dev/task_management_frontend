// @/pages/ProjectLeader/Dashboard/index.tsx

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getProjectById,
  getProjectCharterVersions,
} from "@/services/pis.service";
import OverviewTab from "@/pages/ProjectLeader/Dashboard/overviewTab";
import TasksTab from "@/pages/ProjectLeader/Dashboard/TasksTab/index";
import ResourcesTab from "@/pages/ProjectLeader/Dashboard/ResourcesTab/index";
import TeamTab from "@/pages/ProjectLeader/Dashboard/TeamTab/index";
import AnalyticsTab from "@/pages/ProjectLeader/Dashboard/analyticsTab";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { DashboardSkeleton } from "@/components/skeleton";
import {
  Users,
  FileText,
  Target,
  TrendingUp,
  Settings,
  Sprout,
  Plus,
  CheckSquare,
} from "lucide-react";
import ProjectMemberDashboard from "@/pages/ProjectMember/Dashboard/index";
import { getSprintManagerUrl } from "@/config/routes";

const DashboardIndex: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Updated color palette with #993300 as primary
  const colors = {
    primary: "#2D6A4F", // Rich forest green
    primaryLight: "#52B788",
    primaryDark: "#1B4332",

    // Secondary colors - Warm neutrals
    secondary: "#BFB09C", // Warm sand-beige
    tertiary: "#EAE3DB", // Soft beige

    // Background colors
    background: "#FFFFFF", // White background
    surface: "#FFFFFF", // White surface
    cardBg: "#F5F0E9", // Light cream card background

    // Text colors
    textPrimary: "#1B4332", // Forest green text
    textSecondary: "#2D6A4F",
    textTertiary: "#4B5563",
    textLight: "#9CA3AF",

    // Accent colors
    accentWarm: "#2D6A4F",
    accentCool: "#BFB09C",
    success: "#10B981",
    warning: "#FBBF24",
    danger: "#EF4444",
    info: "#3B82F6",

    // UI elements
    border: "#B8A790",
    divider: "rgba(184, 167, 144, 0.2)",
    shadow: "rgba(0, 0, 0, 0.04)",
    shadowStrong: "rgba(0, 0, 0, 0.08)",

    // Gradients
    gradientPrimary: "linear-gradient(135deg, #1B4332, #2D6A4F)",
    gradientSecondary: "linear-gradient(135deg, #2D6A4F, #52B788)",
    gradientSubtle:
      "linear-gradient(135deg, rgba(45, 106, 79, 0.05), rgba(82, 183, 136, 0.05))",
  };

  const getInitialTab = () => {
    const tabFromUrl = searchParams.get("tab");
    const validTabs = [
      "overview",
      "tasks",
      "resources",
      "team",
      "analytics",
    ];
    if (tabFromUrl && validTabs.includes(tabFromUrl)) {
      return tabFromUrl;
    }
    return "overview";
  };

  const [activeTab, setActiveTab] = useState<string>(getInitialTab);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [, setError] = useState<string>("");
  const [hasActiveCharter, setHasActiveCharter] = useState<boolean>(false);
  const [charterLoading, setCharterLoading] = useState<boolean>(true);
  const [showTaskModal, setShowTaskModal] = useState<boolean>(false);
  const [initialOpenTaskId, setInitialOpenTaskId] = useState<string | null>(null);

  const fetchProjectName = useCallback(async () => {
    if (!projectId) return;

    setIsLoading(true);
    setError("");

    try {
      await getProjectById(projectId);
    } catch (error) {
      console.error("Failed to fetch project name:", error);
      setError("Failed to load project details");
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  const checkActiveCharter = useCallback(async () => {
    if (!projectId) return;

    setCharterLoading(true);

    try {
      const versionsRes = await getProjectCharterVersions(projectId);
      const versions = versionsRes.data?.versions || [];
      const activeVersionId = versionsRes.data?.activeVersionId;
      
      const isCharterValid = versions.some(
        (v: any) => v.id === activeVersionId && v.validationStatus === "ACCEPTED"
      );

      setHasActiveCharter(isCharterValid);

      if (!isCharterValid) {
        navigate(`/projects/${projectId}/charter`, { replace: true });
      }
    } catch (error: unknown) {
      console.error("Error in charter check:", error);
      setHasActiveCharter(false);
      navigate("/user-dashboard", { replace: true });
    } finally {
      setCharterLoading(false);
    }
  }, [projectId, navigate]);

  useEffect(() => {
    if (projectId) {
      fetchProjectName();
      checkActiveCharter();
    } else {
      setIsLoading(false);
      setCharterLoading(false);
    }
  }, [projectId, fetchProjectName, checkActiveCharter]);

  const isMyTasksView = searchParams.get("view") === "my-tasks";

  useEffect(() => {
    const taskIdFromUrl = searchParams.get("taskId");
    if (taskIdFromUrl && !isMyTasksView) {
      setActiveTab("tasks");
      setInitialOpenTaskId(taskIdFromUrl);
    }
  }, [searchParams, isMyTasksView]);

  useEffect(() => {
    if (isMyTasksView) return;
    const params = new URLSearchParams(searchParams);
    if (activeTab === "overview") {
      params.delete("tab");
    } else {
      params.set("tab", activeTab);
    }
    setSearchParams(params, { replace: true });
  }, [activeTab, setSearchParams, searchParams, isMyTasksView]);

  const tabs = [
    { id: "overview", label: "Overview", icon: <Target size={16} /> },
    { id: "tasks", label: "Tasks", icon: <CheckCircle size={16} /> },
    { id: "resources", label: "Resources", icon: <Settings size={16} /> },
    { id: "team", label: "Team", icon: <Users size={16} /> },
    { id: "analytics", label: "Analytics", icon: <TrendingUp size={16} /> },
  ];

  const handleProjectCharterClick = () => {
    if (projectId) {
      navigate(`/projects/${projectId}/charter`);
    }
  };

  const handleSprintManagerClick = () => {
    if (projectId) {
      navigate(getSprintManagerUrl(projectId));
    }
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
  };

  const handleNewTaskClick = () => {
    if (activeTab !== "tasks") {
      setActiveTab("tasks");
    }
    setShowTaskModal(true);
  };

  const handleMyTasksClick = () => {
    const params = new URLSearchParams(searchParams);
    params.set("view", "my-tasks");
    params.delete("tab");
    setSearchParams(params, { replace: false });
  };

  const handleBackToLeaderDashboard = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("view");
    if (activeTab !== "overview") {
      params.set("tab", activeTab);
    }
    setSearchParams(params, { replace: false });
  };

  // Handle review task from overview tab - switches to tasks tab and opens the task details modal
  const handleReviewTask = (taskId: string) => {
    if (taskId) {
      setInitialOpenTaskId(taskId);
    }
    setActiveTab("tasks");
  };

  const getActiveComponent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <OverviewTab
            projectName=""
            onReviewTask={handleReviewTask}
            onNavigateToTab={setActiveTab}
            onOpenCreateTask={handleNewTaskClick}
          />
        );
      case "tasks":
        return (
          <TasksTab
            onOpenCreateModal={() => setShowTaskModal(true)}
            showTaskModal={showTaskModal}
            onCloseCreateModal={() => setShowTaskModal(false)}
            initialOpenTaskId={initialOpenTaskId}
            onInitialTaskOpened={() => {
              setInitialOpenTaskId(null);
              const params = new URLSearchParams(searchParams);
              if (params.has("taskId")) {
                params.delete("taskId");
                setSearchParams(params, { replace: true });
              }
            }}
          />
        );
      case "resources":
        return projectId ? <ResourcesTab projectId={projectId} /> : null;
      case "team":
        return <TeamTab projectId={projectId!} />;
      case "analytics":
        return <AnalyticsTab />;
      default:
        return (
          <OverviewTab
            projectName=""
            onNavigateToTab={setActiveTab}
            onOpenCreateTask={handleNewTaskClick}
          />
        );
    }
  };

  if (isLoading || charterLoading) {
    return (
      <div
        className="min-h-screen bg-gray-50 flex items-start justify-center p-6 w-full"
      >
        <DashboardSkeleton />
      </div>
    );
  }

  if (!hasActiveCharter) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-8"
        style={{ backgroundColor: colors.background }}
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-12 h-12 mx-auto mb-4 rounded-full border-2 border-t-transparent"
            style={{
              borderColor: `${colors.primary}40`,
              borderTopColor: colors.primary,
            }}
          />
          <p
            className="text-sm font-medium"
            style={{ color: colors.textSecondary }}
          >
            Redirecting...
          </p>
        </div>
      </div>
    );
  }

  if (isMyTasksView) {
    return (
      <ProjectMemberDashboard
        projectId={projectId}
        isLeaderView={true}
        onBackToLeaderView={handleBackToLeaderDashboard}
      />
    );
  }

  return (
    <div className="min-h-screen">
      {/* Top Bar with Tabs and Buttons in One Line */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="px-3 pt-3 pb-2"
      >
        <div className="flex flex-col gap-3">
          {/* Mobile & Tablet Layout (< 1280px) */}
          <div className="xl:hidden flex flex-col gap-3">
            {/* Tabs as separate action-style buttons */}
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all"
                  style={{
                    background: activeTab === tab.id
                      ? "linear-gradient(135deg, #993300, #CC4400)"
                      : "#FFFFFF",
                    color: activeTab === tab.id ? "#FFFFFF" : "#993300",
                    border: activeTab === tab.id
                      ? "none"
                      : "1px solid rgba(153, 51, 0, 0.2)",
                    boxShadow: activeTab === tab.id
                      ? "0 4px 12px rgba(153, 51, 0, 0.2)"
                      : "none",
                  }}
                >
                  <div style={{ color: activeTab === tab.id ? "#FFFFFF" : "#993300" }}>
                    {tab.icon}
                  </div>
                  <span>{tab.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleMyTasksClick}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: `1px solid rgba(153, 51, 0, 0.25)`,
                  color: "#993300",
                  boxShadow: `0 2px 8px rgba(153, 51, 0, 0.08)`,
                }}
              >
                <CheckSquare size={14} />
                My Tasks
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNewTaskClick}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all"
                style={{
                  background: "linear-gradient(135deg, #993300, #CC4400)",
                  color: "white",
                  boxShadow: `0 4px 12px rgba(153, 51, 0, 0.3)`,
                }}
              >
                <Plus size={14} />
                New Task
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSprintManagerClick}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all"
                style={{
                  background: "linear-gradient(135deg, #CC4400, #E55A1A)",
                  color: "white",
                  boxShadow: `0 4px 12px rgba(204, 68, 0, 0.3)`,
                }}
              >
                <Sprout size={14} />
                Sprints
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleProjectCharterClick}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: `1px solid rgba(153, 51, 0, 0.2)`,
                  color: "#993300",
                }}
              >
                <FileText size={14} />
                Charter
              </motion.button>
            </div>
          </div>

          {/* Desktop Layout (>= 1280px / xl) */}
          <div className="hidden xl:flex xl:items-center justify-between gap-3">
            {/* Desktop Segmented Tab Switchers */}
            <div
              className="flex items-center gap-1 p-1.5 rounded-2xl overflow-x-auto max-w-full scrollbar-none"
              style={{
                backgroundColor: "#F5F0E9",
                border: `1px solid rgba(153, 51, 0, 0.15)`,
              }}
            >
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    relative px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2
                    transition-all duration-200 flex-shrink-0
                  `}
                  style={{
                    backgroundColor: activeTab === tab.id ? "#FFFFFF" : "transparent",
                    color: activeTab === tab.id ? "#993300" : "rgb(124, 94, 66)",
                    boxShadow: activeTab === tab.id ? `0 2px 8px rgba(153, 51, 0, 0.08)` : "none",
                    border: activeTab === tab.id ? `1px solid rgba(153, 51, 0, 0.15)` : "none",
                  }}
                >
                  <div style={{ color: activeTab === tab.id ? "#993300" : "rgb(124, 94, 66)" }}>
                    {tab.icon}
                  </div>
                  <span>{tab.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Desktop Action Buttons */}
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleMyTasksClick}
                className="px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: `1px solid rgba(153, 51, 0, 0.25)`,
                  color: "#993300",
                  boxShadow: `0 2px 8px rgba(153, 51, 0, 0.08)`,
                }}
              >
                <CheckSquare size={14} />
                My Tasks
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNewTaskClick}
                className="px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all"
                style={{
                  background: "linear-gradient(135deg, #993300, #CC4400)",
                  color: "white",
                  boxShadow: `0 4px 12px rgba(153, 51, 0, 0.3)`,
                }}
              >
                <Plus size={14} />
                New Task
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSprintManagerClick}
                className="px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all"
                style={{
                  background: "linear-gradient(135deg, #CC4400, #E55A1A)",
                  color: "white",
                  boxShadow: `0 4px 12px rgba(204, 68, 0, 0.3)`,
                }}
              >
                <Sprout size={14} />
                Sprints
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleProjectCharterClick}
                className="px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: `1px solid rgba(153, 51, 0, 0.2)`,
                  color: "#993300",
                }}
              >
                <FileText size={14} />
                Charter
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="px-3 pb-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{
              duration: 0.3,
              ease: [0.4, 0, 0.2, 1],
            }}
            className="mt-3"
          >
            {getActiveComponent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// Helper components for icons
const CheckCircle = ({ size }: { size: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

export default DashboardIndex;
