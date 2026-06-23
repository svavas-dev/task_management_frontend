// @/pages/ProjectMember/Dashboard/tasksTab.tsx

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import {
  CheckSquare,
  Search,
  X,
  AlertCircle,
  ArrowUpCircle,
  Loader2,
  ChevronDown,
  ChevronRight,
  Check,
  Clock,
  ListTodo,
  Play,
  Flag,
  Filter,
  Calendar,
  Shield,
  ShieldAlert,
  Handshake,
  Ban,
  Eye,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  FileText,
} from "lucide-react";
import {
  Task,
  TaskAction,
  TaskSubmissionData,
  TaskBlockNegotiateData,
  ModalType,
  SubTask,
} from "../types";
import TaskDetailModal from "@/pages/ProjectMember/Dashboard/TasksTab/taskDetailsModal";
import { TaskCardSkeleton } from "@/components/skeleton";

// White background professional color palette
const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",
  secondary: "#F59E0B",
  success: "#10B981",
  danger: "#EF4444",
  warning: "#F59E0B",
  info: "#3B82F6",
  surface: "#FFFFFF",
  background: "#F9FAFB",
  border: "#D1D5DB",
  borderDark: "#D1D5DB",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",
  divider: "#F3F4F6",
  shadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
  shadowHover: "0 4px 12px rgba(0, 0, 0, 0.1)",
  submitted: "#10B981",
  review: "#F59E0B",
  blocked: "#EF4444",
  progress: "#993300",
  negotiation: "#F59E0B",
};

interface TasksTabProps {
  tasks: Task[];
  allTasks: Task[];
  currentTaskFilters: string[];
  searchQuery: string;
  isLoading: boolean;
  selectedTask: Task | null;
  activeModal: ModalType;
  submissionData: TaskSubmissionData;
  blockNegotiateData: TaskBlockNegotiateData;
  isSubmitting: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;

  getAvailableActionsForTask?: (task: Task) => TaskAction[];
  getTaskStatus: (taskId: string) => Task["status"];

  expandedTasks: string[];
  expandedSubTasks: string[];
  onToggleTaskExpansion: (taskId: string) => void;
  onToggleSubTaskExpansion: (subTaskId: string) => void;
  onAddSubTask: (
    taskId: string,
    parentTaskId: string | null,
    title: string,
    description?: string,
  ) => Promise<void>;
  onUpdateSubTaskStatus: (
    taskId: string,
    subTaskId: string,
    status: SubTask["status"],
  ) => Promise<void>;
  onDeleteSubTask: (taskId: string, subTaskId: string) => Promise<void>;

  onSetCurrentTaskFilters: (filters: string[]) => void;
  onSetSearchQuery: (query: string) => void;
  onOpenTaskDetailModal: (task: Task) => void;
  onOpenSubmissionModal: (task: Task) => void;
  onOpenSubtaskSubmissionModal: (task: Task, subtask: SubTask) => void;
  onOpenBlockNegotiateModal: (
    task: Task,
    action: "RAISE_BLOCKER" | "NEGOTIATE" | "REJECT_TASK",
  ) => void;
  onOpenBlockModal: (task: Task) => void;
  onTaskAction: (
    taskId: string,
    action: TaskAction,
    data?: Record<string, unknown>,
  ) => Promise<void>;
  onCloseModal: () => void;
  onFileUpload: (
    event: React.ChangeEvent<HTMLInputElement>,
    isSubmission: boolean,
  ) => void;
  onRemoveAttachment: (index: number, isSubmission: boolean) => void;
  onSubmitWork: () => Promise<void>;
  onBlockNegotiateSubmit: (
    action: "RAISE_BLOCKER" | "NEGOTIATE" | "REJECT_TASK",
  ) => Promise<void>;
  onSetSubmissionData: React.Dispatch<React.SetStateAction<TaskSubmissionData>>;
  onSetBlockNegotiateData: React.Dispatch<
    React.SetStateAction<TaskBlockNegotiateData>
  >;
  onMarkTaskAsDone: (taskId: string) => Promise<void>;
  onResolveBlock?: (taskId: string) => Promise<void>;
  onCancelNegotiation: (taskId: string) => Promise<void>;

  getStatusIcon: (status: Task["status"]) => React.ReactNode;
  getStatusColor: (status: Task["status"]) => string;
  getStatusLabel: (status: Task["status"]) => string;
  getPriorityColor: (priority: Task["priority"]) => string;
  getAvailableActions: (status: Task["status"]) => TaskAction[];
  areAllSubtasksCompleted: (task: Task) => boolean;
  isTaskBlocked: (task: Task) => boolean;
  getBlockReason: (task: Task) => string | null;

  taskDropdownList: Array<{
    id: string;
    title: string;
    status: string;
    assigneeName?: string;
    progress?: number;
  }>;
  projectMembers?: any[];
}

const TasksTab: React.FC<TasksTabProps> = (props) => {
  const {
    tasks = [],
    allTasks = [],
    currentTaskFilters = ["all"],
    searchQuery = "",
    isLoading = false,
    activeModal = null,
    selectedTask,
    submissionData,
    blockNegotiateData,
    isSubmitting = false,
    fileInputRef,

    expandedTasks = [],
    onToggleTaskExpansion,

    onSetCurrentTaskFilters,
    onSetSearchQuery,
    onOpenTaskDetailModal,
    onOpenSubtaskSubmissionModal,
    onOpenBlockNegotiateModal,
    onOpenBlockModal,
    onTaskAction,
    onCloseModal,
    onFileUpload,
    onRemoveAttachment,
    onSubmitWork,
    onBlockNegotiateSubmit,
    onSetSubmissionData,
    onSetBlockNegotiateData,
    onMarkTaskAsDone,

    onCancelNegotiation,

    getStatusIcon,
    getStatusColor,
    getStatusLabel,
    getPriorityColor,
    getAvailableActions,
    areAllSubtasksCompleted,
    isTaskBlocked,
    getBlockReason,
    taskDropdownList = [],
    projectMembers = [],
  } = props;

  const [showFilters, setShowFilters] = useState(false);
  const [selectedTaskForModal, setSelectedTaskForModal] = useState<Task | null>(
    null,
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Sorting and Grouping State (persisted via localStorage)
  const [sortBy, setSortBy] = useState<string>(
    () => localStorage.getItem("memberTasksSortBy") || "serialAsc"
  );
  const [groupBy, setGroupBy] = useState<string>(
    () => localStorage.getItem("memberTasksGroupBy") || "none"
  );

  useEffect(() => {
    localStorage.setItem("memberTasksSortBy", sortBy);
  }, [sortBy]);

  useEffect(() => {
    localStorage.setItem("memberTasksGroupBy", groupBy);
  }, [groupBy]);

  useEffect(() => {
    if (!activeModal) {
      setFormErrors({});
    }
  }, [activeModal, activeModal]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeModal) {
        onCloseModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModal, onCloseModal]);

  const validateBlockNegotiate = (): boolean => {
    const errors: Record<string, string> = {};
    const { action, blockerType, blockedByTaskId, missingRequirements, externalDependencyName, reason, details, suggestedDeadline } = blockNegotiateData || {};

    if (action === "RAISE_BLOCKER") {
      if (!blockerType) {
        errors.blockerType = "Please select a blocker type";
      } else {
        switch (blockerType) {
          case "DEPENDENCY_TASK":
            if (!blockedByTaskId) {
              errors.blockedByTaskId = "Please select a blocking task";
            }
            break;
          case "REQUIREMENTS_MISSING":
            if (!missingRequirements?.length || missingRequirements.every((r) => !r?.trim())) {
              errors.missingRequirements = "Please add at least one missing requirement";
            }
            break;
          case "EXTERNAL_DEPENDENCY":
            if (!externalDependencyName?.trim()) {
              errors.externalDependencyName = "Please enter the external dependency name";
            }
            break;
          case "OTHER":
            if (!reason?.trim() || reason.trim().length < 5) {
              errors.reason = "Please provide a reason (min 5 characters)";
            }
            if (!details?.trim() || details.trim().length < 10) {
              errors.details = "Please provide detailed explanation (min 10 characters)";
            }
            break;
        }
      }
    } else if (action === "NEGOTIATE") {
      if (!reason?.trim() || reason.trim().length < 5) {
        errors.reason = "Please provide a negotiation reason (min 5 characters)";
      }
      if (!details?.trim() || details.trim().length < 10) {
        errors.details = "Please provide detailed explanation (min 10 characters)";
      }
      if (!suggestedDeadline) {
        errors.suggestedDeadline = "Please provide a suggested deadline for negotiation";
      }
    } else if (action === "REJECT_TASK") {
      if (!reason?.trim() || reason.trim().length < 5) {
        errors.reason = "Please provide a rejection reason (min 5 characters)";
      }
      if (!details?.trim() || details.trim().length < 10) {
        errors.details = "Please provide detailed explanation (min 10 characters)";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenTaskModal = (task: Task) => {
    setSelectedTaskForModal(task);
    onOpenTaskDetailModal(task);
  };

  const handleCloseTaskModal = () => {
    setSelectedTaskForModal(null);
    onCloseModal();
  };

  const filteredTasks = tasks;

  // Sort allTasks by createdAt in ascending order to assign stable serial numbers
  const sortedAllTasksByCreation = React.useMemo(() => {
    return [...allTasks].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [allTasks]);

  const getTaskSerialNumber = React.useCallback(
    (taskId: string): number => {
      const idx = sortedAllTasksByCreation.findIndex((t) => t.id === taskId);
      return idx !== -1 ? idx + 1 : 1;
    },
    [sortedAllTasksByCreation]
  );

  const handleFilterClick = React.useCallback(
    (filterKey: string) => {
      if (filterKey === "all") {
        onSetCurrentTaskFilters(["all"]);
        return;
      }

      let newFilters = [...currentTaskFilters];
      if (newFilters.includes("all")) {
        newFilters = newFilters.filter((f) => f !== "all");
      }

      if (newFilters.includes(filterKey)) {
        newFilters = newFilters.filter((f) => f !== filterKey);
        if (newFilters.length === 0) {
          newFilters = ["all"];
        }
      } else {
        newFilters.push(filterKey);
      }
      onSetCurrentTaskFilters(newFilters);
    },
    [currentTaskFilters, onSetCurrentTaskFilters]
  );

  const getPriorityWeight = (priority: Task["priority"]) => {
    switch (priority) {
      case "HIGH":
        return 3;
      case "MEDIUM":
        return 2;
      case "LOW":
        return 1;
      default:
        return 0;
    }
  };

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "serialAsc") {
      return getTaskSerialNumber(a.id) - getTaskSerialNumber(b.id);
    }
    if (sortBy === "serialDesc") {
      return getTaskSerialNumber(b.id) - getTaskSerialNumber(a.id);
    }
    if (sortBy === "updatedAt") {
      // Latest modified first (default)
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
    if (sortBy === "updatedAtAsc") {
      // Oldest modified first
      return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    }
    if (sortBy === "deadline") {
      // Soonest deadline first
      const dateA = a.deadline ? new Date(a.deadline).getTime() : Infinity;
      const dateB = b.deadline ? new Date(b.deadline).getTime() : Infinity;
      return dateA - dateB;
    }
    if (sortBy === "priority") {
      // High to Low priority
      return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
    }
    if (sortBy === "status") {
      return a.status.localeCompare(b.status);
    }
    if (sortBy === "title") {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  const getGroupedTasks = () => {
    if (groupBy === "none") {
      return { "All Tasks": sortedTasks };
    }

    const groups: Record<string, Task[]> = {};

    sortedTasks.forEach((task) => {
      let key = "";
      if (groupBy === "status") {
        key = task.status;
      } else if (groupBy === "priority") {
        key = task.priority;
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(task);
    });

    return groups;
  };

  const getGroupHeadersOrdered = (groupKeys: string[]) => {
    if (groupBy === "status") {
      const statusOrder = [
        "ASSIGNED",
        "ACCEPTED",
        "IN_PROGRESS",
        "BLOCKED",
        "BLOCKER_PENDING_APPROVAL",
        "NEGOTIATION",
        "REJECTED",
        "SUBMITTED",
        "READY_FOR_REVIEW",
        "UNDER_REVIEW",
        "COMPLETED",
        "MISSED",
        "FAILED",
      ];
      return [...groupKeys].sort((a, b) => statusOrder.indexOf(a) - statusOrder.indexOf(b));
    }
    if (groupBy === "priority") {
      const priorityOrder = ["HIGH", "MEDIUM", "LOW"];
      return [...groupKeys].sort((a, b) => priorityOrder.indexOf(a) - priorityOrder.indexOf(b));
    }
    return groupKeys;
  };

  const renderGroupHeader = (groupName: string, count: number) => {
    let title = getStatusLabel(groupName as Task["status"]) || groupName;

    if (groupBy === "status") {
      title = `${title}`;
    } else if (groupBy === "priority") {
      title = `${title} Priority`;
    }

    return (
      <div className="flex items-center gap-3 pt-6 pb-2 first:pt-0">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
          {title}
        </h3>
        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-gray-200 text-gray-800">
          {count}
        </span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>
    );
  };

  const getSubtasks = React.useCallback((task: Task): SubTask[] => {
    if (!task) return [];
    const subtasks = (task as { subtasks?: SubTask[] }).subtasks || [];
    return Array.isArray(subtasks) ? subtasks : [];
  }, []);

  const getPriorityBadge = (priority: Task["priority"]) => {
    switch (priority) {
      case "HIGH":
        return {
          bg: "#FEE2E2",
          text: "#DC2626",
          icon: <TrendingUp size={12} />,
        };
      case "MEDIUM":
        return {
          bg: "#FEF3C7",
          text: "#D97706",
          icon: <MoreHorizontal size={12} />,
        };
      case "LOW":
        return {
          bg: "#D1FAE5",
          text: "#059669",
          icon: <TrendingDown size={12} />,
        };
      default:
        return { bg: "#F3F4F6", text: "#6B7280", icon: null };
    }
  };

  const getStatusBadge = (status: Task["status"]) => {
    const statusMap: Record<string, { bg: string; text: string }> = {
      ASSIGNED: { bg: "#E3C565", text: "#2C1810" },
      ACCEPTED: { bg: "#BDB76B", text: "#2C1810" },
      IN_PROGRESS: { bg: "#8FA4B3", text: "#2C1810" },
      SUBMITTED: { bg: "#D99B82", text: "#2C1810" },
      READY_FOR_REVIEW: { bg: "#D99B82", text: "#2C1810" },
      UNDER_REVIEW: { bg: "#D99B82", text: "#2C1810" },
      COMPLETED: { bg: "#D1FAE5", text: "#047857" },
      BLOCKED: { bg: "#FEE2E2", text: "#B91C1C" },
      BLOCKER_PENDING_APPROVAL: { bg: "#FA9D5A", text: "#2C1810" },
      NEGOTIATION: { bg: "#FA9D5A", text: "#2C1810" },
      REJECTED: { bg: "#FEE2E2", text: "#B91C1C" },
      MISSED: { bg: "#F5F5F4", text: "#57534E" },
      FAILED: { bg: "#FEE2E2", text: "#B91C1C" },
    };
    return statusMap[status] || { bg: "#F3F4F6", text: "#6B7280" };
  };

  const renderTaskCard = (task: Task): React.ReactNode => {
    const isExpanded = expandedTasks.includes(task.id);
    const subtasks = getSubtasks(task);
    const rootSubtasks = subtasks.filter(
      (st) => !st.parentTaskId || st.parentTaskId === task.id,
    );
    const displaySubtasks = rootSubtasks.length > 0
      ? rootSubtasks
      : (task.status === "ASSIGNED" && task.expectedOutcome
          ? task.expectedOutcome.map((outcome, index) => ({
              id: `virtual-${index}`,
              title: outcome,
              status: "PENDING" as const,
              isExpectedOutcome: true,
              description: `Derived from outcome of parent task: ${task.title}`,
              estimatedHours: 0,
              taskId: task.id,
              parentTaskId: task.id,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }))
          : []);
    const allSubtasksSubmitted = areAllSubtasksCompleted(task);
    const totalSubtasks = displaySubtasks.length;
    const completedSubtasksCount = displaySubtasks.filter(
      (st) =>
        st.status !== "PENDING" &&
        st.status !== "IN_PROGRESS" &&
        st.status !== "BLOCKED",
    ).length;
    const progress =
      totalSubtasks > 0
        ? Math.round((completedSubtasksCount / totalSubtasks) * 100)
        : task.status === "COMPLETED"
          ? 100
          : task.progress || 0;
    const isBlocked = isTaskBlocked(task);
    const priorityBadge = getPriorityBadge(task.priority);
    const statusBadge = getStatusBadge(task.status);

    const renderActionButtons = () => {
      const buttons: React.ReactNode[] = [];

      if (task.status === "ASSIGNED") {
        buttons.push(
          <button
            key="accept"
            onClick={(e) => {
              e.stopPropagation();
              onTaskAction(task.id, "ACCEPT_TASK");
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.success, color: "white" }}
          >
            <Check size={12} /> Accept
          </button>,
          <button
            key="reject"
            onClick={(e) => {
              e.stopPropagation();
              onOpenBlockNegotiateModal(task, "REJECT_TASK");
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.danger, color: "white" }}
          >
            <X size={12} /> Reject
          </button>,
          <button
            key="negotiate"
            onClick={(e) => {
              e.stopPropagation();
              onOpenBlockNegotiateModal(task, "NEGOTIATE");
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.warning, color: "white" }}
          >
            <Handshake size={12} /> Negotiate
          </button>,
        );
      }

      if (task.status === "ACCEPTED") {
        buttons.push(
          <button
            key="start"
            onClick={(e) => {
              e.stopPropagation();
              onTaskAction(task.id, "START_WORK");
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.primary, color: "white" }}
          >
            <Play size={12} /> Start
          </button>,
          <button
            key="negotiate"
            onClick={(e) => {
              e.stopPropagation();
              onOpenBlockNegotiateModal(task, "NEGOTIATE");
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.warning, color: "white" }}
          >
            <Handshake size={12} /> Negotiate
          </button>,
          <button
            key="blocker"
            onClick={(e) => {
              e.stopPropagation();
              onOpenBlockNegotiateModal(task, "RAISE_BLOCKER");
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.danger, color: "white" }}
          >
            <Shield size={12} /> Blocker
          </button>,
        );
      }

      if (task.status === "IN_PROGRESS") {
        if (allSubtasksSubmitted && totalSubtasks > 0 && !isBlocked) {
          buttons.push(
            <button
              key="done"
              onClick={(e) => {
                e.stopPropagation();
                onMarkTaskAsDone(task.id);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
              style={{ backgroundColor: colors.primary, color: "white" }}
            >
              <Flag size={12} /> Mark as Done
            </button>,
          );
        }
        buttons.push(
          <button
            key="blocker"
            onClick={(e) => {
              e.stopPropagation();
              onOpenBlockNegotiateModal(task, "RAISE_BLOCKER");
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.danger, color: "white" }}
          >
            <Shield size={12} /> Raise Blocker
          </button>,
        );
      }

      if (task.status === "NEGOTIATION") {
        buttons.push(
          <button
            key="update"
            onClick={(e) => {
              e.stopPropagation();
              onOpenBlockNegotiateModal(task, "NEGOTIATE");
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.warning, color: "white" }}
          >
            <Handshake size={12} /> Update
          </button>,
          <button
            key="cancel"
            onClick={(e) => {
              e.stopPropagation();
              onCancelNegotiation(task.id);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.danger, color: "white" }}
          >
            <Ban size={12} /> Cancel
          </button>,
        );
      }

      if (isBlocked && task.status === "BLOCKED") {
        buttons.push(
          <button
            key="view"
            onClick={(e) => {
              e.stopPropagation();
              onOpenBlockModal(task);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md flex items-center gap-1"
            style={{ backgroundColor: colors.info, color: "white" }}
          >
            <Eye size={12} /> View Block
          </button>,
        );
      }

      if (task.status === "BLOCKER_PENDING_APPROVAL") {
        buttons.push(
          <div
            key="pending"
            className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2"
            style={{
              backgroundColor: `${colors.warning}20`,
              color: colors.warning,
            }}
          >
            <Clock size={12} className="animate-pulse" /> Waiting for Approval
          </div>,
        );
      }

      return buttons;
    };

    return (
      <motion.div
        key={task.id}
        id={`task-row-${task.id}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl bg-white border overflow-hidden cursor-pointer transition-all hover:shadow-lg"
        style={{ borderColor: isBlocked ? colors.danger : colors.border }}
        onClick={() => handleOpenTaskModal(task)}
      >
        {/* Card Header */}
        <div className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleTaskExpansion(task.id);
                }}
                className="p-1 rounded hover:bg-gray-100 transition-colors mt-1"
              >
                {isExpanded ? (
                  <ChevronDown size={18} className="text-gray-500" />
                ) : (
                  <ChevronRight size={18} className="text-gray-500" />
                )}
              </button>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="font-semibold text-gray-900">{task.title}</h3>
                  {task.level === 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-orange-100 text-orange-700">
                      Parent
                    </span>
                  )}
                  {isBlocked && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 flex items-center gap-1">
                      <ShieldAlert size={10} /> Blocked
                    </span>
                  )}
                  {task.status === "NEGOTIATION" && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700 flex items-center gap-1">
                      <Handshake size={10} /> Negotiation
                    </span>
                  )}
                </div>

                {task.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {task.description}
                  </p>
                )}

                <div className="flex items-center gap-3 flex-wrap">
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1"
                    style={{
                      backgroundColor: priorityBadge.bg,
                      color: priorityBadge.text,
                    }}
                  >
                    {priorityBadge.icon}
                    {task.priority}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: statusBadge.bg,
                      color: statusBadge.text,
                    }}
                  >
                    {getStatusLabel(task.status)}
                  </span>
                  {task.isAtRisk && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700 flex items-center gap-1">
                      <AlertCircle size={10} /> At Risk
                    </span>
                  )}
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Calendar size={10} />
                    {task.deadline
                      ? new Date(task.deadline).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : "No deadline"}
                  </span>
                </div>

                {isBlocked && getBlockReason(task) && (
                  <div className="mt-3 p-2 rounded-lg bg-red-50 border-l-3 border-red-500">
                    <p className="text-xs text-red-700 flex items-start gap-2">
                      <AlertCircle size={12} className="mt-0.5" />
                      {getBlockReason(task)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-3 ml-4">
              {/* Progress Bar */}
              <div className="w-32">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-500">Progress</span>
                  <span className="font-medium text-gray-900">{progress}%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full rounded-full"
                    style={{
                      backgroundColor:
                        progress >= 80
                          ? colors.success
                          : progress >= 50
                            ? colors.warning
                            : colors.primary,
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div
                className="flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                {renderActionButtons()}
              </div>
            </div>
          </div>
        </div>

        {/* Expanded Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t bg-gray-50"
              style={{ borderColor: colors.border }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <ListTodo size={16} className="text-orange-600" />
                  <h4 className="font-medium text-gray-900">Task Breakdown</h4>
                  {isBlocked && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700">
                      Actions Disabled
                    </span>
                  )}
                </div>

                {displaySubtasks.length > 0 ? (
                  <div className="space-y-3">
                    {displaySubtasks.map((subtask, index) => (
                      <div
                        key={subtask.id}
                        className="bg-white rounded-lg p-3 border border-gray-200"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${subtask.status === "SUBMITTED" ? "bg-green-100 text-green-700" : subtask.status === "COMPLETED" ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-500"}`}
                            >
                              {subtask.status === "SUBMITTED" ? (
                                <ArrowUpCircle size={12} className="text-green-600" />
                              ) : subtask.status === "COMPLETED" ? (
                                <Check size={12} className="text-orange-600" />
                              ) : subtask.status === "IN_PROGRESS" ? (
                                <Loader2 size={12} className="animate-spin text-orange-600" />
                              ) : (
                                index + 1
                              )}
                            </div>
                            <span className="text-sm font-medium text-gray-900">
                              {subtask.title}
                            </span>
                            {subtask.isExpectedOutcome && (
                              <span className="px-2 py-0.5 rounded-full text-xs bg-orange-100 text-orange-700">
                                Expected
                              </span>
                            )}
                          </div>
                          {!isBlocked &&
                            task.status === "IN_PROGRESS" &&
                            subtask.status === "IN_PROGRESS" && (
                              <button
                                onClick={() =>
                                  onOpenSubtaskSubmissionModal(task, subtask)
                                }
                                className="px-3 py-1 rounded-lg text-xs font-medium bg-green-600 text-white hover:bg-green-700 transition-all"
                              >
                                Submit Work
                              </button>
                            )}
                        </div>
                        {subtask.description && (
                          <p className="text-xs text-gray-500 mt-2 ml-6">
                            {subtask.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
                    <ListTodo
                      size={24}
                      className="mx-auto mb-2 text-gray-400"
                    />
                    <p className="text-sm text-gray-500">No subtasks yet</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Subtasks will appear once the task is accepted
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const statCounts = React.useMemo(() => {
    const total = allTasks.length;
    const assigned = allTasks.filter((t) => t.status === "ASSIGNED").length;
    const accepted = allTasks.filter((t) => t.status === "ACCEPTED").length;
    const inProgress = allTasks.filter((t) => t.status === "IN_PROGRESS").length;
    const underReview = allTasks.filter((t) =>
      ["UNDER_REVIEW", "READY_FOR_REVIEW", "SUBMITTED"].includes(t.status)
    ).length;
    const blockerPending = allTasks.filter((t) => t.status === "BLOCKER_PENDING_APPROVAL").length;
    const blocked = allTasks.filter((t) => t.status === "BLOCKED").length;
    const negotiation = allTasks.filter((t) => t.status === "NEGOTIATION").length;
    const rejected = allTasks.filter((t) => t.status === "REJECTED").length;
    const completed = allTasks.filter((t) => t.status === "COMPLETED").length;

    return {
      total,
      assigned,
      accepted,
      inProgress,
      underReview,
      blockerPending,
      blocked,
      negotiation,
      rejected,
      completed,
    };
  }, [allTasks]);

  const statCards = [
    {
      label: "Total Tasks",
      value: statCounts.total,
      icon: <ListTodo size={16} />,
      color: colors.primary,
      bg: "#FFF7ED",
    },
    {
      label: "Assigned",
      value: statCounts.assigned,
      icon: <FileText size={16} />,
      color: "#2563EB",
      bg: "#EFF6FF",
    },
    {
      label: "Accepted",
      value: statCounts.accepted,
      icon: <CheckSquare size={16} />,
      color: "#4338CA",
      bg: "#EEF2F6",
    },
    {
      label: "In Progress",
      value: statCounts.inProgress,
      icon: <Clock size={16} />,
      color: "#D97706",
      bg: "#FEF3C7",
    },
    {
      label: "Under Review",
      value: statCounts.underReview,
      icon: <Clock size={16} />,
      color: "#8B5CF6",
      bg: "#F3E8FF",
    },
    {
      label: "Blocker Pending",
      value: statCounts.blockerPending,
      icon: <Clock size={16} />,
      color: "#EA580C",
      bg: "#FFF7ED",
    },
    {
      label: "Blocked",
      value: statCounts.blocked,
      icon: <ShieldAlert size={16} />,
      color: "#DC2626",
      bg: "#FEE2E2",
    },
    {
      label: "Negotiation",
      value: statCounts.negotiation,
      icon: <Handshake size={16} />,
      color: "#D97706",
      bg: "#FEF3C7",
    },
    {
      label: "Rejected",
      value: statCounts.rejected,
      icon: <X size={16} />,
      color: "#DC2626",
      bg: "#FEE2E2",
    },
    {
      label: "Completed",
      value: statCounts.completed,
      icon: <Check size={16} />,
      color: "#059669",
      bg: "#D1FAE5",
    },
  ];

  return (
    <div className="w-full">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-300">
        <div className="px-6 py-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-6">
            {statCards.map((stat, idx) => (
              <div
                key={idx}
                className="rounded-xl p-3 border border-gray-200 bg-white shadow-sm flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-medium text-gray-500 truncate leading-tight">
                    {stat.label}
                  </span>
                  <div
                    className="p-1.5 rounded-md shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: stat.bg, color: stat.color }}
                  >
                    {stat.icon}
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Filters Bar */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex-1 relative min-w-[200px]">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search tasks by title or description..."
                value={searchQuery}
                onChange={(e) => onSetSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 cursor-pointer text-gray-700"
              >
                <option value="serialAsc">Serial Number (Low to High)</option>
                <option value="serialDesc">Serial Number (High to Low)</option>
                <option value="updatedAt">Last Modified (Newest)</option>
                <option value="updatedAtAsc">Last Modified (Oldest)</option>
                <option value="deadline">Deadline (Soonest)</option>
                <option value="priority">Priority (High to Low)</option>
                <option value="status">Status (A-Z)</option>
                <option value="title">Title (A-Z)</option>
              </select>
            </div>

            {/* Group Select */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Group By:</span>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 cursor-pointer text-gray-700"
              >
                <option value="none">No Grouping</option>
                <option value="status">Status</option>
                <option value="priority">Priority</option>
              </select>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 text-sm rounded-lg border border-gray-300 bg-white hover:bg-gray-50 transition-all flex items-center gap-2 text-gray-700 font-medium"
            >
              <Filter size={14} />
              Filters
              {!currentTaskFilters.includes("all") && currentTaskFilters.length > 0 && (
                <span className="w-5 h-5 rounded-full text-xs flex items-center justify-center bg-orange-600 text-white font-semibold">
                  {currentTaskFilters.length}
                </span>
              )}
            </button>
            {isLoading && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium px-2 animate-pulse">
                <Loader2 size={14} className="animate-spin text-orange-600" />
                <span>Syncing...</span>
              </div>
            )}
          </div>

          {/* Filter Chips */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 pt-4">
                  {[
                    { key: "all", label: "All Tasks" },
                    { key: "ASSIGNED", label: "Assigned" },
                    { key: "ACCEPTED", label: "Accepted" },
                    { key: "IN_PROGRESS", label: "In Progress" },
                    { key: "UNDER_REVIEW", label: "Under Review" },
                    { key: "BLOCKER_PENDING_APPROVAL", label: "Blocker Pending" },
                    { key: "BLOCKED", label: "Blocked" },
                    { key: "NEGOTIATION", label: "Negotiation" },
                    { key: "REJECTED", label: "Rejected" },
                    { key: "COMPLETED", label: "Completed" },
                  ].map((chip) => {
                    const isActive = currentTaskFilters.includes(chip.key);
                    return (
                      <button
                        key={chip.key}
                        onClick={() => handleFilterClick(chip.key)}
                        className={`px-3 py-1.5 text-xs rounded-full transition-all ${
                          isActive
                            ? "text-white shadow-sm"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                        style={{
                          backgroundColor: isActive ? colors.primary : undefined,
                        }}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Tasks List */}
      <div className="px-6 py-6">
        {isLoading && filteredTasks.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <TaskCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-xl border border-gray-200">
            <CheckSquare size={40} className="mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tasks found
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Try adjusting your filters or search query
            </p>
            <button
              onClick={() => {
                onSetCurrentTaskFilters(["all"]);
                onSetSearchQuery("");
              }}
              className="px-4 py-2 text-sm rounded-lg text-white hover:shadow-md transition-all"
              style={{ backgroundColor: colors.primary }}
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div
            className="space-y-6"
            style={{ opacity: isLoading ? 0.7 : 1, transition: "opacity 0.2s" }}
          >
            {getGroupHeadersOrdered(Object.keys(getGroupedTasks())).map((groupKey) => {
              const groupTasks = getGroupedTasks()[groupKey] || [];
              if (groupTasks.length === 0) return null;
              return (
                <div key={groupKey} className="space-y-4">
                  {groupBy !== "none" && renderGroupHeader(groupKey, groupTasks.length)}
                  <div className="space-y-4">
                    {groupTasks.map((task) => (
                      <div key={task.id} className="flex items-start gap-3 md:gap-4">
                        <div className="pt-5 shrink-0 flex items-center justify-center">
                          <span className="text-xs font-bold text-orange-700 bg-orange-100 border border-orange-200 px-2 py-0.5 rounded-lg select-none">
                            #{getTaskSerialNumber(task.id)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          {renderTaskCard(task)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      {ReactDOM.createPortal(
        <TaskDetailModal
          isOpen={activeModal === "taskDetail"}
          task={selectedTaskForModal || selectedTask}
          onClose={handleCloseTaskModal}
          onTaskAction={onTaskAction}
          onOpenBlockNegotiateModal={onOpenBlockNegotiateModal}
          onOpenBlockModal={onOpenBlockModal}
          onMarkTaskAsDone={onMarkTaskAsDone}
          onCancelNegotiation={onCancelNegotiation}
          onOpenSubtaskSubmissionModal={onOpenSubtaskSubmissionModal}
          isTaskBlocked={isTaskBlocked}
          getBlockReason={getBlockReason}
          getStatusIcon={getStatusIcon}
          getStatusColor={getStatusColor}
          getPriorityColor={getPriorityColor}
          getAvailableActions={getAvailableActions}
          areAllSubtasksCompleted={areAllSubtasksCompleted}
          colors={colors}
          projectMembers={projectMembers}
        />,
        document.body,
      )}

      {ReactDOM.createPortal(
        <div>
          {/* Subtask Submission Modal */}
          {activeModal === "subtaskSubmission" && selectedTask && (
            <div
              className="fixed inset-0 flex items-center justify-center z-[10000]"
              onClick={onCloseModal}
            >
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
              <div
                className="relative bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">Submit Work</h3>
                  <button
                    onClick={onCloseModal}
                    className="p-1 rounded hover:bg-gray-100"
                  >
                    ✕
                  </button>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      value={submissionData?.workDescription || ""}
                      onChange={(e) =>
                        onSetSubmissionData((prev) => ({
                          ...prev,
                          workDescription: e.target.value,
                        }))
                      }
                      rows={3}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="Describe the work completed..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes
                    </label>
                    <textarea
                      value={submissionData?.notes || ""}
                      onChange={(e) =>
                        onSetSubmissionData((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                      rows={2}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                      placeholder="Additional notes..."
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-gray-700">
                        Attachments
                      </label>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="text-sm text-orange-600 hover:text-orange-700"
                      >
                        + Add
                      </button>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      multiple
                      onChange={(e) => onFileUpload(e, true)}
                      className="hidden"
                    />
                    {submissionData?.attachments?.length > 0 && (
                      <div className="space-y-2 mt-2">
                        {submissionData.attachments.map((file, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded"
                          >
                            <span className="text-sm truncate">
                              {file.name}
                            </span>
                            <button
                              onClick={() => onRemoveAttachment(i, true)}
                              className="text-red-500"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-2">
                  <button
                    onClick={onCloseModal}
                    className="px-4 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={onSubmitWork}
                    disabled={
                      isSubmitting || !submissionData?.workDescription?.trim()
                    }
                    className="px-4 py-2 text-sm rounded-lg text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                  >
                    {isSubmitting ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Block/Negotiate Modal */}
          {activeModal === "blockNegotiate" && blockNegotiateData && (
            <div className="fixed inset-0 flex items-center justify-center z-[10000]">
              <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onCloseModal}
              />
              <div
                className="relative bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col z-10"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sticky top-0 px-5 py-4 border-b border-gray-200 bg-white flex items-center justify-between z-20">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    {blockNegotiateData.action === "REJECT_TASK" && (
                      <>
                        <X size={16} className="text-red-600" /> Reject Task
                      </>
                    )}
                    {blockNegotiateData.action === "NEGOTIATE" && (
                      <>
                        <Handshake size={16} className="text-amber-600" />{" "}
                        Negotiate Task
                      </>
                    )}
                    {blockNegotiateData.action === "RAISE_BLOCKER" && (
                      <>
                        <Shield size={16} className="text-red-600" /> Raise
                        Blocker
                      </>
                    )}
                  </h3>
                  <button
                    onClick={onCloseModal}
                    className="p-1 rounded hover:bg-gray-100"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-5 space-y-4 overflow-y-auto flex-1">
                  {Object.keys(formErrors).length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2 mb-2 animate-in fade-in"
                    >
                      <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold">Submission Blocked</p>
                        <p className="mt-0.5">Please check and correct the highlighted fields below.</p>
                      </div>
                    </motion.div>
                  )}

                  {(blockNegotiateData.action === "NEGOTIATE" ||
                    blockNegotiateData.action === "REJECT_TASK") && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {blockNegotiateData.action === "NEGOTIATE"
                            ? "Negotiation Summary"
                            : "Rejection Reason"}{" "}
                          *
                        </label>
                        <input
                          type="text"
                          value={blockNegotiateData.reason || ""}
                          onChange={(e) => {
                            onSetBlockNegotiateData((prev) => ({
                              ...prev,
                              reason: e.target.value,
                            }));
                            if (formErrors.reason) {
                              setFormErrors((prev) => ({ ...prev, reason: "" }));
                            }
                          }}
                          className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.reason ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                        />
                        {formErrors.reason && (
                          <p className="text-xs text-red-500 mt-1">{formErrors.reason}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Detailed Explanation *
                        </label>
                        <textarea
                          value={blockNegotiateData.details || ""}
                          onChange={(e) => {
                            onSetBlockNegotiateData((prev) => ({
                              ...prev,
                              details: e.target.value,
                            }));
                            if (formErrors.details) {
                              setFormErrors((prev) => ({ ...prev, details: "" }));
                            }
                          }}
                          rows={4}
                          className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.details ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                        />
                        {formErrors.details && (
                          <p className="text-xs text-red-500 mt-1">{formErrors.details}</p>
                        )}
                      </div>
                      {blockNegotiateData.action === "NEGOTIATE" && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Suggested Deadline *
                          </label>
                          <input
                            type="date"
                            value={
                              blockNegotiateData.suggestedDeadline?.split(
                                "T",
                              )[0] || ""
                            }
                            onChange={(e) => {
                              onSetBlockNegotiateData((prev) => ({
                                ...prev,
                                suggestedDeadline: e.target.value,
                              }));
                              if (formErrors.suggestedDeadline) {
                                setFormErrors((prev) => ({ ...prev, suggestedDeadline: "" }));
                              }
                            }}
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.suggestedDeadline ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                          />
                          {formErrors.suggestedDeadline && (
                            <p className="text-xs text-red-500 mt-1">{formErrors.suggestedDeadline}</p>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {blockNegotiateData.action === "RAISE_BLOCKER" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Blocker Type *
                        </label>
                        <select
                          value={blockNegotiateData.blockerType || ""}
                          onChange={(e) => {
                            onSetBlockNegotiateData((prev) => ({
                              ...prev,
                              blockerType: e.target.value,
                              blockedByTaskId: undefined,
                              missingRequirements: undefined,
                              externalDependencyName: undefined,
                              externalDependencyEta: undefined,
                              reason: "",
                              details: "",
                            }));
                            if (formErrors.blockerType) {
                              setFormErrors((prev) => ({ ...prev, blockerType: "" }));
                            }
                          }}
                          className={`w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.blockerType ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                        >
                          <option value="">-- Select Blocker Type --</option>
                          <option value="DEPENDENCY_TASK">Dependency Task</option>
                          <option value="REQUIREMENTS_MISSING">Requirements Missing</option>
                          <option value="EXTERNAL_DEPENDENCY">External Vendor Dependency</option>
                          <option value="OTHER">Other / Custom</option>
                        </select>
                        {formErrors.blockerType && (
                          <p className="text-xs text-red-500 mt-1">{formErrors.blockerType}</p>
                        )}
                      </div>

                      {blockNegotiateData.blockerType === "DEPENDENCY_TASK" && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Select Blocking Task *
                          </label>
                          <select
                            value={blockNegotiateData.blockedByTaskId || ""}
                            onChange={(e) => {
                              onSetBlockNegotiateData((prev) => ({
                                ...prev,
                                blockedByTaskId: e.target.value,
                              }));
                              if (formErrors.blockedByTaskId) {
                                setFormErrors((prev) => ({ ...prev, blockedByTaskId: "" }));
                              }
                            }}
                            className={`w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.blockedByTaskId ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                          >
                            <option value="">-- Select Task --</option>
                            {taskDropdownList
                              .filter((t) => t.id !== selectedTask?.id)
                              .map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.title} {t.assigneeName ? `(${t.assigneeName})` : ""}
                                </option>
                              ))}
                          </select>
                          {formErrors.blockedByTaskId && (
                            <p className="text-xs text-red-500 mt-1">{formErrors.blockedByTaskId}</p>
                          )}
                        </div>
                      )}

                      {blockNegotiateData.blockerType === "REQUIREMENTS_MISSING" && (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <label className="block text-sm font-medium text-gray-700">
                              Missing Requirements *
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const currentReqs = blockNegotiateData.missingRequirements || [""];
                                onSetBlockNegotiateData((prev) => ({
                                  ...prev,
                                  missingRequirements: [...currentReqs, ""],
                                }));
                              }}
                              className="text-xs text-orange-600 hover:underline"
                            >
                              + Add Requirement
                            </button>
                          </div>
                          {(blockNegotiateData.missingRequirements || [""]).map((req, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={req}
                                onChange={(e) => {
                                  const currentReqs = [...(blockNegotiateData.missingRequirements || [""])];
                                  currentReqs[idx] = e.target.value;
                                  onSetBlockNegotiateData((prev) => ({
                                    ...prev,
                                    missingRequirements: currentReqs,
                                  }));
                                  if (formErrors.missingRequirements) {
                                    setFormErrors((prev) => ({ ...prev, missingRequirements: "" }));
                                  }
                                }}
                                placeholder={`Requirement #${idx + 1}`}
                                className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.missingRequirements ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                              />
                              {(blockNegotiateData.missingRequirements || [""]).length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const currentReqs = (blockNegotiateData.missingRequirements || [""]).filter(
                                      (_, i) => i !== idx
                                    );
                                    onSetBlockNegotiateData((prev) => ({
                                      ...prev,
                                      missingRequirements: currentReqs,
                                    }));
                                  }}
                                  className="text-red-500 hover:text-red-700 text-sm p-1"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          ))}
                          {formErrors.missingRequirements && (
                            <p className="text-xs text-red-500 mt-1">{formErrors.missingRequirements}</p>
                          )}
                        </div>
                      )}

                      {blockNegotiateData.blockerType === "EXTERNAL_DEPENDENCY" && (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              External Dependency Name *
                            </label>
                            <input
                              type="text"
                              value={blockNegotiateData.externalDependencyName || ""}
                              onChange={(e) => {
                                onSetBlockNegotiateData((prev) => ({
                                  ...prev,
                                  externalDependencyName: e.target.value,
                                }));
                                if (formErrors.externalDependencyName) {
                                  setFormErrors((prev) => ({ ...prev, externalDependencyName: "" }));
                                }
                              }}
                              placeholder="e.g. AWS credentials, Payment API gateway"
                              className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.externalDependencyName ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                            />
                            {formErrors.externalDependencyName && (
                              <p className="text-xs text-red-500 mt-1">{formErrors.externalDependencyName}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Expected ETA
                            </label>
                            <input
                              type="date"
                              value={
                                blockNegotiateData.externalDependencyEta
                                  ? blockNegotiateData.externalDependencyEta.split("T")[0]
                                  : ""
                              }
                              onChange={(e) =>
                                onSetBlockNegotiateData((prev) => ({
                                  ...prev,
                                  externalDependencyEta: e.target.value,
                                }))
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            />
                          </div>
                        </div>
                      )}

                      {blockNegotiateData.blockerType === "OTHER" && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Blocker Title / Reason *
                          </label>
                          <input
                            type="text"
                            value={blockNegotiateData.reason || ""}
                            onChange={(e) => {
                              onSetBlockNegotiateData((prev) => ({
                                ...prev,
                                reason: e.target.value,
                              }));
                              if (formErrors.reason) {
                                setFormErrors((prev) => ({ ...prev, reason: "" }));
                              }
                            }}
                            placeholder="Brief title of the block"
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.reason ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                          />
                          {formErrors.reason && (
                            <p className="text-xs text-red-500 mt-1">{formErrors.reason}</p>
                          )}
                        </div>
                      )}

                      {blockNegotiateData.blockerType && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Detailed Explanation *
                          </label>
                          <textarea
                            value={blockNegotiateData.details || ""}
                            onChange={(e) => {
                              onSetBlockNegotiateData((prev) => ({
                                ...prev,
                                details: e.target.value,
                              }));
                              if (formErrors.details) {
                                setFormErrors((prev) => ({ ...prev, details: "" }));
                              }
                            }}
                            rows={4}
                            placeholder="Explain the block details, impact, and steps needed to resolve it."
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 ${formErrors.details ? "border-red-500 ring-2 ring-red-500/20" : "border-gray-300"}`}
                          />
                          {formErrors.details && (
                            <p className="text-xs text-red-500 mt-1">{formErrors.details}</p>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {/* Document Upload section */}
                  {((blockNegotiateData.action !== "RAISE_BLOCKER" && blockNegotiateData.action !== "NEGOTIATE") || (blockNegotiateData.blockerType && blockNegotiateData.blockerType !== "REQUIREMENTS_MISSING")) && (
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700 font-medium">
                          Supporting Documents
                        </label>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-xs text-orange-600 hover:text-orange-700 font-semibold"
                        >
                          + Add File
                        </button>
                      </div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        multiple
                        onChange={(e) => onFileUpload(e, false)}
                        className="hidden"
                      />
                      {blockNegotiateData.attachments && blockNegotiateData.attachments.length > 0 && (
                        <div className="space-y-2 mt-2 max-h-32 overflow-y-auto">
                          {blockNegotiateData.attachments.map((file, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-150"
                            >
                              <span className="text-xs text-gray-700 truncate max-w-[80%]">
                                {file.name}
                              </span>
                              <button
                                type="button"
                                onClick={() => onRemoveAttachment(i, false)}
                                className="text-red-500 hover:text-red-700 text-xs p-1"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="sticky bottom-0 px-5 py-4 border-t border-gray-200 bg-white flex justify-end gap-2 z-20">
                  <button
                    onClick={onCloseModal}
                    className="px-4 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (validateBlockNegotiate()) {
                        onBlockNegotiateSubmit(blockNegotiateData.action);
                      }
                    }}
                    disabled={isSubmitting}
                    className="px-4 py-2 text-sm rounded-lg text-white font-medium shadow-sm transition-all hover:shadow-md"
                    style={{
                      backgroundColor:
                        blockNegotiateData.action === "REJECT_TASK"
                          ? colors.danger
                          : blockNegotiateData.action === "NEGOTIATE"
                            ? colors.warning
                            : colors.danger,
                    }}
                  >
                    {isSubmitting ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* View Block Modal */}
          {activeModal === "viewBlock" && selectedTask && (
            <div
              className="fixed inset-0 flex items-center justify-center z-[10000]"
              onClick={onCloseModal}
            >
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
              <div
                className="relative bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <ShieldAlert size={16} className="text-red-600" /> Task
                    Blocked
                  </h3>
                  <button
                    onClick={onCloseModal}
                    className="p-1 rounded hover:bg-gray-100"
                  >
                    ✕
                  </button>
                </div>
                <div className="p-5 space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 uppercase">
                      Block Reason
                    </label>
                    <div className="mt-1 p-2 bg-gray-50 rounded text-sm">
                      {selectedTask.blockReason || "No reason provided"}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase">
                      Details
                    </label>
                    <div className="mt-1 p-2 bg-gray-50 rounded text-sm">
                      {selectedTask.blockDetails || "No details provided"}
                    </div>
                  </div>
                </div>
                <div className="px-5 py-4 border-t border-gray-200 flex justify-end">
                  <button
                    onClick={onCloseModal}
                    className="px-4 py-2 text-sm rounded-lg text-white bg-orange-600"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
};

export default TasksTab;
