import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  UserCheck,
  CheckSquare,
  MessageSquare,
  FileText,
  ChevronRight,
  Loader2,
  Clock,
  ArrowUpCircle,
  Target,
  Flag,
  Handshake,
  ShieldAlert,
} from "lucide-react";
import {
  getMyTasks,
  performTaskAction,
  getSubtasks,
  getTaskAttachments as fetchTaskAttachmentsAPI,
  getTaskComments as fetchTaskCommentsAPI,
  getTaskVersions as fetchTaskHistoryAPI,
} from "@/services/tms.service";
import { getUserRoleInProject } from "@/services/pis.service";
import { getTaskdropdown } from "@/services/tms.service";
import { useParams } from "react-router-dom";
import {
  Task,
  TeamMessage,
  SubTask,
  Meeting,
  PerformanceMetric,
  TaskAttachment,
  TaskComment,
  TaskVersion,
  TaskAction,
  TaskSubmissionData,
  TaskBlockNegotiateData,
  ModalType,
  CollaborationMessage,
} from "@/pages/ProjectMember/Dashboard/types";
import DashboardTab from "@/pages/ProjectMember/Dashboard/dashboardTab";
import TasksTab from "@/pages/ProjectMember/Dashboard/tasksTab";
import CollaborationTab from "@/pages/ProjectMember/Dashboard/collaborationTab";
import DocumentsTab from "@/pages/ProjectMember/Dashboard/DocumentsVault/index";

// Elegant brown color palette from DashboardIndex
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
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.04)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle:
    "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
};
interface TaskDropdownItem {
  id: string;
  title: string;
  status: string;
  assigneeName?: string;
  progress?: number;
}
// ========== STATUS MAPPER - EXACT BACKEND MATCH ==========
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
    "BLOCKER_PENDING_APPROVAL",  // ✅ ADD THIS
    "BLOCKED",
    "NEGOTIATION",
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

// ✅ Map subtask status - EXACT BACKEND ENUM MATCH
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

const TeamMemberDashboard: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [userInfo, setUserInfo] = useState<{
    name: string;
    role: string;
    department: string;
  } | null>(null);
  // ========== State Management ==========
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "tasks" | "collaboration" | "documents"
  >(() => {
    const savedTab = localStorage.getItem("teamMemberDashboardActiveTab");
    return (
      (savedTab as "dashboard" | "tasks" | "collaboration" | "documents") ||
      "dashboard"
    );
  });

  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskDropdownList, setTaskDropdownList] = useState<TaskDropdownItem[]>([]);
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

  const [performanceMetrics] = useState<PerformanceMetric[]>([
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

  const [teamMessages, setTeamMessages] = useState<TeamMessage[]>([
    {
      id: "1",
      sender: "David Chen",
      senderRole: "Project Manager",
      content: "Q2 roadmap planning session scheduled for Friday 2 PM",
      timestamp: "2024-01-15T09:30:00",
      type: "announcement",
      read: false,
    },
    {
      id: "2",
      sender: "Maria Garcia",
      senderRole: "UX Lead",
      content: "Design system update: New component library available",
      timestamp: "2024-01-15T11:15:00",
      type: "update",
      read: true,
    },
    {
      id: "3",
      sender: "Alex Johnson",
      senderRole: "Backend Lead",
      content: "Need help with API rate limiting implementation",
      timestamp: "2024-01-15T14:45:00",
      type: "question",
      read: false,
    },
    {
      id: "4",
      sender: "Sarah Wilson",
      senderRole: "QA Lead",
      content: "Regression testing complete for v2.1.0",
      timestamp: "2024-01-14T16:20:00",
      type: "update",
      read: true,
    },
  ]);

  const [meetings] = useState<Meeting[]>([
    {
      id: "1",
      title: "Sprint Planning",
      organizer: "David Chen",
      date: "2024-01-16",
      time: "10:00",
      duration: 60,
      participants: ["You", "Maria Garcia", "Sarah Wilson", "Alex Johnson"],
      status: "scheduled",
      agenda: ["Sprint goals", "Task assignments"],
    },
    {
      id: "2",
      title: "Code Review",
      organizer: "Alex Johnson",
      date: "2024-01-17",
      time: "14:00",
      duration: 45,
      participants: ["You", "Alex Johnson"],
      status: "scheduled",
      agenda: ["API integration review"],
    },
    {
      id: "3",
      title: "Client Demo",
      organizer: "David Chen",
      date: "2024-01-18",
      time: "11:00",
      duration: 90,
      participants: ["All Team Members"],
      status: "scheduled",
      agenda: ["Feature showcase", "Client feedback"],
    },
  ]);

  const [collaborationMessages, setCollaborationMessages] = useState<
    CollaborationMessage[]
  >([
    {
      id: "1",
      sender: "You",
      content: "Has everyone reviewed the latest API documentation?",
      timestamp: "2024-01-15T10:30:00",
      type: "text",
    },
    {
      id: "2",
      sender: "Maria Garcia",
      content: "I've uploaded the new design system components",
      timestamp: "2024-01-15T11:15:00",
      type: "file",
    },
    {
      id: "3",
      sender: "David Chen",
      content: "Team meeting scheduled for tomorrow at 10 AM",
      timestamp: "2024-01-15T12:00:00",
      type: "meeting",
    },
  ]);

  const [newMessage, setNewMessage] = useState<string>("");
  const [currentTaskFilter, setCurrentTaskFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // ========== Effects ==========

// Add this useEffect for polling
// Add this useEffect for polling - REPLACE your existing fetch logic
useEffect(() => {
  if (!projectId) return;
  
  const fetchMyTasks = async () => {
    try {
      setIsLoading(true);
      const res = await getMyTasks(projectId);
      const rawResponse = res.data;
      const tasksData = rawResponse?.data || [];

      let roleFromApi: string | undefined;

      if (typeof rawResponse === "string") {
        roleFromApi = rawResponse;
      } else if (typeof rawResponse?.role === "string") {
        roleFromApi = rawResponse.role;
      } else if (typeof rawResponse?.projectRole === "string") {
        roleFromApi = rawResponse.projectRole;
      } else if (typeof rawResponse?.data?.role === "string") {
        roleFromApi = rawResponse.data.role;
      } else if (typeof rawResponse?.data === "string") {
        roleFromApi = rawResponse.data;
      }

      const formatRole = (role: string) =>
        role
          .toLowerCase()
          .replace("_", " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

      const departmentFromApi =
        rawResponse?.department ||
        rawResponse?.data?.department ||
        "Engineering";

      setUserInfo((prev) => ({
        name: rawResponse?.user?.name || prev?.name || "You",
        role: prev?.role || formatRole(roleFromApi || "MEMBER"),
        department: prev?.department || departmentFromApi,
      }));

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

      setTasks(tasksWithSubtasks);
    } catch (err) {
      console.error("Failed to fetch my tasks", err);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Initial fetch
  fetchMyTasks();
  
  // Set up polling every 30 seconds
  const intervalId = setInterval(() => {
    fetchMyTasks();
  }, 30000); // 30 seconds
  
  return () => clearInterval(intervalId);
}, [projectId]);

  useEffect(() => {
  if (projectId && activeModal === 'blockNegotiate') {
    const fetchTasksForDropdown = async () => {
      try {
        const res = await getTaskdropdown(projectId);
        setTaskDropdownList(res.data.data || []);
      } catch (error) {
        console.error('Failed to fetch tasks for dropdown:', error);
      }
    };
    fetchTasksForDropdown();
  }
}, [projectId, activeModal]);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!projectId) return;

      try {
        const response = await getUserRoleInProject(projectId);
        const roleFromApi = response?.role || "MEMBER";
        
        const formatRole = (role: string) =>
          role
            .toLowerCase()
            .replace("_", " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());

        setUserInfo((prev) => ({
          name: prev?.name || "You",
          role: formatRole(roleFromApi),
          department: prev?.department || "Engineering",
        }));
      } catch (err) {
        console.error("Failed to fetch user role:", err);
        setUserInfo((prev) => ({
          name: prev?.name || "You",
          role: "Team Member",
          department: prev?.department || "Engineering",
        }));
      }
    };

    fetchUserRole();
  }, [projectId]);

  useEffect(() => {
    if (!projectId) return;

    const fetchMyTasks = async () => {
      try {
        setIsLoading(true);

        const res = await getMyTasks(projectId);
        const rawResponse = res.data;

        const tasksData = rawResponse?.data || [];

        let roleFromApi: string | undefined;

        if (typeof rawResponse === "string") {
          roleFromApi = rawResponse;
        } else if (typeof rawResponse?.role === "string") {
          roleFromApi = rawResponse.role;
        } else if (typeof rawResponse?.projectRole === "string") {
          roleFromApi = rawResponse.projectRole;
        } else if (typeof rawResponse?.data?.role === "string") {
          roleFromApi = rawResponse.data.role;
        } else if (typeof rawResponse?.data === "string") {
          roleFromApi = rawResponse.data;
        }

        const formatRole = (role: string) =>
          role
            .toLowerCase()
            .replace("_", " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());

        const departmentFromApi =
          rawResponse?.department ||
          rawResponse?.data?.department ||
          "Engineering";

        setUserInfo((prev) => ({
          name: rawResponse?.user?.name || prev?.name || "You",
          role: prev?.role || formatRole(roleFromApi || "MEMBER"),
          department: prev?.department || departmentFromApi,
        }));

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
                // Add block-related fields if they exist
                blockReason: task.blockReason,
                blockDetails: task.blockDetails,
                blockedAt: task.blockedAt,
                suggestedDeadline: task.suggestedDeadline,
                negotiationCount: task.negotiationCount,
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

        setTasks(tasksWithSubtasks);
      } catch (err) {
        console.error("Failed to fetch my tasks", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyTasks();
  }, [projectId]);

  useEffect(() => {
    localStorage.setItem("teamMemberDashboardActiveTab", activeTab);
  }, [activeTab]);

  // ========== Derived State ==========
  const today = new Date().toISOString().split("T")[0];
  const todaysTasks = tasks.filter((task) => task.deadline?.startsWith(today));
  const unreadMessages = teamMessages.filter((msg) => !msg.read).length;
  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED",
  ).length;
  const pendingTasks = tasks.filter(
    (task) => !["COMPLETED", "MISSED", "FAILED"].includes(task.status),
  ).length;
  const atRiskTasks = tasks.filter((task) => task.isAtRisk).length;
  const blockedTasks = tasks.filter(
  (task) => task.status === "BLOCKED" || task.status === "BLOCKER_PENDING_APPROVAL"
).length;

  const filteredTasks = tasks.filter((task) => {
    if (currentTaskFilter !== "all") {
      if (currentTaskFilter === "blocked" && task.status !== "BLOCKED") return false;
      if (currentTaskFilter !== "blocked" && task.status !== currentTaskFilter) return false;
    }
    if (
      searchQuery &&
      !task.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !task.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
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
    IN_PROGRESS: ["SUBMIT_WORK", "RAISE_BLOCKER", "NEGOTIATE", "MARK_AS_DONE"],
    SUBMITTED: [],
    READY_FOR_REVIEW: [],
    UNDER_REVIEW: [],
    MARK_AS_DONE: [],
    BLOCKER_PENDING_APPROVAL: [], // ✅ ADD THIS - Waiting for TL approval, no actions
    BLOCKED: [], // Team Member can't do anything to blocked tasks except view
    NEGOTIATION: ["CANCEL_NEGOTIATION"],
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

  // NEW: Helper functions for block and negotiation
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

      if (projectId) {
        const res = await getMyTasks(projectId);
        const tasksData = res.data.data || [];
        setTasks(tasksData);
      }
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

      if (projectId) {
        const res = await getMyTasks(projectId);
        const tasksData = res.data.data || [];
        setTasks(tasksData);
      }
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

      if (projectId) {
        const res = await getMyTasks(projectId);
        const tasksData = res.data.data || [];
        setTasks(tasksData);
      }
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
      return "bg-blue-50 text-blue-700 border border-blue-100";
    case "ACCEPTED":
      return "bg-purple-50 text-purple-700 border border-purple-100";
    case "IN_PROGRESS":
      return "bg-amber-50 text-amber-700 border border-amber-100";
    case "SUBMITTED":
      return "bg-emerald-50 text-emerald-700 border border-emerald-100";
    case "READY_FOR_REVIEW":
      return "bg-yellow-50 text-yellow-700 border border-yellow-100";
    case "UNDER_REVIEW":
      return "bg-yellow-50 text-yellow-700 border border-yellow-100";
    case "MARK_AS_DONE":
      return "bg-blue-50 text-blue-700 border border-blue-100";
    case "BLOCKER_PENDING_APPROVAL":  // ✅ ADD THIS
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case "BLOCKED":
      return "bg-red-50 text-red-700 border border-red-100";
    case "NEGOTIATION":
      return "bg-orange-50 text-orange-700 border border-orange-100";
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700 border border-emerald-100";
    case "MISSED":
      return "bg-gray-50 text-gray-700 border border-gray-100";
    case "FAILED":
      return "bg-red-50 text-red-700 border border-red-100";
    default:
      return "bg-gray-50 text-gray-700 border border-gray-100";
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
    case "BLOCKER_PENDING_APPROVAL":  // ✅ ADD THIS
      return <Clock className="w-4 h-4" />;
    case "BLOCKED":
      return <ShieldAlert className="w-4 h-4" />;
    case "NEGOTIATION":
      return <Handshake className="w-4 h-4" />;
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

  const getStatusLabel = (status: Task["status"]): string => {
    return status.replace(/_/g, " ");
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

  const getTrendIcon = (trend: PerformanceMetric["trend"]): React.ReactNode => {
    switch (trend) {
      case "up":
        return <ChevronRight className="w-4 h-4 text-emerald-600 rotate-90" />;
      case "down":
        return <ChevronRight className="w-4 h-4 text-red-600 -rotate-90" />;
      case "stable":
        return <div className="w-4 h-1 bg-amber-500 rounded"></div>;
      default:
        return null;
    }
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
      setTaskComments((prev) => ({
        ...prev,
        [taskId]: res.data.data || [],
      }));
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
      setTaskHistory((prev) => ({
        ...prev,
        [taskId]: res.data.data || [],
      }));
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // ========== Event Handlers ==========
  const handleTaskAction = async (
    taskId: string,
    action: TaskAction,
    data?: Record<string, unknown>,
  ): Promise<void> => {
    setIsLoading(true);

    try {
      const res = await performTaskAction(taskId, action, data || {});
      const updatedTask = res.data.data;

      const subtaskRes = await getSubtasks(taskId);
      const subtasks = subtaskRes.data.data || [];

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
        prev.map((t) => (t.id === taskId ? { ...t, ...taskWithSubtasks } : t)),
      );

      if (selectedTask?.id === taskId) {
        setSelectedTask(taskWithSubtasks);
      }
    } catch (err) {
      console.error("❌ Task action failed:", err);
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

      if (projectId) {
        const res = await getMyTasks(projectId);
        const tasksData = res.data.data || [];
        setTasks(tasksData);
      }
    } catch (err) {
      console.error("❌ Failed to mark task as done:", err);
    } finally {
      setIsLoading(false);
    }
  };




  // NEW: Handle cancel negotiation
  const handleCancelNegotiation = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      await handleTaskAction(taskId, "CANCEL_NEGOTIATION", {
        cancelledAt: new Date().toISOString(),
      });

      if (projectId) {
        const res = await getMyTasks(projectId);
        const tasksData = res.data.data || [];
        setTasks(tasksData);
      }
    } catch (err) {
      console.error("❌ Failed to cancel negotiation:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // NEW: Handle open block modal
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

  const handleSendMessage = (): void => {
    if (!newMessage.trim()) return;

    const message: CollaborationMessage = {
      id: `msg-${Date.now()}`,
      sender: "You",
      content: newMessage,
      timestamp: new Date().toISOString(),
      type: "text",
    };

    setCollaborationMessages([message, ...collaborationMessages]);
    setNewMessage("");
  };

  const handleMarkAllAsRead = (): void => {
    setTeamMessages(teamMessages.map((msg) => ({ ...msg, read: true })));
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
  
  if (action === 'NEGOTIATE') {
    setBlockNegotiateData({
      action: action,
      reason: "",
      details: "",
      suggestedDeadline: task.deadline || "",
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
      alert("Please provide a work description");
      return;
    }

    setIsSubmitting(true);

    try {
      await handleTaskAction(selectedSubTask.id, "SUBMIT_WORK", {
        workDescription: submissionData.workDescription,
        notes: submissionData.notes,
        attachments: submissionData.attachments,
      });

      if (projectId) {
        const res = await getMyTasks(projectId);
        const tasksData = res.data.data || [];
        setTasks(tasksData);
      }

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
  
  // Validation
  if (action === 'RAISE_BLOCKER') {
    if (!blockNegotiateData.blockerType) {
      alert("Please select a blocker type");
      return;
    }
    
    switch (blockNegotiateData.blockerType) {
      case 'DEPENDENCY_TASK':
        if (!blockNegotiateData.blockedByTaskId) {
          alert("Please select a blocking task");
          return;
        }
        break;
      case 'REQUIREMENTS_MISSING':
        if (!blockNegotiateData.missingRequirements?.length || 
            blockNegotiateData.missingRequirements.every(r => !r?.trim())) {
          alert("Please add at least one missing requirement");
          return;
        }
        break;
      case 'EXTERNAL_DEPENDENCY':
        if (!blockNegotiateData.externalDependencyName?.trim()) {
          alert("Please enter the external dependency name");
          return;
        }
        break;
      case 'OTHER':
        if (!blockNegotiateData.reason?.trim() || blockNegotiateData.reason.length < 5) {
          alert("Please provide a reason (min 5 characters)");
          return;
        }
        if (!blockNegotiateData.details?.trim() || blockNegotiateData.details.length < 10) {
          alert("Please provide detailed explanation (min 10 characters)");
          return;
        }
        break;
      default:
        alert("Invalid blocker type");
        return;
    }
  } else if (action === 'NEGOTIATE') {
    if (!blockNegotiateData.reason?.trim() || blockNegotiateData.reason.length < 5) {
      alert("Please provide a negotiation reason (min 5 characters)");
      return;
    }
    if (!blockNegotiateData.details?.trim() || blockNegotiateData.details.length < 10) {
      alert("Please provide detailed explanation (min 10 characters)");
      return;
    }
  } else if (action === 'REJECT_TASK') {
    if (!blockNegotiateData.reason?.trim() || blockNegotiateData.reason.length < 5) {
      alert("Please provide a rejection reason (min 5 characters)");
      return;
    }
    if (!blockNegotiateData.details?.trim() || blockNegotiateData.details.length < 10) {
      alert("Please provide detailed explanation (min 10 characters)");
      return;
    }
  }
  
  // Build payload based on action and blocker type
  let payload: Record<string, unknown> = {
    action: action,
  };
  
  if (action === 'RAISE_BLOCKER') {
    payload.blockerType = blockNegotiateData.blockerType;
    
    switch (blockNegotiateData.blockerType) {
      case 'DEPENDENCY_TASK':
        payload.blockedByTaskId = blockNegotiateData.blockedByTaskId;
        if (blockNegotiateData.details) payload.details = blockNegotiateData.details;
        break;
      case 'REQUIREMENTS_MISSING':
        payload.missingRequirements = blockNegotiateData.missingRequirements?.filter(r => r?.trim());
        if (blockNegotiateData.details) payload.details = blockNegotiateData.details;
        break;
      case 'EXTERNAL_DEPENDENCY':
        payload.externalDependencyName = blockNegotiateData.externalDependencyName;
        if (blockNegotiateData.externalDependencyEta) payload.externalDependencyEta = blockNegotiateData.externalDependencyEta;
        if (blockNegotiateData.details) payload.details = blockNegotiateData.details;
        break;
      case 'OTHER':
        payload.reason = blockNegotiateData.reason;
        payload.details = blockNegotiateData.details;
        break;
    }
  } else if (action === 'NEGOTIATE') {
    payload.reason = blockNegotiateData.reason;
    payload.details = blockNegotiateData.details;
    if (blockNegotiateData.suggestedDeadline) payload.suggestedDeadline = blockNegotiateData.suggestedDeadline;
  } else if (action === 'REJECT_TASK') {
    payload.reason = blockNegotiateData.reason;
    payload.details = blockNegotiateData.details;
  }
  
  if (blockNegotiateData.attachments?.length) {
    payload.attachments = blockNegotiateData.attachments;
  }
  
  setIsSubmitting(true);
  await handleTaskAction(selectedTask.id, action, payload);
  setIsSubmitting(false);
  closeModal();
};

  const isParentTask = (task: Task): boolean => {
    return task.level === 0;
  };

  // ========== Tab Config ==========
  const tabsConfig = [
    { id: "dashboard", label: "Dashboard", icon: <Target size={16} /> },
    { id: "tasks", label: "My Tasks", icon: <CheckSquare size={16} /> },
    {
      id: "collaboration",
      label: "Collaboration",
      icon: <MessageSquare size={16} />,
    },
    { id: "documents", label: "Documents", icon: <FileText size={16} /> },
  ];

  // ========== Main Render ==========
  const getTabContent = (): React.ReactNode => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardTab
            tasks={todaysTasks}
            performanceMetrics={performanceMetrics}
            teamMessages={teamMessages}
            meetings={meetings}
            unreadMessages={unreadMessages}
            completedTasks={completedTasks}
            atRiskTasks={atRiskTasks}
            tasksCount={tasks.length}
            isLoading={isLoading}
            onMarkAllAsRead={handleMarkAllAsRead}
            onOpenTaskDetailModal={openTaskDetailModal}
            onOpenSubmissionModal={openSubmissionModal}
            onOpenSubtaskSubmissionModal={openSubtaskSubmissionModal}
            onOpenBlockNegotiateModal={openBlockNegotiateModal}
            onTaskAction={handleTaskAction}
            selectedTask={selectedTask}
            activeModal={activeModal}
            submissionData={submissionData}
            blockNegotiateData={blockNegotiateData}
            isSubmitting={isSubmitting}
            fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>}
            onCloseModal={closeModal}
            onFileUpload={handleFileUpload}
            onRemoveAttachment={removeAttachment}
            onSubmitWork={handleSubmitWork}
            onBlockNegotiateSubmit={handleBlockNegotiateSubmit}
            onSetSubmissionData={setSubmissionData}
            onSetBlockNegotiateData={setBlockNegotiateData}
            getStatusIcon={getStatusIcon}
            getStatusColor={getStatusColor}
            getStatusLabel={getStatusLabel}
            getPriorityColor={getPriorityColor}
            getTrendIcon={getTrendIcon}
            getAvailableActions={getAvailableActions}
            shouldShowParentTaskActions={isParentTask}
            getAvailableActionsForTask={undefined}
            onMarkTaskAsDone={handleMarkTaskAsDone}
            areAllSubtasksCompleted={areAllSubtasksCompleted}
          />
        );
      case "tasks":
        return (
          <TasksTab
            tasks={filteredTasks}
            
            completedTasks={completedTasks}
            pendingTasks={pendingTasks}
            atRiskTasks={atRiskTasks}
            blockedTasks={blockedTasks}
            currentTaskFilter={currentTaskFilter}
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
            onSetCurrentTaskFilter={setCurrentTaskFilter}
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
          />
        );
      case "collaboration":
        return (
          <CollaborationTab
            teamMessages={teamMessages}
            collaborationMessages={collaborationMessages}
            meetings={meetings}
            unreadMessages={unreadMessages}
            newMessage={newMessage}
            onSetNewMessage={setNewMessage}
            onSendMessage={handleSendMessage}
            onMarkAllAsRead={handleMarkAllAsRead}
          />
        );
      case "documents":
        return <DocumentsTab projectId={projectId || ""} />;
      default:
        return null;
    }
  };

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: colors.background }}
    >
      {/* Elegant Top Bar */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="px-8 pt-8 pb-4"
      >
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div
                  className="w-3 h-3 rounded-full animate-pulse absolute -right-1 -top-1"
                  style={{ backgroundColor: colors.success }}
                />
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: colors.gradientSubtle,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <UserCheck size={20} color={colors.primary} />
                </div>
              </div>
              <div>
                <h1
                  className="text-2xl font-semibold tracking-tight"
                  style={{ color: colors.textPrimary }}
                >
                  Team Member Dashboard
                </h1>
                <div className="flex items-center gap-3 mt-1.5">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: `${colors.success}15`,
                      color: colors.success,
                    }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full animate-pulse"
                      style={{ backgroundColor: colors.success }}
                    />
                    Active • {userInfo?.role || "Unknown Role"}
                  </span>

                  <span
                    className="text-xs"
                    style={{ color: colors.textTertiary }}
                  >
                    Team: {userInfo?.department || "Unassigned"}
                  </span>
                </div>
                <p
                  className="text-sm mt-2"
                  style={{ color: colors.textSecondary }}
                >
                  Focus on execution, collaboration, and productivity
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.primary,
              }}
            >
              <UserCheck size={14} color={colors.primary} />
              <span>{userInfo?.name || "User"}</span>
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2.5 rounded-xl transition-all relative"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
              }}
            >
              <Bell size={16} color={colors.textSecondary} />
              {unreadMessages > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] flex items-center justify-center"
                  style={{
                    backgroundColor: colors.danger,
                    color: "white",
                  }}
                >
                  {unreadMessages}
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Floating Navigation */}
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="px-8 pb-2"
      >
        <div
          className="flex items-center gap-1 p-1.5 rounded-2xl max-w-fit"
          style={{
            backgroundColor: colors.tertiary,
            border: `1px solid ${colors.border}`,
          }}
        >
          {tabsConfig.map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() =>
                setActiveTab(
                  tab.id as
                    | "dashboard"
                    | "tasks"
                    | "collaboration"
                    | "documents",
                )
              }
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                relative px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2
                transition-all duration-200
                ${activeTab === tab.id ? "" : "hover:bg-white/50"}
              `}
              style={{
                backgroundColor:
                  activeTab === tab.id ? colors.surface : "transparent",
                color:
                  activeTab === tab.id
                    ? colors.textPrimary
                    : colors.textSecondary,
                boxShadow:
                  activeTab === tab.id ? `0 2px 8px ${colors.shadow}` : "none",
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Main Content */}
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
            {getTabContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TeamMemberDashboard;