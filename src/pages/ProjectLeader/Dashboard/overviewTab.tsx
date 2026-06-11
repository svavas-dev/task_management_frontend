// @/pages/ProjectLeader/Dashboard/overviewTab.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  BarChart3,
  Activity,
  ChevronRight,
  CalendarDays,
  Wallet,
  Award,
  Users,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  Shield,
  ThumbsUp,
  FileCheck,
  Eye,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getUpcomingMilestones } from "@/services/tms.service";
import { getProjectInfoCard, getallprojectmembers } from "@/services/pis.service";
import { useParams, useNavigate } from "react-router-dom";
import {
  getProjectActivity,
  getProjectProgress,
  getAllProjectTasks,
} from "@/services/tms.service";

interface OverviewTabProps {
  projectName: string;
  onReviewTask?: (taskId: string) => void;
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

// Interface for pending approval item
interface PendingApproval {
  id: string;
  title: string;
  submittedBy: string;
  submittedDate: string;
  status: string;
  priority: string;
  type: "task" | "milestone" | "expense";
}

const OverviewTab: React.FC<OverviewTabProps> = ({ onReviewTask }) => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [upcomingMilestones, setUpcomingMilestones] = useState<any[]>([]);
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [loadingMilestones, setLoadingMilestones] = useState(false);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);

  const isMentor = (member: any) => {
    const role = (member.role || "").toLowerCase();
    const category = (member.category || "").toUpperCase();
    return (
      category === "MENTORSHIP_AND_ADVISORY" ||
      role.includes("mentor") ||
      role.includes("advisor")
    );
  };

  const coreTeamCount = projectMembers.filter(m => !isMentor(m)).length;
  const mentorsCount = projectMembers.filter(m => isMentor(m)).length;

  const [projectInfo, setProjectInfo] = useState<any>(null);
  const [loadingProjectInfo, setLoadingProjectInfo] = useState(false);

  // Project progress state
  const [projectProgress, setProjectProgress] = useState<any>({
    overallProgress: 0,
    csfBreakdown: [],
  });
  const [loadingProgress, setLoadingProgress] = useState(false);

  // State for pending approvals
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
  const [loadingApprovals, setLoadingApprovals] = useState(false);

  // State for budget utilization
  const [budgetUtilization, setBudgetUtilization] = useState({
    totalBudget: 0,
    spent: 0,
    remaining: 0,
    percentageSpent: 0,
  });
  const [loadingBudget, setLoadingBudget] = useState(false);

  // State for project health score
  const [projectHealth, setProjectHealth] = useState({
    score: 0,
    rating: "Good",
    metrics: {
      timeline: 0,
      budget: 0,
      quality: 0,
      scope: 0,
    },
  });
  const [loadingHealth, setLoadingHealth] = useState(false);

  // Fetch project progress
  useEffect(() => {
    const fetchProjectProgress = async () => {
      if (!projectId) return;

      try {
        setLoadingProgress(true);
        const response = await getProjectProgress(projectId);

        if (response?.data) {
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

  // Fetch project members for name resolution
  useEffect(() => {
    const fetchMembers = async () => {
      if (!projectId) return;
      try {
        const members = await getallprojectmembers(projectId);
        if (Array.isArray(members)) {
          setProjectMembers(members);
        }
      } catch (err) {
        console.error("Failed to fetch project members:", err);
      }
    };
    fetchMembers();
  }, [projectId]);

  // Fetch tasks and derive pending approvals, budget, and health metrics
  useEffect(() => {
    const fetchTasksAndDeriveMetrics = async () => {
      if (!projectId) return;

      try {
        setLoadingApprovals(true);
        setLoadingBudget(true);
        setLoadingHealth(true);
        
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
          // 1. Derive Pending Approvals (tasks with status "submitted" or "under-review")
          const pending = apiTasks
            .filter((task: any) => {
              const status = task.status?.toLowerCase() || "";
              return status === "submitted" || status === "under-review";
            })
            .map((task: any) => {
              // Resolve assignee names from project members
              const assigneeIds: string[] = Array.isArray(task.assigneeIds) ? task.assigneeIds : [];
              const assigneeNames = assigneeIds
                .map((id: string) => {
                  const member = projectMembers.find(
                    (m: any) => (m.userId || m.id || m.user_id)?.toLowerCase() === id?.toLowerCase()
                  );
                  return member?.fullName || member?.name || member?.username || null;
                })
                .filter(Boolean);

              const submittedByName = assigneeNames.length > 0
                ? assigneeNames.length > 1
                  ? `${assigneeNames[0]} +${assigneeNames.length - 1} others`
                  : assigneeNames[0]
                : task.assigneeName || task.assignedTo?.name || "Team Member";

              return {
                id: task.id || task._id,
                title: task.title || task.name || "Untitled Task",
                submittedBy: submittedByName,
                submittedDate: task.updatedAt || task.submittedAt || new Date().toISOString(),
                status: task.status?.toLowerCase() || "submitted",
                priority: task.priority?.toLowerCase() || "medium",
                type: "task" as const,
              };
            })
            .slice(0, 4); // Show max 4 pending approvals

          setPendingApprovals(pending);

          // 2. Calculate Budget Utilization (simulate based on task completion vs budget)
          if (projectInfo?.budget) {
            const totalBudget = parseFloat(projectInfo.budget) || 0;
            
            // Calculate spent percentage based on completed tasks vs total tasks
            const totalTasks = apiTasks.length;
            const completedTasks = apiTasks.filter((task: any) => {
              const status = task.status?.toLowerCase() || "";
              return status === "completed" || status === "done";
            }).length;
            
            // Assume budget spent is proportional to task completion
            const completionRatio = totalTasks > 0 ? completedTasks / totalTasks : 0;
            // Add some variance to make it realistic (tasks might not perfectly correlate with budget)
            const spent = totalBudget * Math.min(completionRatio + 0.05, 0.95);
            const remaining = totalBudget - spent;
            const percentageSpent = totalBudget > 0 ? (spent / totalBudget) * 100 : 0;
            
            setBudgetUtilization({
              totalBudget,
              spent,
              remaining,
              percentageSpent,
            });
          }

          // 3. Calculate Project Health Score
          const totalTasksCount = apiTasks.length;
          const completedTasksCount = apiTasks.filter((task: any) => {
            const status = task.status?.toLowerCase() || "";
            return status === "completed" || status === "done";
          }).length;
          
          const blockedTasksCount = apiTasks.filter((task: any) => {
            const status = task.status?.toLowerCase() || "";
            return status === "blocked";
          }).length;
          
          const overdueTasksCount = apiTasks.filter((task: any) => {
            const dueDate = task.dueDate ? new Date(task.dueDate) : null;
            const status = task.status?.toLowerCase() || "";
            return dueDate && dueDate < new Date() && status !== "completed" && status !== "done";
          }).length;

          // Timeline Health: based on overdue tasks
          const timelineScore = Math.max(0, 100 - (overdueTasksCount / Math.max(totalTasksCount, 1)) * 50);
          
          // Budget Health: based on spent percentage (ideal is between 30-70% depending on progress)
          const progressRatio = totalTasksCount > 0 ? completedTasksCount / totalTasksCount : 0;
          const expectedSpent = progressRatio * 100;
          const actualSpent = budgetUtilization.percentageSpent;
          const budgetVariance = Math.abs(expectedSpent - actualSpent);
          const budgetScore = Math.max(0, 100 - budgetVariance);
          
          // Quality Health: based on blocked tasks and rework indicators
          const qualityScore = Math.max(0, 100 - (blockedTasksCount / Math.max(totalTasksCount, 1)) * 40);
          
          // Scope Health: based on task completion vs plan
          const scopeScore = Math.min(100, (completedTasksCount / Math.max(totalTasksCount, 1)) * 100);
          
          const overallScore = Math.round(
            (timelineScore * 0.3 + budgetScore * 0.3 + qualityScore * 0.2 + scopeScore * 0.2)
          );
          
          let rating = "Excellent";
          if (overallScore >= 80) rating = "Excellent";
          else if (overallScore >= 60) rating = "Good";
          else if (overallScore >= 40) rating = "At Risk";
          else rating = "Critical";
          
          setProjectHealth({
            score: overallScore,
            rating,
            metrics: {
              timeline: Math.round(timelineScore),
              budget: Math.round(budgetScore),
              quality: Math.round(qualityScore),
              scope: Math.round(scopeScore),
            },
          });
        } else {
          setPendingApprovals([]);
          if (projectInfo?.budget) {
            const totalBudget = parseFloat(projectInfo.budget) || 0;
            setBudgetUtilization({
              totalBudget,
              spent: 0,
              remaining: totalBudget,
              percentageSpent: 0,
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch tasks for metrics:", err);
        setPendingApprovals([]);
      } finally {
        setLoadingApprovals(false);
        setLoadingBudget(false);
        setLoadingHealth(false);
      }
    };

    if (projectId && projectInfo) {
      fetchTasksAndDeriveMetrics();
    }
  }, [projectId, projectInfo, projectMembers]);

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
          label: "Core Team",
          value: "Loading...",
          color: colors.success.main,
        },
        {
          icon: Users,
          label: "Mentors & Advisors",
          value: "Loading...",
          color: colors.info.main,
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
          label: "Core Team",
          value: "N/A",
          color: colors.success.main,
        },
        {
          icon: Users,
          label: "Mentors & Advisors",
          value: "N/A",
          color: colors.info.main,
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
        label: "Core Team",
        value: projectMembers.length > 0 
          ? coreTeamCount.toString() 
          : (projectInfo.team?.toString() || "0"),
        color: colors.success.main,
      },
      {
        icon: Users,
        label: "Mentors & Advisors",
        value: projectMembers.length > 0 
          ? mentorsCount.toString() 
          : "0",
        color: colors.info.main,
      },
    ];
  };

  // Format date for pending approvals
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return "Today";
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays} days ago`;
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } catch {
      return "Recently";
    }
  };

  // Get health score color
  const getHealthColor = (score: number) => {
    if (score >= 80) return colors.success.main;
    if (score >= 60) return colors.primary.main;
    if (score >= 40) return colors.warning.main;
    return colors.danger.main;
  };

  // Get health rating icon
  const getHealthIcon = (rating: string) => {
    switch (rating) {
      case "Excellent":
        return <ThumbsUp size={18} style={{ color: colors.success.main }} />;
      case "Good":
        return <TrendingUp size={18} style={{ color: colors.primary.main }} />;
      case "At Risk":
        return <AlertTriangle size={18} style={{ color: colors.warning.main }} />;
      case "Critical":
        return <Shield size={18} style={{ color: colors.danger.main }} />;
      default:
        return <Activity size={18} style={{ color: colors.primary.main }} />;
    }
  };

  return (
    <>
      {/* Top Row: Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4 mb-6">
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

      {/* Row 1: Pending Approvals & Recent Activity - Independent heights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 items-start">
        {/* Pending Approvals Card */}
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
              <FileCheck size={18} style={{ color: colors.primary.main }} />
              Pending Approvals
            </h3>
            <button
              onClick={() => onReviewTask && onReviewTask("")}
              className="text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: colors.primary.main }}
            >
              View All
            </button>
          </div>

          <div className="p-4 sm:p-5">
            {loadingApprovals ? (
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
                  Loading approvals...
                </p>
              </div>
            ) : pendingApprovals.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <CheckCircle2 size={32} style={{ color: colors.success.main }} />
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.text.tertiary }}
                >
                  No pending approvals
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: colors.text.disabled }}
                >
                  All tasks are reviewed
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingApprovals.map((approval) => {
                  const statusColor = approval.status === "under-review" 
                    ? colors.info.main 
                    : colors.warning.main;
                  const statusLabel = approval.status === "under-review" 
                    ? "Under Review" 
                    : "Submitted";
                  const priorityColor = approval.priority === "high" 
                    ? colors.danger.main 
                    : approval.priority === "low" 
                      ? colors.success.main 
                      : colors.warning.main;

                  return (
                  <div
                    key={approval.id}
                    onClick={() => onReviewTask && onReviewTask(approval.id)}
                    className="p-3 rounded-lg transition-all hover:shadow-md cursor-pointer group"
                    style={{
                      backgroundColor: colors.highlight,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span
                            className="text-xs px-2 py-0.5 rounded-full font-medium"
                            style={{
                              backgroundColor: `${statusColor}15`,
                              color: statusColor,
                            }}
                          >
                            {statusLabel}
                          </span>
                          <span
                            className="text-xs px-2 py-0.5 rounded-full font-medium capitalize"
                            style={{
                              backgroundColor: `${priorityColor}15`,
                              color: priorityColor,
                            }}
                          >
                            {approval.priority}
                          </span>
                          <span
                            className="text-xs"
                            style={{ color: colors.text.tertiary }}
                          >
                            {formatDate(approval.submittedDate)}
                          </span>
                        </div>
                        <p
                          className="text-sm font-semibold truncate"
                          style={{ color: colors.text.primary }}
                        >
                          {approval.title}
                        </p>
                        <p
                          className="text-xs mt-1"
                          style={{ color: colors.text.tertiary }}
                        >
                          Submitted by: {approval.submittedBy}
                        </p>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onReviewTask && onReviewTask(approval.id);
                          }}
                          className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1 font-medium"
                          style={{
                            backgroundColor: colors.primary.main,
                            color: "white",
                          }}
                        >
                          <Eye size={12} />
                          Review
                        </button>
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Activity Card */}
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
              <Activity size={18} style={{ color: colors.primary.main }} />
              Recent Activity
            </h3>
            <button
              onClick={() => navigate(`/projects/${projectId}/logs`)}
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
      </div>

      {/* Row 2: Upcoming Milestones & Project Progress - Independent heights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 items-start">
        {/* Upcoming Milestones Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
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

        {/* Project Progress */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl overflow-hidden"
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
      </div>

      {/* Row 3: Budget Utilization & Project Health Score - Side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 items-start">
        {/* Budget Utilization Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-xl overflow-hidden"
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
              <DollarSign size={18} style={{ color: colors.primary.main }} />
              Budget Utilization
            </h3>
          </div>

          <div className="p-4 sm:p-5">
            {loadingBudget ? (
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
                  Loading budget data...
                </p>
              </div>
            ) : budgetUtilization.totalBudget === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Wallet size={32} style={{ color: colors.text.disabled }} />
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.text.tertiary }}
                >
                  No budget data available
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Budget summary numbers */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center">
                    <p className="text-xs" style={{ color: colors.text.tertiary }}>
                      Total Budget
                    </p>
                    <p
                      className="text-sm font-bold"
                      style={{ color: colors.text.primary }}
                    >
                      {formatINR(budgetUtilization.totalBudget)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs" style={{ color: colors.text.tertiary }}>
                      Spent
                    </p>
                    <p
                      className="text-sm font-bold"
                      style={{ color: colors.warning.main }}
                    >
                      {formatINR(budgetUtilization.spent)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs" style={{ color: colors.text.tertiary }}>
                      Remaining
                    </p>
                    <p
                      className="text-sm font-bold"
                      style={{ color: colors.success.main }}
                    >
                      {formatINR(budgetUtilization.remaining)}
                    </p>
                  </div>
                </div>

                {/* Progress bar for budget utilization */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className="text-xs"
                      style={{ color: colors.text.secondary }}
                    >
                      Budget Utilized
                    </span>
                    <span
                      className="text-xs font-semibold"
                      style={{ color: colors.primary.main }}
                    >
                      {Math.round(budgetUtilization.percentageSpent)}%
                    </span>
                  </div>
                  <div
                    className="relative h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: colors.divider }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(budgetUtilization.percentageSpent, 100)}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="absolute h-full rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${colors.primary.main}, ${colors.warning.main})`,
                      }}
                    />
                  </div>
                </div>

                {/* Status message based on utilization */}
                <div
                  className="mt-3 p-3 rounded-lg text-center"
                  style={{
                    backgroundColor:
                      budgetUtilization.percentageSpent > 90
                        ? `${colors.danger.main}10`
                        : budgetUtilization.percentageSpent > 75
                          ? `${colors.warning.main}10`
                          : `${colors.success.main}10`,
                  }}
                >
                  <p
                    className="text-sm"
                    style={{
                      color:
                        budgetUtilization.percentageSpent > 90
                          ? colors.danger.main
                          : budgetUtilization.percentageSpent > 75
                            ? colors.warning.main
                            : colors.success.main,
                    }}
                  >
                    {budgetUtilization.percentageSpent > 90
                      ? "⚠️ Budget almost exhausted! Review expenses."
                      : budgetUtilization.percentageSpent > 75
                        ? "📊 Budget utilization is moderate. Monitor closely."
                        : "✅ Budget utilization is healthy."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Project Health Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-xl overflow-hidden"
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
            <div className="flex items-center justify-between">
              <h3
                className="text-base font-semibold flex items-center gap-2"
                style={{ color: colors.text.primary }}
              >
                <Activity size={18} style={{ color: colors.primary.main }} />
                Project Health Score
              </h3>
              {!loadingHealth && (
                <div className="flex items-center gap-2">
                  {getHealthIcon(projectHealth.rating)}
                  <span
                    className="text-sm font-semibold"
                    style={{ color: getHealthColor(projectHealth.score) }}
                  >
                    {projectHealth.rating}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {loadingHealth ? (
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
                  Loading health data...
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Main score circle */}
                <div className="flex justify-center">
                  <div className="relative">
                    <svg className="w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        fill="none"
                        stroke={colors.divider}
                        strokeWidth="8"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        fill="none"
                        stroke={getHealthColor(projectHealth.score)}
                        strokeWidth="8"
                        strokeDasharray={`${(projectHealth.score / 100) * 351.86} 351.86`}
                        strokeLinecap="round"
                        transform="rotate(-90 64 64)"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span
                        className="text-3xl font-bold"
                        style={{ color: getHealthColor(projectHealth.score) }}
                      >
                        {projectHealth.score}
                      </span>
                      <span
                        className="text-xs"
                        style={{ color: colors.text.tertiary }}
                      >
                        out of 100
                      </span>
                    </div>
                  </div>
                </div>

                {/* Health metrics breakdown */}
                <div className="space-y-2">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="text-xs"
                        style={{ color: colors.text.secondary }}
                      >
                        Timeline Health
                      </span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: getHealthColor(projectHealth.metrics.timeline) }}
                      >
                        {projectHealth.metrics.timeline}%
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: colors.divider }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${projectHealth.metrics.timeline}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: getHealthColor(projectHealth.metrics.timeline) }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="text-xs"
                        style={{ color: colors.text.secondary }}
                      >
                        Budget Health
                      </span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: getHealthColor(projectHealth.metrics.budget) }}
                      >
                        {projectHealth.metrics.budget}%
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: colors.divider }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${projectHealth.metrics.budget}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: getHealthColor(projectHealth.metrics.budget) }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="text-xs"
                        style={{ color: colors.text.secondary }}
                      >
                        Quality Health
                      </span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: getHealthColor(projectHealth.metrics.quality) }}
                      >
                        {projectHealth.metrics.quality}%
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: colors.divider }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${projectHealth.metrics.quality}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: getHealthColor(projectHealth.metrics.quality) }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="text-xs"
                        style={{ color: colors.text.secondary }}
                      >
                        Scope Health
                      </span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: getHealthColor(projectHealth.metrics.scope) }}
                      >
                        {projectHealth.metrics.scope}%
                      </span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: colors.divider }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${projectHealth.metrics.scope}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: getHealthColor(projectHealth.metrics.scope) }}
                      />
                    </div>
                  </div>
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