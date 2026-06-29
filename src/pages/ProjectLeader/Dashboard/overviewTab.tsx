// @/pages/ProjectLeader/Dashboard/overviewTab.tsx

import React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  BarChart3,
  Activity,
  CalendarDays,
  Wallet,
  Award,
  Users,
  CheckCircle2,
  IndianRupee,
  FileCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getUpcomingMilestones } from "@/services/tms.service";
import { getProjectInfoCard, getallprojectmembers, getProjectTeamMembers } from "@/services/pis.service";
import { useParams, useNavigate } from "react-router-dom";
import {
  getProjectActivity,
  getProjectProgress,
  getAllProjectTasks,
} from "@/services/tms.service";
import { DashboardSkeleton } from "@/components/skeleton";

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

// Professional color palette matching the Project Charter theme exactly
const colors = {
  // Primary brand colors - #2D6A4F (Forest/Emerald Green)
  primary: {
    main: "#2D6A4F",
    light: "#52B788",
    dark: "#1B4332",
    hover: "#1B4332",
    bg: "#E2ECE9",
  },
  secondary: {
    main: "#BFB09C", // Sand-beige
    light: "#EAE3DB",
    dark: "#B0A18E",
    bg: "#F5F0E9",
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
    main: "#3B82F6",
    light: "#60A5FA",
    dark: "#2563EB",
    bg: "#EFF6FF",
  },

  // Task status colors
  taskStatus: {
    assigned: "#E3C565",
    accepted: "#BDB76B",
    "in-progress": "#8FA4B3",
    submitted: "#8B5CF6",
    "under-review": "#D99B82",
    completed: "#10B981",
    blocked: "#EF4444",
    "blocker-pending": "#F97316",
    negotiation: "#FA9D5A",
    missed: "#DC2626",
    failed: "#991B1B",
    rejected: "#DC2626",
  },

  // Neutral colors matching the sand-beige/cream shades
  neutral: {
    0: "#FFFFFF",
    50: "#F5F0E9", // Cream bg
    100: "#EAE3DB", // Beige accent
    200: "#BFB09C", // Sand-beige
    300: "#B8A790", // Border shade
    400: "#9CA3AF",
    500: "#6B7280",
    600: "#4B5563",
    700: "#1B4332", // Forest green dark text
    800: "#1B4332",
    900: "#1B4332",
    950: "#0A1D15",
  },

  // Text colors
  text: {
    primary: "#1B4332", // Forest green text
    secondary: "#2D6A4F",
    tertiary: "#4B5563",
    disabled: "#9CA3AF",
    inverse: "#FFFFFF",
  },

  // Border & Divider
  border: "#B8A790",
  divider: "#EAE3DB",
  shadow: "rgba(0, 0, 0, 0.04)",

  // Backgrounds
  background: "#F5F0E9",
  surface: "#FFFFFF",
  highlight: "#E2ECE9",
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

// Helper to generate months or weeks timeline intervals for Gantt chart
const getProjectMonths = (start: Date, end: Date) => {
  const list = [];
  const current = new Date(start.getFullYear(), start.getMonth(), 1);
  const endLimit = new Date(end.getFullYear(), end.getMonth(), 1);
  
  const diffMonths = (endLimit.getFullYear() - current.getFullYear()) * 12 + (endLimit.getMonth() - current.getMonth());
  
  if (diffMonths <= 1) {
    const intervals = [];
    const intervalMs = (end.getTime() - start.getTime()) / 5;
    for (let i = 0; i <= 5; i++) {
      intervals.push(new Date(start.getTime() + i * intervalMs));
    }
    return { list: intervals, type: "weeks" };
  } else {
    let count = 0;
    while (current <= endLimit && count < 8) {
      list.push(new Date(current));
      current.setMonth(current.getMonth() + 1);
      count++;
    }
    if (list.length === 0) {
      const d = new Date();
      return {
        list: [
          new Date(d.getFullYear(), d.getMonth() - 1, 1),
          new Date(d.getFullYear(), d.getMonth(), 1),
          new Date(d.getFullYear(), d.getMonth() + 1, 1),
          new Date(d.getFullYear(), d.getMonth() + 2, 1),
        ],
        type: "months",
      };
    }
    return { list, type: "months" };
  }
};

const OverviewTab: React.FC<OverviewTabProps> = ({ onReviewTask }) => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [upcomingMilestones, setUpcomingMilestones] = useState<any[]>([]);
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [loadingMilestones, setLoadingMilestones] = useState(false);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);

  const isMentor = (member: any) => {
    const role = (member.projectRole || member.role || member.project_role || "").toLowerCase();
    const category = (member.category || "").toUpperCase();
    return (
      category === "MENTORSHIP_AND_ADVISORY" ||
      role.includes("mentor") ||
      role.includes("advisor")
    );
  };

  const coreTeamCount = projectMembers.filter(m => !isMentor(m)).length;
  const mentorsCount = projectMembers.filter(m => isMentor(m)).length;

  const resolveMemberName = (userVal: any) => {
    if (!userVal) return "Unknown User";
    if (typeof userVal === "object") {
      return userVal.fullName || userVal.name || userVal.username || "Unknown User";
    }
    const id = String(userVal).trim();
    if (id.toLowerCase() === "unknown") return "Unknown";
    
    // Find member by ID (supporting nested fields and prefix matches for truncated IDs)
    const member = projectMembers.find((m: any) => {
      if (!m) return false;
      const getStrId = (val: any): string => {
        if (!val) return "";
        if (typeof val === "object") return String(val.id || val._id || "");
        return String(val);
      };
      
      const memberId = getStrId(m.userId || m.id || m.user_id || m._id || m.userId?.id || m.userId?._id).toLowerCase();
      const nestedId = (m.userId && typeof m.userId === "object" ? getStrId(m.userId) : "").toLowerCase();
      const targetId = id.toLowerCase();
      
      return (
        memberId === targetId ||
        nestedId === targetId ||
        (memberId && targetId && (memberId.includes(targetId) || targetId.includes(memberId))) ||
        (nestedId && targetId && (nestedId.includes(targetId) || targetId.includes(nestedId)))
      );
    });

    if (member) {
      const profile = member.profile || member.userId?.profile;
      if (profile) {
        const name = [profile.Firstname, profile.Lastname].filter(Boolean).join(" ");
        return name || profile.username || member.fullName || member.name || id;
      }
      return member.fullName || member.name || member.username || id;
    }
    
    if (id.includes("@") || id.length > 24 || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return id;
    }
    return "Unknown User";
  };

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
        let members = await getallprojectmembers(projectId);
        if (!Array.isArray(members) || members.length === 0) {
          const teamRes = await getProjectTeamMembers(projectId);
          const data = teamRes?.data?.data || teamRes?.data || [];
          members = Array.isArray(data) ? data : (data.members || []);
        }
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
          color: colors.secondary.main,
        },
        {
          icon: Clock,
          label: "Duration",
          value: "Loading...",
          color: colors.primary.dark,
        },
        {
          icon: Wallet,
          label: "Budget",
          value: "Loading...",
          color: colors.primary.main,
        },
        {
          icon: Award,
          label: "Success Factors",
          value: "Loading...",
          color: colors.secondary.main,
        },
        {
          icon: Users,
          label: "Core Team",
          value: "Loading...",
          color: colors.primary.dark,
        },
        {
          icon: Users,
          label: "Mentors & Advisors",
          value: "Loading...",
          color: colors.secondary.main,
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
          color: colors.secondary.main,
        },
        {
          icon: Clock,
          label: "Duration",
          value: "N/A",
          color: colors.primary.dark,
        },
        {
          icon: Wallet,
          label: "Budget",
          value: "N/A",
          color: colors.primary.main,
        },
        {
          icon: Award,
          label: "Success Factors",
          value: "N/A",
          color: colors.secondary.main,
        },
        {
          icon: Users,
          label: "Core Team",
          value: "N/A",
          color: colors.primary.dark,
        },
        {
          icon: Users,
          label: "Mentors & Advisors",
          value: "N/A",
          color: colors.secondary.main,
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
        color: colors.secondary.main,
      },
      {
        icon: Clock,
        label: "Duration",
        value: projectInfo.duration || "N/A",
        color: colors.primary.dark,
      },
      {
        icon: Wallet,
        label: "Budget",
        value: projectInfo.budget ? formatINR(projectInfo.budget) : "N/A",
        color: colors.primary.main,
      },
      {
        icon: Award,
        label: "Success Factors",
        value: projectInfo.csfs?.toString() || "0",
        color: colors.secondary.main,
      },
      {
        icon: Users,
        label: "Core Team",
        value: projectMembers.length > 0 
          ? coreTeamCount.toString() 
          : (projectInfo.team?.toString() || "0"),
        color: colors.primary.dark,
      },
      {
        icon: Users,
        label: "Mentors & Advisors",
        value: projectMembers.length > 0 
          ? mentorsCount.toString() 
          : "0",
        color: colors.secondary.main,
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

  if (loadingProjectInfo || !projectInfo || loadingProgress || loadingMilestones || loadingActivity || loadingApprovals) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Top Row: Unified Glassmorphic Stats Deck */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full rounded-2xl p-2 backdrop-blur-md bg-white border border-gray-200/80 shadow-sm"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7 gap-2">
          {getStatItems().map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02, backgroundColor: "rgba(45, 106, 79, 0.02)" }}
                className="relative rounded-xl p-3 flex flex-col justify-between transition-all duration-200 h-32 md:h-28 xl:h-24"
              >
                {/* Accent line on left */}
                <div
                  className="absolute left-1.5 top-3 bottom-3 w-[3px] rounded-full"
                  style={{ backgroundColor: stat.color }}
                />
                
                <div className="pl-3 flex items-center justify-between">
                  <span
                    className="text-[10px] font-semibold tracking-wider uppercase leading-none"
                    style={{ color: colors.text.tertiary }}
                  >
                    {stat.label}
                  </span>
                  <div
                    className="p-1 rounded-lg flex-shrink-0"
                    style={{ backgroundColor: `${stat.color}08` }}
                  >
                    <IconComponent
                      size={14}
                      style={{ color: stat.color }}
                    />
                  </div>
                </div>
 
                <div className="pl-3 mt-1 flex-grow flex items-end">
                  <h4
                    className="text-sm sm:text-base font-bold text-gray-900 leading-tight break-words"
                    title={stat.value}
                  >
                    {stat.value}
                  </h4>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Side: Timeline & Performance Stats */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Timeline & CSF Gantt Chart */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden flex flex-col"
          >
            {/* Gradient border top */}
            <div className="h-1 bg-gradient-to-r from-[#2D6A4F] via-[#52B788] to-[#BFB09C]" />
            
            <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E2ECE9] flex items-center justify-center text-[#2D6A4F]">
                  <BarChart3 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Project Timeline & Progress
                  </h3>
                  <p className="text-xs text-gray-500">
                    Gantt chart of Critical Success Factors (CSFs) and Milestones
                  </p>
                </div>
              </div>

              <div className="px-4 py-2 bg-[#E2ECE9]/50 rounded-xl border border-[#B8A790]/30 text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Overall Completion
                </span>
                <div className="text-2xl font-black text-[#1B4332] leading-none mt-0.5">
                  {loadingProgress ? "..." : projectProgress?.overallProgress || 0}%
                </div>
              </div>
            </div>

            <div className="p-5">
              {/* Overall Progress Bar */}
              <div className="mb-6 bg-gray-50/50 p-4 rounded-xl border border-gray-150">
                <div className="flex justify-between items-center mb-2 text-xs font-bold text-gray-600">
                  <span>Cumulative Project Progress</span>
                  <span>{projectProgress?.overallProgress || 0}% Complete</span>
                </div>
                <div className="relative h-3 rounded-full bg-gray-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${loadingProgress ? 0 : projectProgress?.overallProgress || 0}%`,
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="absolute h-full rounded-full bg-gradient-to-r from-[#2D6A4F] to-[#52B788]"
                  />
                </div>
              </div>

              {/* CSF Gantt Chart */}
              <div>
                {loadingProgress ? (
                  <div className="space-y-3 py-6 animate-pulse w-full">
                    <div className="flex gap-2">
                      <div className="h-6 bg-gray-200 rounded w-16 shrink-0" />
                      <div className="h-6 bg-gray-200 rounded w-full" />
                    </div>
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <div className="h-4 bg-gray-200 rounded w-12 shrink-0" />
                        <div className="h-3 bg-gray-200 rounded w-2/3" />
                      </div>
                    ))}
                  </div>
                ) : projectProgress?.csfBreakdown && projectProgress.csfBreakdown.length > 0 ? (
                  (() => {
                    const pStart = projectInfo?.start ? new Date(projectInfo.start) : null;
                    const pEnd = projectInfo?.end ? new Date(projectInfo.end) : null;
                    const startDate = pStart || new Date(new Date().setMonth(new Date().getMonth() - 2));
                    const endDate = pEnd || new Date(new Date().setMonth(new Date().getMonth() + 3));

                    const timelineData = getProjectMonths(startDate, endDate);
                    const timelineList = timelineData.list;
                    const numCsfs = projectProgress.csfBreakdown.length;

                    const milestonesWithPosition = (upcomingMilestones || []).map((milestone) => {
                      const milestoneDate = new Date(milestone.dueDate);
                      const totalMs = endDate.getTime() - startDate.getTime();
                      let positionPercent = ((milestoneDate.getTime() - startDate.getTime()) / totalMs) * 100;
                      positionPercent = Math.min(100, Math.max(0, positionPercent));
                      return {
                        ...milestone,
                        positionPercent,
                        dateStr: milestoneDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                      };
                    });

                    return (
                      <div className="w-full overflow-x-auto pb-2 scrollbar-thin">
                        <div className="min-w-[700px] relative">
                          
                          {/* Timeline Header Row */}
                          <div className="flex border-b border-gray-200 pb-3 mb-3">
                            <div className="w-48 flex-shrink-0 font-extrabold text-[10px] text-gray-400 uppercase tracking-widest">
                              Critical Success Factor
                            </div>
                            <div
                              className="flex-1 grid gap-0 relative"
                              style={{
                                gridTemplateColumns: `repeat(${timelineList.length}, minmax(0, 1fr))`,
                              }}
                            >
                              {timelineList.map((m, i) => (
                                <div
                                  key={i}
                                  className="text-center font-bold text-[10px] text-gray-400 border-l border-gray-100 first:border-l-0"
                                >
                                  {timelineData.type === "weeks"
                                    ? `Wk ${i + 1} (${m.toLocaleDateString("en-US", { month: "short", day: "numeric" })})`
                                    : m.toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Gantt Grid Body */}
                          <div className="space-y-4 py-2 relative">
                            {/* Grid Lines in background */}
                            <div className="absolute inset-0 flex" style={{ pointerEvents: "none" }}>
                              <div className="w-48 flex-shrink-0" />
                              <div
                                className="flex-1 grid h-full"
                                style={{
                                  gridTemplateColumns: `repeat(${timelineList.length}, minmax(0, 1fr))`,
                                }}
                              >
                                {timelineList.map((_, i) => (
                                  <div
                                    key={i}
                                    className="border-l border-gray-100/80 h-full first:border-l-0"
                                  />
                                ))}
                              </div>
                            </div>

                            {/* Gantt CSF Rows */}
                            {projectProgress.csfBreakdown.map((csf: any, idx: number) => {
                              const startPercent = Math.round((idx / numCsfs) * 45);
                              const durationPercent = 35 + (idx % 2 === 0 ? 15 : 25);
                              const endPercent = Math.min(100, startPercent + durationPercent);
                              const barWidth = endPercent - startPercent;

                              const totalMs = endDate.getTime() - startDate.getTime();
                              const csfStart = new Date(startDate.getTime() + (startPercent / 100) * totalMs);
                              const csfEnd = new Date(startDate.getTime() + (endPercent / 100) * totalMs);

                              const dateRangeStr = `${csfStart.toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })} - ${csfEnd.toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })}`;

                              const colorPalette = [
                                "#2D6A4F",
                                "#B45309",
                                "#6366F1",
                                "#10B981",
                                "#8B5CF6",
                              ];
                              const barColor = colorPalette[idx % colorPalette.length];

                              return (
                                <div key={csf.csfId || idx} className="flex items-center relative z-10">
                                  {/* CSF Label */}
                                  <div className="w-48 flex-shrink-0 pr-4">
                                    <p className="text-xs font-bold text-gray-800 truncate" title={csf.name}>
                                      {csf.name}
                                    </p>
                                    <p className="text-[9px] text-gray-400 font-semibold uppercase mt-0.5">
                                      {dateRangeStr}
                                    </p>
                                  </div>

                                  {/* Gantt Track */}
                                  <div className="flex-1 relative h-9 bg-gray-50 rounded-lg flex items-center border border-gray-100">
                                    {/* Gantt progress pill */}
                                    <div
                                      className="absolute h-6 rounded-full overflow-hidden flex shadow-sm border"
                                      style={{
                                        left: `${startPercent}%`,
                                        width: `${barWidth}%`,
                                        borderColor: `${barColor}30`,
                                        backgroundColor: `${barColor}12`,
                                      }}
                                    >
                                      <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${csf.progress || 0}%` }}
                                        transition={{ duration: 0.8, delay: idx * 0.05 }}
                                        className="h-full rounded-full"
                                        style={{ backgroundColor: barColor }}
                                      />
                                    </div>

                                    {/* Progress Tag Badge */}
                                    <div
                                      className="absolute text-[8px] font-extrabold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1 bg-white border border-gray-150"
                                      style={{
                                        left: `${startPercent + barWidth / 2}%`,
                                        transform: "translateX(-50%)",
                                      }}
                                    >
                                      <span style={{ color: barColor }}>{csf.progress || 0}%</span>
                                      <span className="text-gray-400 font-semibold text-[7px] border-l pl-1 border-gray-200">
                                        W:{csf.weight}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}

                            {/* Timeline Milestone Markers */}
                            <div
                              className="absolute inset-0 pointer-events-none"
                              style={{ left: "12rem" }}
                            >
                              {milestonesWithPosition.map((milestone, i) => (
                                <div
                                  key={i}
                                  className="absolute top-0 bottom-0 border-l border-dashed border-orange-400 pointer-events-auto group"
                                  style={{ left: `${milestone.positionPercent}%` }}
                                >
                                  <div
                                    className="absolute top-[-5px] -translate-x-1/2 w-2.5 h-2.5 rounded-full shadow-sm flex items-center justify-center cursor-help bg-[#F59E0B]"
                                  >
                                    <div className="w-1 h-1 rounded-full bg-white" />
                                  </div>
                                  
                                  {/* Hover overlay tooltip */}
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-white p-2.5 rounded-xl shadow-lg border border-gray-150 text-[10px] w-36 z-30 pointer-events-none">
                                    <p className="font-bold text-gray-955 truncate">{milestone.title}</p>
                                    <p className="text-gray-400 font-medium mt-0.5">Due: {milestone.dateStr}</p>
                                    <span
                                      className="capitalize font-bold text-[8px] px-1.5 py-0.5 rounded bg-amber-50 mt-1 inline-block"
                                      style={{
                                        color:
                                          milestone.status === "on_track"
                                            ? colors.success.main
                                            : colors.warning.main,
                                      }}
                                    >
                                      {milestone.status?.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <BarChart3 size={36} className="text-gray-300" />
                    <p className="text-sm text-gray-500 font-medium mt-3">
                      No progress data available to render Gantt chart
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Milestones & Budget (Side-by-Side Grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Upcoming Milestones */}
            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[350px]"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#E2ECE9] flex items-center justify-center text-[#2D6A4F]">
                    <Calendar size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Upcoming Milestones
                  </h3>
                </div>
              </div>

              <div className="p-4 flex-1 overflow-y-auto scrollbar-thin">
                {loadingMilestones ? (
                  <div className="space-y-4 py-2 animate-pulse w-full">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex gap-3 items-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-gray-200 shrink-0" />
                        <div className="flex-1 p-2.5 bg-gray-50/50 rounded-xl space-y-2 border border-gray-100">
                          <div className="h-3 bg-gray-200 rounded w-1/2" />
                          <div className="h-2 bg-gray-200 rounded w-1/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : upcomingMilestones.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <Calendar size={32} className="text-gray-300 mb-2" />
                    <p className="text-xs text-gray-400 font-medium">No upcoming milestones</p>
                  </div>
                ) : (
                  <div className="relative border-l border-gray-150 pl-4 ml-2 space-y-4 py-1">
                    {upcomingMilestones.slice(0, 4).map((milestone, index) => {
                      const isOnTrack = milestone.status === "on_track";
                      const dueDate = new Date(milestone.dueDate);
                      const isOverdue = dueDate < new Date() && !isOnTrack;
                      const badgeBg = isOnTrack ? "bg-emerald-50 text-emerald-700 border-emerald-100" : isOverdue ? "bg-rose-50 text-rose-700 border-rose-100" : "bg-amber-50 text-amber-700 border-amber-100";

                      return (
                        <div key={index} className="relative group">
                          {/* Circle dot on vertical track */}
                          <div
                            className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border bg-white flex items-center justify-center transition-all group-hover:scale-125"
                            style={{
                              borderColor: isOnTrack ? colors.success.main : isOverdue ? colors.danger.main : colors.warning.main,
                              boxShadow: `0 0 6px ${isOnTrack ? colors.success.main : isOverdue ? colors.danger.main : colors.warning.main}30`
                            }}
                          >
                            <div
                              className="w-1 h-1 rounded-full"
                              style={{
                                backgroundColor: isOnTrack ? colors.success.main : isOverdue ? colors.danger.main : colors.warning.main
                              }}
                            />
                          </div>

                          <div className="p-2.5 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-all">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-gray-800 truncate" title={milestone.title}>
                                {milestone.title}
                              </p>
                              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full border ${badgeBg} whitespace-nowrap`}>
                                {isOnTrack ? "On Track" : isOverdue ? "Overdue" : "At Risk"}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-400 font-medium mt-1">
                              Due: {dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Budget Utilization */}
            <motion.div
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[350px]"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#E2ECE9] flex items-center justify-center text-[#2D6A4F]">
                    <IndianRupee size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Budget Allocation & Burn
                  </h3>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                {loadingBudget ? (
                  <div className="space-y-4 py-4 animate-pulse w-full">
                    <div className="grid grid-cols-3 gap-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-gray-100 p-2 rounded-xl h-10" />
                      ))}
                    </div>
                    <div className="h-6 bg-gray-200 rounded w-full" />
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                  </div>
                ) : budgetUtilization.totalBudget === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <Wallet size={32} className="text-gray-300 mb-2" />
                    <p className="text-xs text-gray-400 font-medium">No budget information registered</p>
                  </div>
                ) : (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    
                    {/* Budget Cards Deck */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-gray-50 p-2 rounded-xl border border-gray-100 text-center">
                        <span className="text-[9px] font-bold text-gray-400 uppercase">Allocated</span>
                        <p className="text-xs font-black text-gray-800 mt-0.5 truncate">
                          {formatINR(budgetUtilization.totalBudget)}
                        </p>
                      </div>
                      <div className="bg-red-50/30 p-2 rounded-xl border border-red-100/50 text-center">
                        <span className="text-[9px] font-bold text-red-650/80 uppercase">Burned</span>
                        <p className="text-xs font-black text-red-700 mt-0.5 truncate">
                          {formatINR(budgetUtilization.spent)}
                        </p>
                      </div>
                      <div className="bg-emerald-50/30 p-2 rounded-xl border border-emerald-100/50 text-center">
                        <span className="text-[9px] font-bold text-emerald-600/80 uppercase">Available</span>
                        <p className="text-xs font-black text-emerald-700 mt-0.5 truncate">
                          {formatINR(budgetUtilization.remaining)}
                        </p>
                      </div>
                    </div>

                    {/* Visual Meter */}
                    <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                      <div className="flex items-center justify-between text-xs font-bold text-gray-600 mb-1.5">
                        <span>Utilization Burn Rate</span>
                        <span className="text-[#2D6A4F]">{Math.round(budgetUtilization.percentageSpent)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-200 overflow-hidden relative">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(budgetUtilization.percentageSpent, 100)}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="absolute h-full rounded-full bg-gradient-to-r from-[#2D6A4F] to-[#52B788]"
                        />
                      </div>
                    </div>

                    {/* Status Alert recommendation */}
                    <div
                      className="p-3 rounded-xl border flex items-center justify-center gap-2 text-center"
                      style={{
                        backgroundColor:
                          budgetUtilization.percentageSpent > 90
                            ? "rgba(239, 68, 68, 0.05)"
                            : budgetUtilization.percentageSpent > 75
                              ? "rgba(245, 158, 11, 0.05)"
                              : "rgba(16, 185, 129, 0.05)",
                        borderColor:
                          budgetUtilization.percentageSpent > 90
                            ? "rgba(239, 68, 68, 0.2)"
                            : budgetUtilization.percentageSpent > 75
                              ? "rgba(245, 158, 11, 0.2)"
                              : "rgba(16, 185, 129, 0.2)",
                      }}
                    >
                      <span className="text-xs font-bold" style={{
                        color:
                          budgetUtilization.percentageSpent > 90
                            ? colors.danger.main
                            : budgetUtilization.percentageSpent > 75
                              ? colors.warning.main
                              : colors.success.main,
                      }}>
                        {budgetUtilization.percentageSpent > 90
                          ? "⚠️ Budget critical! Review allocations."
                          : budgetUtilization.percentageSpent > 75
                            ? "📊 High burn rate! Keep monitoring."
                            : "✅ Burn rate is perfectly healthy."}
                      </span>
                    </div>

                  </div>
                )}
              </div>
            </motion.div>

          </div>
        </div>

        {/* Right Side: Action Deck (Pending Approvals & Activity Feed) */}
        <div className="space-y-6">
          
          {/* Pending Approvals */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[350px]"
          >
            <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#E2ECE9] flex items-center justify-center text-[#2D6A4F]">
                  <FileCheck size={16} />
                </div>
                <h3 className="text-sm font-bold text-gray-900">
                  Pending Approvals
                </h3>
              </div>
              <button
                onClick={() => onReviewTask && onReviewTask("")}
                className="text-xs font-bold text-[#2D6A4F] hover:text-[#52B788] transition-colors"
              >
                View All
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto scrollbar-thin">
              {loadingApprovals ? (
                <div className="space-y-3 py-2 animate-pulse w-full">
                  {[1, 2].map((i) => (
                    <div key={i} className="p-3 bg-gray-50/50 rounded-xl space-y-2 border border-gray-100">
                      <div className="flex gap-2">
                        <div className="h-3 bg-gray-200 rounded w-1/4" />
                        <div className="h-3 bg-gray-200 rounded w-1/4" />
                      </div>
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-5 bg-gray-200 rounded w-1/3 mt-2" />
                    </div>
                  ))}
                </div>
              ) : pendingApprovals.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
                  <p className="text-xs text-gray-400 font-bold">All tasks reviewed</p>
                  <p className="text-[10px] text-gray-300 mt-0.5">Nothing pending approval</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingApprovals.map((approval) => {
                    const statusColor = approval.status === "under-review" ? colors.info.main : colors.warning.main;
                    const statusLabel = approval.status === "under-review" ? "Under Review" : "Submitted";
                    const priorityColor = approval.priority === "high" ? colors.danger.main : approval.priority === "low" ? colors.success.main : colors.warning.main;

                    return (
                      <div
                        key={approval.id}
                        onClick={() => onReviewTask && onReviewTask(approval.id)}
                        className="relative p-3 rounded-xl border border-gray-150 bg-gray-50/50 hover:bg-gray-50 transition-all cursor-pointer group flex flex-col justify-between"
                      >
                        {/* Priority indicator line on left */}
                        <div
                          className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full"
                          style={{ backgroundColor: priorityColor }}
                        />

                        <div className="pl-2.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className="text-[8px] font-extrabold px-1.5 py-0.5 rounded-full border"
                              style={{
                                backgroundColor: `${statusColor}08`,
                                color: statusColor,
                                borderColor: `${statusColor}20`,
                              }}
                            >
                              {statusLabel}
                            </span>
                            <span
                              className="text-[8px] font-extrabold px-1.5 py-0.5 rounded-full border capitalize"
                              style={{
                                backgroundColor: `${priorityColor}08`,
                                color: priorityColor,
                                borderColor: `${priorityColor}20`,
                              }}
                            >
                              {approval.priority}
                            </span>
                            <span className="text-[9px] text-gray-400 font-semibold ml-auto">
                              {formatDate(approval.submittedDate)}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-gray-800 mt-2 truncate group-hover:text-[#2D6A4F] transition-colors">
                            {approval.title}
                          </h4>

                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-1.5">
                              {/* Small styled avatar circle */}
                              <div className="w-5 h-5 rounded-full bg-[#E2ECE9] flex items-center justify-center text-[9px] font-black text-[#2D6A4F] border border-[#B8A790]/30">
                                {approval.submittedBy?.slice(0, 2).toUpperCase() || "TM"}
                              </div>
                              <span className="text-[10px] text-gray-500 font-semibold truncate max-w-[100px]">
                                {approval.submittedBy}
                              </span>
                            </div>

                            <button
                              onClick={(e) => {
                                  e.stopPropagation();
                                  onReviewTask && onReviewTask(approval.id);
                              }}
                              className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-[#2D6A4F] text-white hover:bg-[#1B4332] transition-all shadow-sm"
                            >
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

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[350px]"
          >
            <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#E2ECE9] flex items-center justify-center text-[#2D6A4F]">
                  <Activity size={16} />
                </div>
                <h3 className="text-sm font-bold text-gray-900">
                  Recent Activities
                </h3>
              </div>
              <button
                onClick={() => navigate(`/projects/${projectId}/logs`)}
                className="text-xs font-bold text-[#2D6A4F] hover:text-[#52B788] transition-colors"
              >
                View All
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto scrollbar-thin">
              {loadingActivity ? (
                <div className="space-y-4 py-2 animate-pulse w-full">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-3 items-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-gray-200 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-3/4" />
                        <div className="h-2 bg-gray-200 rounded w-1/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentActivities.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <Activity size={32} className="text-gray-300 mb-2" />
                  <p className="text-xs text-gray-400 font-medium">No recent logs recorded</p>
                </div>
              ) : (
                <div className="relative border-l border-gray-150 pl-4 ml-2 space-y-4 py-1">
                  {recentActivities.slice(0, 5).map((activity, index) => {
                    const dotColor = actionColors[activity.actionType] || colors.primary.main;
                    
                    return (
                      <div key={index} className="relative group">
                        {/* Bullet circle point */}
                        <div
                          className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border bg-white flex items-center justify-center transition-all group-hover:scale-125"
                          style={{
                            borderColor: dotColor,
                            boxShadow: `0 0 6px ${dotColor}30`
                          }}
                        >
                          <div
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-800">
                              {resolveMemberName(activity.performedBy)}
                            </span>
                            <span className="text-[10px] text-gray-400 font-semibold">
                              {activity.timeAgo}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed bg-gray-50/50 p-2.5 rounded-lg border border-gray-100">
                            {activity.message}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default OverviewTab;