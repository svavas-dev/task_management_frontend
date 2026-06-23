// @/pages/User/Dashboard/TasksStatus/index.tsx
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import ReactDOM from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw,
  Clock,
  XCircle,
  X,
  Play,
  ChevronLeft,
  ChevronRight,
  Tag,
  User,
  Target,
  PlayCircle,
  Eye,
  ChevronRight as ChevronRightIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Shield,
  ClipboardList,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { performTaskAction } from "@/services/tms.service";
import { TaskStatsProps, Task } from "@/pages/User/Dashboard/types";
import BlockerDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/blockerDetailsModal";
import { TableSkeleton } from "@/components/skeleton";

// Your elegant cream/beige color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "#1F2937",
  textSecondary: "#4B5563",
  textTertiary: "#9CA3AF",
  textLight: "#D1D5DB",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "#E5E7EB",
  divider: "#F3F4F6",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  warmBrown: "rgb(181, 153, 127)",
  deepGreen: "rgb(135, 157, 115)",
  cream: "rgb(245, 240, 233)",
  lightBeige: "rgb(251, 247, 242)",
  info: "rgb(138, 158, 188)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
  gradientSuccess:
    "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientWarning:
    "linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))",
  gradientDanger:
    "linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))",
};

// Soothing background gradient
const soothingBackground = `linear-gradient(135deg, ${colors.cream} 0%, ${colors.lightBeige}15 50%, ${colors.cream} 100%)`;

// Status configuration matching the first component's column names
const statusConfig = {
  assigned: {
    title: "Assigned",
    subtitle: "Ready to start",
    color: "rgb(181, 153, 127)",
    bgColor: "rgba(181, 153, 127, 0.15)",
    icon: <Target size={16} />,
    urgency: "normal" as const,
  },
  accepted: {
    title: "Accepted",
    subtitle: "Acknowledged",
    color: "rgb(156, 141, 124)",
    bgColor: "rgba(156, 141, 124, 0.15)",
    icon: <CheckCircle size={16} />,
    urgency: "normal" as const,
  },
  "in-progress": {
    title: "In Progress",
    subtitle: "Active development",
    color: "rgb(156, 141, 124)", // Matching other columns
    bgColor: "rgba(156, 141, 124, 0.15)",
    icon: <PlayCircle size={16} />,
    urgency: "medium" as const,
  },
  "under-review": {
    title: "Under Review",
    subtitle: "Quality assessment",
    color: "rgb(156, 141, 124)",
    bgColor: "rgba(156, 141, 124, 0.15)",
    icon: <Eye size={16} />,
    urgency: "high" as const,
  },
  negotiation: {
    title: "Negotiation",
    subtitle: "Deadline/Scope negotiation",
    color: "rgb(206, 158, 106)",
    bgColor: "rgba(206, 158, 106, 0.15)",
    icon: <RefreshCw size={16} />,
    urgency: "medium" as const,
  },
};

// StatusTabViews Component
const StatusTabViews: React.FC<{
  tasks: Task[];
  onTaskClick: (taskId: string) => Promise<void>;
  onRefreshTasks?: () => Promise<void>;
}> = ({ tasks = [], onTaskClick, onRefreshTasks }) => {
  const [showResolveBlockerModal, setShowResolveBlockerModal] = useState(false);
  const [resolveComments, setResolveComments] = useState("");
  const [resolveTask, setResolveTask] = useState<any | null>(null);
  const resolveModalContentRef = useRef<HTMLDivElement>(null);
  
  const [activeTab, setActiveTab] = useState<string>("BLOCKED_TASKS");
  const [blockedSubTab, setBlockedSubTab] = useState<"requests" | "active">("requests");
  const [currentPage, setCurrentPage] = useState(1);
  const [showBlockerDetailsModal, setShowBlockerDetailsModal] = useState(false);
  const [selectedBlocker, setSelectedBlocker] = useState<any | null>(null);
  
  const tableRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 10;
  const [isUpdating, setIsUpdating] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const handleResolveClickOutside = useCallback((event: MouseEvent) => {
    if (resolveModalContentRef.current && !resolveModalContentRef.current.contains(event.target as Node)) {
      if (!isUpdating) {
        setShowResolveBlockerModal(false);
        setResolveComments("");
        setResolveTask(null);
      }
    }
  }, [isUpdating]);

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
      toast.success("Blocker resolved successfully!");
      if (onRefreshTasks) {
        await onRefreshTasks();
      }
    } catch (error) {
      console.error("Failed to resolve blocker:", error);
      toast.error("Failed to resolve blocker. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const getBlockerDate = (task: any) => {
    const dateStr = blockedSubTab === "requests" ? task.requestedAt : task.blockedSince;
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString();
    } catch (e) {
      return "N/A";
    }
  };

  const getBlockerReason = (task: any) => {
    return task.blockDetails || task.blockReason || task.reason || "No reason provided";
  };

  // Local filtering for user blocker data
  const pendingRequests = useMemo(() => {
    return tasks.filter(t => (t.status as string) === "blocked" && (t as any).blockStatus === "PENDING");
  }, [tasks]);

  const activeBlocks = useMemo(() => {
    return tasks.filter(t => (t.status as string) === "blocked" && (t as any).blockStatus !== "PENDING");
  }, [tasks]);

  const isLoading = false;

  const statusColors = {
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
  };

  const mainTabs = [
    { status: "BLOCKED_TASKS", title: "Blocked Tasks", icon: <AlertTriangle size={16} /> },
    { status: "DENIED", title: "Denied Tasks", icon: <XCircle size={16} /> },
    { status: "MISSED", title: "Missed Deadlines", icon: <Clock size={16} /> },
    { status: "COMPLETED", title: "Completed Tasks", icon: <CheckCircle size={16} /> },
  ];

  const currentData = blockedSubTab === "requests" ? pendingRequests : activeBlocks;
  const totalPages = Math.ceil(currentData.length / itemsPerPage);
  const paginatedData = currentData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const activeColor = statusColors[activeTab as keyof typeof statusColors] || statusColors.BLOCKED_TASKS;

  const otherTasks = useMemo(() => {
    if (activeTab === "DENIED") {
      return tasks.filter((t) => (t.status as string) === "failed" || (t.status as string) === "rejected");
    }
    if (activeTab === "MISSED") {
      return tasks.filter((t) => (t.status as string) === "missed");
    }
    if (activeTab === "COMPLETED") {
      return tasks.filter((t) => t.status === "completed");
    }
    return [];
  }, [tasks, activeTab]);

  const otherPaginatedTasks = otherTasks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const otherColor = statusColors[activeTab as keyof typeof statusColors];
  const otherTotalPages = Math.ceil(otherTasks.length / itemsPerPage);

  const handlePageChange = (page: number) => setCurrentPage(page);

  const getPriorityConfig = (priority: Task["priority"]) => {
    switch (priority) {
      case "high":
        return {
          icon: <AlertTriangle size={10} />,
          bgColor: `${colors.danger}20`,
          textColor: colors.danger,
        };
      case "medium":
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${colors.warning}20`,
          textColor: colors.warning,
        };
      case "low":
        return {
          icon: <CheckCircle size={10} />,
          bgColor: `${colors.success}20`,
          textColor: colors.success,
        };
      default:
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${colors.textTertiary}20`,
          textColor: colors.textTertiary,
        };
    }
  };

  const renderBlockedTasksContent = () => {
    if (isLoading) {
      return (
        <div className="py-4">
          <TableSkeleton />
        </div>
      );
    }

    return (
      <>
        <div className="flex gap-2 mb-4 border-b" style={{ borderBottomColor: colors.divider }}>
          <button
            onClick={() => { setBlockedSubTab("requests"); setCurrentPage(1); }}
            className={`px-4 py-2 text-sm font-medium transition-all relative ${blockedSubTab === "requests" ? "" : "opacity-60 hover:opacity-100"}`}
            style={{ color: blockedSubTab === "requests" ? colors.primary : colors.textSecondary }}
          >
            Requests ({pendingRequests.length})
            {blockedSubTab === "requests" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: colors.primary }} />
            )}
          </button>
          <button
            onClick={() => { setBlockedSubTab("active"); setCurrentPage(1); }}
            className={`px-4 py-2 text-sm font-medium transition-all relative ${blockedSubTab === "active" ? "" : "opacity-60 hover:opacity-100"}`}
            style={{ color: blockedSubTab === "active" ? colors.primary : colors.textSecondary }}
          >
            Active Blocks ({activeBlocks.length})
            {blockedSubTab === "active" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: colors.primary }} />
            )}
          </button>
        </div>

        <div className="w-full overflow-x-auto" ref={tableRef}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>{blockedSubTab === "requests" ? "Requested On" : "Since"}</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Blocker Type</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>Reason / Details</th>
                <th className="py-3 px-4 text-center font-medium" style={{ color: colors.textSecondary }}>{blockedSubTab === "requests" ? "Status" : "Resolution"}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center" style={{ color: colors.textSecondary }}>No {blockedSubTab === "requests" ? "pending approval requests" : "active blocks"}</td>
                </tr>
              ) : (
                paginatedData.map((task) => (
                  <React.Fragment key={task.id}>
                    <tr 
                      style={{ 
                        borderBottom: `1px solid ${colors.divider}`,
                        borderLeft: `3px solid ${activeColor.icon}`,
                      }} 
                      className="hover:bg-black/5 transition-colors cursor-pointer"
                      onClick={() => setExpandedTaskId(prev => prev === task.id ? null : task.id)}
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
                          {getBlockerDate(task)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-start text-left">
                          {(() => {
                            const bType = ((task as any).blockerType || "").toUpperCase().replace(/\s+/g, "_");
                            if (bType === "DEPENDENCY_TASK") {
                              return (
                                <span className="text-xs px-2.5 py-1 rounded-full font-semibold border flex items-center gap-1" style={{ backgroundColor: "rgba(59, 130, 246, 0.08)", color: "#2563EB", borderColor: "rgba(59, 130, 246, 0.2)" }}>
                                  <Shield size={10} /> Dependency Task
                                </span>
                              );
                            } else if (bType === "REQUIREMENTS_MISSING") {
                              return (
                                <span className="text-xs px-2.5 py-1 rounded-full font-semibold border flex items-center gap-1" style={{ backgroundColor: "rgba(245, 158, 11, 0.08)", color: "#D97706", borderColor: "rgba(245, 158, 11, 0.2)" }}>
                                  <Shield size={10} /> Requirements Missing
                                </span>
                              );
                            } else if (bType === "EXTERNAL_DEPENDENCY") {
                              return (
                                <span className="text-xs px-2.5 py-1 rounded-full font-semibold border flex items-center gap-1" style={{ backgroundColor: "rgba(139, 92, 246, 0.08)", color: "#7C3AED", borderColor: "rgba(139, 92, 246, 0.2)" }}>
                                  <Shield size={10} /> External Dependency
                                </span>
                              );
                            } else {
                              return (
                                <span className="text-xs px-2.5 py-1 rounded-full font-semibold border flex items-center gap-1" style={{ backgroundColor: "rgba(107, 114, 128, 0.08)", color: "#4B5563", borderColor: "rgba(107, 114, 128, 0.2)" }}>
                                  <Shield size={10} /> {(task as any).blockerType || "Other"}
                                </span>
                              );
                            }
                          })()}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-xs px-2 py-1 bg-amber-50 text-amber-700 rounded-md border border-amber-200 hover:bg-amber-100 transition-all font-medium">
                          {expandedTaskId === task.id ? "Hide Details" : "View Details"}
                        </span>
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-center mx-auto">
                          {blockedSubTab === "requests" ? (
                            <span className="text-xs px-2.5 py-1 rounded-full font-semibold border flex items-center gap-1.5 shadow-sm" style={{ backgroundColor: "rgba(245, 158, 11, 0.08)", color: "#D97706", borderColor: "rgba(245, 158, 11, 0.2)" }}>
                              <Clock size={12} className="animate-pulse" /> Pending Approval
                            </span>
                          ) : (
                            <>
                              {(() => {
                                const bType = ((task as any).blockerType || "").toUpperCase().replace(/\s+/g, "_");
                                if (bType === "DEPENDENCY_TASK" || bType === "EXTERNAL_DEPENDENCY") {
                                  return (
                                    <div className="flex flex-col gap-0.5 items-center justify-center">
                                      <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold border flex items-center gap-1" style={{ backgroundColor: `${colors.info}15`, color: colors.info, borderColor: `${colors.info}30` }}>
                                        <Clock size={10} className="animate-pulse" /> Auto-resolves
                                      </span>
                                    </div>
                                  );
                                } else {
                                  return (
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); setResolveTask(task); setShowResolveBlockerModal(true); }} 
                                      disabled={isUpdating}
                                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm transition-all text-white bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-50"
                                    >
                                      <CheckCircle size={11} /> Resolve Blocker
                                    </button>
                                  );
                                }
                              })()}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                    
                    {/* Inline Accordion Detail Area */}
                    {expandedTaskId === task.id && (
                      <tr style={{ backgroundColor: "rgba(139, 105, 73, 0.01)" }}>
                        <td colSpan={6} className="px-6 py-4">
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden text-left p-4 rounded-xl border bg-white/80 space-y-4 shadow-sm"
                            style={{ borderColor: colors.border }}
                          >
                            <div className="flex justify-between items-center pb-2 border-b border-dashed border-gray-200">
                              <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                                <AlertTriangle size={14} className="text-amber-600" /> Blocker Analysis / Resolution Notes
                              </h4>
                              {blockedSubTab === "active" && 
                             ((task as any).blockerType || "").toUpperCase().replace(/\s+/g, "_") !== "DEPENDENCY_TASK" && 
                             ((task as any).blockerType || "").toUpperCase().replace(/\s+/g, "_") !== "EXTERNAL_DEPENDENCY" && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); setResolveTask(task); setShowResolveBlockerModal(true); }}
                                  className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
                                >
                                  <CheckCircle size={12} /> Resolve Blocker Now
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="p-3 rounded-lg bg-gray-50/50 border border-gray-100">
                                <span className="font-bold text-[10px] text-gray-400 block mb-1 uppercase">Reason & Details</span>
                                <p className="italic text-xs text-gray-700 font-medium leading-relaxed">"{getBlockerReason(task)}"</p>
                              </div>

                              <div className="p-3 rounded-lg bg-gray-50/50 border border-gray-100 text-xs space-y-1 text-gray-600">
                                <span className="font-bold text-[10px] text-gray-400 block mb-1 uppercase">Blocker Info</span>
                                <p><strong>Type:</strong> {(task as any).blockerType || "Other"}</p>
                                <p><strong>Assignee:</strong> {task.assignee}</p>

                                {/* Blocker Type specific details */}
                                {(() => {
                                  const bType = ((task as any).blockerType || "").toUpperCase().replace(/\s+/g, "_");
                                  if (bType === "DEPENDENCY_TASK" && (task as any).blockedByTaskTitle) {
                                    return <p><strong>Blocking Task:</strong> {(task as any).blockedByTaskTitle}</p>;
                                  } else if (bType === "EXTERNAL_DEPENDENCY" && (task as any).externalDependencyName) {
                                    return (
                                      <>
                                        <p><strong>External Vendor:</strong> {(task as any).externalDependencyName}</p>
                                        {(task as any).externalDependencyEta && (
                                          <p><strong>ETA:</strong> {new Date((task as any).externalDependencyEta).toLocaleDateString()}</p>
                                        )}
                                      </>
                                    );
                                  } else if (bType === "REQUIREMENTS_MISSING" && (task as any).missingRequirements && (task as any).missingRequirements.length > 0) {
                                    return (
                                      <div>
                                        <strong>Missing items:</strong>
                                        <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[11px]">
                                          {(task as any).missingRequirements.map((req: string, i: number) => (
                                            <li key={i}>{req}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>
                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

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
              {otherPaginatedTasks.map((task) => {
                const priorityConfig = getPriorityConfig(task.priority);
                const isExpanded = expandedTaskId === task.id;
                return (
                  <React.Fragment key={task.id}>
                    <tr 
                      style={{ 
                        borderBottom: `1px solid ${colors.divider}`,
                        borderLeft: `3px solid ${otherColor?.icon}`,
                      }} 
                      className="hover:bg-black/5 transition-colors cursor-pointer"
                      onClick={() => setExpandedTaskId(prev => prev === task.id ? null : task.id)}
                    >
                      <td className="py-3 px-4 text-left" style={{ color: colors.textPrimary }}>
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs mt-1" style={{ color: colors.textTertiary }}>ID: {task.id?.slice(0, 8) || "N/A"}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 justify-start text-left">
                          <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold" style={{ backgroundColor: `${colors.deepGreen}15`, color: colors.deepGreen }}>
                            {task.assignee ? task.assignee.split(" ").map((n: string) => n[0]).join("") : "?"}
                          </div>
                          <span style={{ color: colors.textPrimary }}>{task.assignee || "Unassigned"}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center" style={{ color: colors.textSecondary }}>{task.deadline ? new Date(task.deadline).toLocaleDateString() : "N/A"}</td>
                      <td className="py-3 px-4">
                        <div className="flex justify-start text-left">
                          <div
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold"
                            style={{
                              backgroundColor: priorityConfig.bgColor,
                              color: priorityConfig.textColor,
                            }}
                          >
                            {priorityConfig.icon}
                            <span className="uppercase">{task.priority || "MEDIUM"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-center mx-auto">
                          <button 
                            onClick={() => setExpandedTaskId(prev => prev === task.id ? null : task.id)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm transition-all"
                            style={{ 
                              backgroundColor: "rgba(107, 114, 128, 0.08)", 
                              color: "#4B5563",
                              border: "1px solid rgba(107, 114, 128, 0.2)" 
                            }}
                          >
                            {isExpanded ? "Hide" : "View"}
                          </button>
                        </div>
                      </td>
                    </tr>
 
                    {/* Inline Accordion Detail Area for Other Tasks */}
                    {isExpanded && (
                      <tr style={{ backgroundColor: "rgba(139, 105, 73, 0.01)" }}>
                        <td colSpan={5} className="px-6 py-4">
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden text-left p-4 rounded-xl border bg-white/80 space-y-4 shadow-sm"
                            style={{ borderColor: colors.border }}
                          >
                            <div className="flex justify-between items-center pb-2 border-b border-dashed border-gray-200">
                              <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                                <ClipboardList size={14} className="text-amber-600" /> Task Overview & Outcomes
                              </h4>
                              
                              {/* Quick Actions in Accordion */}
                              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                {activeTab === "MISSED" && (
                                  <button 
                                    onClick={() => onTaskClick(task.id)} 
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-all text-white"
                                    style={{ background: "linear-gradient(135deg, #3B82F6, #2563EB)", border: "none" }}
                                  >
                                    <Play size={12} /> Restart Task
                                  </button>
                                )}
                                {(activeTab === "COMPLETED" || activeTab === "DENIED") && (
                                  <button 
                                    onClick={() => onTaskClick(task.id)} 
                                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm transition-all"
                                    style={{ 
                                      backgroundColor: "rgba(107, 114, 128, 0.08)", 
                                      color: "#4B5563",
                                      border: "1px solid rgba(107, 114, 128, 0.2)" 
                                    }}
                                  >
                                    View full details
                                  </button>
                                )}
                              </div>
                            </div>
 
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                              <div className="space-y-2">
                                <span className="font-bold text-[10px] text-gray-400 block uppercase">Description</span>
                                <p className="text-gray-700 leading-relaxed font-medium">{task.description || "No description provided for this task."}</p>
                              </div>
 
                              {task.expectedOutcome && task.expectedOutcome.length > 0 && (
                                <div className="space-y-2">
                                  <span className="font-bold text-[10px] text-gray-400 block uppercase">Expected Outcomes</span>
                                  <ul className="space-y-1">
                                    {task.expectedOutcome.map((outcome, idx) => (
                                      <li key={idx} className="flex items-start gap-1.5 text-gray-600 font-medium">
                                        <span className="text-emerald-500 mt-0.5">✓</span>
                                        <span>{outcome}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {otherTotalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: `1px solid ${colors.divider}` }}>
            <div className="text-xs" style={{ color: colors.textSecondary }}>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, otherTasks.length)} of {otherTasks.length} tasks</div>
            <div className="flex gap-2">
              <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-1 rounded"><ChevronLeft size={18} /></button>
              <button onClick={() => setCurrentPage(Math.min(otherTotalPages, currentPage + 1))} disabled={currentPage === otherTotalPages} className="p-1 rounded"><ChevronRight size={18} /></button>
            </div>
          </div>
        )}
      </>
    );
  };

  const getTabTaskCount = useCallback((tabStatus: string): number => {
    if (tabStatus === "BLOCKED_TASKS") return pendingRequests.length + activeBlocks.length;
    if (tabStatus === "DENIED") return tasks.filter((t) => (t.status as string) === "failed" || (t.status as string) === "rejected").length;
    if (tabStatus === "MISSED") return tasks.filter((t) => (t.status as string) === "missed").length;
    if (tabStatus === "COMPLETED") return tasks.filter((t) => t.status === "completed").length;
    return 0;
  }, [tasks, pendingRequests.length, activeBlocks.length]);

  return (
    <div className="mt-6">
      <div className="rounded-xl p-4 transition-all duration-300"
        style={{
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: `0 4px 12px ${colors.shadowStrong}`,
        }}
      >
        <div className="flex flex-wrap gap-2 mb-6 border p-1 rounded-xl bg-white/40" style={{ borderColor: colors.border }}>
          {mainTabs.map((tab) => {
            const tabCount = getTabTaskCount(tab.status);
            const isActive = activeTab === tab.status;
            const tabColor = statusColors[tab.status as keyof typeof statusColors] || statusColors.BLOCKED_TASKS;
            return (
              <button
                key={tab.status}
                onClick={() => { 
                  setActiveTab(tab.status); 
                  setCurrentPage(1); 
                  setBlockedSubTab("requests"); 
                  setExpandedTaskId(null); 
                }}
                className="relative flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all text-xs outline-none"
                style={{
                  color: isActive ? tabColor.text : colors.textSecondary,
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabPill"
                    className="absolute inset-0 rounded-lg shadow-sm"
                    style={{
                      backgroundColor: tabColor.bg,
                      border: `1px solid ${tabColor.border}`,
                      zIndex: 0
                    }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-2">
                  <div style={{ color: tabColor.icon }}>{tab.icon}</div>
                  <span>{tab.title}</span>
                  <span className="px-2 py-0.5 text-[10px] rounded-full font-bold" style={{ 
                    backgroundColor: tabCount > 0 ? `${tabColor.icon}20` : "rgba(139, 105, 73, 0.08)", 
                    color: tabCount > 0 ? tabColor.text : colors.textTertiary 
                  }}>
                    {tabCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="min-h-[200px]">
          {activeTab === "BLOCKED_TASKS" ? renderBlockedTasksContent() : renderOtherTabContent()}
        </div>
      </div>

      {showBlockerDetailsModal && selectedBlocker && (
        <BlockerDetailsModal
          task={{
            ...selectedBlocker,
            reason: getBlockerReason(selectedBlocker)
          }}
          onClose={() => { setShowBlockerDetailsModal(false); setSelectedBlocker(null); }}
          onResolve={blockedSubTab === "active" ? async () => {
            setResolveTask(selectedBlocker);
            setShowResolveBlockerModal(true);
            setShowBlockerDetailsModal(false);
          } : undefined}
          isUpdating={isUpdating}
          colors={colors}
        />
      )}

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

// KanbanView Component - Pure Kanban without any wrapper
const KanbanViewComponent: React.FC<{
  tasks: Task[];
  onTaskClick: (taskId: string) => Promise<void>;
}> = ({ tasks = [], onTaskClick }) => {
  const [expandedColumns, setExpandedColumns] = useState<Record<string, boolean>>({
    assigned: true,
    accepted: true,
    "in-progress": true,
    "under-review": true,
    negotiation: true,
  });

  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [hasScrollableColumns, setHasScrollableColumns] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const checkColumnHeights = () => {
      const newHasScrollableColumns: Record<string, boolean> = {};
      Object.keys(statusConfig).forEach((status) => {
        const columnElement = columnRefs.current[status];
        if (columnElement) {
          const columnTasks = tasks.filter((t) => t.status === status);
          newHasScrollableColumns[status] = columnTasks.length > 4;
        }
      });
      setHasScrollableColumns(newHasScrollableColumns);
    };
    checkColumnHeights();
    const timeout = setTimeout(checkColumnHeights, 100);
    return () => clearTimeout(timeout);
  }, [tasks, expandedColumns]);

  const getPriorityConfig = (priority: Task["priority"]) => {
    switch (priority) {
      case "high":
        return {
          icon: <AlertTriangle size={10} />,
          bgColor: `${colors.danger}20`,
          textColor: colors.danger,
          borderColor: colors.danger,
        };
      case "medium":
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${colors.warning}20`,
          textColor: colors.warning,
          borderColor: colors.warning,
        };
      case "low":
        return {
          icon: <CheckCircle size={10} />,
          bgColor: `${colors.success}20`,
          textColor: colors.success,
          borderColor: colors.success,
        };
      default:
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${colors.textTertiary}20`,
          textColor: colors.textTertiary,
          borderColor: colors.textTertiary,
        };
    }
  };

  const isOverdue = (task: Task) => {
    if (!task.deadline || task.status === "completed") return false;
    const deadline = new Date(task.deadline);
    const today = new Date();
    return deadline < today;
  };

  const getDurationInDays = (task: Task) => {
    if (task.startDate && task.deadline) {
      const start = new Date(task.startDate);
      const end = new Date(task.deadline);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return task.duration || 0;
  };

  const filteredTasks = tasks.filter((task) =>
    ["assigned", "accepted", "in-progress", "under-review", "negotiation"].includes(task.status)
  );

  const TaskCard = ({ task }: { task: Task }) => {
    const config = statusConfig[task.status as keyof typeof statusConfig];
    const priorityConfig = getPriorityConfig(task.priority);
    const overdue = isOverdue(task);
    const duration = getDurationInDays(task);

    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{
          y: -2,
          boxShadow: `0 8px 20px ${colors.shadowStrong}`,
          borderColor: overdue ? colors.danger : config.color,
          backgroundColor: colors.surface,
        }}
        onClick={() => onTaskClick(task.id)}
        className="rounded-lg cursor-pointer transition-all duration-200 group flex-shrink-0"
        style={{
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          borderLeft: `4px solid ${overdue ? colors.danger : config.color}`,
          boxShadow: `0 4px 10px ${colors.shadow}`,
        }}
      >
        <div className="p-3">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-1.5">
              <div
                className="flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold"
                style={{
                  backgroundColor: priorityConfig.bgColor,
                  color: priorityConfig.textColor,
                  border: `1px solid ${priorityConfig.borderColor}40`,
                }}
              >
                {priorityConfig.icon}
                <span className="uppercase">{task.priority}</span>
              </div>
              {overdue && (
                <div
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-semibold"
                  style={{
                    backgroundColor: `${colors.danger}15`,
                    color: colors.danger,
                    border: `1px solid ${colors.danger}30`,
                  }}
                >
                  <AlertTriangle size={9} />
                  <span>Overdue</span>
                </div>
              )}
            </div>
            <div
              className="p-1 rounded"
              style={{
                backgroundColor: config.bgColor,
                color: config.color,
              }}
            >
              {config.icon}
            </div>
          </div>

          <h3
            className="font-semibold text-sm mb-1.5 line-clamp-2 leading-tight"
            style={{ color: colors.textPrimary }}
          >
            {task.title}
          </h3>

          {task.description && (
            <p
              className="text-xs mb-2 line-clamp-1 leading-relaxed"
              style={{ color: colors.textSecondary }}
            >
              {task.description}
            </p>
          )}

          <div className="pt-2" style={{ borderTop: `1px solid ${colors.divider}` }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: `${colors.primary}15`,
                    color: colors.primary,
                    fontSize: "10px",
                  }}
                >
                  {task.assignee ? (
                    <span className="font-semibold">
                      {task.assignee.split(" ").map((n) => n[0]).join("")}
                    </span>
                  ) : (
                    <User size={10} />
                  )}
                </div>
                <span
                  className="text-xs truncate max-w-[70px]"
                  style={{ color: colors.textPrimary }}
                >
                  {task.assignee?.split(" ")[0] || "Unassigned"}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Clock size={11} style={{ color: colors.textTertiary }} />
                <span
                  className="text-xs font-medium whitespace-nowrap"
                  style={{
                    color: overdue ? colors.danger : colors.textPrimary,
                  }}
                >
                  {task.deadline
                    ? new Date(task.deadline).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "-"}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-2">
              {task.csfId && (
                <div
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs"
                  style={{
                    backgroundColor: `${colors.primary}10`,
                    color: colors.primary,
                  }}
                >
                  <Tag size={9} />
                  <span className="font-medium">CSF</span>
                </div>
              )}

              <div className="flex items-center gap-1">
                <Calendar size={11} style={{ color: colors.textTertiary }} />
                <span className="text-xs" style={{ color: colors.textTertiary }}>
                  {duration}d
                </span>
              </div>

              <ChevronRightIcon
                size={12}
                className="transition-colors opacity-0 group-hover:opacity-100"
                style={{ color: colors.textTertiary }}
              />
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const EmptyColumn = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig];

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-32 rounded-lg flex flex-col items-center justify-center p-4 flex-shrink-0"
        style={{
          backgroundColor: `${colors.surface}CC`,
          backdropFilter: "blur(4px)",
          border: `1.5px dashed ${config?.color || colors.border}`,
          boxShadow: `0 4px 8px ${colors.shadow}`,
        }}
      >
        <div
          className="mb-1.5 opacity-40"
          style={{ color: config?.color || colors.textTertiary }}
        >
          {config?.icon}
        </div>
        <p
          className="text-xs font-medium text-center"
          style={{ color: colors.textSecondary }}
        >
          No tasks
        </p>
        <p
          className="text-[10px] text-center mt-0.5"
          style={{ color: colors.textTertiary }}
        >
          {config?.subtitle}
        </p>
      </motion.div>
    );
  };

  const KanbanColumn = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    const columnTasks = filteredTasks.filter((t) => t.status === status);
    const isExpanded = expandedColumns[status];
    const isScrollable = hasScrollableColumns[status];

    const setColumnRef = (el: HTMLDivElement | null) => {
      columnRefs.current[status] = el;
    };

    return (
      <div className="flex flex-col h-full" ref={setColumnRef}>
        <motion.div
          whileHover={{ scale: 1.02, y: -2 }}
          onClick={() =>
            setExpandedColumns((prev) => ({ ...prev, [status]: !prev[status] }))
          }
          className="rounded-lg p-3 mb-3 cursor-pointer transition-all flex-shrink-0"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 4px 8px ${colors.shadow}`,
            backdropFilter: "blur(8px)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="p-1.5 rounded"
                style={{
                  backgroundColor: config?.bgColor || `${colors.primary}15`,
                  color: config?.color || colors.primary,
                }}
              >
                {config?.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3
                    className="font-bold text-sm"
                    style={{ color: colors.textPrimary }}
                  >
                    {config?.title || status}
                  </h3>
                  <div
                    className="px-2 py-0.5 rounded text-xs font-semibold"
                    style={{
                      backgroundColor: config?.bgColor || `${colors.primary}15`,
                      color: config?.color || colors.primary,
                    }}
                  >
                    {columnTasks.length}
                  </div>
                </div>
                <p
                  className="text-xs mt-0.5"
                  style={{ color: colors.textTertiary }}
                >
                  {config?.subtitle}
                </p>
              </div>
            </div>
            <div
              className="p-1 rounded-full transition-colors"
              style={{
                color: colors.textTertiary,
                backgroundColor: isExpanded
                  ? `${colors.primary}10`
                  : "transparent",
              }}
            >
              {isExpanded ? (
                <TrendingUpIcon size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <div
                className={`space-y-2.5 ${isScrollable ? "overflow-y-auto pr-1" : ""}`}
                style={{
                  maxHeight: isScrollable ? "calc(4 * 210px)" : "none",
                  scrollbarWidth: "thin",
                  scrollbarColor: `${colors.warmBrown}80 ${colors.cream}`,
                }}
              >
                {columnTasks.length > 0 ? (
                  columnTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))
                ) : (
                  <EmptyColumn status={status} />
                )}
              </div>

              {isScrollable && columnTasks.length > 4 && (
                <div className="relative mt-2 text-center">
                  <div
                    className="absolute left-0 right-0 h-8 pointer-events-none"
                    style={{
                      background: `linear-gradient(to top, ${colors.surface}CC, transparent)`,
                      bottom: "100%",
                    }}
                  />
                  <p
                    className="text-[10px] font-medium"
                    style={{ color: colors.textTertiary }}
                  >
                    ↓ Scroll for more ({columnTasks.length - 4} more)
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div
      className="p-4"
      style={{
        background: soothingBackground,
        position: "relative",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${colors.warmBrown}10 1px, transparent 1px)`,
          backgroundSize: "30px 30px",
          opacity: 0.3,
        }}
      />
      <div className="relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          {Object.keys(statusConfig).map((status) => (
            <KanbanColumn key={status} status={status} />
          ))}
        </div>
      </div>

      <style>{`
        ::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        ::-webkit-scrollbar-track {
          background: ${colors.cream};
          border-radius: 2px;
        }
        ::-webkit-scrollbar-thumb {
          background: ${colors.warmBrown}80;
          border-radius: 2px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: ${colors.warmBrown};
        }
        .overflow-y-auto::-webkit-scrollbar {
          width: 3px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: ${colors.cream}40;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: ${colors.warmBrown}60;
        }
      `}</style>
    </div>
  );
};

// Main TaskStats Component - Simplified without wrapper container
const TaskStats: React.FC<TaskStatsProps> = ({ tasks = [], onRefreshTasks }) => {
  const handleTaskClick = async (taskId: string) => {
    console.log("Task clicked:", taskId);
  };

  return (
    <div className="space-y-5">
      {/* Pure Kanban Board - No wrapper container */}
      <KanbanViewComponent tasks={tasks} onTaskClick={handleTaskClick} />

      {/* Status Tab Views */}
      <StatusTabViews
        tasks={tasks}
        onTaskClick={handleTaskClick}
        onRefreshTasks={onRefreshTasks}
      />
    </div>
  );
};

export default TaskStats;