// @/pages/Logs/projectLogs.tsx
import React, { useState, useEffect, useMemo } from "react";
import {
  History,
  Clock,
  ChevronDown,
  RefreshCw,
  Search,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, formatDistanceToNow } from "date-fns";
import { toast } from "react-hot-toast";
import { useParams } from "react-router-dom";
import { ProjectLogsSkeleton } from "@/components/skeleton";

// Import TMS Services
import { getProjectActivity } from "@/services/tms.service";

// ==================== Type Definitions ====================

interface TaskState {
  id: string;
  title: string;
  status: string;
  priority: string;
  deadline: string;
  description?: string;
  assigneeIds?: string[];
  blockReason?: string | null;
  rejectionReason?: string | null;
  completedAt?: string | null;
}

interface Metadata {
  reason?: string;
  comment?: string;
  [key: string]: unknown;
}

interface TaskLog {
  id: string;
  taskId: string;
  projectId: string;
  actionType: string;
  performedBy: string;
  previousState: TaskState | null;
  newState: TaskState | null;
  metadata: Metadata;
  ipAddress?: string;
  userAgent?: string;
  message?: string;
  createdAt: string;
}

interface ApiResponse<T> {
  data: {
    success: boolean;
    data: T;
    message?: string;
  };
}

// ==================== Color Palette & State Mapping ====================

const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  background: "#FAF7F5",
  surface: "#FFFFFF",
  border: "rgba(153, 51, 0, 0.12)",
  divider: "rgba(153, 51, 0, 0.06)",
  textPrimary: "#2B1A12",
  textSecondary: "#5E4B42",
  textTertiary: "#9C857B",
  
  // State colors from Kanban
  statusAssigned: "#E3C565",
  accepted: "#FA9D5A",
  statusInProgress: "#8FA4B3",
  info: "#3B82F6", // submitted
  statusUnderReview: "#D99B82",
  statusCompleted: "#10B981",
  danger: "#EF4444",
  warning: "#BDB76B",
} as const;

// Normalize action types to match Kanban state colors
const getActionColor = (actionType: string): string => {
  const norm = actionType.toUpperCase().replace(/\s+/g, "_");
  switch (norm) {
    case "TASK_CREATED":
      return colors.statusAssigned;
    case "START_WORK":
    case "ACCEPT_TASK":
      return colors.accepted;
    case "TASK_EDITED":
    case "TASK_UPDATED":
      return colors.statusInProgress;
    case "TASK_COMPLETED":
    case "TASK_APPROVED":
    case "APPROVE_WORK":
      return colors.statusCompleted;
    case "TASK_REJECTED":
    case "REJECT_TASK":
      return colors.danger;
    case "TASK_BLOCKED":
    case "RAISE_BLOCKER":
    case "BLOCKER_REQUESTED":
      return colors.danger;
    case "TASK_UNBLOCKED":
    case "RESOLVE_BLOCKER":
    case "BLOCKER_RESOLVED":
      return colors.statusCompleted;
    case "NEGOTIATION_REQUESTED":
    case "NEGOTIATE":
      return colors.warning;
    case "WORK_SUBMITTED":
    case "SUBMIT_WORK":
      return colors.statusUnderReview;
    default:
      return colors.textTertiary;
  }
};

const getActionLabel = (actionType: string): string => {
  return actionType
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());
};

// ==================== Main Component ====================

const ProjectLogs: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const parseSafe = (val: any) => {
    if (!val) return null;
    if (typeof val === "object") return val;
    if (typeof val === "string") {
      try {
        return JSON.parse(val);
      } catch (e) {
        return null;
      }
    }
    return null;
  };

  const fetchLogs = async () => {
    if (!projectId) return;
    setIsLoading(true);
    try {
      const response = (await getProjectActivity(projectId)) as ApiResponse<TaskLog[]>;
      const logsData = response.data?.data;

      if (Array.isArray(logsData)) {
        const processedLogs = logsData.map((log: any) => {
          const prevState = parseSafe(log.previousState || log.previous_state || log.PreviousState);
          const nextState = parseSafe(log.newState || log.new_state || log.NewState);
          const metadataParsed = parseSafe(log.metadata || log.Metadata) || {};

          // Extract taskId with fallbacks to avoid blank IDs
          const resolvedTaskId = log.taskId || log.task_id || log.TaskId || 
            prevState?.id || nextState?.id || 
            metadataParsed?.taskId || metadataParsed?.task_id || "";

          return {
            id: log.id,
            taskId: resolvedTaskId,
            projectId: log.projectId || log.project_id || log.ProjectId || "",
            actionType: log.actionType || log.action_type || log.ActionType || "",
            performedBy: log.performedBy || log.performed_by || log.PerformedBy || "Unknown",
            previousState: prevState,
            newState: nextState,
            metadata: metadataParsed,
            ipAddress: log.ipAddress || log.ip_address || log.IpAddress || "",
            userAgent: log.userAgent || log.user_agent || log.UserAgent || "",
            message: log.message || log.Message || "",
            createdAt: log.createdAt || log.created_at || log.CreatedAt || "",
          };
        });
        setLogs(processedLogs);
      } else {
        setLogs([]);
      }
    } catch (error) {
      console.error("❌ Error fetching logs:", error);
      toast.error("Failed to load activity logs", { id: "failed-to-load-logs" });
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [projectId]);

  // Filter logs based on search term
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const label = getActionLabel(log.actionType);
      const taskTitle = log.previousState?.title || log.newState?.title || "Task";
      return (
        searchTerm === "" ||
        log.taskId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        taskTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.message && log.message.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (log.metadata?.reason && log.metadata.reason.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (log.metadata?.comment && log.metadata.comment.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (log.performedBy && log.performedBy.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    });
  }, [logs, searchTerm]);

  const handleRefresh = async () => {
    await fetchLogs();
    toast.success("Activity logs refreshed");
  };

  const getTimeAgo = (dateString?: string): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return formatDistanceToNow(date, { addSuffix: true });
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return format(date, "dd-MM-yyyy 'at' HH:mm");
  };

  const getActionMessage = (log: TaskLog): React.ReactNode => {
    if (log.message) {
      return <span className="font-semibold text-gray-800">{log.message}</span>;
    }

    const label = getActionLabel(log.actionType);
    const taskTitle = log.previousState?.title || log.newState?.title || "Task";
    return (
      <span>
        {log.performedBy} {label.toLowerCase()} on <span className="font-bold text-[#993300]">"{taskTitle}"</span>
      </span>
    );
  };

  return (
    <div className="px-3 pt-0 pb-4 relative space-y-5">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
            Project Activity Logs
          </h1>
          <p className="text-xs" style={{ color: colors.textTertiary }}>
            Detailed audit trail and task changes across your project
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg shadow-sm border transition-all active:scale-95 disabled:opacity-50"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            color: colors.primary,
          }}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search activity by task title, member name, or comment details..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-2.5 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#993300]/25 transition-all shadow-sm"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            color: colors.textPrimary,
          }}
        />
      </div>

      {/* Timeline Feed */}
      <div className="space-y-3">
        {isLoading ? (
          <ProjectLogsSkeleton />
        ) : filteredLogs.length === 0 ? (
          <div
            className="text-center py-16 rounded-xl border"
            style={{ backgroundColor: colors.surface, borderColor: colors.border }}
          >
            <History className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p className="text-xs font-bold text-gray-400">No logs found matching your query</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredLogs.map((log: TaskLog) => {
              const isExpanded = expandedId === log.id;
              const actionColor = getActionColor(log.actionType);
              const label = getActionLabel(log.actionType);
              const hasCollapsibleDetails = 
                (log.previousState?.status && log.newState?.status && log.previousState.status !== log.newState.status) ||
                (log.previousState?.priority && log.newState?.priority && log.previousState.priority !== log.newState.priority) ||
                (log.previousState?.deadline && log.newState?.deadline && log.previousState.deadline !== log.newState.deadline) ||
                log.metadata?.reason || log.metadata?.comment || log.newState?.blockReason || log.newState?.rejectionReason;

              return (
                <div
                  key={log.id}
                  className="rounded-xl border shadow-sm transition-all duration-200 cursor-pointer overflow-hidden"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                  onClick={() => hasCollapsibleDetails && setExpandedId(isExpanded ? null : log.id)}
                >
                  <div
                    className="p-4 flex flex-col gap-2 border-l-4"
                    style={{ borderLeftColor: actionColor }}
                  >
                    {/* Timestamp and User Context Header at the very top */}
                    <div className="flex justify-between items-center text-[10px] text-gray-400 border-b pb-1.5" style={{ borderColor: colors.divider }}>
                      <div className="flex items-center gap-1">
                        <Clock size={11} />
                        <span className="font-semibold">{formatDate(log.createdAt)}</span>
                        {log.createdAt && (
                          <span className="opacity-75">({getTimeAgo(log.createdAt)})</span>
                        )}
                      </div>
                      <div className="font-bold uppercase tracking-wider text-gray-500">
                        By: {log.performedBy}
                      </div>
                    </div>

                    {/* Action Title / Description */}
                    <div className="flex items-center justify-between gap-4 pt-0.5">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded"
                            style={{
                              backgroundColor: `${actionColor}15`,
                              color: actionColor,
                            }}
                          >
                            {label}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            Task ID: {log.taskId || "N/A"}
                          </span>
                        </div>
                        
                        <div className="text-xs font-semibold text-gray-800 leading-relaxed">
                          {getActionMessage(log)}
                        </div>
                      </div>

                      {hasCollapsibleDetails && (
                        <ChevronDown
                          size={16}
                          className={`transform transition-transform duration-200 text-gray-400 flex-shrink-0 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </div>
                  </div>

                  {/* Expanded Audit Card Details */}
                  <AnimatePresence>
                    {isExpanded && hasCollapsibleDetails && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t"
                        style={{ borderColor: colors.divider }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="p-4 bg-gray-50/40 space-y-3 text-xs">
                          {/* Reason / Comment details */}
                          {(log.metadata?.reason || log.metadata?.comment) && (
                            <div className="p-3 bg-white border rounded-lg space-y-1">
                              <span className="text-[9px] font-extrabold text-gray-400 uppercase tracking-wider block">
                                {log.metadata?.reason ? "Reason" : "Comment"}
                              </span>
                              <p className="text-gray-700 italic">
                                "{log.metadata?.reason || log.metadata?.comment}"
                              </p>
                            </div>
                          )}

                          {/* Block reason details */}
                          {(log.newState?.blockReason) && (
                            <div className="p-3 bg-white border rounded-lg space-y-1">
                              <span className="text-[9px] font-extrabold text-red-400 uppercase tracking-wider block">
                                Blocker Reason
                              </span>
                              <p className="text-red-700 italic font-medium">
                                "{log.newState.blockReason}"
                              </p>
                            </div>
                          )}

                          {/* Rejection details */}
                          {(log.newState?.rejectionReason) && (
                            <div className="p-3 bg-white border rounded-lg space-y-1">
                              <span className="text-[9px] font-extrabold text-red-400 uppercase tracking-wider block">
                                Rejection Reason
                              </span>
                              <p className="text-red-700 italic font-medium">
                                "{log.newState.rejectionReason}"
                              </p>
                            </div>
                          )}

                          {/* Dynamic status transition */}
                          {log.previousState?.status && log.newState?.status &&
                            log.previousState.status !== log.newState.status && (
                              <div className="space-y-1 bg-white p-3 border rounded-lg">
                                <span className="text-[9px] font-extrabold text-gray-400 uppercase block">
                                  Status Transition
                                </span>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[10px] font-bold text-gray-500 uppercase">
                                    {log.previousState.status}
                                  </span>
                                  <ArrowRight size={11} className="text-gray-400" />
                                  <span className="text-[10px] font-bold text-emerald-600 uppercase">
                                    {log.newState.status}
                                  </span>
                                </div>
                              </div>
                            )}

                          {/* Priority Transitions */}
                          {log.previousState?.priority && log.newState?.priority &&
                            log.previousState.priority !== log.newState.priority && (
                              <div className="space-y-1 bg-white p-3 border rounded-lg">
                                <span className="text-[9px] font-extrabold text-gray-400 uppercase block">
                                  Priority Adjusted
                                </span>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[10px] font-bold text-gray-500 uppercase">
                                    {log.previousState.priority}
                                  </span>
                                  <ArrowRight size={11} className="text-gray-400" />
                                  <span className="text-[10px] font-bold text-red-600 uppercase">
                                    {log.newState.priority}
                                  </span>
                                </div>
                              </div>
                            )}

                          {/* Deadline Transitions */}
                          {log.previousState?.deadline && log.newState?.deadline &&
                            log.previousState.deadline !== log.newState.deadline && (
                              <div className="space-y-1 bg-white p-3 border rounded-lg">
                                <span className="text-[9px] font-extrabold text-gray-400 uppercase block">
                                  Deadline Adjusted
                                </span>
                                <div className="flex items-center gap-2 mt-1 font-bold text-gray-700">
                                  <span>{format(new Date(log.previousState.deadline), "dd-MM-yyyy")}</span>
                                  <ArrowRight size={11} className="text-gray-400" />
                                  <span className="text-[#993300]">{format(new Date(log.newState.deadline), "dd-MM-yyyy")}</span>
                                </div>
                              </div>
                            )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectLogs;