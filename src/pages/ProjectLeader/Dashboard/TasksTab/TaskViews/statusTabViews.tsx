import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import ReactDOM from "react-dom";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import {
  XCircle,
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
import BlockerDetailsModal from "../blockerDetailsModal";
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
  blockedByTaskId?: string;
  blockedByTaskTitle?: string;
  externalDependencyName?: string;
  externalDependencyEta?: string;
  missingRequirements?: string[];
  rawBlockerType?: string;
  priority?: string;
  deadline?: string;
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
  priority?: string;
  deadline?: string;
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
  handleTaskClick: handleTaskClickFromProps,
  getPriorityColor,
  onEditTask,
  onRestartTask,
  projectId,
  projectMembers = [],
  csfs = [],
  onRefreshTasks,
}) => {
  // ========== UI State ==========
  const [activeTab, setActiveTab] = useState<string>("BLOCKED_TASKS");
  const [blockedSubTab, setBlockedSubTab] = useState<"requests" | "active">("requests");
  const [currentPage, setCurrentPage] = useState(1);
  
  // ========== Modal States ==========
  const [selectedTask, setSelectedTask] = useState<ExtendedTask | null>(null);
  const [showRejectReasonModal, setShowRejectReasonModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectTaskId, setRejectTaskId] = useState<string>("");
  const [showResolveBlockerModal, setShowResolveBlockerModal] = useState(false);
  const [resolveComments, setResolveComments] = useState("");
  const [resolveTask, setResolveTask] = useState<any | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showNegotiationModal, setShowNegotiationModal] = useState(false);
  const [showDeniedModal, setShowDeniedModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBlockerDetailsModal, setShowBlockerDetailsModal] = useState(false);
  const [selectedBlocker, setSelectedBlocker] = useState<any | null>(null);
  const rejectModalContentRef = useRef<HTMLDivElement>(null);
  const resolveModalContentRef = useRef<HTMLDivElement>(null);
  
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
    textPrimary: "#1F2937",
    textSecondary: "#4B5563",
    textTertiary: "#9CA3AF",
    surface: "rgb(255, 255, 255)",
    border: "#E5E7EB",
    divider: "#F3F4F6",
    shadow: "rgba(0, 0, 0, 0.02)",
    highlight: "rgba(153, 51, 0, 0.05)",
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
    COMPLETED: {
      bg: `rgba(16, 185, 129, 0.08)`,      // Green bg
      border: `rgba(16, 185, 129, 0.2)`,
      icon: "#10B981",                     // Bright Green
      text: "#10B981",
      buttonHover: "rgba(16, 185, 129, 0.12)",
      lightBg: `rgba(16, 185, 129, 0.04)`,
    },
  }), []);

  const mainTabs = useMemo(() => [
    { status: "BLOCKED_TASKS", title: "Blocked Tasks", icon: <AlertTriangle size={16} />, color: "#D97706" },
    { status: "DENIED", title: "Denied Tasks", icon: <XCircle size={16} />, color: "#DC2626" },
    { status: "MISSED", title: "Missed Deadlines", icon: <Clock size={16} />, color: "#EA580C" },
    { status: "COMPLETED", title: "Completed Tasks", icon: <CheckCircle size={16} />, color: "#10B981" },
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
    if (activeTab === "COMPLETED") {
      return tasks.filter((t) => t.status === "completed");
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
        reason: task.blockDetails || task.blockReason || "No reason provided",
        status: "PENDING",
        blockedByTaskId: task.blockedByTaskId,
        blockedByTaskTitle: task.blockedByTaskTitle,
        externalDependencyName: task.externalDependencyName,
        externalDependencyEta: task.externalDependencyEta,
        missingRequirements: task.missingRequirements || [],
        rawBlockerType: task.blockerType || "OTHER",
        priority: task.priority,
        deadline: task.deadline,
      }));
      
      const active: ActiveBlocker[] = activeData.map((task: any) => ({
        id: task.id,
        title: task.title,
        assignee: task.assignee || (task.assigneeIds?.length ? "Team Member" : "Unassigned"),
        since: task.blockedSince ? new Date(task.blockedSince).toLocaleDateString() : "N/A",
        blockerType: task.blockerType,
        reason: task.blockDetails || task.blockReason || "No reason provided",
        blockedByTaskId: task.blockedByTaskId,
        blockedByTaskTitle: task.blockedByTaskTitle,
        externalDependencyName: task.externalDependencyName,
        externalDependencyEta: task.externalDependencyEta,
        missingRequirements: task.missingRequirements || [],
        status: "BLOCKED",
        priority: task.priority,
        deadline: task.deadline,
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

  // Handle click outside reject modal
  const handleRejectClickOutside = useCallback((event: MouseEvent) => {
    if (rejectModalContentRef.current && !rejectModalContentRef.current.contains(event.target as Node)) {
      if (!isUpdating) {
        setShowRejectReasonModal(false);
        setRejectReason("");
        setRejectTaskId("");
      }
    }
  }, [isUpdating]);

  // Handle escape key press for reject modal
  const handleRejectEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (!isUpdating) {
        setShowRejectReasonModal(false);
        setRejectReason("");
        setRejectTaskId("");
      }
    }
  }, [isUpdating]);

  useEffect(() => {
    if (showRejectReasonModal) {
      document.addEventListener('mousedown', handleRejectClickOutside);
      document.addEventListener('keydown', handleRejectEscapeKey);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.removeEventListener('mousedown', handleRejectClickOutside);
      document.removeEventListener('keydown', handleRejectEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [showRejectReasonModal, handleRejectClickOutside, handleRejectEscapeKey]);

  // Handle click outside resolve modal
  const handleResolveClickOutside = useCallback((event: MouseEvent) => {
    if (resolveModalContentRef.current && !resolveModalContentRef.current.contains(event.target as Node)) {
      if (!isUpdating) {
        setShowResolveBlockerModal(false);
        setResolveComments("");
        setResolveTask(null);
      }
    }
  }, [isUpdating]);

  // Handle escape key press for resolve modal
  const handleResolveEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (!isUpdating) {
        setShowResolveBlockerModal(false);
        setResolveComments("");
        setResolveTask(null);
      }
    }
  }, [isUpdating]);

  useEffect(() => {
    if (showResolveBlockerModal) {
      document.addEventListener('mousedown', handleResolveClickOutside);
      document.addEventListener('keydown', handleResolveEscapeKey);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.removeEventListener('mousedown', handleResolveClickOutside);
      document.removeEventListener('keydown', handleResolveEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [showResolveBlockerModal, handleResolveClickOutside, handleResolveEscapeKey]);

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
      toast.error("Failed to approve blocker. Please try again.");
    } finally { 
      setIsUpdating(false); 
    }
  };

  const handleRejectBlocker = async (taskId: string) => {
    if (!rejectReason.trim()) { 
      toast.error("Please provide a reason for rejection"); 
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
      toast.error("Failed to reject blocker. Please try again.");
    } finally { 
      setIsUpdating(false); 
    }
  };

  const handleResolveBlocker = async (taskId: string) => {
    if (!resolveComments.trim()) {
      toast.error("Please provide resolution comments");
      return;
    }
    setIsUpdating(true);
    try {
      await performTaskAction(taskId, "RESOLVE_BLOCKER", { 
        comments: resolveComments,
        resolution: resolveComments,
        details: resolveComments,
        resolutionNotes: resolveComments
      });
      setShowResolveBlockerModal(false);
      setResolveComments("");
      setResolveTask(null);
      await fetchBlockerData();
      if (onRefreshTasks) await onRefreshTasks();
    } catch (error) { 
      console.error("Failed to resolve blocker:", error);
      toast.error("Failed to resolve blocker. Please try again.");
    } finally { 
      setIsUpdating(false); 
    }
  };

  const handleTaskClick = (task: ExtendedTask) => {
    if (activeTab === "COMPLETED") { 
      if (handleTaskClickFromProps) {
        handleTaskClickFromProps(task.id);
      }
    } else if (activeTab === "DENIED") { 
      setSelectedTask(task); 
      setShowDeniedModal(true); 
    } else if (activeTab === "MISSED") { 
      setSelectedTask(task); 
      setShowEditModal(true); 
    }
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
    const bType = (task.blockerType || "").toUpperCase().replace(/\s+/g, "_");
    switch (bType) {
      case "DEPENDENCY_TASK":
        return (
          <div className="flex flex-col gap-1 items-center justify-center">
            <span className="text-xs px-2.5 py-1 rounded-full font-semibold border flex items-center gap-1.5" style={{ backgroundColor: `${colors.info}15`, color: colors.info, borderColor: `${colors.info}30` }}>
              <Clock size={12} className="animate-pulse" /> Auto-resolves
            </span>
            <span className="text-[10px]" style={{ color: colors.textTertiary }}>When blocking task finishes</span>
          </div>
        );
      case "REQUIREMENTS_MISSING":
        return (
          <div className="flex items-center justify-center">
            <button 
              onClick={(e) => { e.stopPropagation(); setResolveTask(task); setShowResolveBlockerModal(true); }} 
              disabled={isUpdating}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-md transition-all duration-200 hover:scale-105 active:scale-95 text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50"
              style={{ border: "none" }}
            >
              <CheckCircle size={13} /> Resolve Blocker
            </button>
          </div>
        );
      case "EXTERNAL_DEPENDENCY":
      case "OTHER":
        return (
          <div className="flex items-center justify-center gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); setResolveTask(task); setShowResolveBlockerModal(true); }} 
              disabled={isUpdating}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all duration-200 hover:scale-105 active:scale-95 text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50"
              style={{ border: "none" }}
            >
              <CheckCircle size={12} /> Mark as Resolved
            </button>
            <button 
              disabled={true}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all duration-200 opacity-50 cursor-not-allowed text-gray-400 bg-gray-100 border border-gray-200"
            >
              End Task
            </button>
          </div>
        );
      default:
        return null;
    }
  }, [colors, isUpdating, setShowResolveBlockerModal, setResolveTask]);

  const getTabTaskCount = useCallback((tabStatus: string): number => {
    if (tabStatus === "BLOCKED_TASKS") return pendingRequests.length + activeBlocks.length;
    if (tabStatus === "DENIED") return tasks.filter((t) => t.status === "failed" || t.status === "rejected").length;
    if (tabStatus === "MISSED") return tasks.filter((t) => t.status === "missed").length;
    if (tabStatus === "COMPLETED") return tasks.filter((t) => t.status === "completed").length;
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
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Requested On</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Blocker Type</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Reason / Details</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Actions</th>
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
                      className="hover:bg-black/5 transition-colors cursor-pointer"
                      onClick={() => { setSelectedBlocker(task); setShowBlockerDetailsModal(true); }}
                    >
                      <td className="py-3 px-4 text-left" style={{ color: colors.textPrimary }}>
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs mt-1" style={{ color: colors.textTertiary }}>ID: {task.id.slice(0, 8)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 justify-start text-left">
                          <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs" style={{ backgroundColor: `${colors.deepGreen}15`, color: colors.deepGreen }}>
                            {task.assignee ? task.assignee.split(" ").map((n: string) => n[0]).join("") : "?"}
                          </div>
                          <span style={{ color: colors.textPrimary }}>{task.assignee}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center" style={{ color: colors.textSecondary }}>{task.requestedOn}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 justify-start text-left">
                          <Shield size={12} style={{ color: activeColor.icon }} />
                          <span style={{ color: colors.textPrimary }}>{task.blockerType}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="p-3.5 rounded-xl border max-w-[320px] text-left transition-all duration-200 hover:shadow-sm" style={{ backgroundColor: "#FAF9F6", borderColor: "#E8E5DF", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.01)" }}>
                          <p className="text-xs leading-relaxed italic font-medium" style={{ color: colors.textSecondary }}>"{task.reason}"</p>
                          
                          {/* Dependency Task Details */}
                          {(task.rawBlockerType === "DEPENDENCY_TASK" || task.blockerType === "Dependency Task") && task.blockedByTaskTitle && (
                            <div className="mt-3 pt-2.5 border-t border-dashed border-gray-200 flex flex-col gap-1">
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Blocking task:
                              </span>
                              <span className="text-xs font-semibold text-gray-700 line-clamp-2 bg-blue-50/50 p-1.5 rounded border border-blue-100/50">
                                {task.blockedByTaskTitle}
                              </span>
                            </div>
                          )}

                          {/* Missing Requirements Details */}
                          {(task.rawBlockerType === "REQUIREMENTS_MISSING" || task.blockerType === "Requirements Missing") && task.missingRequirements && task.missingRequirements.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-dashed border-gray-200 flex flex-col gap-1.5">
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Missing Requirements:
                              </span>
                              <ul className="text-xs space-y-1 bg-amber-50/30 p-2 rounded border border-amber-100/50">
                                {task.missingRequirements.map((req, idx) => (
                                  <li key={idx} className="flex items-start gap-1 text-[11px] text-gray-600">
                                    <span className="text-amber-500 mt-0.5">•</span>
                                    <span>{req}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* External Dependency Details */}
                          {(task.rawBlockerType === "EXTERNAL_DEPENDENCY" || task.blockerType === "External Dependency") && task.externalDependencyName && (
                            <div className="mt-3 pt-2.5 border-t border-dashed border-gray-200 flex flex-col gap-1.5">
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> External Vendor:
                              </span>
                              <div className="text-xs flex flex-col gap-1 bg-purple-50/40 p-2 rounded border border-purple-100/50">
                                <span className="font-semibold text-gray-700">{task.externalDependencyName}</span>
                                {task.externalDependencyEta && (
                                  <span className="text-[10px] text-purple-700 bg-purple-50 w-fit px-1.5 py-0.5 rounded font-medium">
                                    ETA: {new Date(task.externalDependencyEta).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-2 justify-center">
                          <button 
                            onClick={() => { setSelectedBlocker(task); setShowBlockerDetailsModal(true); }} 
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all duration-200 hover:scale-105 active:scale-95"
                            style={{ 
                              backgroundColor: "rgba(107, 114, 128, 0.08)", 
                              color: "#4B5563",
                              border: "1px solid rgba(107, 114, 128, 0.2)" 
                            }}
                          >
                            View
                          </button>
                          <button 
                            onClick={() => handleApproveBlocker(task.id)} 
                            disabled={isUpdating} 
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50"
                            style={{ border: "none" }}
                          >
                            <CheckCircle size={12} /> Approve
                          </button>
                          <button 
                            onClick={() => { setRejectTaskId(task.id); setShowRejectReasonModal(true); }} 
                            disabled={isUpdating} 
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 text-white bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 disabled:opacity-50"
                            style={{ border: "none" }}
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
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Since</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Blocker Type</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Reason / Details</th>
                  <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Resolution</th>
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
                      className="hover:bg-black/5 transition-colors cursor-pointer"
                      onClick={() => { setSelectedBlocker(task); setShowBlockerDetailsModal(true); }}
                    >
                      <td className="py-3 px-4 text-left" style={{ color: colors.textPrimary }}>
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs mt-1" style={{ color: colors.textTertiary }}>ID: {task.id.slice(0, 8)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 justify-start text-left">
                          <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-sm" style={{ backgroundColor: `${colors.deepGreen}15`, color: colors.deepGreen }}>
                            {task.assignee ? task.assignee.split(" ").map((n: string) => n[0]).join("") : "?"}
                          </div>
                          <span className="text-xs font-semibold" style={{ color: colors.textPrimary }}>{task.assignee}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center" style={{ color: colors.textSecondary }}>
                        <span className="px-2.5 py-1 rounded bg-gray-50 border border-gray-200 font-medium text-xs">
                          {task.since}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-start text-left">
                          {task.blockerType === "DEPENDENCY_TASK" && (
                            <span className="text-xs px-2.5 py-1 rounded-full font-semibold border" style={{ backgroundColor: "rgba(59, 130, 246, 0.08)", color: "#2563EB", borderColor: "rgba(59, 130, 246, 0.2)" }}>
                              Dependency Task
                            </span>
                          )}
                          {task.blockerType === "REQUIREMENTS_MISSING" && (
                            <span className="text-xs px-2.5 py-1 rounded-full font-semibold border" style={{ backgroundColor: "rgba(245, 158, 11, 0.08)", color: "#D97706", borderColor: "rgba(245, 158, 11, 0.2)" }}>
                              Requirements Missing
                            </span>
                          )}
                          {task.blockerType === "EXTERNAL_DEPENDENCY" && (
                            <span className="text-xs px-2.5 py-1 rounded-full font-semibold border" style={{ backgroundColor: "rgba(139, 92, 246, 0.08)", color: "#7C3AED", borderColor: "rgba(139, 92, 246, 0.2)" }}>
                              External Dependency
                            </span>
                          )}
                          {task.blockerType === "OTHER" && (
                            <span className="text-xs px-2.5 py-1 rounded-full font-semibold border" style={{ backgroundColor: "rgba(107, 114, 128, 0.08)", color: "#4B5563", borderColor: "rgba(107, 114, 128, 0.2)" }}>
                              Other
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="p-3.5 rounded-xl border max-w-[320px] text-left transition-all duration-200 hover:shadow-sm" style={{ backgroundColor: "#FAF9F6", borderColor: "#E8E5DF", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.01)" }}>
                          <p className="text-xs leading-relaxed italic font-medium" style={{ color: colors.textSecondary }}>"{task.reason}"</p>
                          
                          {/* Dependency Task Details */}
                          {task.blockerType === "DEPENDENCY_TASK" && task.blockedByTaskTitle && (
                            <div className="mt-3 pt-2.5 border-t border-dashed border-gray-200 flex flex-col gap-1">
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Blocking task:
                              </span>
                              <span className="text-xs font-semibold text-gray-700 line-clamp-2 bg-blue-50/50 p-1.5 rounded border border-blue-100/50">
                                {task.blockedByTaskTitle}
                              </span>
                            </div>
                          )}

                          {/* Missing Requirements Details */}
                          {task.blockerType === "REQUIREMENTS_MISSING" && task.missingRequirements && task.missingRequirements.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-dashed border-gray-200 flex flex-col gap-1.5">
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Missing Requirements:
                              </span>
                              <ul className="text-xs space-y-1 bg-amber-50/30 p-2 rounded border border-amber-100/50">
                                {task.missingRequirements.map((req, idx) => (
                                  <li key={idx} className="flex items-start gap-1 text-[11px] text-gray-600">
                                    <span className="text-amber-500 mt-0.5">•</span>
                                    <span>{req}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* External Dependency Details */}
                          {task.blockerType === "EXTERNAL_DEPENDENCY" && task.externalDependencyName && (
                            <div className="mt-3 pt-2.5 border-t border-dashed border-gray-200 flex flex-col gap-1.5">
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> External Vendor:
                              </span>
                              <div className="text-xs flex flex-col gap-1 bg-purple-50/40 p-2 rounded border border-purple-100/50">
                                <span className="font-semibold text-gray-700">{task.externalDependencyName}</span>
                                {task.externalDependencyEta && (
                                  <span className="text-[10px] text-purple-700 bg-purple-50 w-fit px-1.5 py-0.5 rounded font-medium">
                                    ETA: {new Date(task.externalDependencyEta).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>{getResolutionDisplay(task)}</td>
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
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Due Date</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Priority</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Action</th>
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
                  <td className="py-3 px-4 text-left" style={{ color: colors.textPrimary }}>
                    <div className="font-medium">{task.title}</div>
                    <div className="text-xs mt-1" style={{ color: colors.textTertiary }}>ID: {task.id?.slice(0, 8) || "N/A"}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 justify-start text-left">
                      <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs" style={{ backgroundColor: `${colors.deepGreen}15`, color: colors.deepGreen }}>
                        {task.assignee ? task.assignee.split(" ").map((n: string) => n[0]).join("") : "?"}
                      </div>
                      <span style={{ color: colors.textPrimary }}>{task.assignee || "Unassigned"}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center" style={{ color: colors.textSecondary }}>{task.deadline ? new Date(task.deadline).toLocaleDateString() : "N/A"}</td>
                  <td className="py-3 px-4 text-left">
                    <span className="px-2 py-1 text-xs rounded" style={{ backgroundColor: getPriorityColor(task.priority), color: "white" }}>
                      {task.priority?.toUpperCase() || "MEDIUM"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center mx-auto">
                      {activeTab === "COMPLETED" && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleTaskClick(taskToExtendedTask(task)); }} 
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all duration-200 hover:scale-105 active:scale-95"
                          style={{ 
                            backgroundColor: "rgba(107, 114, 128, 0.08)", 
                            color: "#4B5563",
                            border: "1px solid rgba(107, 114, 128, 0.2)" 
                          }}
                        >
                          View Details
                        </button>
                      )}
                      {activeTab === "MISSED" && onRestartTask && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); onRestartTask(task.id); }} 
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-all duration-200 hover:scale-105 active:scale-95 text-white"
                          style={{ background: "linear-gradient(135deg, #3B82F6, #2563EB)", border: "none" }}
                        >
                          <Play size={12} /> Restart
                        </button>
                      )}
                      {activeTab === "DENIED" && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleTaskClick(taskToExtendedTask(task)); }} 
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all duration-200 hover:scale-105 active:scale-95"
                          style={{ 
                            backgroundColor: "rgba(107, 114, 128, 0.08)", 
                            color: "#4B5563",
                            border: "1px solid rgba(107, 114, 128, 0.2)" 
                          }}
                        >
                          View Details
                        </button>
                      )}
                    </div>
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
          projectId={projectId}
          projectMembers={projectMembers}
        />
      )}

      {showDeniedModal && selectedTask && (
        <DeniedDetailsModal
          task={selectedTask}
          onClose={() => { setShowDeniedModal(false); setSelectedTask(null); }}
          onEdit={() => { setShowDeniedModal(false); setShowEditModal(true); }}
          colors={colors}
          projectMembers={projectMembers}
          projectId={projectId}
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

      {showBlockerDetailsModal && selectedBlocker && (
        <BlockerDetailsModal
          task={selectedBlocker}
          onClose={() => { setShowBlockerDetailsModal(false); setSelectedBlocker(null); }}
          onApprove={selectedBlocker.status === "PENDING" ? () => handleApproveBlocker(selectedBlocker.id) : undefined}
          onReject={selectedBlocker.status === "PENDING" ? () => {
            setRejectTaskId(selectedBlocker.id);
            setShowRejectReasonModal(true);
            setShowBlockerDetailsModal(false);
          } : undefined}
          onResolve={selectedBlocker.status !== "PENDING" ? async () => {
            setResolveTask(selectedBlocker);
            setShowResolveBlockerModal(true);
            setShowBlockerDetailsModal(false);
          } : undefined}
          isUpdating={isUpdating}
          colors={colors}
        />
      )}

      {showRejectReasonModal && ReactDOM.createPortal(
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998]"
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(4px)'
            }}
          />
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-0 flex items-center justify-center z-[9999] p-4 pointer-events-none"
          >
            <div 
              ref={rejectModalContentRef}
              className="rounded-xl shadow-2xl w-full max-w-md flex flex-col pointer-events-auto overflow-hidden"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 24px 48px rgba(0, 0, 0, 0.12)`
              }}
            >
              <div 
                className="px-6 py-4 border-b flex items-center justify-between"
                style={{ 
                  borderColor: colors.divider,
                  backgroundColor: colors.cardBg || colors.surface
                }}
              >
                <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>Reject Blocker Request</h3>
                <button
                  onClick={() => { setShowRejectReasonModal(false); setRejectReason(""); setRejectTaskId(""); }}
                  className="p-1.5 rounded-lg transition-colors hover:bg-black/5"
                  style={{ color: colors.textSecondary }}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6">
                <p className="text-sm mb-4 leading-relaxed" style={{ color: colors.textSecondary }}>Please provide a reason for rejecting this blocker request.</p>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Enter rejection reason..."
                  rows={4}
                  className="w-full p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 transition-all duration-200 text-sm leading-relaxed"
                  style={{ 
                    backgroundColor: colors.background || '#F9FAFB', 
                    border: `1px solid ${colors.border}`, 
                    color: colors.textPrimary,
                    boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)'
                  }}
                />
                
                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => { setShowRejectReasonModal(false); setRejectReason(""); setRejectTaskId(""); }} 
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200" 
                    style={{ backgroundColor: colors.highlight || '#F3EFE9', color: colors.textSecondary }}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => rejectReason.trim() && handleRejectBlocker(rejectTaskId)} 
                    disabled={!rejectReason.trim() || isUpdating} 
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50" 
                    style={{ backgroundColor: colors.danger, color: "white" }}
                  >
                    {isUpdating ? "Rejecting..." : "Reject"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      , document.body)}

      {showResolveBlockerModal && ReactDOM.createPortal(
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998]"
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(4px)'
            }}
          />
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-0 flex items-center justify-center z-[9999] p-4 pointer-events-none"
          >
            <div 
              ref={resolveModalContentRef}
              className="rounded-xl shadow-2xl w-full max-w-md flex flex-col pointer-events-auto overflow-hidden"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 24px 48px rgba(0, 0, 0, 0.12)`
              }}
            >
              <div 
                className="px-6 py-4 border-b flex items-center justify-between"
                style={{ 
                  borderColor: colors.divider,
                  backgroundColor: colors.cardBg || colors.surface
                }}
              >
                <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                  {resolveTask && (resolveTask.blockerType === "REQUIREMENTS_MISSING" || resolveTask.blockerType === "Requirements Missing") ? "Resolve Blocker" : "Mark Blocker as Resolved"}
                </h3>
                <button
                  onClick={() => { setShowResolveBlockerModal(false); setResolveComments(""); setResolveTask(null); }}
                  className="p-1.5 rounded-lg transition-colors hover:bg-black/5"
                  style={{ color: colors.textSecondary }}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6">
                {resolveTask && (resolveTask.blockerType === "REQUIREMENTS_MISSING" || resolveTask.blockerType === "Requirements Missing") && resolveTask.missingRequirements && resolveTask.missingRequirements.length > 0 && (
                  <div className="mb-4 bg-amber-50/50 p-4 rounded-xl border border-amber-100/60 flex flex-col gap-2">
                    <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider block">Missing Requirements to Address:</span>
                    <ul className="text-xs space-y-1.5 bg-white p-2 rounded border border-amber-100/30 max-h-[160px] overflow-y-auto">
                      {resolveTask.missingRequirements.map((req: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-1.5 text-gray-700">
                          <span className="text-amber-500 mt-0.5">•</span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="text-sm mb-4 leading-relaxed" style={{ color: colors.textSecondary }}>Please provide comments describing how this blocker was resolved.</p>
                <textarea
                  value={resolveComments}
                  onChange={(e) => setResolveComments(e.target.value)}
                  placeholder="Enter resolution notes..."
                  rows={4}
                  className="w-full p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 transition-all duration-200 text-sm leading-relaxed"
                  style={{ 
                    backgroundColor: colors.background || '#F9FAFB', 
                    border: `1px solid ${colors.border}`, 
                    color: colors.textPrimary,
                    boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)'
                  }}
                />
                
                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => { setShowResolveBlockerModal(false); setResolveComments(""); setResolveTask(null); }} 
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200" 
                    style={{ backgroundColor: colors.highlight || '#F3EFE9', color: colors.textSecondary }}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => resolveComments.trim() && resolveTask && handleResolveBlocker(resolveTask.id)} 
                    disabled={!resolveComments.trim() || isUpdating} 
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50 text-white" 
                    style={{ backgroundColor: colors.success, color: "white" }}
                  >
                    {isUpdating ? "Resolving..." : "Resolve"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      , document.body)}
    </div>
  );
};

export default StatusTabViews;