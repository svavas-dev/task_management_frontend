// @/pages/ProjectLeader/Dashboard/index.tsx

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getProjectById,
  getActiveProjectCharter,
} from "@/services/pis.service";
import OverviewTab from "@/pages/ProjectLeader/Dashboard/overviewTab";
import TasksTab from "@/pages/ProjectLeader/Dashboard/TasksTab/index";
import ResourcesTab from "@/pages/ProjectLeader/Dashboard/ResourcesTab/index";
import TeamTab from "@/pages/ProjectLeader/Dashboard/TeamTab/index";
import CollaborationTab from "@/pages/ProjectLeader/Dashboard/collaborationTab";
import AnalyticsTab from "@/pages/ProjectLeader/Dashboard/analyticsTab";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import {
  Users,
  FileText,
  ArrowRight,
  Target,
  TrendingUp,
  Settings,
  MessageSquare,
  Sprout,
  Plus,
} from "lucide-react";
import { getSprintManagerUrl } from "@/config/routes";

const DashboardIndex: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Updated color palette with #993300 as primary
  const colors = {
    // Primary colors - #993300 based
    primary: "#993300", // Rich burnt orange/brown
    primaryLight: "#CC4400", // Lighter burnt orange
    primaryDark: "#662200", // Darker burnt orange

    // Secondary colors - Warm neutrals
    secondary: "rgb(181, 153, 127)", // Warm taupe
    tertiary: "rgb(198, 175, 154)", // Soft beige

    // Background colors
    background: "rgb(245, 240, 233)", // Warm cream background
    surface: "rgb(255, 253, 250)", // Almost white surface
    cardBg: "rgb(251, 247, 242)", // Slightly tinted card background

    // Text colors - All from the brown family
    textPrimary: "rgb(79, 60, 42)", // Deep brown for primary text
    textSecondary: "rgb(124, 94, 66)", // Medium brown
    textTertiary: "rgb(156, 133, 109)", // Light brown for subtle text
    textLight: "rgb(198, 175, 154)", // Very light brown for disabled

    // Accent colors - Subtle, harmonious
    accentWarm: "#CC4400", // Warm amber-brown (matching new theme)
    accentCool: "rgb(156, 141, 124)", // Cool taupe
    success: "rgb(135, 157, 115)", // Muted sage green
    warning: "rgb(204, 160, 85)", // Golden amber
    danger: "rgb(200, 130, 120)", // Muted coral
    info: "rgb(138, 158, 188)", // Muted blue

    // UI elements
    border: "rgba(153, 51, 0, 0.15)", // #993300 based borders
    divider: "rgba(153, 51, 0, 0.08)", // Very subtle #993300 dividers
    shadow: "rgba(0, 0, 0, 0.04)", // Soft shadow
    shadowStrong: "rgba(0, 0, 0, 0.08)", // Stronger shadow

    // Gradients - Updated with #993300
    gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)",
    gradientSecondary: "linear-gradient(135deg, #CC4400, #E55A1A)",
    gradientSubtle:
      "linear-gradient(135deg, rgba(153, 51, 0, 0.05), rgba(204, 68, 0, 0.05))",
  };

  const getInitialTab = () => {
    const tabFromUrl = searchParams.get("tab");
    const validTabs = [
      "overview",
      "tasks",
      "resources",
      "team",
      "collaboration",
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
      const response = await getActiveProjectCharter(projectId);

      if (response.data && typeof response.data === "object") {
        const charterData =
          response.data.charter || response.data.data || response.data;

        if (charterData && typeof charterData === "object") {
          const isCharterValid =
            (Object.keys(charterData).length > 0 && charterData.id) ||
            charterData.projectId ||
            charterData.charterTitle ||
            charterData.status ||
            (Array.isArray(charterData) && charterData.length > 0);

          setHasActiveCharter(isCharterValid);
        } else {
          setHasActiveCharter(false);
        }
      } else {
        setHasActiveCharter(false);
      }
    } catch (error: unknown) {
      console.error("Error in charter check:", error);

      const axiosError = error as { response?: { status: number } };
      if (axiosError.response) {
        if (
          axiosError.response.status === 404 ||
          axiosError.response.status === 204
        ) {
          setHasActiveCharter(false);
        } else {
          setHasActiveCharter(false);
        }
      } else {
        setHasActiveCharter(false);
      }
    } finally {
      setCharterLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchProjectName();
      checkActiveCharter();
    } else {
      setIsLoading(false);
      setCharterLoading(false);
    }
  }, [projectId, fetchProjectName, checkActiveCharter]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (activeTab === "overview") {
      params.delete("tab");
    } else {
      params.set("tab", activeTab);
    }
    setSearchParams(params, { replace: true });
  }, [activeTab, setSearchParams, searchParams]);

  const tabs = [
    { id: "overview", label: "Overview", icon: <Target size={16} /> },
    { id: "tasks", label: "Tasks", icon: <CheckCircle size={16} /> },
    { id: "resources", label: "Resources", icon: <Settings size={16} /> },
    { id: "team", label: "Team", icon: <Users size={16} /> },
    {
      id: "collaboration",
      label: "Collaboration",
      icon: <MessageSquare size={16} />,
    },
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

  const handleCreateCharterClick = () => {
    if (projectId) {
      navigate(`/projects/${projectId}/charter`);
    }
  };

  const handleNewTaskClick = () => {
    if (activeTab !== "tasks") {
      setActiveTab("tasks");
    }
    setShowTaskModal(true);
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
        return <OverviewTab projectName="" onReviewTask={handleReviewTask} />;
      case "tasks":
        return (
          <TasksTab
            onOpenCreateModal={() => setShowTaskModal(true)}
            showTaskModal={showTaskModal}
            onCloseCreateModal={() => setShowTaskModal(false)}
            initialOpenTaskId={initialOpenTaskId}
            onInitialTaskOpened={() => setInitialOpenTaskId(null)}
          />
        );
      case "resources":
        return projectId ? <ResourcesTab projectId={projectId} /> : null;
      case "team":
        return <TeamTab projectId={projectId!} />;
      case "collaboration":
        return <CollaborationTab />;
      case "analytics":
        return <AnalyticsTab />;
      default:
        return <OverviewTab projectName="" />;
    }
  };

  if (isLoading || charterLoading) {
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
            Preparing your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!hasActiveCharter) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ backgroundColor: colors.background }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <div
            className="rounded-2xl p-8 text-center"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 20px 60px ${colors.shadow}`,
            }}
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{
                backgroundColor: `${colors.primary}10`,
              }}
            >
              <FileText size={24} style={{ color: colors.primary }} />
            </motion.div>
            <h1
              className="text-xl font-semibold mb-3"
              style={{ color: colors.textPrimary }}
            >
              Project Charter Required
            </h1>
            <p
              className="text-sm mb-6 leading-relaxed"
              style={{ color: colors.textSecondary }}
            >
              Create a comprehensive project charter to establish scope,
              objectives, and team structure before proceeding.
            </p>

            <div className="flex items-center justify-center gap-3 mb-8">
              {["Objectives", "Scope", "Team"].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="px-3 py-2 rounded-lg"
                  style={{
                    backgroundColor: colors.tertiary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div
                    className="text-xs font-medium"
                    style={{ color: colors.textPrimary }}
                  >
                    {item}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCreateCharterClick}
                className="w-full px-5 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all"
                style={{
                  background: colors.gradientPrimary,
                  color: "white",
                  boxShadow: `0 4px 20px ${colors.primary}30`,
                }}
              >
                <FileText size={16} />
                Create Project Charter
                <ArrowRight size={16} />
              </motion.button>

              <button
                onClick={checkActiveCharter}
                className="w-full px-5 py-3 rounded-xl text-sm transition-colors"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                }}
              >
                Refresh Status
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Top Bar with Tabs and Buttons in One Line */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="px-8 pt-8 pb-4"
      >
        <div className="flex items-center justify-between">
          {/* Tab Switchers - Updated Colors */}
          <div
            className="flex items-center gap-1 p-1.5 rounded-2xl"
            style={{
              backgroundColor: "#F5F0E9", // Warm cream background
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
                  transition-all duration-200
                `}
                style={{
                  backgroundColor:
                    activeTab === tab.id ? "#FFFFFF" : "transparent",
                  color: activeTab === tab.id ? "#993300" : "rgb(124, 94, 66)",
                  boxShadow:
                    activeTab === tab.id
                      ? `0 2px 8px rgba(153, 51, 0, 0.08)`
                      : "none",
                  border:
                    activeTab === tab.id
                      ? `1px solid rgba(153, 51, 0, 0.15)`
                      : "none",
                }}
              >
                <div
                  style={{
                    color:
                      activeTab === tab.id ? "#993300" : "rgb(124, 94, 66)",
                  }}
                >
                  {tab.icon}
                </div>
                <span>{tab.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Action Buttons - Updated Colors */}
          <div className="flex items-center gap-2">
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
      </motion.div>

      {/* Main Content Area */}
      <div className="px-8 pb-8">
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
            className="mt-6"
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
