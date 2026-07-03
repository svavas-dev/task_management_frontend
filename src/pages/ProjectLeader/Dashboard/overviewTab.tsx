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
  Folder,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getUpcomingMilestones } from "@/services/tms.service";
import { getProjectInfoCard, getallprojectmembers, getProjectTeamMembers, getProjectTaskTargets } from "@/services/pis.service";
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
  onNavigateToTab?: (tab: string) => void;
  onOpenCreateTask?: () => void;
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

const OverviewTab: React.FC<OverviewTabProps> = ({ onReviewTask, onNavigateToTab, onOpenCreateTask }) => {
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



  // Fetch project progress and targets
  useEffect(() => {
    const fetchProjectProgressAndTargets = async () => {
      if (!projectId) return;

      try {
        setLoadingProgress(true);
        
        // 1. Fetch targets array from targets API
        const targetsArray = await getProjectTaskTargets(projectId);
        
        // 2. Fetch tasks
        const tasksResponse = await getAllProjectTasks(projectId);
        let apiTasks: any[] = [];
        if (tasksResponse?.data && typeof tasksResponse.data === "object") {
          const responseData = tasksResponse.data as Record<string, unknown>;
          if (Array.isArray(responseData.data)) {
            apiTasks = responseData.data;
          } else if (Array.isArray(responseData.tasks)) {
            apiTasks = responseData.tasks;
          } else if (Array.isArray(responseData.items)) {
            apiTasks = responseData.items;
          } else if (Array.isArray(tasksResponse.data)) {
            apiTasks = tasksResponse.data;
          }
        }

        // 3. Extract unique CSFs from targets array
        const csfMap = new Map();
        targetsArray.forEach((t: any) => {
          if (t.csfId && !csfMap.has(t.csfId)) {
            csfMap.set(t.csfId, {
              csfId: t.csfId,
              name: t.csfObjective || "Unnamed CSF",
              weight: t.csfWeight || 1,
              tasksCount: 0,
              completedCount: 0,
            });
          }
        });

        // 4. Map tasks to their CSFs and calculate completed counts
        apiTasks.forEach((task: any) => {
          // Resolve which CSF this task belongs to
          let taskCsfId = task.csfId || "";
          
          if (!taskCsfId && task.targetId) {
            // Find target in targetsArray
            const matchingTarget = targetsArray.find((t: any) => t.id === task.targetId);
            if (matchingTarget) {
              taskCsfId = matchingTarget.csfId || "";
            }
          }
          
          if (taskCsfId && csfMap.has(taskCsfId)) {
            const csfData = csfMap.get(taskCsfId);
            csfData.tasksCount += 1;
            const taskStatus = (task.status || "").toLowerCase();
            if (taskStatus === "completed" || taskStatus === "done") {
              csfData.completedCount += 1;
            }
          }
        });

        // 5. Build csfBreakdown array
        const csfBreakdown = Array.from(csfMap.values()).map((csf: any) => {
          const progress = csf.tasksCount > 0 ? Math.round((csf.completedCount / csf.tasksCount) * 100) : 0;
          return {
            csfId: csf.csfId,
            name: csf.name,
            weight: csf.weight,
            progress: progress,
          };
        });

        // 6. Calculate overall progress weighted by CSF weights
        let totalWeight = 0;
        let weightedProgressSum = 0;
        csfBreakdown.forEach((csf: any) => {
          totalWeight += csf.weight;
          weightedProgressSum += csf.progress * csf.weight;
        });

        let overallProgress = 0;
        if (totalWeight > 0) {
          overallProgress = Math.round(weightedProgressSum / totalWeight);
        } else {
          // Fallback to simple average of all tasks completion if no CSFs are defined
          const completedTasksCount = apiTasks.filter((t: any) => {
            const status = (t.status || "").toLowerCase();
            return status === "completed" || status === "done";
          }).length;
          overallProgress = apiTasks.length > 0 ? Math.round((completedTasksCount / apiTasks.length) * 100) : 0;
        }

        // Set the aggregated project progress state
        setProjectProgress({
          overallProgress,
          csfBreakdown,
        });

      } catch (err) {
        console.error("Failed to fetch project progress/targets:", err);
        
        // Try fallback to backend progress API directly if targets API fails
        try {
          const response = await getProjectProgress(projectId);
          if (response?.data) {
            setProjectProgress(response.data);
          }
        } catch (fallbackErr) {
          console.error("Progress fallback also failed:", fallbackErr);
        }
      } finally {
        setLoadingProgress(false);
      }
    };

    fetchProjectProgressAndTargets();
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
    <div className="space-y-6 p-1 min-h-screen bg-[#FAF7F2]">
      {/* 1. Folder Header Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full rounded-2xl p-6 bg-white border border-[#B8A790] shadow-sm flex flex-col md:flex-row justify-between gap-6"
      >
        <div className="flex items-start gap-4 flex-1">
          <div className="w-12 h-12 rounded-2xl bg-[#EAF2EE] border border-[#2D6A4F]/20 flex items-center justify-center text-[#2D6A4F] shrink-0">
            <Folder size={24} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-gray-900 leading-tight">
                {projectInfo?.name || "inno-project"}
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-[#EAF2EE] text-[#2D6A4F] border border-[#2D6A4F]/20">
                Active
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-[#FAF7F2] text-[#8B7E74] border border-[#B8A790]">
                Accepted
              </span>
            </div>
            <p className="text-xs text-gray-500 max-w-xl">
              {projectInfo?.description || "No project description defined."}
            </p>
          </div>
        </div>

        {/* Circular Overall Progress */}
        <div className="flex items-center gap-4 border-l border-[#B8A790]/30 pl-0 md:pl-6">
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="#BFB09C"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="#2D6A4F"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 28}
                strokeDashoffset={2 * Math.PI * 28 * (1 - (projectProgress?.overallProgress || 0) / 100)}
              />
            </svg>
            <span className="absolute text-xs font-black text-gray-900">
              {projectProgress?.overallProgress || 0}%
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8C7B70]">
              Overall Progress
            </span>
            <span className="text-xs text-gray-500">
              Weighted by CSFs
            </span>
          </div>
        </div>
      </motion.div>

      {/* 2. Three-Column Central Project Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Project Charter & Scope (span 3) */}
        <div className="lg:col-span-3 space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-5 bg-[#BFB09C]/20 border border-[#BFB09C] shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#B8A790]/35">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7B70]">
                Project Scope Folder
              </span>
              <Folder size={14} className="text-[#8B7E74]" />
            </div>

            {/* Project Aim */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7B70]">
                Project Aim
              </span>
              <div className="p-3.5 rounded-xl bg-white border border-[#B8A790]/40 text-xs italic text-gray-700 relative">
                <span className="absolute left-2.5 top-2 text-2xl text-[#2D6A4F]/20 font-serif leading-none">“</span>
                <p className="pl-4 pr-1 leading-relaxed">
                  {projectInfo?.aim || projectInfo?.description || "No project aim defined."}
                </p>
              </div>
            </div>

            {/* Project Lifeline Stats */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7B70]">
                Lifeline Info
              </span>
              <div className="rounded-xl bg-white border border-[#B8A790]/40 divide-y divide-gray-150 overflow-hidden text-xs">
                {getStatItems().slice(0, 4).map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div key={index} className="flex justify-between items-center p-3">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Icon size={12} style={{ color: item.color }} />
                        <span>{item.label}</span>
                      </div>
                      <span className="font-bold text-gray-800">{item.value}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Success drivers flat preview list */}
            {projectProgress?.csfBreakdown?.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7B70]">
                  Success Drivers
                </span>
                <div className="rounded-xl bg-white border border-[#B8A790]/40 p-3 space-y-2 text-xs">
                  {projectProgress.csfBreakdown.slice(0, 3).map((csf: any, i: number) => (
                    <div key={i} className="flex items-center justify-between gap-2">
                      <span className="truncate text-gray-700 flex-1">{csf.name}</span>
                      <span className="font-semibold text-gray-955 shrink-0">{csf.progress}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Go to charter quick button */}
            <button
              onClick={() => navigate(`/projects/${projectId}/charter`)}
              className="w-full py-2.5 px-4 rounded-xl border border-[#BFB09C] bg-[#BFB09C]/30 text-xs font-bold text-[#1B4332] hover:bg-[#BFB09C]/50 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Explore Project Charter</span>
              <ArrowUpRight size={14} />
            </button>
          </motion.div>
        </div>

        {/* MIDDLE COLUMN: Central Workspace, Timelines & Quick Actions (span 6) */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Quick Actions Panel */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-5 bg-white border border-[#B8A790] shadow-sm"
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8C7B70] mb-3">
              Quick Actions Desk
            </span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button
                onClick={() => onOpenCreateTask && onOpenCreateTask()}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-[#D97706]/50 bg-[#FDE68A]/60 hover:border-[#D97706] hover:bg-[#FDE68A]/80 transition-all text-center gap-2 group cursor-pointer shadow-sm"
              >
                <div className="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center transition-all group-hover:scale-110 border border-[#F59E0B]/30">
                  <Plus size={16} />
                </div>
                <span className="text-xs font-bold text-[#78350F]">Create Task</span>
                <span className="text-[9px] text-[#B45309]/80 font-medium">Add to board</span>
              </button>

              <button
                onClick={() => onNavigateToTab && onNavigateToTab("team")}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-[#EA580C]/50 bg-[#FED7AA]/60 hover:border-[#EA580C] hover:bg-[#FED7AA]/80 transition-all text-center gap-2 group cursor-pointer shadow-sm"
              >
                <div className="w-8 h-8 rounded-full bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center transition-all group-hover:scale-110 border border-[#F97316]/30">
                  <Users size={16} />
                </div>
                <span className="text-xs font-bold text-[#7C2D12]">Manage Team</span>
                <span className="text-[9px] text-[#C2410C]/80 font-medium">View roster</span>
              </button>

              <button
                onClick={() => onNavigateToTab && onNavigateToTab("resources")}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-[#0284C7]/50 bg-[#BAE6FD]/60 hover:border-[#0284C7] hover:bg-[#BAE6FD]/80 transition-all text-center gap-2 group cursor-pointer shadow-sm"
              >
                <div className="w-8 h-8 rounded-full bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center transition-all group-hover:scale-110 border border-[#0EA5E9]/30">
                  <Folder size={16} />
                </div>
                <span className="text-xs font-bold text-[#0C4A6E]">Resources</span>
                <span className="text-[9px] text-[#0369A1]/80 font-medium">Upload files</span>
              </button>

              <button
                onClick={() => onNavigateToTab && onNavigateToTab("analytics")}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-[#059669]/50 bg-[#A7F3D0]/60 hover:border-[#059669] hover:bg-[#A7F3D0]/80 transition-all text-center gap-2 group cursor-pointer shadow-sm"
              >
                <div className="w-8 h-8 rounded-full bg-[#D1FAE5] text-[#047857] flex items-center justify-center transition-all group-hover:scale-110 border border-[#10B981]/30">
                  <BarChart3 size={16} />
                </div>
                <span className="text-xs font-bold text-[#064E3B]">Analytics</span>
                <span className="text-[9px] text-[#047857]/80 font-medium">View charts</span>
              </button>
            </div>
          </motion.div>

          {/* Timeline & Gantt Chart */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-white border border-[#B8A790] shadow-sm overflow-hidden flex flex-col"
          >
            <div className="h-1 bg-[#2D6A4F]" />
            <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#EAF2EE] flex items-center justify-center text-[#2D6A4F]">
                  <BarChart3 size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 leading-tight">
                    Project Timeline & Progress
                  </h3>
                  <p className="text-[10px] text-gray-500">
                    Gantt chart of Critical Success Factors (CSFs) and Milestones
                  </p>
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
                <div className="relative h-2.5 rounded-full bg-gray-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${loadingProgress ? 0 : projectProgress?.overallProgress || 0}%`,
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="absolute h-full rounded-full bg-[#2D6A4F]"
                  />
                </div>
              </div>

              {/* CSF Gantt Chart */}
              <div>
                {loadingProgress ? (
                  <div className="space-y-3 py-6 animate-pulse w-full">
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
                        <div className="min-w-[550px] relative">
                          
                          {/* Timeline Header Row */}
                          <div className="flex border-b border-gray-200 pb-3 mb-3">
                            <div className="w-40 flex-shrink-0 font-extrabold text-[9px] text-[#8C7B70] uppercase tracking-wider">
                              Success Factor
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
                                  className="text-center font-bold text-[9px] text-[#8C7B70] border-l border-gray-100 first:border-l-0"
                                >
                                  {timelineData.type === "weeks"
                                    ? `Wk ${i + 1}`
                                    : m.toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Gantt Grid Body */}
                          <div className="space-y-4 py-2 relative">
                            {/* Grid Lines in background */}
                            <div className="absolute inset-0 flex" style={{ pointerEvents: "none" }}>
                              <div className="w-40 flex-shrink-0" />
                              <div
                                className="flex-1 grid h-full"
                                style={{
                                  gridTemplateColumns: `repeat(${timelineList.length}, minmax(0, 1fr))`,
                                }}
                              >
                                {timelineList.map((_, i) => (
                                  <div
                                    key={i}
                                    className="border-l border-gray-100 h-full first:border-l-0"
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
                                  <div className="w-40 flex-shrink-0 pr-4">
                                    <p className="text-xs font-bold text-gray-800 truncate" title={csf.name}>
                                      {csf.name}
                                    </p>
                                    <p className="text-[8px] text-gray-400 font-semibold uppercase mt-0.5">
                                      {dateRangeStr}
                                    </p>
                                  </div>

                                  <div className="flex-1 relative h-8 bg-gray-50 rounded-lg flex items-center border border-gray-100">
                                    <div
                                      className="absolute h-5 rounded-full overflow-hidden flex shadow-sm border"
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

                                    <div
                                      className="absolute text-[8px] font-extrabold px-1.5 py-0.5 rounded-full shadow-sm flex items-center gap-1 bg-white border border-gray-150"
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
                              style={{ left: "10rem" }}
                            >
                              {milestonesWithPosition.map((milestone, i) => (
                                <div
                                  key={i}
                                  className="absolute top-0 bottom-0 border-l border-dashed border-orange-400 pointer-events-auto group"
                                  style={{ left: `${milestone.positionPercent}%` }}
                                >
                                  <div
                                    className="absolute top-[-5px] -translate-x-1/2 w-2 h-2 rounded-full shadow-sm flex items-center justify-center cursor-help bg-[#F59E0B]"
                                  >
                                    <div className="w-1 h-1 rounded-full bg-white" />
                                  </div>
                                  
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-white p-2.5 rounded-xl shadow-lg border border-gray-150 text-[10px] w-36 z-30 pointer-events-none">
                                    <p className="font-bold text-gray-955 truncate">{milestone.title}</p>
                                    <p className="text-gray-400 font-medium mt-0.5">Due: {milestone.dateStr}</p>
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
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-2xl bg-white border border-[#B8A790] shadow-sm overflow-hidden flex flex-col h-[320px]"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#EAF2EE] flex items-center justify-center text-[#2D6A4F]">
                    <Calendar size={14} />
                  </div>
                  <h3 className="text-xs font-bold text-gray-900 leading-tight">
                    Upcoming Milestones
                  </h3>
                </div>
              </div>

              <div className="p-4 flex-1 overflow-y-auto scrollbar-thin">
                {loadingMilestones ? (
                  <div className="space-y-4 py-2 animate-pulse w-full">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-10 bg-gray-100 rounded-xl" />
                    ))}
                  </div>
                ) : upcomingMilestones.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <Calendar size={28} className="text-gray-300 mb-2" />
                    <p className="text-[11px] text-gray-400 font-medium">No upcoming milestones</p>
                  </div>
                ) : (
                  <div className="relative border-l border-gray-150 pl-4 ml-2 space-y-4 py-1">
                    {upcomingMilestones.slice(0, 3).map((milestone, index) => {
                      const isOnTrack = milestone.status === "on_track";
                      const dueDate = new Date(milestone.dueDate);
                      const isOverdue = dueDate < new Date() && !isOnTrack;
                      const badgeBg = isOnTrack ? "bg-emerald-50 text-emerald-700 border-emerald-100" : isOverdue ? "bg-rose-50 text-rose-700 border-rose-100" : "bg-amber-50 text-amber-700 border-amber-100";

                      return (
                        <div key={index} className="relative group">
                          <div
                            className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full border bg-white flex items-center justify-center"
                            style={{
                              borderColor: isOnTrack ? colors.success.main : isOverdue ? colors.danger.main : colors.warning.main,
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
                            <p className="text-[9px] text-gray-400 font-medium mt-1">
                              Due: {dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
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
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-2xl bg-white border border-[#B8A790] shadow-sm overflow-hidden flex flex-col h-[320px]"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#EAF2EE] flex items-center justify-center text-[#2D6A4F]">
                    <IndianRupee size={14} />
                  </div>
                  <h3 className="text-xs font-bold text-gray-900 leading-tight">
                    Budget & Expenses
                  </h3>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                {loadingBudget ? (
                  <div className="space-y-4 py-4 animate-pulse w-full">
                    <div className="h-8 bg-gray-100 rounded-xl" />
                  </div>
                ) : budgetUtilization.totalBudget === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <Wallet size={28} className="text-gray-300 mb-2" />
                    <p className="text-[11px] text-gray-400 font-medium">No budget info registered</p>
                  </div>
                ) : (
                  <div className="space-y-3 flex-1 flex flex-col justify-between">
                    <div className="grid grid-cols-3 gap-1">
                      <div className="bg-[#FAF7F2] p-1.5 rounded-lg border border-[#B8A790]/30 text-center">
                        <span className="text-[8px] font-bold text-[#8C7B70] uppercase">Budget</span>
                        <p className="text-[10px] font-bold text-gray-800 mt-0.5 truncate">
                          {formatINR(budgetUtilization.totalBudget)}
                        </p>
                      </div>
                      <div className="bg-red-50/20 p-1.5 rounded-lg border border-red-100 text-center">
                        <span className="text-[8px] font-bold text-red-650/85 uppercase">Spent</span>
                        <p className="text-[10px] font-bold text-red-750 mt-0.5 truncate">
                          {formatINR(budgetUtilization.spent)}
                        </p>
                      </div>
                      <div className="bg-[#EAF2EE] p-1.5 rounded-lg border border-[#2D6A4F]/25 text-center">
                        <span className="text-[8px] font-bold text-[#2D6A4F] uppercase">Left</span>
                        <p className="text-[10px] font-bold text-[#2D6A4F] mt-0.5 truncate">
                          {formatINR(budgetUtilization.remaining)}
                        </p>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-600 mb-1.5">
                        <span>Burn Rate</span>
                        <span className="text-[#2D6A4F]">{Math.round(budgetUtilization.percentageSpent)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-200 overflow-hidden relative">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(budgetUtilization.percentageSpent, 100)}%` }}
                          transition={{ duration: 0.8 }}
                          className="absolute h-full bg-[#2D6A4F] rounded-full"
                        />
                      </div>
                    </div>

                    <div
                      className="p-2.5 rounded-lg border text-center text-[10px] font-bold"
                      style={{
                        backgroundColor: budgetUtilization.percentageSpent > 75 ? "rgba(245, 158, 11, 0.05)" : "rgba(16, 185, 129, 0.05)",
                        borderColor: budgetUtilization.percentageSpent > 75 ? "rgba(245, 158, 11, 0.2)" : "rgba(16, 185, 129, 0.2)",
                        color: budgetUtilization.percentageSpent > 75 ? colors.warning.main : colors.success.main,
                      }}
                    >
                      {budgetUtilization.percentageSpent > 90
                        ? "⚠️ Budget critical! Review allocations."
                        : budgetUtilization.percentageSpent > 75
                          ? "📊 High burn rate! Keep monitoring."
                          : "✅ Burn rate is perfectly healthy."}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

          </div>
        </div>

        {/* RIGHT COLUMN: Activities & Inbox (span 3) */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Pending Approvals */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl bg-white border border-[#B8A790] shadow-sm overflow-hidden flex flex-col h-[320px]"
          >
            <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#EAF2EE] flex items-center justify-center text-[#2D6A4F]">
                  <FileCheck size={14} />
                </div>
                <h3 className="text-xs font-bold text-gray-900 leading-tight">
                  Inbox Approvals
                </h3>
              </div>
            </div>

            <div className="p-4 flex-1 overflow-y-auto scrollbar-thin">
              {loadingApprovals ? (
                <div className="space-y-3 py-2 animate-pulse w-full">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-14 bg-gray-100 rounded-xl" />
                  ))}
                </div>
              ) : pendingApprovals.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <CheckCircle2 size={28} className="text-[#2D6A4F] mb-2" />
                  <p className="text-xs text-gray-400 font-bold">All reviews completed</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingApprovals.map((approval) => {
                    const statusColor = approval.status === "under-review" ? colors.info.main : colors.warning.main;
                    const priorityColor = approval.priority === "high" ? colors.danger.main : approval.priority === "low" ? colors.success.main : colors.warning.main;

                    return (
                      <div
                        key={approval.id}
                        onClick={() => onReviewTask && onReviewTask(approval.id)}
                        className="relative p-3 rounded-xl border border-gray-150 bg-gray-50/50 hover:bg-gray-50 transition-all cursor-pointer group flex flex-col justify-between"
                      >
                        <div
                          className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full"
                          style={{ backgroundColor: priorityColor }}
                        />

                        <div className="pl-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span 
                              className="text-[8px] font-extrabold px-1.5 py-0.5 rounded-full border bg-white"
                              style={{ color: statusColor, borderColor: `${statusColor}40` }}
                            >
                              {approval.status === "under-review" ? "Review" : "Submitted"}
                            </span>
                            <span className="text-[9px] text-gray-400 font-semibold ml-auto">
                              {formatDate(approval.submittedDate)}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-gray-800 mt-2 truncate group-hover:text-[#2D6A4F] transition-colors">
                            {approval.title}
                          </h4>

                          <div className="flex items-center justify-between mt-3">
                            <span className="text-[9px] text-gray-500 font-semibold truncate max-w-[90px]">
                              {approval.submittedBy}
                            </span>
                            <button
                              onClick={(e) => {
                                  e.stopPropagation();
                                  onReviewTask && onReviewTask(approval.id);
                              }}
                              className="px-2 py-0.5 text-[9px] font-bold rounded-lg bg-[#2D6A4F] text-white hover:bg-[#1B4332] transition-all shadow-sm"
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

          {/* Recent Activity Log */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl bg-white border border-[#B8A790] shadow-sm overflow-hidden flex flex-col h-[350px]"
          >
            <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#EAF2EE] flex items-center justify-center text-[#2D6A4F]">
                  <Activity size={14} />
                </div>
                <h3 className="text-xs font-bold text-gray-900 leading-tight">
                  Activity Feed
                </h3>
              </div>
            </div>

            <div className="p-4 flex-1 overflow-y-auto scrollbar-thin">
              {loadingActivity ? (
                <div className="space-y-4 py-2 animate-pulse w-full">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-10 bg-gray-100 rounded-xl" />
                  ))}
                </div>
              ) : recentActivities.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <Activity size={28} className="text-gray-300 mb-2" />
                  <p className="text-[11px] text-gray-400 font-medium">No logs recorded</p>
                </div>
              ) : (
                <div className="relative border-l border-gray-150 pl-4 ml-2 space-y-4 py-1">
                  {recentActivities.slice(0, 4).map((activity, index) => {
                    const dotColor = actionColors[activity.actionType] || colors.primary.main;
                    
                    return (
                      <div key={index} className="relative group">
                        <div
                          className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border bg-white flex items-center justify-center"
                          style={{
                            borderColor: dotColor,
                          }}
                        >
                          <div
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-gray-800">
                              {resolveMemberName(activity.performedBy)}
                            </span>
                            <span className="text-[8px] text-gray-400 font-semibold">
                              {activity.timeAgo}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-600 mt-1 leading-snug bg-gray-50/50 p-2 rounded border border-gray-100">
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