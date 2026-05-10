// @/pages/ProjectLeader/Dashboard/overviewTab.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  PieChart as PieChartIcon,
  BarChart3,
  Activity,
  ChevronRight,
  CalendarDays,
  Wallet,
  Award,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getUpcomingMilestones } from "@/services/tms.service";
import { getProjectInfoCard } from "@/services/pis.service";
import { useParams } from "react-router-dom";
import {
  getProjectActivity,
  getProjectProgress,
  getAllProjectTasks,
} from "@/services/tms.service";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface OverviewTabProps {
  projectName: string;
}

// Format currency to INR
const formatINR = (amount: number | string) => {
  if (!amount) return "N/A";
  const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numAmount);
};

// Professional color palette with #993300 as primary
const colors = {
  // Primary brand colors - #993300 (Burnt Orange/Brown)
  primary: {
    main: "#993300",
    light: "#CC4400",
    dark: "#662200",
    hover: "#7F2A00",
    bg: "#FFF5F0",
  },
  secondary: {
    main: "#6366F1",
    light: "#818CF8",
    dark: "#4F46E5",
    bg: "#EEF2FF",
  },
  success: {
    main: "#10B981",
    light: "#34D399",
    dark: "#059669",
    bg: "#ECFDF5",
  },
  warning: {
    main: "#F59E0B",
    light: "#FBBF24",
    dark: "#D97706",
    bg: "#FFFBEB",
  },
  danger: {
    main: "#EF4444",
    light: "#F87171",
    dark: "#DC2626",
    bg: "#FEF2F2",
  },
  info: {
    main: "#8B5CF6",
    light: "#A78BFA",
    dark: "#7C3AED",
    bg: "#F5F3FF",
  },

  // Task status colors
  taskStatus: {
    assigned: "#993300",
    accepted: "#CC4400",
    "in-progress": "#F59E0B",
    submitted: "#8B5CF6",
    "under-review": "#6366F1",
    completed: "#10B981",
    blocked: "#EF4444",
    "blocker-pending": "#F97316",
    negotiation: "#F59E0B",
    missed: "#DC2626",
    failed: "#991B1B",
    rejected: "#DC2626",
  },

  // Neutral colors
  neutral: {
    0: "#FFFFFF",
    50: "#F9FAFB",
    100: "#F3F4F6",
    200: "#E5E7EB",
    300: "#D1D5DB",
    400: "#9CA3AF",
    500: "#6B7280",
    600: "#4B5563",
    700: "#374151",
    800: "#1F2937",
    900: "#111827",
    950: "#030712",
  },

  // Text colors
  text: {
    primary: "#111827",
    secondary: "#4B5563",
    tertiary: "#6B7280",
    disabled: "#9CA3AF",
    inverse: "#FFFFFF",
  },

  // Border & Divider
  border: "#E5E7EB",
  divider: "#F3F4F6",
  shadow: "rgba(0, 0, 0, 0.08)",

  // Backgrounds
  background: "#F9FAFB",
  surface: "#FFFFFF",
  highlight: "#F9FAFB",
};

// Color dots by action type
const actionColors: Record<string, string> = {
  TASK_CREATED: colors.primary.main,
  TASK_EDITED: colors.warning.main,
  TASK_COMPLETED: colors.success.main,
  TASK_DELETED: colors.danger.main,
  APPROVE_WORK: colors.success.main,
  TASK_REJECTED: colors.danger.main,
  REJECT_TASK: colors.danger.main,
  NEGOTIATION_REQUESTED: colors.warning.main,
  NEGOTIATE: colors.warning.main,
  SUBTASK_SUBMITTED: colors.primary.main,
};

// Interface for task status count
interface TaskStatusCount {
  status: string;
  count: number;
  color: string;
}

const OverviewTab: React.FC<OverviewTabProps> = () => {
  const { projectId } = useParams();
  const [upcomingMilestones, setUpcomingMilestones] = useState<any[]>([]);
  const [loadingMilestones, setLoadingMilestones] = useState(false);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);

  const [projectInfo, setProjectInfo] = useState<any>(null);
  const [loadingProjectInfo, setLoadingProjectInfo] = useState(false);

  // Project progress state
  const [projectProgress, setProjectProgress] = useState<any>({
    overallProgress: 0,
    csfBreakdown: [],
  });
  const [loadingProgress, setLoadingProgress] = useState(false);

  // State for task status distribution
  const [taskStatusData, setTaskStatusData] = useState<TaskStatusCount[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  // Fetch project progress
  useEffect(() => {
    const fetchProjectProgress = async () => {
      if (!projectId) return;

      try {
        setLoadingProgress(true);
        const response = await getProjectProgress(projectId);

        if (response?.data) {
          console.log("Project Progress Data:", response.data);
          setProjectProgress(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch project progress:", err);
      } finally {
        setLoadingProgress(false);
      }
    };

    fetchProjectProgress();
  }, [projectId]);

  // Fetch project info
  useEffect(() => {
    const fetchProjectInfo = async () => {
      if (!projectId) return;

      try {
        setLoadingProjectInfo(true);
        const data = await getProjectInfoCard(projectId);

        if (data) {
          setProjectInfo(data);
        }
      } catch (err) {
        console.error("Failed to fetch project info:", err);
      } finally {
        setLoadingProjectInfo(false);
      }
    };

    fetchProjectInfo();
  }, [projectId]);

  // Fetch tasks for status distribution
  useEffect(() => {
    const fetchTasksForStatus = async () => {
      if (!projectId) return;

      try {
        setLoadingTasks(true);
        const response = await getAllProjectTasks(projectId);

        let apiTasks: any[] = [];

        if (response?.data && typeof response.data === "object") {
          const responseData = response.data as Record<string, unknown>;

          if (Array.isArray(responseData.data)) {
            apiTasks = responseData.data;
          } else if (Array.isArray(responseData.tasks)) {
            apiTasks = responseData.tasks;
          } else if (Array.isArray(responseData.items)) {
            apiTasks = responseData.items;
          } else if (Array.isArray(response.data)) {
            apiTasks = response.data;
          }
        }

        if (Array.isArray(apiTasks) && apiTasks.length > 0) {
          // Count tasks by status
          const statusCounts: Record<string, number> = {};

          apiTasks.forEach((task: any) => {
            let rawStatus =
              task.status?.toLowerCase().replace(/_/g, "-") || "assigned";

            // Normalize status strings
            let normalizedStatus = rawStatus;
            if (rawStatus === "not-started") normalizedStatus = "assigned";
            if (rawStatus === "in-progress") normalizedStatus = "in-progress";
            if (rawStatus === "under-review") normalizedStatus = "under-review";

            statusCounts[normalizedStatus] =
              (statusCounts[normalizedStatus] || 0) + 1;
          });

          // Transform to array for pie chart
          const transformedData: TaskStatusCount[] = Object.entries(
            statusCounts,
          ).map(([status, count]) => ({
            status: status
              .replace(/-/g, " ")
              .replace(/\b\w/g, (l) => l.toUpperCase()),
            count,
            color:
              colors.taskStatus[status as keyof typeof colors.taskStatus] ||
              colors.neutral[400],
          }));

          setTaskStatusData(transformedData);
        } else {
          setTaskStatusData([]);
        }
      } catch (err) {
        console.error("Failed to fetch tasks for status:", err);
        setTaskStatusData([]);
      } finally {
        setLoadingTasks(false);
      }
    };

    fetchTasksForStatus();
  }, [projectId]);

  useEffect(() => {
    const fetchRecentActivity = async () => {
      if (!projectId) return;

      try {
        setLoadingActivity(true);
        const res = await getProjectActivity(projectId, 5);

        if (res.data.success) {
          setRecentActivities(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch activity:", err);
      } finally {
        setLoadingActivity(false);
      }
    };

    fetchRecentActivity();
  }, [projectId]);

  useEffect(() => {
    if (!projectId) return;

    const fetchMilestones = async () => {
      try {
        setLoadingMilestones(true);

        const res = await getUpcomingMilestones(projectId);

        if (res.data.success) {
          setUpcomingMilestones(res.data.data);
        }
      } catch (error) {
        console.error("Failed to load milestones:", error);
      } finally {
        setLoadingMilestones(false);
      }
    };

    fetchMilestones();
  }, [projectId]);

  // Format stat items for the top row
  const getStatItems = () => {
    if (loadingProjectInfo) {
      return [
        {
          icon: CalendarDays,
          label: "Start Date",
          value: "Loading...",
          color: colors.primary.main,
        },
        {
          icon: CalendarDays,
          label: "End Date",
          value: "Loading...",
          color: colors.danger.main,
        },
        {
          icon: Clock,
          label: "Duration",
          value: "Loading...",
          color: colors.warning.main,
        },
        {
          icon: Wallet,
          label: "Budget",
          value: "Loading...",
          color: colors.secondary.main,
        },
        {
          icon: Award,
          label: "Success Factors",
          value: "Loading...",
          color: colors.info.main,
        },
        {
          icon: Users,
          label: "Team Size",
          value: "Loading...",
          color: colors.success.main,
        },
      ];
    }

    if (!projectInfo) {
      return [
        {
          icon: CalendarDays,
          label: "Start Date",
          value: "N/A",
          color: colors.primary.main,
        },
        {
          icon: CalendarDays,
          label: "End Date",
          value: "N/A",
          color: colors.danger.main,
        },
        {
          icon: Clock,
          label: "Duration",
          value: "N/A",
          color: colors.warning.main,
        },
        {
          icon: Wallet,
          label: "Budget",
          value: "N/A",
          color: colors.secondary.main,
        },
        {
          icon: Award,
          label: "Success Factors",
          value: "N/A",
          color: colors.info.main,
        },
        {
          icon: Users,
          label: "Team Size",
          value: "N/A",
          color: colors.success.main,
        },
      ];
    }

    return [
      {
        icon: CalendarDays,
        label: "Start Date",
        value: projectInfo.start
          ? new Date(projectInfo.start).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "N/A",
        color: colors.primary.main,
      },
      {
        icon: CalendarDays,
        label: "End Date",
        value: projectInfo.end
          ? new Date(projectInfo.end).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "N/A",
        color: colors.danger.main,
      },
      {
        icon: Clock,
        label: "Duration",
        value: projectInfo.duration || "N/A",
        color: colors.warning.main,
      },
      {
        icon: Wallet,
        label: "Budget",
        value: projectInfo.budget ? formatINR(projectInfo.budget) : "N/A",
        color: colors.secondary.main,
      },
      {
        icon: Award,
        label: "Success Factors",
        value: projectInfo.csfs?.toString() || "0",
        color: colors.info.main,
      },
      {
        icon: Users,
        label: "Team Size",
        value: projectInfo.team?.toString() || "0",
        color: colors.success.main,
      },
    ];
  };

  // Custom tooltip for pie chart - only shows status name and count
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="rounded-lg px-3 py-1.5 shadow-lg"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}
        >
          <p
            className="text-sm font-medium"
            style={{ color: colors.text.primary }}
          >
            {payload[0].name}: {payload[0].value} task{payload[0].value !== 1 ? 's' : ''}
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom label renderer for pie chart - shows status names directly on the chart
  const renderCustomLabel = ({ name, cx, cy, midAngle, outerRadius }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 25;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    
    // Format the name to be displayed
    let displayName = name;
    
    return (
      <text 
        x={x} 
        y={y} 
        fill={colors.text.primary}
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-xs font-semibold"
        style={{ fontSize: '12px' }}
      >
        {displayName}
      </text>
    );
  };

  return (
    <>
      {/* Top Row: Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
        {getStatItems().map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-xl p-3 sm:p-4 transition-all duration-200 hover:shadow-md"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 1px 2px ${colors.shadow}`,
              }}
            >
              <div className="flex items-start justify-between mb-2">
                <div
                  className="p-1.5 sm:p-2 rounded-lg"
                  style={{ backgroundColor: `${stat.color}10` }}
                >
                  <IconComponent
                    size={16}
                    className="sm:w-5 sm:h-5"
                    style={{ color: stat.color }}
                  />
                </div>
              </div>
              <p
                className="text-xs font-medium mb-1"
                style={{ color: colors.text.tertiary }}
              >
                {stat.label}
              </p>
              <p
                className="text-sm font-bold truncate"
                style={{ color: colors.text.primary }}
              >
                {stat.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Row 1: Recent Activity & Upcoming Milestones - Independent heights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 items-start">
        {/* Recent Activity Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-xl overflow-hidden"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`,
          }}
        >
          <div
            className="flex items-center justify-between p-4 sm:p-5 border-b"
            style={{ borderColor: colors.divider }}
          >
            <h3
              className="text-base font-semibold flex items-center gap-2"
              style={{ color: colors.text.primary }}
            >
              <Activity size={18} style={{ color: colors.primary.main }} />
              Recent Activity
            </h3>
            <button
              className="text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: colors.primary.main }}
            >
              View All
            </button>
          </div>

          <div className="p-4 sm:p-5">
            {loadingActivity ? (
              <div className="flex flex-col items-center justify-center py-8">
                <div
                  className="w-6 h-6 border-2 rounded-full animate-spin"
                  style={{
                    borderTopColor: colors.primary.main,
                    borderRightColor: colors.border,
                  }}
                ></div>
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.text.tertiary }}
                >
                  Loading activity...
                </p>
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Activity size={32} style={{ color: colors.text.disabled }} />
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.text.tertiary }}
                >
                  No recent activity
                </p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {recentActivities.slice(0, 5).map((activity, index) => (
                  <div key={index} className="flex gap-3 items-start group">
                    <div
                      className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0 transition-all group-hover:scale-125"
                      style={{
                        backgroundColor:
                          actionColors[activity.actionType] ||
                          colors.primary.main,
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: colors.text.primary }}
                      >
                        <span className="font-semibold">
                          {activity.performedBy}
                        </span>
                        <span
                          className="mx-1"
                          style={{ color: colors.text.tertiary }}
                        >
                          •
                        </span>
                        {activity.message}
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: colors.text.tertiary }}
                      >
                        {activity.timeAgo}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Upcoming Milestones Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl overflow-hidden"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`,
          }}
        >
          <div
            className="flex items-center justify-between p-4 sm:p-5 border-b"
            style={{ borderColor: colors.divider }}
          >
            <h3
              className="text-base font-semibold flex items-center gap-2"
              style={{ color: colors.text.primary }}
            >
              <Calendar size={18} style={{ color: colors.primary.main }} />
              Upcoming Milestones
            </h3>
            <ChevronRight size={16} style={{ color: colors.text.tertiary }} />
          </div>

          <div className="p-4 sm:p-5">
            {loadingMilestones ? (
              <div className="flex flex-col items-center justify-center py-8">
                <div
                  className="w-6 h-6 border-2 rounded-full animate-spin"
                  style={{
                    borderTopColor: colors.primary.main,
                    borderRightColor: colors.border,
                  }}
                ></div>
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.text.tertiary }}
                >
                  Loading milestones...
                </p>
              </div>
            ) : upcomingMilestones.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Calendar size={32} style={{ color: colors.text.disabled }} />
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.text.tertiary }}
                >
                  No upcoming milestones
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingMilestones.slice(0, 4).map((milestone, index) => {
                  const isOnTrack = milestone.status === "on_track";
                  const dueDate = new Date(milestone.dueDate);
                  const isOverdue = dueDate < new Date() && !isOnTrack;

                  return (
                    <div
                      key={index}
                      className="p-3 rounded-lg transition-all hover:shadow-sm"
                      style={{
                        backgroundColor: colors.highlight,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-sm font-semibold truncate"
                            style={{ color: colors.text.primary }}
                          >
                            {milestone.title}
                          </p>
                          <p
                            className="text-xs mt-1"
                            style={{ color: colors.text.tertiary }}
                          >
                            Due:{" "}
                            {dueDate.toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <div
                          className="text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap"
                          style={{
                            backgroundColor: isOnTrack
                              ? `${colors.success.main}10`
                              : isOverdue
                                ? `${colors.danger.main}10`
                                : `${colors.warning.main}10`,
                            color: isOnTrack
                              ? colors.success.main
                              : isOverdue
                                ? colors.danger.main
                                : colors.warning.main,
                          }}
                        >
                          {isOnTrack
                            ? "On Track"
                            : isOverdue
                              ? "Overdue"
                              : "At Risk"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Row 2: Project Progress and Task Status Pie Chart - Independent heights */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6 mb-6 items-start">
        {/* Project Progress - 60% */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-3 rounded-xl overflow-hidden"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`,
          }}
        >
          <div
            className="p-4 sm:p-5 border-b"
            style={{ borderColor: colors.divider }}
          >
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h3
                className="text-base font-semibold flex items-center gap-2"
                style={{ color: colors.text.primary }}
              >
                <BarChart3 size={18} style={{ color: colors.primary.main }} />
                Project Progress
              </h3>
              <div className="text-right">
                <p className="text-xs" style={{ color: colors.text.tertiary }}>
                  Overall Completion
                </p>
                <p
                  className="text-2xl font-bold"
                  style={{ color: colors.primary.main }}
                >
                  {loadingProgress
                    ? "..."
                    : projectProgress?.overallProgress || 0}
                  %
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {/* Progress Bar */}
            <div className="mb-5">
              <div
                className="relative h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: colors.divider }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${loadingProgress ? 0 : projectProgress?.overallProgress || 0}%`,
                  }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="absolute h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${colors.primary.main}, ${colors.secondary.main})`,
                  }}
                />
              </div>
            </div>

            {/* CSF Breakdown from Progress API */}
            <div>
              <p
                className="text-sm font-medium mb-3"
                style={{ color: colors.text.secondary }}
              >
                Critical Success Factors Progress
              </p>

              {loadingProgress ? (
                <div className="flex flex-col items-center justify-center py-6">
                  <div
                    className="w-5 h-5 border-2 rounded-full animate-spin"
                    style={{
                      borderTopColor: colors.primary.main,
                      borderRightColor: colors.border,
                    }}
                  ></div>
                  <p
                    className="text-sm mt-2"
                    style={{ color: colors.text.tertiary }}
                  >
                    Loading progress data...
                  </p>
                </div>
              ) : projectProgress?.csfBreakdown &&
                projectProgress.csfBreakdown.length > 0 ? (
                <div className="space-y-3">
                  {projectProgress.csfBreakdown.map(
                    (csf: any, index: number) => {
                      const colorPalette = [
                        colors.primary.main,
                        colors.secondary.main,
                        colors.info.main,
                        colors.success.main,
                        colors.warning.main,
                      ];
                      return (
                        <div key={csf.csfId || index} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span
                              className="text-sm truncate flex-1"
                              style={{ color: colors.text.secondary }}
                            >
                              {csf.name}
                            </span>
                            <div className="flex items-center gap-2 ml-2">
                              <span
                                className="text-sm font-semibold"
                                style={{ color: colors.text.primary }}
                              >
                                {csf.progress || 0}%
                              </span>
                              <span
                                className="text-xs px-1.5 py-0.5 rounded"
                                style={{
                                  backgroundColor: `${colors.text.tertiary}10`,
                                  color: colors.text.tertiary,
                                }}
                              >
                                w:{csf.weight}
                              </span>
                            </div>
                          </div>
                          <div
                            className="h-1.5 rounded-full overflow-hidden"
                            style={{ backgroundColor: colors.divider }}
                          >
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${csf.progress || 0}%` }}
                              transition={{ duration: 0.6, delay: 0.2 }}
                              className="h-full rounded-full"
                              style={{
                                backgroundColor:
                                  colorPalette[index % colorPalette.length],
                              }}
                            />
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6">
                  <BarChart3
                    size={32}
                    style={{ color: colors.text.disabled }}
                  />
                  <p
                    className="text-sm mt-2"
                    style={{ color: colors.text.tertiary }}
                  >
                    No progress data available
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Task Status Distribution Pie Chart - 40% */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 rounded-xl overflow-hidden"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`,
          }}
        >
          <div
            className="p-4 sm:p-5 border-b"
            style={{ borderColor: colors.divider }}
          >
            <h3
              className="text-base font-semibold flex items-center gap-2"
              style={{ color: colors.text.primary }}
            >
              <PieChartIcon size={18} style={{ color: colors.primary.main }} />
              Task Status Distribution
            </h3>
          </div>

          <div className="p-4 sm:p-5">
            {loadingTasks ? (
              <div className="flex flex-col items-center justify-center py-8">
                <div
                  className="w-6 h-6 border-2 rounded-full animate-spin"
                  style={{
                    borderTopColor: colors.primary.main,
                    borderRightColor: colors.border,
                  }}
                ></div>
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.text.tertiary }}
                >
                  Loading tasks...
                </p>
              </div>
            ) : taskStatusData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <PieChartIcon
                  size={32}
                  style={{ color: colors.text.disabled }}
                />
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.text.tertiary }}
                >
                  No tasks available
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                {/* Regular Pie Chart with NO gaps between colors */}
                <div className="w-full h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={taskStatusData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        paddingAngle={0}
                        dataKey="count"
                        label={renderCustomLabel}
                        labelLine={true}
                      >
                        {taskStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default OverviewTab;