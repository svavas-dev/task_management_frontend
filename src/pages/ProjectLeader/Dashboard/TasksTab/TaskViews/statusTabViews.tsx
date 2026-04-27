import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  RefreshCw,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  X,
  Shield,
} from "lucide-react";
import {
  performTaskAction,
  getPendingBlockers,
  getActiveBlockers,
} from "@/services/tms.service";
import { Task, CSF, ProjectMember } from "../types";

// Blocked task interface
interface BlockedTask {
  id: string;
  title: string;
  description?: string;
  assignee: string;
  assigneeIds: string[];
  deadline: string;
  blockerStatus: 'BLOCKER_PENDING_APPROVAL' | 'BLOCKED';
  blockReason?: string;
  blockDetails?: string;
  blockerType?: 'DEPENDENCY_TASK' | 'REQUIREMENTS_MISSING' | 'EXTERNAL_DEPENDENCY' | 'OTHER';
  blockedByTaskId?: string;
  blockedByTaskTitle?: string;
  missingRequirementsList?: string[];
  externalDependencyName?: string;
  externalDependencyEta?: string;
  blockedAt?: string;
  priority?: "low" | "medium" | "high";
  startDate?: string;
}

interface Colors {
  deepGreen: string;
  warmBrown: string;
  lightBeige: string;
  cream: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  surface: string;
  border: string;
  divider: string;
  shadow: string;
  highlight: string;
  cardBg: string;
  primary: string;
  gradientPrimary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  background: string;
  shadowStrong: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  [key: string]: string;
}

interface StatusTabViewsProps {
  tasks: Task[];
  handleTaskClick?: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: "low" | "medium" | "high") => string;
  onEditTask?: (task: Task) => Promise<void>;
  onRestartTask?: (taskId: string) => Promise<void>;
  projectId: string;
  projectMembers: ProjectMember[];
  csfs: CSF[];
  colors?: Colors;
  onRefreshTasks?: () => Promise<void>;
}

const StatusTabViews: React.FC<StatusTabViewsProps> = ({
  projectId,
  onRefreshTasks,
}) => {
  const [activeTab, setActiveTab] = useState<string>("BLOCKED_TASKS");
  const [selectedTask, setSelectedTask] = useState<BlockedTask | null>(null);
  const [showRejectReasonModal, setShowRejectReasonModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [containerHeight, setContainerHeight] = useState<number | null>(null);
  const [blockedTasks, setBlockedTasks] = useState<BlockedTask[]>([]);
  const [isLoadingBlocked, setIsLoadingBlocked] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const baseColors = {
    deepGreen: "rgb(45, 83, 48)",
    warmBrown: "rgb(125, 110, 89)",
    lightBeige: "rgb(181, 170, 149)",
    cream: "rgb(230, 214, 203)",
    textPrimary: "rgb(45, 83, 48)",
    textSecondary: "rgb(125, 110, 89)",
    textTertiary: "rgb(90, 80, 70)",
    surface: "rgb(255, 255, 255)",
    border: "rgba(125, 110, 89, 0.15)",
    divider: "rgba(125, 110, 89, 0.08)",
    shadow: "rgba(0, 0, 0, 0.04)",
    highlight: "rgba(230, 214, 203, 0.4)",
  };

  const colors: Colors = {
    ...baseColors,
    cardBg: baseColors.surface,
    primary: baseColors.warmBrown,
    gradientPrimary: `linear-gradient(135deg, ${baseColors.warmBrown}, ${baseColors.lightBeige})`,
    primaryLight: baseColors.lightBeige,
    primaryDark: baseColors.warmBrown,
    secondary: baseColors.lightBeige,
    background: baseColors.cream,
    shadowStrong: "rgba(0, 0, 0, 0.12)",
    success: "rgb(135, 157, 115)",
    warning: "rgb(204, 160, 85)",
    danger: "rgb(200, 130, 120)",
    info: "rgb(138, 158, 188)",
  };

  const statusColors = {
    BLOCKED_TASKS: {
      bg: `rgba(139, 69, 19, 0.08)`,
      border: `rgba(139, 69, 19, 0.15)`,
      icon: "rgb(139, 69, 19)",
      text: "rgb(139, 69, 19)",
      buttonHover: "rgba(139, 69, 19, 0.12)",
      lightBg: `rgba(139, 69, 19, 0.04)`,
    },
    DENIED: {
      bg: `rgba(125, 110, 89, 0.08)`,
      border: `rgba(125, 110, 89, 0.15)`,
      icon: "rgb(125, 110, 89)",
      text: "rgb(125, 110, 89)",
      buttonHover: "rgba(125, 110, 89, 0.12)",
      lightBg: `rgba(125, 110, 89, 0.04)`,
    },
    MISSED: {
      bg: `rgba(100, 100, 100, 0.08)`,
      border: `rgba(100, 100, 100, 0.15)`,
      icon: "rgb(100, 100, 100)",
      text: "rgb(100, 100, 100)",
      buttonHover: "rgba(100, 100, 100, 0.12)",
      lightBg: `rgba(100, 100, 100, 0.04)`,
    },
    NEGOTIATION: {
      bg: `rgba(184, 115, 51, 0.08)`,
      border: `rgba(184, 115, 51, 0.15)`,
      icon: "rgb(184, 115, 51)",
      text: "rgb(184, 115, 51)",
      buttonHover: "rgba(184, 115, 51, 0.12)",
      lightBg: `rgba(184, 115, 51, 0.04)`,
    },
  };

  const statusTabs = [
    { status: "BLOCKED_TASKS", title: "Blocked Tasks", icon: <AlertTriangle size={16} /> },
    { status: "DENIED", title: "Denied Tasks", icon: <XCircle size={16} /> },
    { status: "MISSED", title: "Missed Deadlines", icon: <Clock size={16} /> },
    { status: "NEGOTIATION", title: "Negotiation", icon: <RefreshCw size={16} /> },
  ];

  // Transform API data to BlockedTask format
  const transformToBlockedTask = (task: any): BlockedTask => ({
    id: task.id || task._id,
    title: task.title || task.name || "Untitled",
    description: task.description || "",
    assignee: task.assigneeName || task.assignee || "Unassigned",
    assigneeIds: task.assigneeIds || [],
    deadline: task.deadline || task.dueDate || "",
    blockerStatus: task.status === "BLOCKER_PENDING_APPROVAL" ? "BLOCKER_PENDING_APPROVAL" : "BLOCKED",
    blockReason: task.blockReason || task.reason,
    blockDetails: task.blockDetails || task.details,
    blockerType: task.blockerType,
    blockedByTaskId: task.blockedByTaskId,
    blockedByTaskTitle: task.blockedByTaskTitle,
    missingRequirementsList: task.missingRequirementsList,
    externalDependencyName: task.externalDependencyName,
    externalDependencyEta: task.externalDependencyEta,
    blockedAt: task.blockedAt || task.createdAt,
    priority: task.priority?.toLowerCase() as "low" | "medium" | "high" || "medium",
    startDate: task.startDate,
  });

  // Fetch blocked tasks (pending + active)
  useEffect(() => {
    const fetchBlockedTasks = async () => {
      if (activeTab !== "BLOCKED_TASKS" || !projectId) return;
      setIsLoadingBlocked(true);
      try {
        const [pendingRes, activeRes] = await Promise.all([
          getPendingBlockers(projectId),
          getActiveBlockers(projectId),
        ]);
        
        console.log("Pending blockers response:", pendingRes.data);
        console.log("Active blockers response:", activeRes.data);
        
        const pendingTasks = pendingRes.data?.data || [];
        const activeTasks = activeRes.data?.data || [];
        
        const allBlockedTasks = [...pendingTasks, ...activeTasks].map(transformToBlockedTask);
        console.log("Transformed blocked tasks:", allBlockedTasks);
        setBlockedTasks(allBlockedTasks);
      } catch (error) {
        console.error("Failed to fetch blocked tasks:", error);
      } finally {
        setIsLoadingBlocked(false);
      }
    };
    fetchBlockedTasks();
  }, [activeTab, projectId]);

  const activeTabTasks = activeTab === "BLOCKED_TASKS" ? blockedTasks : [];
  const activeColor = statusColors[activeTab as keyof typeof statusColors] || statusColors.BLOCKED_TASKS;
  const totalPages = Math.ceil(activeTabTasks.length / itemsPerPage);
  const paginatedTasks = activeTabTasks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    if (tableRef.current) setContainerHeight(tableRef.current.offsetHeight);
  }, [paginatedTasks, activeTab]);

  const handlePageChange = (page: number) => setCurrentPage(page);
  
  const handleApproveBlocker = async (taskId: string) => {
    setIsUpdating(true);
    try {
      await performTaskAction(taskId, "APPROVE_BLOCKER", {});
      if (onRefreshTasks) await onRefreshTasks();
      // Refresh blocked tasks list
      const [pendingRes, activeRes] = await Promise.all([getPendingBlockers(projectId), getActiveBlockers(projectId)]);
      const pendingTasks = pendingRes.data?.data || [];
      const activeTasks = activeRes.data?.data || [];
      setBlockedTasks([...pendingTasks, ...activeTasks].map(transformToBlockedTask));
    } catch (error) { console.error("Failed to approve blocker:", error); }
    finally { setIsUpdating(false); }
  };

  const handleRejectBlocker = async (taskId: string) => {
    if (!rejectReason.trim()) { alert("Please provide a reason for rejection"); return; }
    setIsUpdating(true);
    try {
      await performTaskAction(taskId, "REJECT_BLOCKER", { reason: rejectReason });
      setShowRejectReasonModal(false);
      setRejectReason("");
      if (onRefreshTasks) await onRefreshTasks();
      const [pendingRes, activeRes] = await Promise.all([getPendingBlockers(projectId), getActiveBlockers(projectId)]);
      const pendingTasks = pendingRes.data?.data || [];
      const activeTasks = activeRes.data?.data || [];
      setBlockedTasks([...pendingTasks, ...activeTasks].map(transformToBlockedTask));
    } catch (error) { console.error("Failed to reject blocker:", error); }
    finally { setIsUpdating(false); }
  };

  const handleResolveBlocker = async (taskId: string) => {
    setIsUpdating(true);
    try {
      await performTaskAction(taskId, "RESOLVE_BLOCKER", {});
      if (onRefreshTasks) await onRefreshTasks();
      const [pendingRes, activeRes] = await Promise.all([getPendingBlockers(projectId), getActiveBlockers(projectId)]);
      const pendingTasks = pendingRes.data?.data || [];
      const activeTasks = activeRes.data?.data || [];
      setBlockedTasks([...pendingTasks, ...activeTasks].map(transformToBlockedTask));
    } catch (error) { console.error("Failed to resolve blocker:", error); }
    finally { setIsUpdating(false); }
  };

  const getBlockerTypeLabel = (task: BlockedTask): string => {
    switch (task.blockerType) {
      case 'DEPENDENCY_TASK': return 'Dependency Task';
      case 'REQUIREMENTS_MISSING': return 'Missing Requirements';
      case 'EXTERNAL_DEPENDENCY': return 'External Dependency';
      default: return 'Other';
    }
  };

  const getBlockerReason = (task: BlockedTask): string => {
    if (task.blockReason) return task.blockReason;
    if (task.blockerType === 'DEPENDENCY_TASK') return `Blocked by: ${task.blockedByTaskTitle || 'Another Task'}`;
    if (task.blockerType === 'REQUIREMENTS_MISSING') return `Missing: ${task.missingRequirementsList?.join(', ') || 'Requirements'}`;
    if (task.blockerType === 'EXTERNAL_DEPENDENCY') return `Waiting for: ${task.externalDependencyName}`;
    return 'Task is blocked';
  };

  const getStatusBadge = (task: BlockedTask) => {
    if (task.blockerStatus === 'BLOCKER_PENDING_APPROVAL') {
      return <span className="px-2 py-1 rounded-full text-xs" style={{ backgroundColor: `${colors.warning}20`, color: colors.warning }}>Pending Approval</span>;
    }
    if (task.blockerStatus === 'BLOCKED') {
      return <span className="px-2 py-1 rounded-full text-xs" style={{ backgroundColor: `${colors.danger}20`, color: colors.danger }}>Blocked</span>;
    }
    return <span className="px-2 py-1 rounded-full text-xs" style={{ backgroundColor: `${colors.info}20`, color: colors.info }}>{task.blockerStatus || 'Unknown'}</span>;
  };

  const getActionButtons = (task: BlockedTask) => {
    if (task.blockerStatus === 'BLOCKER_PENDING_APPROVAL') {
      return (
        <div className="flex gap-2">
          <button onClick={(e) => { e.stopPropagation(); handleApproveBlocker(task.id); }} className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: `${colors.success}15`, color: colors.success }}>
            <CheckCircle size={12} /> Approve
          </button>
          <button onClick={(e) => { e.stopPropagation(); setSelectedTask(task); setShowRejectReasonModal(true); }} className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: `${colors.danger}15`, color: colors.danger }}>
            <X size={12} /> Reject
          </button>
        </div>
      );
    }
    if (task.blockerStatus === 'BLOCKED') {
      if (task.blockerType === 'DEPENDENCY_TASK') {
        return <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: `${colors.info}15`, color: colors.info }}>Auto Resolves</span>;
      }
      if (task.blockerType === 'EXTERNAL_DEPENDENCY') {
        return <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: `${colors.warning}15`, color: colors.warning }}>Waiting ETA: {task.externalDependencyEta ? new Date(task.externalDependencyEta).toLocaleDateString() : 'Unknown'}</span>;
      }
      return (
        <button onClick={(e) => { e.stopPropagation(); handleResolveBlocker(task.id); }} className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>
          <CheckCircle size={12} /> Resolve
        </button>
      );
    }
    return null;
  };

  const getTabTaskCount = (tabStatus: string): number => {
    if (tabStatus === "BLOCKED_TASKS") return blockedTasks.length;
    return 0;
  };

  const renderTaskTable = () => (
    <div className="w-full overflow-x-auto" ref={tableRef}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
            <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
            <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
            {activeTab === "BLOCKED_TASKS" && (
              <>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Blocker Type</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Reason</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Status</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Since</th>
              </>
            )}
            <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {paginatedTasks.map((task) => (
            <motion.tr
              key={task.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ backgroundColor: activeColor.lightBg }}
              style={{ borderBottom: `1px solid ${colors.divider}` }}
            >
              <td className="py-3 px-4" style={{ color: colors.textPrimary }}>
                <div className="font-medium">{task.title}</div>
                <div className="text-xs mt-1" style={{ color: colors.textTertiary }}>ID: {task.id?.slice(0, 8) || 'N/A'}</div>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: `${colors.deepGreen}15`, color: colors.deepGreen }}>
                    {task.assignee ? task.assignee.split(" ").map((n) => n[0]).join("") : "?"}
                  </div>
                  <span style={{ color: colors.textPrimary }}>{task.assignee || "Unassigned"}</span>
                </div>
              </td>
              {activeTab === "BLOCKED_TASKS" && (
                <>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <Shield size={12} style={{ color: colors.danger }} />
                      <span style={{ color: colors.textPrimary }}>{getBlockerTypeLabel(task)}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="max-w-[200px]">
                      <p className="text-sm truncate" style={{ color: colors.textSecondary }}>{getBlockerReason(task)}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">{getStatusBadge(task)}</td>
                  <td className="py-3 px-4">
                    <span style={{ color: colors.textTertiary }}>{task.blockedAt ? new Date(task.blockedAt).toLocaleDateString() : 'N/A'}</span>
                  </td>
                </>
              )}
              <td className="py-3 px-4">
                {getActionButtons(task) || (
                  <button className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: activeColor.bg, color: activeColor.text }}>
                    View Details
                  </button>
                )}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: `1px solid ${colors.divider}` }}>
          <div className="text-xs" style={{ color: colors.textSecondary }}>
            Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, activeTabTasks.length)} of {activeTabTasks.length} tasks
          </div>
          <div className="flex gap-2">
            <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="p-1 rounded" style={{ color: colors.textSecondary }}>
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className="px-3 py-1 rounded text-sm"
                style={{
                  backgroundColor: currentPage === page ? activeColor.bg : "transparent",
                  color: currentPage === page ? activeColor.text : colors.textSecondary,
                  border: currentPage === page ? `1px solid ${activeColor.border}` : "none",
                }}
              >
                {page}
              </button>
            ))}
            <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="p-1 rounded" style={{ color: colors.textSecondary }}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-4 md:p-1">
      <div className="max-w-[2000px] mx-auto">
        <div 
          className="rounded-xl p-4 transition-all duration-300"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 4px 12px ${colors.shadowStrong}`,
            height: containerHeight ? `${containerHeight + 120}px` : "auto",
          }}
        >
          <div className="flex flex-wrap gap-2 mb-6">
            {statusTabs.map((tab) => {
              const tabCount = getTabTaskCount(tab.status);
              const isActive = activeTab === tab.status;
              const tabColor = statusColors[tab.status as keyof typeof statusColors];
              return (
                <button
                  key={tab.status}
                  onClick={() => { setActiveTab(tab.status); setCurrentPage(1); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all"
                  style={{
                    backgroundColor: isActive ? tabColor.bg : "transparent",
                    border: `1px solid ${isActive ? tabColor.border : colors.border}`,
                    color: isActive ? tabColor.text : colors.textSecondary,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <div style={{ color: tabColor.icon }}>{tab.icon}</div>
                    <span>{tab.title}</span>
                  </div>
                  <span
                    className="px-2 py-0.5 text-xs rounded-full font-medium"
                    style={{
                      backgroundColor: tabCount > 0 ? `${tabColor.icon}20` : `${colors.lightBeige}40`,
                      color: tabCount > 0 ? tabColor.text : colors.textTertiary,
                    }}
                  >
                    {tabCount}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="min-h-[200px]">
            {isLoadingBlocked && activeTab === "BLOCKED_TASKS" ? (
              <div className="h-48 flex flex-col items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: colors.primary }} />
                <p className="mt-3 text-sm" style={{ color: colors.textSecondary }}>Loading blocked tasks...</p>
              </div>
            ) : activeTabTasks.length === 0 ? (
              <div
                className="h-48 flex flex-col items-center justify-center text-center p-4 rounded-lg"
                style={{
                  backgroundColor: activeColor.lightBg,
                  border: `1px dashed ${activeColor.border}`,
                }}
              >
                <div className="mb-3 opacity-60" style={{ color: activeColor.icon }}>
                  {statusTabs.find(t => t.status === activeTab)?.icon && React.cloneElement(statusTabs.find(t => t.status === activeTab)!.icon, { size: 32 })}
                </div>
                <p className="font-medium" style={{ color: activeColor.text }}>
                  No tasks in {statusTabs.find(t => t.status === activeTab)?.title.toLowerCase()}
                </p>
                <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                  Tasks will appear here when they reach this status
                </p>
              </div>
            ) : (
              renderTaskTable()
            )}
          </div>
        </div>
      </div>

      {/* Reject Reason Modal */}
      {showRejectReasonModal && selectedTask && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
          <div className="rounded-lg p-6 w-full max-w-md" style={{ backgroundColor: colors.surface }}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>Reject Blocker</h3>
            <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>Please provide a reason for rejecting this blocker request.</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              rows={4}
              className="w-full p-2 rounded-lg mb-4"
              style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowRejectReasonModal(false); setRejectReason(""); setSelectedTask(null); }}
                className="px-4 py-2 rounded-lg text-sm"
                style={{ backgroundColor: colors.background, color: colors.textSecondary }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleRejectBlocker(selectedTask.id)}
                disabled={!rejectReason.trim() || isUpdating}
                className="px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                style={{ backgroundColor: colors.danger, color: "white" }}
              >
                {isUpdating ? "Rejecting..." : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatusTabViews;