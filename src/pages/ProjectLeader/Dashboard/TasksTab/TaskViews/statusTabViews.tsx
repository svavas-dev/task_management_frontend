import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  RefreshCw,
  XCircle,
  Edit2,
  Play,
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
import TaskEditModal from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/taskEditModal";
import NegotiationDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/negotiationDetailsModal";
import DeniedDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/deniedDetailsModal";
import { Task, CSF, ProjectMember } from "../types";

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

interface PendingBlocker {
  id: string;
  title: string;
  assignee: string;
  requestedOn: string;
  blockerType: string;
  reason: string;
  status: "PENDING";
}

interface ActiveBlocker {
  id: string;
  title: string;
  assignee: string;
  since: string;
  blockerType: "DEPENDENCY_TASK" | "REQUIREMENTS_MISSING" | "EXTERNAL_DEPENDENCY" | "OTHER";
  reason: string;
  blockedByTaskId?: string;
  blockedByTaskTitle?: string;
  externalDependencyName?: string;
  externalDependencyEta?: string;
  missingRequirements?: string[];
  status: "BLOCKED";
}

interface ExtendedTask extends Task {
  blockReason?: string;
  blockDetails?: string;
  blockerType?: 'DEPENDENCY_TASK' | 'REQUIREMENTS_MISSING' | 'EXTERNAL_DEPENDENCY' | 'OTHER';
  blockedByTaskId?: string;
  blockedByTaskTitle?: string;
  missingRequirements?: string[];
  externalDependencyName?: string;
  externalDependencyEta?: string;
  blockedAt?: string;
  negotiationCount?: number;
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
  tasks = [],
  getPriorityColor,
  onEditTask,
  onRestartTask,
  projectId,
  projectMembers = [],
  csfs = [],
  onRefreshTasks,
}) => {
  console.count("RENDER");

  // ========== UI State ==========
  const [activeTab, setActiveTab] = useState<string>("BLOCKED_TASKS");
  const [blockedSubTab, setBlockedSubTab] = useState<"requests" | "active">("requests");
  const [currentPage, setCurrentPage] = useState(1);
  
  // ========== Modal States ==========
  const [selectedTask, setSelectedTask] = useState<ExtendedTask | null>(null);
  const [showRejectReasonModal, setShowRejectReasonModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectTaskId, setRejectTaskId] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showNegotiationModal, setShowNegotiationModal] = useState(false);
  const [showDeniedModal, setShowDeniedModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // ========== Server State ==========
  const [pendingRequests, setPendingRequests] = useState<PendingBlocker[]>([]);
  const [activeBlocks, setActiveBlocks] = useState<ActiveBlocker[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const tableRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 10;

  // ========== Memoized Constants ==========
  const baseColors = useMemo(() => ({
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
  }), []);

  const colors = useMemo(() => ({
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
  }), [baseColors]);

  // Brighter, more distinct colors for each tab
  const statusColors = useMemo(() => ({
    BLOCKED_TASKS: {
      bg: `rgba(217, 119, 6, 0.08)`,      // Amber/Orange bg
      border: `rgba(217, 119, 6, 0.2)`,
      icon: "#D97706",                     // Amber - blocked/stuck
      text: "#D97706",
      buttonHover: "rgba(217, 119, 6, 0.12)",
      lightBg: `rgba(217, 119, 6, 0.04)`,
    },
    DENIED: {
      bg: `rgba(220, 38, 38, 0.08)`,      // Red bg
      border: `rgba(220, 38, 38, 0.2)`,
      icon: "#DC2626",                    // Bright red - denied/rejected
      text: "#DC2626",
      buttonHover: "rgba(220, 38, 38, 0.12)",
      lightBg: `rgba(220, 38, 38, 0.04)`,
    },
    MISSED: {
      bg: `rgba(234, 88, 12, 0.08)`,      // Orange bg
      border: `rgba(234, 88, 12, 0.2)`,
      icon: "#EA580C",                    // Orange - missed/warning
      text: "#EA580C",
      buttonHover: "rgba(234, 88, 12, 0.12)",
      lightBg: `rgba(234, 88, 12, 0.04)`,
    },
    NEGOTIATION: {
      bg: `rgba(59, 130, 246, 0.08)`,   
      border: `rgba(59, 130, 246, 0.2)`,
      icon: "#6B8F6E",                    
      text: "#6B8F6E",
      buttonHover: "rgba(59, 130, 246, 0.12)",
      lightBg: `rgba(59, 130, 246, 0.04)`,
    },
  }), []);

  const mainTabs = useMemo(() => [
    { status: "BLOCKED_TASKS", title: "Blocked Tasks", icon: <AlertTriangle size={16} />, color: "#D97706" },
    { status: "DENIED", title: "Denied Tasks", icon: <XCircle size={16} />, color: "#DC2626" },
    { status: "MISSED", title: "Missed Deadlines", icon: <Clock size={16} />, color: "#EA580C" },
    { status: "NEGOTIATION", title: "Negotiation", icon: <RefreshCw size={16} />, color: "#3B82F6" },
  ], []);

  // ========== Derived State ==========
  const currentData = useMemo(() => {
    return blockedSubTab === "requests" ? pendingRequests : activeBlocks;
  }, [blockedSubTab, pendingRequests, activeBlocks]);

  const totalPages = useMemo(() => {
    return Math.ceil(currentData.length / itemsPerPage);
  }, [currentData.length, itemsPerPage]);

  const paginatedData = useMemo(() => {
    return currentData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [currentData, currentPage, itemsPerPage]);

  const activeColor = useMemo(() => {
    return statusColors[activeTab as keyof typeof statusColors] || statusColors.BLOCKED_TASKS;
  }, [activeTab, statusColors]);

  const otherTasks = useMemo(() => {
    if (activeTab === "DENIED") {
      return tasks.filter((t) => t.status === "failed" || t.status === "rejected");
    }
    if (activeTab === "MISSED") {
      return tasks.filter((t) => t.status === "missed");
    }
    if (activeTab === "NEGOTIATION") {
      return tasks.filter((t) => t.status === "negotiation");
    }
    return [];
  }, [tasks, activeTab]);

  const otherPaginatedTasks = useMemo(() => {
    return otherTasks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [otherTasks, currentPage, itemsPerPage]);

  const otherColor = useMemo(() => {
    return statusColors[activeTab as keyof typeof statusColors];
  }, [activeTab, statusColors]);

  const otherTotalPages = useMemo(() => {
    return Math.ceil(otherTasks.length / itemsPerPage);
  }, [otherTasks.length, itemsPerPage]);

  // ========== Server State Management ==========
  const fetchBlockerData = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    try {
      const [pendingRes, activeRes] = await Promise.all([
        getPendingBlockers(projectId),
        getActiveBlockers(projectId),
      ]);
      
      const pendingData = pendingRes.data?.data || [];
      const activeData = activeRes.data?.data || [];
      
      const pending: PendingBlocker[] = pendingData.map((task: any) => ({
        id: task.id,
        title: task.title,
        assignee: task.assignee || (task.assigneeIds?.length ? "Team Member" : "Unassigned"),
        requestedOn: task.requestedAt ? new Date(task.requestedAt).toLocaleDateString() : "N/A",
        blockerType: task.blockerType === "DEPENDENCY_TASK" ? "Dependency Task" 
          : task.blockerType === "REQUIREMENTS_MISSING" ? "Requirements Missing"
          : task.blockerType === "EXTERNAL_DEPENDENCY" ? "External Dependency" 
          : "Other",
        reason: task.blockReason || "No reason provided",
        status: "PENDING",
      }));
      
      const active: ActiveBlocker[] = activeData.map((task: any) => ({
        id: task.id,
        title: task.title,
        assignee: task.assignee || (task.assigneeIds?.length ? "Team Member" : "Unassigned"),
        since: task.blockedSince ? new Date(task.blockedSince).toLocaleDateString() : "N/A",
        blockerType: task.blockerType,
        reason: task.blockReason || "No reason provided",
        blockedByTaskId: task.blockedByTaskId,
        blockedByTaskTitle: task.blockedByTaskTitle,
        externalDependencyName: task.externalDependencyName,
        externalDependencyEta: task.externalDependencyEta,
        missingRequirements: task.missingRequirements || [],
        status: "BLOCKED",
      }));
      
      setPendingRequests(pending);
      setActiveBlocks(active);
    } catch (error) {
      console.error("Failed to fetch blocker data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (activeTab === "BLOCKED_TASKS") {
      fetchBlockerData();
    }
  }, [activeTab, fetchBlockerData]);

  // ========== Event Handlers ==========
  const handlePageChange = (page: number) => setCurrentPage(page);
  
  const handleApproveBlocker = async (taskId: string) => {
    setIsUpdating(true);
    try {
      await performTaskAction(taskId, "APPROVE_BLOCKER", {});
      await fetchBlockerData();
      if (onRefreshTasks) await onRefreshTasks();
    } catch (error) { 
      console.error("Failed to approve blocker:", error);
      alert("Failed to approve blocker. Please try again.");
    } finally { 
      setIsUpdating(false); 
    }
  };

  const handleRejectBlocker = async (taskId: string) => {
    if (!rejectReason.trim()) { 
      alert("Please provide a reason for rejection"); 
      return; 
    }
    setIsUpdating(true);
    try {
      await performTaskAction(taskId, "REJECT_BLOCKER", { reason: rejectReason });
      setShowRejectReasonModal(false);
      setRejectReason("");
      setRejectTaskId("");
      await fetchBlockerData();
      if (onRefreshTasks) await onRefreshTasks();
    } catch (error) { 
      console.error("Failed to reject blocker:", error);
      alert("Failed to reject blocker. Please try again.");
    } finally { 
      setIsUpdating(false); 
    }
  };

  const handleResolveBlocker = async (taskId: string) => {
    setIsUpdating(true);
    try {
      await performTaskAction(taskId, "RESOLVE_BLOCKER", {});
      await fetchBlockerData();
      if (onRefreshTasks) await onRefreshTasks();
    } catch (error) { 
      console.error("Failed to resolve blocker:", error);
      alert("Failed to resolve blocker. Please try again.");
    } finally { 
      setIsUpdating(false); 
    }
  };

  const handleTaskClick = (task: ExtendedTask) => {
    if (activeTab === "NEGOTIATION") { 
      setSelectedTask(task); 
      setShowNegotiationModal(true); 
    } else if (activeTab === "DENIED") { 
      setSelectedTask(task); 
      setShowDeniedModal(true); 
    } else if (activeTab === "MISSED") { 
      setSelectedTask(task); 
      setShowEditModal(true); 
    }
  };
  
  const handleEditTaskClick = (task: ExtendedTask) => { 
    setSelectedTask(task); 
    setShowEditModal(true); 
  };
  
  const handleUpdateTask = async (updatedTask: Task) => {
    if (onEditTask) {
      setIsUpdating(true);
      try {
        await onEditTask(updatedTask);
        setShowEditModal(false);
        setSelectedTask(null);
        if (onRefreshTasks) await onRefreshTasks();
      } catch (error) { 
        console.error("Failed to update task:", error); 
      } finally { 
        setIsUpdating(false); 
      }
    }
  };

  const getResolutionDisplay = useCallback((task: ActiveBlocker) => {
    switch (task.blockerType) {
      case "DEPENDENCY_TASK":
        return (
          <div className="flex flex-col gap-1">
            <span className="text-xs px-2 py-1 rounded-full inline-block w-fit" style={{ backgroundColor: `${colors.info}15`, color: colors.info }}>
              Waiting for Task Completion
            </span>
            {task.blockedByTaskId && (
              <span className="text-xs" style={{ color: colors.textSecondary }}>
                Blocked by: Task #{task.blockedByTaskId.slice(0, 8)}
              </span>
            )}
          </div>
        );
      case "REQUIREMENTS_MISSING":
        return (
          <div className="flex flex-col gap-1">
            <button 
              onClick={(e) => { e.stopPropagation(); handleResolveBlocker(task.id); }} 
              disabled={isUpdating}
              className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors hover:opacity-80 w-fit"
              style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
            >
              <CheckCircle size={12} /> Resolve Blocker
            </button>
            {task.missingRequirements && task.missingRequirements.length > 0 && (
              <div className="mt-1">
                <span className="text-xs font-medium" style={{ color: colors.textSecondary }}>Missing Requirements:</span>
                <ul className="text-xs mt-1 space-y-0.5 list-disc list-inside" style={{ color: colors.textTertiary }}>
                  {task.missingRequirements.slice(0, 3).map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                  {task.missingRequirements.length > 3 && (
                    <li>+{task.missingRequirements.length - 3} more</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        );
      case "EXTERNAL_DEPENDENCY":
        return (
          <div className="flex flex-col gap-1">
            <span className="text-xs px-2 py-1 rounded-full inline-block w-fit" style={{ backgroundColor: `${colors.warning}15`, color: colors.warning }}>
              Waiting for External Dependency
            </span>
            {task.externalDependencyName && (
              <span className="text-xs" style={{ color: colors.textSecondary }}>
                Dependency: {task.externalDependencyName}
                {task.externalDependencyEta && ` (ETA: ${new Date(task.externalDependencyEta).toLocaleDateString()})`}
              </span>
            )}
          </div>
        );
      case "OTHER":
        return (
          <button 
            onClick={(e) => { e.stopPropagation(); handleResolveBlocker(task.id); }} 
            disabled={isUpdating}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors hover:opacity-80 w-fit"
            style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
          >
            <CheckCircle size={12} /> Resolve Blocker
          </button>
        );
      default:
        return null;
    }
  }, [colors, handleResolveBlocker, isUpdating]);

  const getTabTaskCount = useCallback((tabStatus: string): number => {
    if (tabStatus === "BLOCKED_TASKS") return pendingRequests.length + activeBlocks.length;
    if (tabStatus === "DENIED") return tasks.filter((t) => t.status === "failed" || t.status === "rejected").length;
    if (tabStatus === "MISSED") return tasks.filter((t) => t.status === "missed").length;
    if (tabStatus === "NEGOTIATION") return tasks.filter((t) => t.status === "negotiation").length;
    return 0;
  }, [tasks, pendingRequests.length, activeBlocks.length]);

  const taskToExtendedTask = useCallback((task: Task): ExtendedTask => {
    return {
      ...task,
      blockReason: (task as any).blockReason,
      blockDetails: (task as any).blockDetails,
      blockerType: (task as any).blockerType,
      blockedByTaskId: (task as any).blockedByTaskId,
      blockedByTaskTitle: (task as any).blockedByTaskTitle,
      missingRequirements: (task as any).missingRequirements,
      externalDependencyName: (task as any).externalDependencyName,
      externalDependencyEta: (task as any).externalDependencyEta,
      blockedAt: (task as any).blockedAt,
      negotiationCount: (task as any).negotiationCount,
    };
  }, []);

  // ========== Render Functions ==========
  const renderBlockedTasksContent = () => {
    if (isLoading) {
      return (
        <div className="h-48 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: activeColor.icon }} />
          <p className="mt-3 text-sm" style={{ color: colors.textSecondary }}>Loading...</p>
        </div>
      );
    }

    return (
      <>
        <div className="flex gap-2 mb-4 border-b" style={{ borderBottomColor: colors.divider }}>
          <button
            onClick={() => { setBlockedSubTab("requests"); setCurrentPage(1); }}
            className={`px-4 py-2 text-sm font-medium transition-all relative ${blockedSubTab === "requests" ? "" : "opacity-60 hover:opacity-100"}`}
            style={{ color: blockedSubTab === "requests" ? activeColor.icon : colors.textSecondary }}
          >
            Requests ({pendingRequests.length})
            {blockedSubTab === "requests" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: activeColor.icon }} />
            )}
          </button>
          <button
            onClick={() => { setBlockedSubTab("active"); setCurrentPage(1); }}
            className={`px-4 py-2 text-sm font-medium transition-all relative ${blockedSubTab === "active" ? "" : "opacity-60 hover:opacity-100"}`}
            style={{ color: blockedSubTab === "active" ? activeColor.icon : colors.textSecondary }}
          >
            Active Blocks ({activeBlocks.length})
            {blockedSubTab === "active" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: activeColor.icon }} />
            )}
          </button>
        </div>

        {blockedSubTab === "requests" && (
          <div className="w-full overflow-x-auto" ref={tableRef}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Requested On</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Blocker Type</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Reason / Details</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center" style={{ color: colors.textSecondary }}>No pending approval requests</td>
                  </tr>
                ) : (
                  (paginatedData as PendingBlocker[]).map((task) => (
                    <tr 
                      key={task.id} 
                      style={{ 
                        borderBottom: `1px solid ${colors.divider}`,
                        borderLeft: `3px solid ${activeColor.icon}`,
                      }} 
                      className="hover:bg-black/5 transition-colors"
                    >
                      <td className="py-3 px-4" style={{ color: colors.textPrimary }}>
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs mt-1" style={{ color: colors.textTertiary }}>ID: {task.id.slice(0, 8)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: `${colors.deepGreen}15`, color: colors.deepGreen }}>
                            {task.assignee ? task.assignee.split(" ").map((n: string) => n[0]).join("") : "?"}
                          </div>
                          <span style={{ color: colors.textPrimary }}>{task.assignee}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4" style={{ color: colors.textSecondary }}>{task.requestedOn}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <Shield size={12} style={{ color: activeColor.icon }} />
                          <span style={{ color: colors.textPrimary }}>{task.blockerType}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="max-w-[250px]">
                          <p className="text-sm" style={{ color: colors.textSecondary }}>{task.reason}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleApproveBlocker(task.id)} 
                            disabled={isUpdating} 
                            className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors hover:opacity-80"
                            style={{ backgroundColor: `${colors.success}15`, color: colors.success }}
                          >
                            <CheckCircle size={12} /> Approve
                          </button>
                          <button 
                            onClick={() => { setRejectTaskId(task.id); setShowRejectReasonModal(true); }} 
                            disabled={isUpdating} 
                            className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors hover:opacity-80"
                            style={{ backgroundColor: `${colors.danger}15`, color: colors.danger }}
                          >
                            <X size={12} /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {blockedSubTab === "active" && (
          <div className="w-full overflow-x-auto" ref={tableRef}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Since</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Blocker Type</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Reason / Details</th>
                  <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Resolution</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center" style={{ color: colors.textSecondary }}>No active blocks</td>
                  </tr>
                ) : (
                  (paginatedData as ActiveBlocker[]).map((task) => (
                    <tr 
                      key={task.id} 
                      style={{ 
                        borderBottom: `1px solid ${colors.divider}`,
                        borderLeft: `3px solid ${activeColor.icon}`,
                      }} 
                      className="hover:bg-black/5 transition-colors"
                    >
                      <td className="py-3 px-4" style={{ color: colors.textPrimary }}>
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs mt-1" style={{ color: colors.textTertiary }}>ID: {task.id.slice(0, 8)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: `${colors.deepGreen}15`, color: colors.deepGreen }}>
                            {task.assignee ? task.assignee.split(" ").map((n: string) => n[0]).join("") : "?"}
                          </div>
                          <span style={{ color: colors.textPrimary }}>{task.assignee}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4" style={{ color: colors.textSecondary }}>{task.since}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <Shield size={12} style={{ color: activeColor.icon }} />
                          <span style={{ color: colors.textPrimary }}>
                            {task.blockerType === "DEPENDENCY_TASK" ? "Dependency Task" 
                              : task.blockerType === "REQUIREMENTS_MISSING" ? "Requirements Missing"
                              : task.blockerType === "EXTERNAL_DEPENDENCY" ? "External Dependency" 
                              : "Other"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="max-w-[250px]">
                          <p className="text-sm" style={{ color: colors.textSecondary }}>{task.reason}</p>
                          {task.blockerType === "DEPENDENCY_TASK" && task.blockedByTaskId && (
                            <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                              Blocked by Task: {task.blockedByTaskId.slice(0, 8)}...
                            </p>
                          )}
                          {task.blockerType === "REQUIREMENTS_MISSING" && task.missingRequirements && task.missingRequirements.length > 0 && (
                            <div className="mt-2">
                              <p className="text-xs font-medium" style={{ color: colors.textTertiary }}>Missing Requirements:</p>
                              <ul className="text-xs mt-1 space-y-0.5 list-disc list-inside" style={{ color: colors.textTertiary }}>
                                {task.missingRequirements.map((req, idx) => (
                                  <li key={idx}>{req}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {task.blockerType === "EXTERNAL_DEPENDENCY" && task.externalDependencyName && (
                            <div className="mt-1">
                              <p className="text-xs" style={{ color: colors.textTertiary }}>
                                External: {task.externalDependencyName}
                                {task.externalDependencyEta && ` | ETA: ${new Date(task.externalDependencyEta).toLocaleDateString()}`}
                              </p>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">{getResolutionDisplay(task)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: `1px solid ${colors.divider}` }}>
            <div className="text-xs" style={{ color: colors.textSecondary }}>
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, currentData.length)} of {currentData.length} items
            </div>
            <div className="flex gap-2">
              <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="p-1 rounded transition-colors disabled:opacity-50" style={{ color: colors.textSecondary }}>
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className="px-3 py-1 rounded text-sm transition-colors"
                  style={{
                    backgroundColor: currentPage === page ? activeColor.bg : "transparent",
                    color: currentPage === page ? activeColor.text : colors.textSecondary,
                    border: currentPage === page ? `1px solid ${activeColor.border}` : "none",
                  }}
                >
                  {page}
                </button>
              ))}
              <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="p-1 rounded transition-colors disabled:opacity-50" style={{ color: colors.textSecondary }}>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </>
    );
  };

  const renderOtherTabContent = () => {
    if (otherTasks.length === 0) {
      return (
        <div className="h-48 flex flex-col items-center justify-center text-center p-4 rounded-lg" style={{ backgroundColor: otherColor?.lightBg, border: `1px dashed ${otherColor?.border}` }}>
          <div className="mb-3 opacity-60" style={{ color: otherColor?.icon }}>
            {mainTabs.find(t => t.status === activeTab)?.icon && React.cloneElement(mainTabs.find(t => t.status === activeTab)!.icon, { size: 32 })}
          </div>
          <p className="font-medium" style={{ color: otherColor?.text }}>No tasks in {mainTabs.find(t => t.status === activeTab)?.title.toLowerCase()}</p>
          <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>Tasks will appear here when they reach this status</p>
        </div>
      );
    }
    
    return (
      <>
        <div className="w-full overflow-x-auto" ref={tableRef}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Due Date</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Priority</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {otherPaginatedTasks.map((task) => (
                <tr 
                  key={task.id} 
                  style={{ 
                    borderBottom: `1px solid ${colors.divider}`,
                    borderLeft: `3px solid ${otherColor?.icon}`,
                  }} 
                  className="hover:bg-black/5 transition-colors cursor-pointer"
                  onClick={() => handleTaskClick(taskToExtendedTask(task))}
                >
                  <td className="py-3 px-4" style={{ color: colors.textPrimary }}>
                    <div className="font-medium">{task.title}</div>
                    <div className="text-xs mt-1" style={{ color: colors.textTertiary }}>ID: {task.id?.slice(0, 8) || "N/A"}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs" style={{ backgroundColor: `${colors.deepGreen}15`, color: colors.deepGreen }}>
                        {task.assignee ? task.assignee.split(" ").map((n: string) => n[0]).join("") : "?"}
                      </div>
                      <span style={{ color: colors.textPrimary }}>{task.assignee || "Unassigned"}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4" style={{ color: colors.textSecondary }}>{task.deadline ? new Date(task.deadline).toLocaleDateString() : "N/A"}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 text-xs rounded" style={{ backgroundColor: getPriorityColor(task.priority), color: "white" }}>
                      {task.priority?.toUpperCase() || "MEDIUM"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {activeTab === "NEGOTIATION" && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleEditTaskClick(taskToExtendedTask(task)); }} 
                        className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors hover:opacity-80"
                        style={{ backgroundColor: otherColor?.bg, color: otherColor?.text }}
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                    )}
                    {activeTab === "MISSED" && onRestartTask && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onRestartTask(task.id); }} 
                        className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors hover:opacity-80"
                        style={{ backgroundColor: otherColor?.bg, color: otherColor?.text }}
                      >
                        <Play size={12} /> Restart
                      </button>
                    )}
                    {activeTab === "DENIED" && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleTaskClick(taskToExtendedTask(task)); }} 
                        className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors hover:opacity-80"
                        style={{ backgroundColor: otherColor?.bg, color: otherColor?.text }}
                      >
                        View Details
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {otherTotalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: `1px solid ${colors.divider}` }}>
            <div className="text-xs" style={{ color: colors.textSecondary }}>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, otherTasks.length)} of {otherTasks.length} items</div>
            <div className="flex gap-2">
              <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-1 rounded"><ChevronLeft size={18} /></button>
              <button onClick={() => setCurrentPage(Math.min(otherTotalPages, currentPage + 1))} disabled={currentPage === otherTotalPages} className="p-1 rounded"><ChevronRight size={18} /></button>
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="p-4 md:p-1">
      <div className="max-w-[2000px] mx-auto">
        <div 
          className="rounded-xl p-4 transition-all duration-300"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 4px 12px ${colors.shadowStrong}`,
          }}
        >
          <div className="flex flex-wrap gap-2 mb-6">
            {mainTabs.map((tab) => {
              const tabCount = getTabTaskCount(tab.status);
              const isActive = activeTab === tab.status;
              const tabColor = statusColors[tab.status as keyof typeof statusColors];
              return (
                <button
                  key={tab.status}
                  onClick={() => { setActiveTab(tab.status); setCurrentPage(1); setBlockedSubTab("requests"); }}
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
                      color: tabCount > 0 ? tabColor.text : colors.textTertiary 
                    }}
                  >
                    {tabCount}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="min-h-[200px]">
            {activeTab === "BLOCKED_TASKS" ? renderBlockedTasksContent() : renderOtherTabContent()}
          </div>
        </div>
      </div>

      {showNegotiationModal && selectedTask && (
        <NegotiationDetailsModal
          task={selectedTask}
          onClose={() => { setShowNegotiationModal(false); setSelectedTask(null); }}
          onEdit={() => { setShowNegotiationModal(false); setShowEditModal(true); }}
          colors={colors}
          negotiation={{ id: "", actionType: "", performedBy: "", metadata: undefined, createdAt: "" }}
        />
      )}

      {showDeniedModal && selectedTask && (
        <DeniedDetailsModal
          task={selectedTask}
          onClose={() => { setShowDeniedModal(false); setSelectedTask(null); }}
          onEdit={() => { setShowDeniedModal(false); setShowEditModal(true); }}
          colors={colors}
        />
      )}

      {showEditModal && selectedTask && (
        <TaskEditModal
          projectId={projectId}
          task={selectedTask}
          projectMembers={projectMembers}
          csfs={csfs}
          onClose={() => { setShowEditModal(false); setSelectedTask(null); }}
          onUpdate={handleUpdateTask}
          isUpdating={isUpdating}
          colors={colors}
        />
      )}

      {showRejectReasonModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
          <div className="rounded-lg p-6 w-full max-w-md" style={{ backgroundColor: colors.surface }}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>Reject Blocker Request</h3>
            <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>Please provide a reason for rejecting this blocker request.</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              rows={4}
              className="w-full p-2 rounded-lg mb-4 focus:outline-none"
              style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => { setShowRejectReasonModal(false); setRejectReason(""); setRejectTaskId(""); }} className="px-4 py-2 rounded-lg text-sm" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>Cancel</button>
              <button onClick={() => rejectReason.trim() && handleRejectBlocker(rejectTaskId)} disabled={!rejectReason.trim() || isUpdating} className="px-4 py-2 rounded-lg text-sm disabled:opacity-50" style={{ backgroundColor: colors.danger, color: "white" }}>{isUpdating ? "Rejecting..." : "Reject"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatusTabViews;