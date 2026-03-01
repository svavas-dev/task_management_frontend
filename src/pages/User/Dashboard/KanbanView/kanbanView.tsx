// @/pages/User/Dashboard/KanbanView/kanbanView.tsx
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Tag,
  User,
  Clock,
  Target,
  PlayCircle,
  Eye,
  Award,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  BarChart3,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Calendar,
} from "lucide-react";
import { KanbanViewProps, Task } from "@/pages/User/Dashboard/types";

const KanbanView: React.FC<KanbanViewProps> = ({
  tasks = [],
  handleTaskClick,
}) => {
  const [expandedColumns, setExpandedColumns] = useState<
    Record<string, boolean>
  >({
    assigned: true,
    accepted: true,
    "in-progress": true,
    "under-review": true,
    completed: true,
  });

  // Refs for each column to check height
  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [hasScrollableColumns, setHasScrollableColumns] = useState<
    Record<string, boolean>
  >({});

  // YOUR ORIGINAL ELEGANT COLOR PALETTE
  const colors = {
    // Primary colors - Earthy, sophisticated browns
    primary: "rgb(139, 105, 73)",
    primaryLight: "rgb(168, 135, 105)",
    primaryDark: "rgb(109, 84, 60)",

    // Secondary colors - Warm neutrals
    secondary: "rgb(181, 153, 127)",
    tertiary: "rgb(198, 175, 154)",

    // Background colors
    background: "rgb(245, 240, 233)",
    surface: "rgb(255, 253, 250)",
    cardBg: "rgb(251, 247, 242)",

    // Text colors
    textPrimary: "rgb(79, 60, 42)",
    textSecondary: "rgb(124, 94, 66)",
    textTertiary: "rgb(156, 133, 109)",
    textLight: "rgb(198, 175, 154)",

    // Status colors - using your earthy palette
    statusAssigned: "rgb(181, 153, 127)", // Warm taupe
    statusAccepted: "rgb(156, 141, 124)", // Cool taupe (new)
    statusInProgress: "rgb(206, 158, 106)", // Warm amber-brown
    statusUnderReview: "rgb(156, 141, 124)", // Cool taupe
    statusCompleted: "rgb(135, 157, 115)", // Muted sage green

    // Priority colors
    priorityHigh: "rgb(200, 130, 120)", // Muted coral
    priorityMedium: "rgb(204, 160, 85)", // Golden amber
    priorityLow: "rgb(135, 157, 115)", // Muted sage green

    // UI elements
    border: "rgba(139, 105, 73, 0.15)",
    divider: "rgba(139, 105, 73, 0.08)",
    shadow: "rgba(0, 0, 0, 0.03)",
    shadowStrong: "rgba(0, 0, 0, 0.08)",
    highlight: "rgba(245, 240, 233, 0.6)",
    danger: "rgb(200, 130, 120)",
    success: "rgb(135, 157, 115)",
    warning: "rgb(204, 160, 85)",
    warmBrown: "rgb(181, 153, 127)",
    deepGreen: "rgb(135, 157, 115)",
    cream: "rgb(245, 240, 233)",
    lightBeige: "rgb(251, 247, 242)",

    // Gradients
    gradientPrimary:
      "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
    gradientSecondary:
      "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
    gradientLight:
      "linear-gradient(to right, rgba(251, 247, 242, 0.8), rgba(245, 240, 233, 0.6))",
  };

  // Soothing background gradient based on your color theme
  const soothingBackground = `linear-gradient(135deg, ${colors.cream} 0%, ${colors.lightBeige}15 50%, ${colors.cream} 100%)`;

  // Enhanced status colors with urgency indicators
  const statusConfig = {
    assigned: {
      title: "Assigned",
      subtitle: "Ready to start",
      color: colors.statusAssigned,
      bgColor: `${colors.statusAssigned}15`,
      icon: <Target size={16} />,
      iconColor: colors.statusAssigned,
      urgency: "normal" as const,
    },
    accepted: {
      title: "Accepted",
      subtitle: "Acknowledged",
      color: colors.statusAccepted,
      bgColor: `${colors.statusAccepted}15`,
      icon: <CheckCircle size={16} />,
      iconColor: colors.statusAccepted,
      urgency: "normal" as const,
    },
    "in-progress": {
      title: "In Progress",
      subtitle: "Active development",
      color: colors.statusInProgress,
      bgColor: `${colors.statusInProgress}15`,
      icon: <PlayCircle size={16} />,
      iconColor: colors.statusInProgress,
      urgency: "medium" as const,
    },
    "under-review": {
      title: "Under Review",
      subtitle: "Quality assessment",
      color: colors.statusUnderReview,
      bgColor: `${colors.statusUnderReview}15`,
      icon: <Eye size={16} />,
      iconColor: colors.statusUnderReview,
      urgency: "high" as const,
    },
    completed: {
      title: "Completed",
      subtitle: "Finished & delivered",
      color: colors.statusCompleted,
      bgColor: `${colors.statusCompleted}15`,
      icon: <Award size={16} />,
      iconColor: colors.statusCompleted,
      urgency: "completed" as const,
    },
  };

  // Check column heights after tasks change or expansion toggles
  useEffect(() => {
    const checkColumnHeights = () => {
      const newHasScrollableColumns: Record<string, boolean> = {};

      Object.keys(statusConfig).forEach((status) => {
        const columnElement = columnRefs.current[status];
        if (columnElement) {
          const columnTasks = filteredTasks.filter((t) => t.status === status);
          newHasScrollableColumns[status] = columnTasks.length > 4;
        }
      });

      setHasScrollableColumns(newHasScrollableColumns);
    };

    // Run after tasks update or expansion toggle
    checkColumnHeights();

    // Also run after a short delay to ensure DOM is updated
    const timeout = setTimeout(checkColumnHeights, 100);
    return () => clearTimeout(timeout);
  }, [tasks, expandedColumns]);

  // Get priority icon and style
  const getPriorityConfig = (priority: Task["priority"]) => {
    switch (priority) {
      case "high":
        return {
          icon: <AlertTriangle size={10} />,
          bgColor: `${colors.priorityHigh}20`,
          textColor: colors.priorityHigh,
          borderColor: colors.priorityHigh,
        };
      case "medium":
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${colors.priorityMedium}20`,
          textColor: colors.priorityMedium,
          borderColor: colors.priorityMedium,
        };
      case "low":
        return {
          icon: <CheckCircle size={10} />,
          bgColor: `${colors.priorityLow}20`,
          textColor: colors.priorityLow,
          borderColor: colors.priorityLow,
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

  // Check if task is overdue
  const isOverdue = (task: Task) => {
    if (!task.deadline || task.status === "completed") return false;
    const deadline = new Date(task.deadline);
    const today = new Date();
    return deadline < today;
  };

  // Calculate duration in days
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
    [
      "assigned",
      "accepted",
      "in-progress",
      "under-review",
      "completed",
    ].includes(task.status),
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
        onClick={() => handleTaskClick(task.id)}
        className="rounded-lg cursor-pointer transition-all duration-200 group flex-shrink-0"
        style={{
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          borderLeft: `4px solid ${overdue ? colors.danger : config.color}`,
          boxShadow: `0 4px 10px ${colors.shadow}`,
        }}
      >
        <div className="p-3">
          {/* Compact Header with Priority and Status */}
          <div className="flex justify-between items-start mb-2">
            {/* Priority Badge */}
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

              {/* Overdue Badge */}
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

            {/* Status Icon */}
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

          {/* Compact Task Title */}
          <h3
            className="font-semibold text-sm mb-1.5 line-clamp-2 leading-tight"
            style={{ color: colors.textPrimary }}
          >
            {task.title}
          </h3>

          {/* Compact Description - only show if exists */}
          {task.description && (
            <p
              className="text-xs mb-2 line-clamp-1 leading-relaxed"
              style={{ color: colors.textSecondary }}
            >
              {task.description}
            </p>
          )}

          {/* Compact Meta Information */}
          <div
            className="pt-2"
            style={{ borderTop: `1px solid ${colors.divider}` }}
          >
            <div className="flex items-center justify-between">
              {/* Assignee with smaller avatar */}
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
                      {task.assignee
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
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

              {/* Due Date - compact display */}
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

            {/* Tags and CSF - even more compact */}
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

              {/* Duration indicator */}
              <div className="flex items-center gap-1">
                <Calendar size={11} style={{ color: colors.textTertiary }} />
                <span
                  className="text-xs"
                  style={{ color: colors.textTertiary }}
                >
                  {duration}d
                </span>
              </div>

              <ChevronRight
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

    // Fix: Create a separate function for the ref callback
    const setColumnRef = (el: HTMLDivElement | null) => {
      columnRefs.current[status] = el;
    };

    return (
      <div className="flex flex-col h-full" ref={setColumnRef}>
        {/* Compact Column Header */}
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
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
            </div>
          </div>
        </motion.div>

        {/* Task List Container - Dynamic height with scroll after 4 cards */}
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
                  maxHeight: isScrollable ? "calc(4 * 210px)" : "none", // Approx height of 4 cards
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

              {/* Scroll indicator for columns with many tasks */}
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
      className="min-h-screen p-4 md:p-6 flex flex-col"
      style={{
        background: soothingBackground,
        position: "relative",
      }}
    >
      {/* Subtle pattern overlay for texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${colors.warmBrown}10 1px, transparent 1px)`,
          backgroundSize: "30px 30px",
          opacity: 0.3,
        }}
      />

      <div className="max-w-[2000px] mx-auto relative z-10 flex flex-col flex-1">
        {/* Main Kanban Board - Takes available space, allows columns to grow */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 flex-1">
          {Object.keys(statusConfig).map((status) => (
            <KanbanColumn key={status} status={status} />
          ))}
        </div>

        {/* Task Overview Footer - Attached to bottom */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 flex-shrink-0"
        >
          <div
            className="rounded-xl p-4"
            style={{
              backgroundColor: `${colors.surface}E6`,
              backdropFilter: "blur(8px)",
              border: `1px solid ${colors.border}`,
              boxShadow: `0 8px 20px ${colors.shadowStrong}`,
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className="p-1.5 rounded-lg"
                  style={{
                    backgroundColor: `${colors.primary}15`,
                    color: colors.primary,
                  }}
                >
                  <BarChart3 size={18} />
                </div>
                <div>
                  <h3
                    className="font-semibold text-sm"
                    style={{ color: colors.textPrimary }}
                  >
                    Task Overview
                  </h3>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: colors.textSecondary }}
                  >
                    {filteredTasks.length} active tasks •{" "}
                    {filteredTasks.filter((t) => isOverdue(t)).length} overdue
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div
                    className="text-lg font-bold"
                    style={{ color: colors.statusCompleted }}
                  >
                    {filteredTasks.length > 0
                      ? Math.round(
                          (filteredTasks.filter((t) => t.status === "completed")
                            .length /
                            filteredTasks.length) *
                            100,
                        )
                      : 0}
                    %
                  </div>
                  <p
                    className="text-xs font-medium mt-0.5"
                    style={{ color: colors.textSecondary }}
                  >
                    Completed
                  </p>
                </div>
                <div className="text-center">
                  <div
                    className="text-lg font-bold"
                    style={{ color: colors.statusInProgress }}
                  >
                    {
                      filteredTasks.filter((t) => t.status === "in-progress")
                        .length
                    }
                  </div>
                  <p
                    className="text-xs font-medium mt-0.5"
                    style={{ color: colors.textSecondary }}
                  >
                    In Progress
                  </p>
                </div>
                <div className="text-center">
                  <div
                    className="text-lg font-bold"
                    style={{ color: colors.statusUnderReview }}
                  >
                    {
                      filteredTasks.filter((t) => t.status === "under-review")
                        .length
                    }
                  </div>
                  <p
                    className="text-xs font-medium mt-0.5"
                    style={{ color: colors.textSecondary }}
                  >
                    Under Review
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Professional scrollbar */}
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
        
        /* Custom scrollbar for column containers */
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

export default KanbanView;
