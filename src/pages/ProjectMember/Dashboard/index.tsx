// @/pages/ProjectMember/Dashboard/index.tsx

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  CheckSquare,
  FileText,
  Loader2,
  Clock,
  ArrowUpCircle,
  Flag,
  Handshake,
  ShieldAlert,
  XCircle,
  Users,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
  getMyTasks,
  performTaskAction,
  getSubtasks,
  getTaskAttachments as fetchTaskAttachmentsAPI,
  getTaskComments as fetchTaskCommentsAPI,
  getTaskVersions as fetchTaskHistoryAPI,
} from "@/services/tms.service";
import { getTaskdropdown } from "@/services/tms.service";
import { useParams, useSearchParams } from "react-router-dom";
import {
  Task,
  SubTask,
  PerformanceMetric,
  TaskAttachment,
  TaskComment,
  TaskVersion,
  TaskAction,
  TaskSubmissionData,
  TaskBlockNegotiateData,
  ModalType,
} from "@/pages/ProjectMember/Dashboard/types";
import TasksTab from "@/pages/ProjectMember/Dashboard/TasksTab/tasksTab";
import DocumentsTab from "@/pages/ProjectMember/Dashboard/DocumentsVault/index";
import TeamTab from "@/pages/ProjectMember/Dashboard/teamsTab";
import { getProjectTeamMembers } from "@/services/pis.service";

// White background theme with brand colors
const colors = {
  // Primary Brand Colors
  primary: "#993300",
  primaryDark: "#662200",
  primaryLight: "#CC4400",

  // Surface & Background
  surface: "#FFFFFF",
  background: "#F9FAFB",

  // Border Colors
  border: "#D1D5DB",
  borderDark: "#D1D5DB",
  borderFocus: "#993300",

  // Text Colors
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",

  // Input Field Colors
  inputBg: "#F9FAFB",
  inputBgDisabled: "#F3F4F6",

  // Status Colors
  accent: "#10B981",
  danger: "#EF4444",
  warning: "#F59E0B",
  info: "#3B82F6",

  // Priority Colors
  priorityHigh: "#EF4444",
  priorityMedium: "#F59E0B",
  priorityLow: "#10B981",

  // Status Colors for tasks
  statusAssigned: "#6B7280",
  statusAccepted: "#8B5CF6",
  statusInProgress: "#F59E0B",
  statusUnderReview: "#8B5CF6",
  statusCompleted: "#10B981",

  // Gradients
  gradientPrimary: "linear-gradient(135deg, #993300 0%, #CC4400 100%)",
  gradientSecondary: "linear-gradient(135deg, #CC4400 0%, #993300 100%)",
  gradientSubtle:
    "linear-gradient(135deg, rgba(153, 51, 0, 0.05), rgba(204, 68, 0, 0.05))",

  // UI Elements
  shadow: "rgba(0, 0, 0, 0.05)",
  shadowStrong: "rgba(0, 0, 0, 0.1)",
};

interface TaskDropdownItem {
  id: string;
  title: string;
  status: string;
  assigneeName?: string;
  progress?: number;
}

// ========== STATUS MAPPER - EXACT BACKEND MATCH ==========
const mapBackendStatusToUI = (status: string): Task["status"] => {
  const validStatuses: Task["status"][] = [
    "ASSIGNED",
    "ACCEPTED",
    "IN_PROGRESS",
    "SUBMITTED",
    "READY_FOR_REVIEW",
    "UNDER_REVIEW",
    "MARK_AS_DONE",
    "BLOCKER_PENDING_APPROVAL",
    "BLOCKED",
    "NEGOTIATION",
    "REJECTED",
    "COMPLETED",
    "MISSED",
    "FAILED",
  ];

  if (validStatuses.includes(status as Task["status"])) {
    return status as Task["status"];
  }

  console.warn(
    `Unknown status from backend: ${status}, defaulting to ASSIGNED`,
  );
  return "ASSIGNED";
};

// Map subtask status - EXACT BACKEND ENUM MATCH
const mapSubtaskStatus = (status: string): SubTask["status"] => {
  const validStatuses: SubTask["status"][] = [
    "PENDING",
    "IN_PROGRESS",
    "SUBMITTED",
    "READY_FOR_REVIEW",
    "UNDER_REVIEW",
    "MARK_AS_DONE",
    "COMPLETED",
    "BLOCKED",
  ];

  if (validStatuses.includes(status as SubTask["status"])) {
    return status as SubTask["status"];
  }

  return "PENDING";
};

export interface TeamMemberDashboardProps {
  projectId?: string;
  isLeaderView?: boolean;
  onBackToLeaderView?: () => void;
  initialMembers?: any[];
  isHackathon?: boolean;
}

const TeamMemberDashboard: React.FC<TeamMemberDashboardProps> = ({
  projectId: propProjectId,
  isLeaderView = false,
  onBackToLeaderView,
  initialMembers,
  isHackathon = false,
}) => {
  const { projectId: urlProjectId } = useParams<{ projectId: string }>();
  const projectId = propProjectId || urlProjectId;
  const [searchParams, setSearchParams] = useSearchParams();

  // ========== State Management ==========
  const [activeTab, setActiveTab] = useState<"tasks" | "documents" | "team">(
    () => {
      if (isLeaderView || isHackathon) return "tasks";
      const savedTab = localStorage.getItem("teamMemberDashboardActiveTab");
      return (savedTab as "tasks" | "documents" | "team") || "tasks";
    },
  );

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [taskDropdownList, setTaskDropdownList] = useState<TaskDropdownItem[]>(
    [],
  );
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedSubTask, setSelectedSubTask] = useState<SubTask | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [taskAttachments, setTaskAttachments] = useState<
    Record<string, TaskAttachment[]>
  >({});
  const [taskComments, setTaskComments] = useState<
    Record<string, TaskComment[]>
  >({});
  const [taskHistory, setTaskHistory] = useState<Record<string, TaskVersion[]>>(
    {},
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);
  const [expandedSubTasks, setExpandedSubTasks] = useState<string[]>([]);

  const [submissionData, setSubmissionData] = useState<TaskSubmissionData>({
    workDescription: "",
    attachments: [],
    notes: "",
  });

  const [blockNegotiateData, setBlockNegotiateData] =
    useState<TaskBlockNegotiateData>({
      action: "RAISE_BLOCKER",
      reason: "",
      details: "",
      suggestedDeadline: "",
      attachments: [],
      blockerType: "",
    });

  const [] = useState<PerformanceMetric[]>([
    { label: "Task Completion", value: 85, target: 90, unit: "%", trend: "up" },
    {
      label: "On-time Delivery",
      value: 92,
      target: 95,
      unit: "%",
      trend: "stable",
    },
    { label: "Code Quality", value: 4.7, target: 4.5, unit: "/5", trend: "up" },
    {
      label: "Peer Feedback",
      value: 4.8,
      target: 4.5,
      unit: "/5",
      trend: "up",
    },
  ]);

  const [currentTaskFilters, setCurrentTaskFilters] = useState<string[]>(["all"]);

  // ========== Refs to prevent auto-refresh issues ==========
  const isMounted = useRef(true);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isRefreshingTasks = useRef(false);

  // ========== Fetch Tasks Function ==========
  const fetchMyTasks = useCallback(async () => {
    if (!projectId || !isMounted.current) return;

    if (isRefreshingTasks.current) {
      return;
    }

    try {
      isRefreshingTasks.current = true;
      setIsLoading(true);

      const res = await getMyTasks(projectId);
      const rawResponse = res.data;
      const tasksData = rawResponse?.data || [];

      const tasksWithSubtasks = await Promise.all(
        tasksData.map(async (task: Task) => {
          try {
            const subRes = await getSubtasks(task.id);
            const subtasks = subRes.data.data || [];

            const subtasksWithMappedStatus = subtasks.map((st: SubTask) => ({
              ...st,
              status: mapSubtaskStatus(st.status),
              isSubmitted: st.status === "SUBMITTED",
              submittedAt: st.updatedAt,
            }));

            return {
              ...task,
              status: mapBackendStatusToUI(task.status),
              level: task.level || 0,
              subtasks: subtasksWithMappedStatus,
              blockReason: task.blockReason,
              blockDetails: task.blockDetails,
              blockedAt: task.blockedAt,
              suggestedDeadline: task.suggestedDeadline,
              negotiationCount: task.negotiationCount,
              blockType: task.blockType,
              blockedByTaskTitle: task.blockedByTaskTitle,
              missingRequirementsList: task.missingRequirementsList,
              externalDependencyName: task.externalDependencyName,
              externalDependencyEta: task.externalDependencyEta,
            };
          } catch {
            return {
              ...task,
              status: mapBackendStatusToUI(task.status),
              level: task.level || 0,
              subtasks: [],
            };
          }
        }),
      );

      if (isMounted.current) {
        setTasks(tasksWithSubtasks);
      }
    } catch (err) {
      console.error("Failed to fetch my tasks", err);
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
      isRefreshingTasks.current = false;
    }
  }, [projectId]);

  // ========== Effects ==========
  useEffect(() => {
    isMounted.current = true;

    if (!projectId) return;

    fetchMyTasks();

    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }

    refreshIntervalRef.current = setInterval(() => {
      fetchMyTasks();
    }, 60000);

    return () => {
      isMounted.current = false;
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
    };
  }, [projectId, fetchMyTasks]);

  useEffect(() => {
    if (initialMembers && initialMembers.length > 0) {
      setProjectMembers(initialMembers);
      return;
    }
    if (!projectId) return;
    const fetchMembers = async () => {
      try {
        const response = await getProjectTeamMembers(projectId);
        setProjectMembers(response.data?.data || []);
      } catch (error) {
        console.error("Failed to fetch project members:", error);
      }
    };
    fetchMembers();
  }, [projectId, initialMembers]);

  useEffect(() => {
    if (projectId && activeModal === "blockNegotiate") {
      const fetchTasksForDropdown = async () => {
        try {
          const res = await getTaskdropdown(projectId);
          setTaskDropdownList(res.data.data || []);
        } catch (error) {
          console.error("Failed to fetch tasks for dropdown:", error);
        }
      };
      fetchTasksForDropdown();
    }
  }, [projectId, activeModal]);

  useEffect(() => {
    if (!isLeaderView) {
      localStorage.setItem("teamMemberDashboardActiveTab", activeTab);
    }
  }, [activeTab, isLeaderView]);

  useEffect(() => {
    const taskIdFromUrl = searchParams.get("taskId");
    if (taskIdFromUrl && tasks.length > 0) {
      setActiveTab("tasks");
      
      // Ensure expandedTasks includes taskId
      setExpandedTasks((prev) => {
        if (!prev.includes(taskIdFromUrl)) {
          return [...prev, taskIdFromUrl];
        }
        return prev;
      });

      // Timeout to ensure DOM is rendered, then scroll and highlight
      setTimeout(() => {
        const element = document.getElementById(`task-row-${taskIdFromUrl}`);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
          element.classList.add("ring-2", "ring-[#993300]", "ring-offset-2", "transition-all", "duration-500");
          setTimeout(() => {
            element.classList.remove("ring-2", "ring-[#993300]", "ring-offset-2");
          }, 3000);
        }
      }, 500);

      // Clean up taskId search parameter
      const params = new URLSearchParams(searchParams);
      params.delete("taskId");
      setSearchParams(params, { replace: true });
    }
  }, [searchParams, tasks, setSearchParams]);

  // ========== Derived State ==========
  // Filter out subtasks from dashboard statistics and main lists
  const rootTasks = tasks.filter((task) => !task.parentTaskId && task.level === 0);

  const filteredTasks = rootTasks.filter((task) => {
    const status = String(task.status).toUpperCase();

    if (currentTaskFilters.length > 0 && !currentTaskFilters.includes("all")) {
      const matchesAnyFilter = currentTaskFilters.some((filter) => {
        const uppercaseFilter = filter.toUpperCase();
        if (uppercaseFilter === "UNDER_REVIEW") {
          return ["UNDER_REVIEW", "READY_FOR_REVIEW", "SUBMITTED"].includes(status);
        }
        return status === uppercaseFilter;
      });

      if (!matchesAnyFilter) return false;
    }

    if (
      searchQuery &&
      !task.title?.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !task.description?.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  // ========== Helper Functions ==========
  const areAllSubtasksCompleted = (task: Task): boolean => {
    if (!task.subtasks || task.subtasks.length === 0) return false;
    const allSubtasksSubmitted = task.subtasks.every(
      (st) => st.status === "SUBMITTED",
    );
    return allSubtasksSubmitted;
  };

  const getAvailableActions = (status: Task["status"]): TaskAction[] => {
    const workflow: Record<Task["status"], TaskAction[]> = {
      ASSIGNED: ["ACCEPT_TASK", "REJECT_TASK", "NEGOTIATE"],
      ACCEPTED: ["START_WORK", "RAISE_BLOCKER", "NEGOTIATE"],
      IN_PROGRESS: [
        "SUBMIT_WORK",
        "RAISE_BLOCKER",
        "NEGOTIATE",
        "MARK_AS_DONE",
      ],
      SUBMITTED: [],
      READY_FOR_REVIEW: [],
      UNDER_REVIEW: [],
      MARK_AS_DONE: [],
      BLOCKER_PENDING_APPROVAL: [],
      BLOCKED: [],
      NEGOTIATION: ["CANCEL_NEGOTIATION"],
      REJECTED: [],
      COMPLETED: [],
      MISSED: [],
      FAILED: [],
    };
    return workflow[status] || [];
  };

  const getTaskStatus = (taskId: string): Task["status"] => {
    const task = tasks.find((t) => t.id === taskId);
    return task?.status || "ASSIGNED";
  };

  const isTaskBlocked = (task: Task): boolean => {
    return task.status === "BLOCKED";
  };

  const getBlockReason = (task: Task): string | null => {
    return task.blockReason || null;
  };

  // ========== Subtask Management Functions ==========
  const handleAddSubTask = async (
    taskId: string,
    parentTaskId: string | null,
    title: string,
    description?: string,
  ): Promise<void> => {
    setIsLoading(true);
    try {
      await performTaskAction(taskId, "ADD_SUBTASK", {
        title,
        description,
        parentTaskId,
      });
      await fetchMyTasks();
    } catch (error) {
      console.error("Failed to add subtask:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateSubTaskStatus = async (
    _taskId: string,
    subTaskId: string,
    status: SubTask["status"],
  ): Promise<void> => {
    setIsLoading(true);
    try {
      await performTaskAction(subTaskId, "UPDATE_STATUS", { status });
      await fetchMyTasks();
    } catch (error) {
      console.error("Failed to update subtask status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSubTask = async (
    _taskId: string,
    subTaskId: string,
  ): Promise<void> => {
    setIsLoading(true);
    try {
      await performTaskAction(subTaskId, "DELETE", {});
      await fetchMyTasks();
    } catch (error) {
      console.error("Failed to delete subtask:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // ========== Accordion Handlers ==========
  const handleToggleTaskExpansion = (taskId: string): void => {
    setExpandedTasks((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId],
    );
  };

  const handleToggleSubTaskExpansion = (subTaskId: string): void => {
    setExpandedSubTasks((prev) =>
      prev.includes(subTaskId)
        ? prev.filter((id) => id !== subTaskId)
        : [...prev, subTaskId],
    );
  };

  // ========== UI Helper Functions ==========
  const getStatusColor = (status: Task["status"]): string => {
    switch (status) {
      case "ASSIGNED":
        return "bg-[#E3C565] text-[#2C1810] border border-[#E3C565]/30";
      case "ACCEPTED":
        return "bg-[#BDB76B] text-[#2C1810] border border-[#BDB76B]/30";
      case "IN_PROGRESS":
        return "bg-[#8FA4B3] text-[#2C1810] border border-[#8FA4B3]/30";
      case "SUBMITTED":
        return "bg-[#D99B82] text-[#2C1810] border border-[#D99B82]/30";
      case "READY_FOR_REVIEW":
        return "bg-[#D99B82] text-[#2C1810] border border-[#D99B82]/30";
      case "UNDER_REVIEW":
        return "bg-[#D99B82] text-[#2C1810] border border-[#D99B82]/30";
      case "MARK_AS_DONE":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "BLOCKER_PENDING_APPROVAL":
        return "bg-[#FA9D5A] text-[#2C1810] border border-[#FA9D5A]/30";
      case "BLOCKED":
        return "bg-red-50 text-red-700 border border-red-200";
      case "NEGOTIATION":
        return "bg-[#FA9D5A] text-[#2C1810] border border-[#FA9D5A]/30";
      case "REJECTED":
        return "bg-red-50 text-red-700 border border-red-200";
      case "COMPLETED":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "MISSED":
        return "bg-stone-50 text-stone-700 border border-stone-200";
      case "FAILED":
        return "bg-red-50 text-red-700 border border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border border-gray-200";
    }
  };

  const getStatusIcon = (status: Task["status"]): React.ReactNode => {
    switch (status) {
      case "ASSIGNED":
        return <FileText className="w-4 h-4" />;
      case "ACCEPTED":
        return <CheckSquare className="w-4 h-4" />;
      case "IN_PROGRESS":
        return <Loader2 className="w-4 h-4" />;
      case "SUBMITTED":
        return <ArrowUpCircle className="w-4 h-4" />;
      case "READY_FOR_REVIEW":
        return <Clock className="w-4 h-4" />;
      case "UNDER_REVIEW":
        return <Clock className="w-4 h-4" />;
      case "MARK_AS_DONE":
        return <Flag className="w-4 h-4" />;
      case "BLOCKER_PENDING_APPROVAL":
        return <Clock className="w-4 h-4" />;
      case "BLOCKED":
        return <ShieldAlert className="w-4 h-4" />;
      case "NEGOTIATION":
        return <Handshake className="w-4 h-4" />;
      case "REJECTED":
        return <XCircle className="w-4 h-4" />;
      case "COMPLETED":
        return <CheckSquare className="w-4 h-4" />;
      case "MISSED":
        return <Bell className="w-4 h-4" />;
      case "FAILED":
        return <Bell className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusLabel = (status: Task["status"]): string => {
    if (!status) return "";
    return status
      .toLowerCase()
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const getPriorityColor = (priority: Task["priority"]): string => {
    switch (priority) {
      case "HIGH":
        return "bg-red-100 text-red-700 border border-red-200";
      case "MEDIUM":
        return "bg-amber-100 text-amber-700 border border-amber-200";
      case "LOW":
        return "bg-emerald-100 text-emerald-700 border border-emerald-200";
      default:
        return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  const openSubtaskSubmissionModal = (task: Task, subtask: SubTask): void => {
    setSelectedTask(task);
    setSelectedSubTask(subtask);
    setActiveModal("subtaskSubmission");
    setSubmissionData({
      workDescription: "",
      attachments: [],
      notes: "",
    });
  };

  // ========== API Functions ==========
  const handleFetchTaskAttachments = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      const res = await fetchTaskAttachmentsAPI(taskId);
      setTaskAttachments((prev) => ({
        ...prev,
        [taskId]: res.data.data || [],
      }));
    } catch (error) {
      console.error("Failed to fetch attachments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFetchTaskComments = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      const res = await fetchTaskCommentsAPI(taskId);
      setTaskComments((prev) => ({ ...prev, [taskId]: res.data.data || [] }));
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFetchTaskHistory = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      const res = await fetchTaskHistoryAPI(taskId);
      setTaskHistory((prev) => ({ ...prev, [taskId]: res.data.data || [] }));
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // ========== Task Action Handler ==========
  const handleTaskAction = async (
    taskId: string,
    action: TaskAction,
    data?: Record<string, unknown>,
  ): Promise<void> => {
    setIsLoading(true);

    try {
      const res = await performTaskAction(taskId, action, data || {});
      const updatedTask = res.data?.data;

      if (updatedTask && updatedTask.id) {
        try {
          const subtaskRes = await getSubtasks(taskId);
          const subtasks = subtaskRes.data?.data || [];

          const subtasksWithMappedStatus = subtasks.map((st: SubTask) => ({
            ...st,
            status: mapSubtaskStatus(st.status),
            isSubmitted: st.status === "SUBMITTED",
            submittedAt: st.updatedAt,
          }));

          const taskWithSubtasks = {
            ...updatedTask,
            status: mapBackendStatusToUI(updatedTask.status),
            level: updatedTask.level || 0,
            subtasks: subtasksWithMappedStatus,
            blockReason: updatedTask.blockReason,
            blockDetails: updatedTask.blockDetails,
            blockedAt: updatedTask.blockedAt,
            suggestedDeadline: updatedTask.suggestedDeadline,
            negotiationCount: updatedTask.negotiationCount,
          };

          setTasks((prev) =>
            prev.map((t) =>
              t.id === taskId ? { ...t, ...taskWithSubtasks } : t,
            ),
          );

          if (selectedTask?.id === taskId) {
            setSelectedTask(taskWithSubtasks);
          }
        } catch (subtaskError) {
          console.warn("Failed to fetch subtasks after action:", subtaskError);
          const taskWithoutSubtasks = {
            ...updatedTask,
            status: mapBackendStatusToUI(updatedTask.status),
            level: updatedTask.level || 0,
          };
          setTasks((prev) =>
            prev.map((t) =>
              t.id === taskId ? { ...t, ...taskWithoutSubtasks } : t,
            ),
          );
        }
      } else {
        await fetchMyTasks();
      }
    } catch (err) {
      console.error("❌ Task action failed:", err);
      await fetchMyTasks();
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkTaskAsDone = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      await handleTaskAction(taskId, "MARK_AS_DONE", {
        timestamp: new Date().toISOString(),
      });
      await fetchMyTasks();
    } catch (err) {
      console.error("❌ Failed to mark task as done:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelNegotiation = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      await handleTaskAction(taskId, "CANCEL_NEGOTIATION", {
        cancelledAt: new Date().toISOString(),
      });
      await fetchMyTasks();
    } catch (err) {
      console.error("❌ Failed to cancel negotiation:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenBlockModal = (task: Task): void => {
    setSelectedTask(task);
    setBlockNegotiateData({
      action: "RAISE_BLOCKER",
      reason: task.blockReason || "",
      details: task.blockDetails || "",
      suggestedDeadline: task.suggestedDeadline || "",
      attachments: [],
    });
    setActiveModal("viewBlock");
  };

  // ========== Modal Handlers ==========
  const openTaskDetailModal = (task: Task): void => {
    setSelectedTask(task);
    setActiveModal("taskDetail");

    if (
      !taskAttachments[task.id]?.length &&
      !taskComments[task.id]?.length &&
      !taskHistory[task.id]?.length
    ) {
      Promise.all([
        handleFetchTaskAttachments(task.id),
        handleFetchTaskComments(task.id),
        handleFetchTaskHistory(task.id),
      ]);
    }
  };

  const openSubmissionModal = (): void => {
    console.warn("Direct task submission disabled. Use subtask submission.");
  };

  const openBlockNegotiateModal = (
    task: Task,
    action: "RAISE_BLOCKER" | "NEGOTIATE" | "REJECT_TASK",
  ): void => {
    setSelectedTask(task);
    setActiveModal("blockNegotiate");

    if (action === "NEGOTIATE") {
      setBlockNegotiateData({
        action: action,
        reason: "",
        details: "",
        suggestedDeadline:
          task.deadline || new Date().toISOString().split("T")[0],
        attachments: [],
      });
    } else {
      setBlockNegotiateData({
        action: action,
        blockerType: "",
        blockedByTaskId: undefined,
        missingRequirements: undefined,
        externalDependencyName: undefined,
        externalDependencyEta: undefined,
        reason: "",
        details: "",
        attachments: [],
      });
    }
  };

  const closeModal = (): void => {
    setActiveModal(null);
    setSelectedTask(null);
    setSelectedSubTask(null);
    setSubmissionData({
      workDescription: "",
      attachments: [],
      notes: "",
    });
    setBlockNegotiateData({
      action: "RAISE_BLOCKER",
      blockerType: "",
      blockedByTaskId: undefined,
      missingRequirements: undefined,
      externalDependencyName: undefined,
      externalDependencyEta: undefined,
      reason: "",
      details: "",
      attachments: [],
    });
    setIsSubmitting(false);
  };

  const handleFileUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    isSubmission: boolean,
  ): void => {
    const files = event.target.files;
    if (!files) return;

    const fileArray = Array.from(files);

    if (isSubmission) {
      setSubmissionData((prev) => ({
        ...prev,
        attachments: [...prev.attachments, ...fileArray],
      }));
    } else {
      setBlockNegotiateData((prev) => ({
        ...prev,
        attachments: [...(prev.attachments || []), ...fileArray],
      }));
    }
  };

  const removeAttachment = (index: number, isSubmission: boolean): void => {
    if (isSubmission) {
      setSubmissionData((prev) => ({
        ...prev,
        attachments: prev.attachments.filter((_, i) => i !== index),
      }));
    } else {
      setBlockNegotiateData((prev) => ({
        ...prev,
        attachments: (prev.attachments || []).filter((_, i) => i !== index),
      }));
    }
  };

  const handleSubmitWork = async (): Promise<void> => {
    if (
      !selectedTask ||
      !selectedSubTask ||
      !submissionData.workDescription.trim()
    ) {
      toast.error("Please provide a work description");
      return;
    }

    setIsSubmitting(true);

    try {
      await handleTaskAction(selectedSubTask.id, "SUBMIT_WORK", {
        workDescription: submissionData.workDescription,
        notes: submissionData.notes,
        attachments: submissionData.attachments,
      });

      await fetchMyTasks();
      closeModal();
    } catch (error) {
      console.error("Failed to submit work:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBlockNegotiateSubmit = async (
    action: "RAISE_BLOCKER" | "NEGOTIATE" | "REJECT_TASK",
  ): Promise<void> => {
    if (!selectedTask) return;

    if (action === "RAISE_BLOCKER") {
      if (!blockNegotiateData.blockerType) {
        toast.error("Please select a blocker type");
        return;
      }

      switch (blockNegotiateData.blockerType) {
        case "DEPENDENCY_TASK":
          if (!blockNegotiateData.blockedByTaskId) {
            toast.error("Please select a blocking task");
            return;
          }
          break;
        case "REQUIREMENTS_MISSING":
          if (
            !blockNegotiateData.missingRequirements?.length ||
            blockNegotiateData.missingRequirements.every((r) => !r?.trim())
          ) {
            toast.error("Please add at least one missing requirement");
            return;
          }
          break;
        case "EXTERNAL_DEPENDENCY":
          if (!blockNegotiateData.externalDependencyName?.trim()) {
            toast.error("Please enter the external dependency name");
            return;
          }
          break;
        case "OTHER":
          if (
            !blockNegotiateData.reason?.trim() ||
            blockNegotiateData.reason.length < 5
          ) {
            toast.error("Please provide a reason (min 5 characters)");
            return;
          }
          if (
            !blockNegotiateData.details?.trim() ||
            blockNegotiateData.details.length < 10
          ) {
            toast.error("Please provide detailed explanation (min 10 characters)");
            return;
          }
          break;
        default:
          toast.error("Invalid blocker type");
          return;
      }
    } else if (action === "NEGOTIATE") {
      if (
        !blockNegotiateData.reason?.trim() ||
        blockNegotiateData.reason.length < 5
      ) {
        toast.error("Please provide a negotiation reason (min 5 characters)");
        return;
      }
      if (
        !blockNegotiateData.details?.trim() ||
        blockNegotiateData.details.length < 10
      ) {
        toast.error("Please provide detailed explanation (min 10 characters)");
        return;
      }
      if (!blockNegotiateData.suggestedDeadline) {
        toast.error("Please provide a suggested deadline for negotiation");
        return;
      }
    } else if (action === "REJECT_TASK") {
      if (
        !blockNegotiateData.reason?.trim() ||
        blockNegotiateData.reason.length < 5
      ) {
        toast.error("Please provide a rejection reason (min 5 characters)");
        return;
      }
      if (
        !blockNegotiateData.details?.trim() ||
        blockNegotiateData.details.length < 10
      ) {
        toast.error("Please provide detailed explanation (min 10 characters)");
        return;
      }
    }

    let payload: Record<string, unknown> = { action: action };

    if (action === "RAISE_BLOCKER") {
      payload.blockerType = blockNegotiateData.blockerType;
      payload.blockType = blockNegotiateData.blockerType;

      switch (blockNegotiateData.blockerType) {
        case "DEPENDENCY_TASK":
          payload.blockedByTaskId = blockNegotiateData.blockedByTaskId;
          if (blockNegotiateData.details)
            payload.details = blockNegotiateData.details;
          break;
        case "REQUIREMENTS_MISSING":
          payload.missingRequirements =
            blockNegotiateData.missingRequirements?.filter((r) => r?.trim());
          if (blockNegotiateData.details)
            payload.details = blockNegotiateData.details;
          break;
        case "EXTERNAL_DEPENDENCY":
          payload.externalDependencyName =
            blockNegotiateData.externalDependencyName;
          if (blockNegotiateData.externalDependencyEta)
            payload.externalDependencyEta =
              blockNegotiateData.externalDependencyEta;
          if (blockNegotiateData.details)
            payload.details = blockNegotiateData.details;
          break;
        case "OTHER":
          payload.reason = blockNegotiateData.reason;
          payload.details = blockNegotiateData.details;
          break;
      }
    } else if (action === "NEGOTIATE") {
      // Backend creates a TaskComment message format:
      // `🤝 NEGOTIATION REQUEST\n` +
      // `Reason: ${payload.reason.trim()}\n` +
      // `Code: ${payload.code || "DEADLINE_CHANGE"}\n` +
      // `Proposed Deadline: ${payload.proposedDeadline || "Not Provided"}`
      // We append Detailed Explanation inside `payload.reason` so the backend saves it.
      payload.reason = `${blockNegotiateData.reason?.trim() || ""}\nDetailed Explanation: ${blockNegotiateData.details?.trim() || ""}`;
      payload.details = blockNegotiateData.details;
      payload.proposedDeadline =
        blockNegotiateData.suggestedDeadline || selectedTask.deadline;
    } else if (action === "REJECT_TASK") {
      payload.reason = blockNegotiateData.reason;
      payload.details = blockNegotiateData.details;
    }

    if (blockNegotiateData.attachments?.length) {
      payload.attachments = blockNegotiateData.attachments;
    }

    setIsSubmitting(true);
    try {
      await handleTaskAction(selectedTask.id, action, payload);
      closeModal();
    } catch (error) {
      console.error("Failed to submit:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ========== Tab Config ==========
  const tabsConfig = [
    { id: "tasks", label: "My Tasks", icon: <CheckSquare size={16} /> },
    { id: "documents", label: "Documents", icon: <FileText size={16} /> },
    { id: "team", label: "Team", icon: <Users size={16} /> },
  ];

  // ========== Main Render ==========
  const getTabContent = (): React.ReactNode => {
    switch (activeTab) {
      case "tasks":
        return (
          <TasksTab
            tasks={filteredTasks}
            allTasks={rootTasks}
            currentTaskFilters={currentTaskFilters}
            searchQuery={searchQuery}
            isLoading={isLoading}
            selectedTask={selectedTask}
            activeModal={activeModal}
            submissionData={submissionData}
            blockNegotiateData={blockNegotiateData}
            isSubmitting={isSubmitting}
            fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>}
            getTaskStatus={getTaskStatus}
            expandedTasks={expandedTasks}
            expandedSubTasks={expandedSubTasks}
            onToggleTaskExpansion={handleToggleTaskExpansion}
            onToggleSubTaskExpansion={handleToggleSubTaskExpansion}
            onAddSubTask={handleAddSubTask}
            onUpdateSubTaskStatus={handleUpdateSubTaskStatus}
            onDeleteSubTask={handleDeleteSubTask}
            onSetCurrentTaskFilters={setCurrentTaskFilters}
            onSetSearchQuery={setSearchQuery}
            onOpenTaskDetailModal={openTaskDetailModal}
            onOpenSubmissionModal={openSubmissionModal}
            onOpenSubtaskSubmissionModal={openSubtaskSubmissionModal}
            onOpenBlockNegotiateModal={openBlockNegotiateModal}
            onOpenBlockModal={handleOpenBlockModal}
            onTaskAction={handleTaskAction}
            onCloseModal={closeModal}
            onFileUpload={handleFileUpload}
            onRemoveAttachment={removeAttachment}
            onSubmitWork={handleSubmitWork}
            onBlockNegotiateSubmit={handleBlockNegotiateSubmit}
            onSetSubmissionData={setSubmissionData}
            onSetBlockNegotiateData={setBlockNegotiateData}
            onMarkTaskAsDone={handleMarkTaskAsDone}
            onCancelNegotiation={handleCancelNegotiation}
            getStatusIcon={getStatusIcon}
            getStatusColor={getStatusColor}
            getStatusLabel={getStatusLabel}
            getPriorityColor={getPriorityColor}
            getAvailableActions={getAvailableActions}
            getAvailableActionsForTask={undefined}
            areAllSubtasksCompleted={areAllSubtasksCompleted}
            isTaskBlocked={isTaskBlocked}
            getBlockReason={getBlockReason}
            taskDropdownList={taskDropdownList}
            projectMembers={projectMembers}
          />
        );
      case "documents":
        return <DocumentsTab projectId={projectId || ""} />;
      case "team":
        return <TeamTab projectId={projectId || ""} />;
      default:
        return null;
    }
  };

  return (
    <div
      className={isHackathon ? "w-full" : "min-h-screen"}
      style={{ backgroundColor: isHackathon ? "transparent" : colors.background }}
    >
      {/* Header Bar: Back to Leader View for Project Leaders */}
      {isLeaderView && onBackToLeaderView && (
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <button
            onClick={onBackToLeaderView}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#993300] bg-white border border-[#D1D5DB] rounded-lg hover:bg-[#F9FAFB] shadow-sm transition-colors"
          >
            ← Back to Leader Dashboard
          </button>
        </div>
      )}

      {/* Tab Switcher - Only shown for regular team members outside of hackathon workspace */}
      {!isLeaderView && !isHackathon && (
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="px-4 pt-4 pb-2 flex items-center justify-between gap-3 flex-wrap"
        >
          <div
            className="flex items-center gap-1 p-1 rounded-xl w-fit overflow-x-auto scrollbar-none"
            style={{
              backgroundColor: "#F5F0E9",
              border: `1px solid rgba(153, 51, 0, 0.15)`,
            }}
          >
            {tabsConfig.map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() =>
                  setActiveTab(tab.id as "tasks" | "documents" | "team")
                }
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  relative px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2
                  transition-all duration-200 flex-shrink-0
                `}
                style={{
                  backgroundColor:
                    activeTab === tab.id ? "#FFFFFF" : "transparent",
                  color:
                    activeTab === tab.id ? "#993300" : "rgb(124, 94, 66)",
                  boxShadow:
                    activeTab === tab.id ? `0 2px 8px rgba(153, 51, 0, 0.08)` : "none",
                  border:
                    activeTab === tab.id ? `1px solid rgba(153, 51, 0, 0.15)` : "1px solid transparent",
                }}
              >
                <div style={{ color: activeTab === tab.id ? "#993300" : "rgb(124, 94, 66)" }}>
                  {tab.icon}
                </div>
                <span>{tab.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Main Content - Restored original padding/margins */}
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
            className="mt-2"
          >
            {getTabContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TeamMemberDashboard;
