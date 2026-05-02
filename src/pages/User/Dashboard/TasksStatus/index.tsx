// @/pages/User/Dashboard/TasksStatus/index.tsx
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw,
  Clock,
  XCircle,
  Edit2,
  Play,
  ChevronLeft,
  ChevronRight,
  Tag,
  User,
  Target,
  PlayCircle,
  Eye,
  Award,
  ChevronRight as ChevronRightIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Calendar,
} from "lucide-react";
import { TaskStatsProps, Task } from "@/pages/User/Dashboard/types";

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
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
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
    color: "rgb(206, 158, 106)",
    bgColor: "rgba(206, 158, 106, 0.15)",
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
  completed: {
    title: "Completed",
    subtitle: "Finished & delivered",
    color: "rgb(135, 157, 115)",
    bgColor: "rgba(135, 157, 115, 0.15)",
    icon: <Award size={16} />,
    urgency: "completed" as const,
  },
};

// Extended Task type for special statuses
interface ExtendedTask extends Task {
  blockReason?: string;
  blockDetails?: string;
  blockerType?: string;
  blockedByTaskId?: string;
  blockedByTaskTitle?: string;
  missingRequirementsList?: string[];
  externalDependencyName?: string;
  externalDependencyEta?: string;
  blockedAt?: string;
  negotiationCount?: number;
}

// StatusTabViews Component
const StatusTabViews: React.FC<{
  tasks: Task[];
  onTaskClick: (taskId: string) => Promise<void>;
}> = ({ tasks = [], onTaskClick }) => {
  const [activeTab, setActiveTab] = useState<string>("BLOCKED_TASKS");
  const [blockedSubTab, setBlockedSubTab] = useState<"requests" | "active">("requests");
  const [currentPage, setCurrentPage] = useState(1);
  
  const tableRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 10;

  // State for blocker data (will come from API)
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [activeBlocks, setActiveBlocks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Tasks with special statuses (will come from API)
  const deniedTasks: ExtendedTask[] = [];
  const missedTasks: ExtendedTask[] = [];
  const negotiationTasks: ExtendedTask[] = [];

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

  const mainTabs = [
    { status: "BLOCKED_TASKS", title: "Blocked Tasks", icon: <AlertTriangle size={16} /> },
    { status: "DENIED", title: "Denied Tasks", icon: <XCircle size={16} /> },
    { status: "MISSED", title: "Missed Deadlines", icon: <Clock size={16} /> },
    { status: "NEGOTIATION", title: "Negotiation", icon: <RefreshCw size={16} /> },
  ];

  const currentData = blockedSubTab === "requests" ? pendingRequests : activeBlocks;
  const totalPages = Math.ceil(currentData.length / itemsPerPage);
  const paginatedData = currentData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const activeColor = statusColors[activeTab as keyof typeof statusColors] || statusColors.BLOCKED_TASKS;

  const getOtherTasks = () => {
    if (activeTab === "DENIED") return deniedTasks;
    if (activeTab === "MISSED") return missedTasks;
    if (activeTab === "NEGOTIATION") return negotiationTasks;
    return [];
  };

  const otherTasks = getOtherTasks();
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
        <div className="h-48 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: colors.primary }} />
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
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>{blockedSubTab === "requests" ? "Requested On" : "Since"}</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Blocker Type</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Reason</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>{blockedSubTab === "requests" ? "Actions" : "Resolution"}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center" style={{ color: colors.textSecondary }}>No {blockedSubTab === "requests" ? "pending approval requests" : "active blocks"}</td>
                </tr>
              ) : (
                paginatedData.map((task) => (
                  <tr key={task.id} style={{ borderBottom: `1px solid ${colors.divider}` }} className="hover:bg-black/5 transition-colors">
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
                    <td className="py-3 px-4" style={{ color: colors.textSecondary }}>{blockedSubTab === "requests" ? task.requestedOn : task.since}</td>
                    <td className="py-3 px-4">
                      <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: `${colors.warning}15`, color: colors.warning }}>
                        {task.blockerType}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="max-w-[200px]">
                        <p className="text-sm truncate" style={{ color: colors.textSecondary }}>{task.reason}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {blockedSubTab === "requests" ? (
                        <div className="flex gap-2">
                          <button className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: `${colors.success}15`, color: colors.success }}>
                            <CheckCircle size={12} /> Approve
                          </button>
                          <button className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: `${colors.danger}15`, color: colors.danger }}>
                            Reject
                          </button>
                        </div>
                      ) : (
                        <button className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>
                          <CheckCircle size={12} /> Resolve Blocker
                        </button>
                      )}
                    </td>
                  </tr>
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
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Task Name</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Assignee</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Due Date</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Priority</th>
                <th className="py-3 px-4 text-left font-medium" style={{ color: colors.textSecondary }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {otherPaginatedTasks.map((task) => {
                const priorityConfig = getPriorityConfig(task.priority);
                return (
                  <tr 
                    key={task.id} 
                    style={{ borderBottom: `1px solid ${colors.divider}` }} 
                    className="hover:bg-black/5 transition-colors cursor-pointer"
                    onClick={() => onTaskClick(task.id)}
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
                      <div
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold"
                        style={{
                          backgroundColor: priorityConfig.bgColor,
                          color: priorityConfig.textColor,
                        }}
                      >
                        {priorityConfig.icon}
                        <span className="uppercase">{task.priority || "MEDIUM"}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {activeTab === "NEGOTIATION" && (
                        <button className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: otherColor?.bg, color: otherColor?.text }}>
                          <Edit2 size={12} /> Edit
                        </button>
                      )}
                      {activeTab === "MISSED" && (
                        <button className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: otherColor?.bg, color: otherColor?.text }}>
                          <Play size={12} /> Restart
                        </button>
                      )}
                      {activeTab === "DENIED" && (
                        <button className="flex items-center gap-1 px-2 py-1 rounded text-xs" style={{ backgroundColor: otherColor?.bg, color: otherColor?.text }}>
                          View Details
                        </button>
                      )}
                    </td>
                  </tr>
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

  const getTabTaskCount = (tabStatus: string): number => {
    if (tabStatus === "BLOCKED_TASKS") return pendingRequests.length + activeBlocks.length;
    if (tabStatus === "DENIED") return deniedTasks.length;
    if (tabStatus === "MISSED") return missedTasks.length;
    if (tabStatus === "NEGOTIATION") return negotiationTasks.length;
    return 0;
  };

  return (
    <div className="mt-6">
      <div className="rounded-xl p-4 transition-all duration-300"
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
                <span className="px-2 py-0.5 text-xs rounded-full font-medium" style={{ backgroundColor: tabCount > 0 ? `${tabColor.icon}20` : `${colors.lightBeige}40`, color: tabCount > 0 ? tabColor.text : colors.textTertiary }}>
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
    completed: true,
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
    ["assigned", "accepted", "in-progress", "under-review", "completed"].includes(task.status)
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
const TaskStats: React.FC<TaskStatsProps> = ({ tasks = [] }) => {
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
      />
    </div>
  );
};

export default TaskStats;