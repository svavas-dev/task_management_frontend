// @/pages/Logs/projectLogs.tsx
import React, { useState, useEffect, useMemo } from "react";
import {
  History,
  Filter,
  FileText,
  Clock,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  MessageSquare,
  GitMerge,
  UserCheck,
  Edit,
  FilePlus,
  Calendar,
  Flag,
  Users,
  AlertCircle,
  Ban,
  PlayCircle,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, formatDistanceToNow } from "date-fns";
import { toast } from "react-hot-toast";
import { useParams } from "react-router-dom";

// Import API
import { getProjectActivity } from "@/services/tms.service";

// ==================== Type Definitions ====================

// User information
interface UserInfo {
  id: string;
  name?: string;
  email?: string;
}

// Task state interface (simplified for UI)
interface TaskState {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string;
  description?: string;
  assigneeIds?: string[];
  blockReason?: string | null;
  rejectionReason?: string | null;
  completedAt?: string | null;
}

// Metadata interface
interface Metadata {
  reason?: string;
  comment?: string;
  [key: string]: unknown;
}

// Task log from DB
interface TaskLog {
  id: string;
  taskId: string;
  projectId: string;
  actionType: ActionType;
  performedBy: string;
  previousState: TaskState | null;
  newState: TaskState | null;
  metadata: Metadata;
  createdAt: string;
}

// API Response interface
interface ApiResponse<T> {
  data: {
    success: boolean;
    data: T;
    message?: string;
  };
}

// Enums for type safety
type TaskStatus = 
  | "IN_PROGRESS" 
  | "NEGOTIATION" 
  | "ASSIGNED" 
  | "BLOCKED" 
  | "COMPLETED" 
  | "APPROVED" 
  | "REJECTED"
  | "PENDING";

type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

type ActionType =
  | "TASK_CREATED"
  | "TASK_UPDATED"
  | "TASK_COMPLETED"
  | "TASK_APPROVED"
  | "TASK_REJECTED"
  | "TASK_ASSIGNED"
  | "TASK_STATUS_CHANGED"
  | "TASK_PRIORITY_CHANGED"
  | "TASK_DEADLINE_CHANGED"
  | "TASK_BLOCKED"
  | "TASK_UNBLOCKED"
  | "NEGOTIATION_REQUESTED"
  | "NEGOTIATE"
  | "REJECT_TASK"
  | "COMMENT_ADDED";

// Action configuration for display
interface ActionConfig {
  icon: React.FC<{ className?: string }>;
  color: string;
  label: string;
  description: string;
}

// ==================== Color Palette ====================

const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(141, 162, 182)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  highlight: "rgba(139, 105, 73, 0.08)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
} as const;

// ==================== Action Type Configuration ====================

const actionTypeConfig: Record<ActionType, ActionConfig> = {
  TASK_CREATED: {
    icon: FilePlus,
    color: colors.success,
    label: "Task Created",
    description: "created a new task",
  },
  TASK_UPDATED: {
    icon: Edit,
    color: colors.primary,
    label: "Task Updated",
    description: "updated task details",
  },
  TASK_COMPLETED: {
    icon: CheckCircle,
    color: colors.success,
    label: "Task Completed",
    description: "marked task as complete",
  },
  TASK_APPROVED: {
    icon: UserCheck,
    color: colors.success,
    label: "Task Approved",
    description: "approved the task",
  },
  TASK_REJECTED: {
    icon: XCircle,
    color: colors.danger,
    label: "Task Rejected",
    description: "rejected the task",
  },
  TASK_ASSIGNED: {
    icon: Users,
    color: colors.info,
    label: "Task Assigned",
    description: "assigned task to team members",
  },
  TASK_STATUS_CHANGED: {
    icon: AlertCircle,
    color: colors.accentCool,
    label: "Status Changed",
    description: "changed task status",
  },
  TASK_PRIORITY_CHANGED: {
    icon: Flag,
    color: colors.warning,
    label: "Priority Changed",
    description: "changed task priority",
  },
  TASK_DEADLINE_CHANGED: {
    icon: Calendar,
    color: colors.accentWarm,
    label: "Deadline Changed",
    description: "updated task deadline",
  },
  TASK_BLOCKED: {
    icon: Ban,
    color: colors.danger,
    label: "Task Blocked",
    description: "marked task as blocked",
  },
  TASK_UNBLOCKED: {
    icon: PlayCircle,
    color: colors.success,
    label: "Task Unblocked",
    description: "removed block from task",
  },
  NEGOTIATION_REQUESTED: {
    icon: MessageSquare,
    color: colors.warning,
    label: "Negotiation Requested",
    description: "requested negotiation",
  },
  NEGOTIATE: {
    icon: GitMerge,
    color: colors.accentWarm,
    label: "Negotiation",
    description: "is negotiating task details",
  },
  REJECT_TASK: {
    icon: XCircle,
    color: colors.danger,
    label: "Task Rejected",
    description: "rejected the task",
  },
  COMMENT_ADDED: {
    icon: MessageSquare,
    color: colors.info,
    label: "Comment Added",
    description: "added a comment",
  },
};

// Status display configuration
const statusConfig: Record<TaskStatus, { label: string; color: string }> = {
  IN_PROGRESS: { label: "In Progress", color: colors.accentWarm },
  NEGOTIATION: { label: "Negotiation", color: colors.warning },
  ASSIGNED: { label: "Assigned", color: colors.primary },
  BLOCKED: { label: "Blocked", color: colors.danger },
  COMPLETED: { label: "Completed", color: colors.success },
  APPROVED: { label: "Approved", color: colors.success },
  REJECTED: { label: "Rejected", color: colors.danger },
  PENDING: { label: "Pending", color: colors.warning },
};

// Priority display configuration
const priorityConfig: Record<TaskPriority, { label: string; color: string }> = {
  LOW: { label: "Low", color: colors.info },
  MEDIUM: { label: "Medium", color: colors.warning },
  HIGH: { label: "High", color: colors.danger },
  URGENT: { label: "Urgent", color: colors.danger },
};

// ==================== Component ====================

const ITEMS_PER_PAGE = 5;

const ProjectLogs: React.FC = () => {
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedActionTypes, setSelectedActionTypes] = useState<ActionType[]>([]);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(ITEMS_PER_PAGE);

  // Mock user data (replace with actual user data from your app)
  const mockUsers: Record<string, UserInfo> = {
    "92cf60bc-9d13-4675-b8ee-96f080ebdfd5": {
      id: "92cf60bc-9d13-4675-b8ee-96f080ebdfd5",
      name: "John Doe",
      email: "john@example.com",
    },
    "1e61093e-e10d-4987-89b0-0313df82bef8": {
      id: "1e61093e-e10d-4987-89b0-0313df82bef8",
      name: "Jane Smith",
      email: "jane@example.com",
    },
  };
const { projectId } = useParams<{ projectId: string }>();

  // Fetch logs from API
const fetchLogs = async () => {
  if (!projectId) return;

  setIsLoading(true);
  try {
    const response = await getProjectActivity(projectId) as ApiResponse<TaskLog[]>;

    console.log("📦 API Response:", response);

    const logsData = response.data?.data;

    if (Array.isArray(logsData)) {
      setLogs(logsData);
    } else {
      setLogs([]);
    }

  } catch (error) {
    console.error("❌ Error fetching logs:", error);
    toast.error("Failed to load activity logs");
    setLogs([]);
  } finally {
    setIsLoading(false);
  }
};


  // Initial fetch
  useEffect(() => {
    fetchLogs();
  }, []);

  // Get unique action types for filters
  const actionTypes = useMemo(() => {
    return Array.from(new Set(logs.map((log) => log.actionType)));
  }, [logs]);

  // Filter logs based on search and filters
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Apply search
      const matchesSearch = searchTerm === "" || 
        log.taskId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.actionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.metadata?.reason && log.metadata.reason.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (log.metadata?.comment && log.metadata.comment.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (log.previousState?.title && log.previousState.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (mockUsers[log.performedBy]?.name?.toLowerCase().includes(searchTerm.toLowerCase()));

      // Apply action type filter
      const matchesActionType = selectedActionTypes.length === 0 || 
        selectedActionTypes.includes(log.actionType);

      return matchesSearch && matchesActionType;
    });
  }, [logs, searchTerm, selectedActionTypes, mockUsers]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredLogs.length]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLogs = filteredLogs.slice(startIndex, endIndex);

  const goToPage = (page: number): void => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    setExpandedId(null); // Collapse expanded item when changing page
  };

  const toggleExpand = (id: string): void => {
    setExpandedId(expandedId === id ? null : id);
  };

  const toggleActionTypeFilter = (actionType: ActionType): void => {
    setSelectedActionTypes(prev =>
      prev.includes(actionType)
        ? prev.filter(t => t !== actionType)
        : [...prev, actionType]
    );
  };

  const clearFilters = (): void => {
    setSelectedActionTypes([]);
    setSearchTerm("");
  };

  const getActionConfig = (actionType: ActionType): ActionConfig => {
    return actionTypeConfig[actionType] || {
      icon: FileText,
      color: colors.textTertiary,
      label: actionType,
      description: "performed an action",
    };
  };

const getTimeAgo = (dateString?: string): string => {
  if (!dateString) return "Unknown time";

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Unknown time";

  return formatDistanceToNow(date, { addSuffix: true });
};


const getUserName = (userId?: string): string => {
  if (!userId) return "Unknown";

  // If it's already a readable name, return it directly
  if (userId.includes(" ")) return userId;

  return mockUsers[userId]?.name || userId.slice(0, 8);
};


const formatDate = (dateString?: string): string => {
  if (!dateString) return "Invalid date";

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Invalid date";

  return format(date, "MMM d, yyyy 'at' h:mm a");
};


  const getActionMessage = (log: TaskLog): React.ReactNode => {
    const config = getActionConfig(log.actionType);
    const userName = getUserName(log.performedBy);
    const taskTitle = log.previousState?.title || log.newState?.title || "Task";
    
    // Base message
    let message = `${userName} ${config.description}`;
    
    // Add specific details based on action type
    if (log.actionType === "TASK_STATUS_CHANGED" && log.previousState?.status && log.newState?.status) {
      const fromStatus = statusConfig[log.previousState.status]?.label || log.previousState.status;
      const toStatus = statusConfig[log.newState.status]?.label || log.newState.status;
      message = `${userName} changed status from ${fromStatus} to ${toStatus}`;
    }
    
    if (log.actionType === "TASK_PRIORITY_CHANGED" && log.previousState?.priority && log.newState?.priority) {
      message = `${userName} changed priority from ${log.previousState.priority} to ${log.newState.priority}`;
    }
    
    if (log.actionType === "TASK_DEADLINE_CHANGED" && log.previousState?.deadline && log.newState?.deadline) {
      const oldDate = format(new Date(log.previousState.deadline), "MMM d");
      const newDate = format(new Date(log.newState.deadline), "MMM d");
      message = `${userName} changed deadline from ${oldDate} to ${newDate}`;
    }
    
    if (log.actionType === "TASK_ASSIGNED" && log.newState?.assigneeIds) {
      const assigneeCount = log.newState.assigneeIds.length;
      message = `${userName} assigned task to ${assigneeCount} team member(s)`;
    }
    
    if (log.metadata?.reason) {
      return (
        <span>
          {message}: <span className="italic">"{log.metadata.reason}"</span>
        </span>
      );
    }
    
    if (log.metadata?.comment) {
      return (
        <span>
          {message}: <span className="italic">"{log.metadata.comment}"</span>
        </span>
      );
    }
    
    return <span>{message} on <span className="font-medium">"{taskTitle}"</span></span>;
  };

  const handleRefresh = async (): Promise<void> => {
    await fetchLogs();
    toast.success("Activity logs refreshed");
  };

  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: colors.background }}>
      {/* Main Content - Full width */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div
                  className="p-2.5 rounded-xl shadow-sm"
                  style={{ background: colors.gradientPrimary }}
                >
                  <History className="w-5 h-5 text-amber-50" />
                </div>
                <div>
                  <h1
                    className="text-xl font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    Activity Timeline
                  </h1>
                  <p
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    Recent activities across your project
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleRefresh}
                  disabled={isLoading}
                  className="p-2 rounded-lg transition-all duration-200 hover:bg-opacity-20 disabled:opacity-50"
                  style={{
                    backgroundColor: colors.highlight,
                    color: colors.primary,
                  }}
                >
                  <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center px-3 py-2 rounded-lg transition-all duration-200 text-sm"
                  style={{
                    backgroundColor: showFilters ? colors.highlight : "transparent",
                    color: colors.primary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <Filter className="w-4 h-4 mr-1.5" />
                  Filters
                  {selectedActionTypes.length > 0 && (
                    <span
                      className="ml-1.5 px-1.5 py-0.5 text-xs rounded-full"
                      style={{
                        backgroundColor: colors.primary,
                        color: "white",
                      }}
                    >
                      {selectedActionTypes.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="mt-4 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
                style={{ color: colors.textTertiary }}
              />
              <input
                type="text"
                placeholder="Search activities by task, person, or reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 text-sm"
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                }}
              />
            </div>

            {/* Filters Panel */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 overflow-hidden"
                >
                  <div
                    className="p-3 rounded-lg"
                    style={{
                      backgroundColor: colors.surface,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium" style={{ color: colors.textSecondary }}>
                        Filter by action type
                      </span>
                      {selectedActionTypes.length > 0 && (
                        <button
                          onClick={clearFilters}
                          className="text-xs px-2 py-1 rounded hover:bg-opacity-20 transition-colors"
                          style={{
                            color: colors.primary,
                            backgroundColor: colors.highlight,
                          }}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {actionTypes.map((type) => {
                        const config = getActionConfig(type);
                        return (
                          <button
                            key={type}
                            onClick={() => toggleActionTypeFilter(type)}
                            className="px-2.5 py-1.5 text-xs rounded-lg transition-all duration-200 flex items-center space-x-1"
                            style={{
                              backgroundColor: selectedActionTypes.includes(type)
                                ? config.color
                                : colors.highlight,
                              color: selectedActionTypes.includes(type)
                                ? "white"
                                : colors.textSecondary,
                            }}
                          >
                            <config.icon className="w-3 h-3" />
                            <span>{config.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Timeline */}
          <div className="space-y-2">
            {isLoading ? (
              <div
                className="text-center py-12 rounded-xl"
                style={{ backgroundColor: colors.surface }}
              >
                <RefreshCw className="w-12 h-12 mx-auto mb-3 animate-spin" style={{ color: colors.primary }} />
                <p className="text-sm" style={{ color: colors.textSecondary }}>Loading activities...</p>
              </div>
            ) : currentLogs.length === 0 ? (
              <div
                className="text-center py-12 rounded-xl"
                style={{ backgroundColor: colors.surface }}
              >
                <History className="w-12 h-12 mx-auto mb-3" style={{ color: colors.textTertiary }} />
                <p className="text-sm" style={{ color: colors.textTertiary }}>No activities found</p>
                <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                  Try adjusting your filters
                </p>
              </div>
            ) : (
              currentLogs.map((log, index) => {
                const isExpanded = expandedId === log.id;
                const actionConfig = getActionConfig(log.actionType);
                const Icon = actionConfig.icon;
                const showPreviousNext = index < currentLogs.length - 1;

                return (
                  <div key={log.id} className="relative">
                    {/* Activity Card */}
                    <div
                      className="rounded-lg shadow-sm hover:shadow transition-shadow duration-200 cursor-pointer w-full"
                      style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                      }}
                      onClick={() => toggleExpand(log.id)}
                    >
                      <div className="p-4">
                        <div className="flex items-start space-x-3">
                          {/* Icon */}
                          <div
                            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${actionConfig.color}15` }}
                          >
                            <div style={{ color: actionConfig.color }}>
                              <Icon className="w-4 h-4" />
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className="text-sm" style={{ color: colors.textPrimary }}>
                                  {getActionMessage(log)}
                                </p>
                                <div className="flex items-center space-x-3 mt-1.5">
                                  <span
                                    className="text-xs flex items-center"
                                    style={{ color: colors.textTertiary }}
                                    title={formatDate(log.createdAt)}
                                  >
                                    <Clock className="w-3 h-3 mr-1" />
                                    {getTimeAgo(log.createdAt)}
                                  </span>
                                  <span
                                    className="text-xs px-1.5 py-0.5 rounded"
                                    style={{
                                      backgroundColor: colors.highlight,
                                      color: colors.textSecondary,
                                    }}
                                  >
                                 {log.taskId?.slice(0, 6) || "N/A"}

                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleExpand(log.id);
                                }}
                                className="p-1 rounded hover:bg-opacity-20 transition-colors"
                                style={{ backgroundColor: colors.highlight }}
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-4 h-4" style={{ color: colors.textSecondary }} />
                                ) : (
                                  <ChevronRight className="w-4 h-4" style={{ color: colors.textSecondary }} />
                                )}
                              </button>
                            </div>

                            {/* Quick Preview - Show status/priority changes */}
                            {!isExpanded && log.previousState?.status && log.newState?.status && 
                             log.previousState.status !== log.newState.status && (
                              <div className="mt-2 flex items-center space-x-2">
                                <span
                                  className="px-2 py-0.5 text-xs rounded"
                                  style={{
                                    backgroundColor: `${statusConfig[log.previousState.status]?.color}15`,
                                    color: statusConfig[log.previousState.status]?.color,
                                  }}
                                >
                                  {statusConfig[log.previousState.status]?.label}
                                </span>
                                <ArrowRight className="w-3 h-3" style={{ color: colors.textTertiary }} />
                                <span
                                  className="px-2 py-0.5 text-xs rounded"
                                  style={{
                                    backgroundColor: `${statusConfig[log.newState.status]?.color}15`,
                                    color: statusConfig[log.newState.status]?.color,
                                  }}
                                >
                                  {statusConfig[log.newState.status]?.label}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <div
                              className="px-4 pb-4 pt-2 border-t"
                              style={{ borderColor: colors.divider }}
                            >
                              <div className="ml-11 space-y-3">
                                {/* Reason (if any) */}
                                {log.metadata?.reason && (
                                  <div className="text-sm">
                                    <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                                      Reason:
                                    </span>
                                    <p className="mt-1 text-sm italic" style={{ color: colors.textSecondary }}>
                                      "{log.metadata.reason}"
                                    </p>
                                  </div>
                                )}

                                {/* Comment (if any) */}
                                {log.metadata?.comment && (
                                  <div className="text-sm">
                                    <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                                      Comment:
                                    </span>
                                    <p className="mt-1 text-sm" style={{ color: colors.textSecondary }}>
                                      "{log.metadata.comment}"
                                    </p>
                                  </div>
                                )}

                                {/* Status Change Details */}
                                {log.previousState?.status && log.newState?.status && 
                                 log.previousState.status !== log.newState.status && (
                                  <div>
                                    <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                                      Status Change:
                                    </span>
                                    <div className="flex items-center space-x-2 mt-1">
                                      <span
                                        className="px-2 py-1 text-xs rounded"
                                        style={{
                                          backgroundColor: `${statusConfig[log.previousState.status]?.color}15`,
                                          color: statusConfig[log.previousState.status]?.color,
                                        }}
                                      >
                                        {statusConfig[log.previousState.status]?.label}
                                      </span>
                                      <ArrowRight className="w-3 h-3" style={{ color: colors.textTertiary }} />
                                      <span
                                        className="px-2 py-1 text-xs rounded"
                                        style={{
                                          backgroundColor: `${statusConfig[log.newState.status]?.color}15`,
                                          color: statusConfig[log.newState.status]?.color,
                                        }}
                                      >
                                        {statusConfig[log.newState.status]?.label}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {/* Priority Change Details */}
                                {log.previousState?.priority && log.newState?.priority && 
                                 log.previousState.priority !== log.newState.priority && (
                                  <div>
                                    <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                                      Priority Change:
                                    </span>
                                    <div className="flex items-center space-x-2 mt-1">
                                      <span
                                        className="px-2 py-1 text-xs rounded"
                                        style={{
                                          backgroundColor: `${priorityConfig[log.previousState.priority]?.color}15`,
                                          color: priorityConfig[log.previousState.priority]?.color,
                                        }}
                                      >
                                        {log.previousState.priority}
                                      </span>
                                      <ArrowRight className="w-3 h-3" style={{ color: colors.textTertiary }} />
                                      <span
                                        className="px-2 py-1 text-xs rounded"
                                        style={{
                                          backgroundColor: `${priorityConfig[log.newState.priority]?.color}15`,
                                          color: priorityConfig[log.newState.priority]?.color,
                                        }}
                                      >
                                        {log.newState.priority}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {/* Deadline Change Details */}
                                {log.previousState?.deadline && log.newState?.deadline && 
                                 log.previousState.deadline !== log.newState.deadline && (
                                  <div>
                                    <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                                      Deadline Change:
                                    </span>
                                    <div className="flex items-center space-x-2 mt-1">
                                      <span className="text-sm" style={{ color: colors.textSecondary }}>
                                        {format(new Date(log.previousState.deadline), "MMM d, yyyy")}
                                      </span>
                                      <ArrowRight className="w-3 h-3" style={{ color: colors.textTertiary }} />
                                      <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                                        {format(new Date(log.newState.deadline), "MMM d, yyyy")}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {/* Task Details */}
                                <div className="pt-2">
                                  <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>
                                    Task Details:
                                  </span>
                                  <p className="mt-1 text-sm" style={{ color: colors.textSecondary }}>
                                    <span className="font-medium">ID:</span> {log.taskId}
                                  </p>
                                  {log.previousState?.description && (
                                    <p className="mt-1 text-sm" style={{ color: colors.textSecondary }}>
                                      <span className="font-medium">Description:</span> {log.previousState.description}
                                    </p>
                                  )}
                                  {log.newState?.blockReason && (
                                    <p className="mt-1 text-sm" style={{ color: colors.danger }}>
                                      <span className="font-medium">Block Reason:</span> {log.newState.blockReason}
                                    </p>
                                  )}
                                </div>

                                {/* Timestamp */}
                                <div className="pt-2 text-xs" style={{ color: colors.textTertiary }}>
                                  {formatDate(log.createdAt)}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Timeline Connector (optional) */}
                    {showPreviousNext && (
                      <div
                        className="absolute left-4 top-[3.25rem] bottom-0 w-px"
                        style={{
                          backgroundColor: colors.divider,
                          height: 'calc(100% - 1rem)',
                        }}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination */}
          {!isLoading && filteredLogs.length > 0 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm" style={{ color: colors.textSecondary }}>
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredLogs.length)} of {filteredLogs.length} activities
                </span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="ml-2 px-2 py-1 text-sm rounded border focus:outline-none focus:ring-1"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  }}
                >
                  <option value={5}>5 per page</option>
                  <option value={10}>10 per page</option>
                  <option value={20}>20 per page</option>
                  <option value={50}>50 per page</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: colors.highlight,
                    color: colors.primary,
                  }}
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: colors.highlight,
                    color: colors.primary,
                  }}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <span
                  className="px-3 py-1 text-sm rounded-lg"
                  style={{
                    backgroundColor: colors.primary,
                    color: "white",
                  }}
                >
                  {currentPage} / {totalPages}
                </span>
                
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: colors.highlight,
                    color: colors.primary,
                  }}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: colors.highlight,
                    color: colors.primary,
                  }}
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectLogs;