// SprintManager.tsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MaskedDateInput } from "@/components/MaskedDateInput";

// ==================== Types ====================
export type TaskStatus =
  | "ASSIGNED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "UNDER_REVIEW"
  | "MARK_AS_DONE"
  | "READY_FOR_REVIEW"
  | "SUBMITTED"
  | "BLOCKED"
  | "NEGOTIATION"
  | "COMPLETED"
  | "MISSED"
  | "FAILED";

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type SprintStatus = "PLANNED" | "ACTIVE" | "COMPLETED" | "ARCHIVED";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  storyPoints?: number;
  assignee?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Sprint {
  id: string;
  name: string;
  goal?: string;
  startDate: Date;
  deadline: Date;
  status: SprintStatus;
  taskIds: string[];
  createdAt: Date;
}

interface StoredSprint {
  id: string;
  name: string;
  goal?: string;
  startDate: string;
  deadline: string;
  status: SprintStatus;
  taskIds: string[];
  createdAt: string;
}

export interface CreateSprintDTO {
  name: string;
  goal?: string;
  startDate: Date;
  deadline: Date;
  status?: SprintStatus;
}

// ==================== Color Palette ====================
const colors = {
  // Primary colors - Earthy, sophisticated browns
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",

  // Secondary colors - Warm neutrals
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",

  // Background colors
  background: "#F9FAFB",
  surface: "#FFFFFF",
  cardBg: "rgb(251, 247, 242)",

  // Text colors
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",

  // Accent colors
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",

  // UI elements
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.05)",
  highlight: "rgba(139, 105, 73, 0.08)",

  // Gradients
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
};

// ==================== Constants ====================
const STORAGE_KEY = "sprint_manager_sprints";

const STATUS_COLORS: Record<TaskStatus, string> = {
  ASSIGNED: colors.accentCool,
  ACCEPTED: colors.accentWarm,
  IN_PROGRESS: colors.primaryLight,
  UNDER_REVIEW: colors.warning,
  MARK_AS_DONE: colors.success,
  READY_FOR_REVIEW: colors.secondary,
  SUBMITTED: colors.primary,
  BLOCKED: colors.danger,
  NEGOTIATION: colors.warning,
  COMPLETED: colors.success,
  MISSED: colors.danger,
  FAILED: colors.danger,
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  ASSIGNED: "Assigned",
  ACCEPTED: "Accepted",
  IN_PROGRESS: "In Progress",
  UNDER_REVIEW: "Under Review",
  MARK_AS_DONE: "Mark as Done",
  READY_FOR_REVIEW: "Ready for Review",
  SUBMITTED: "Submitted",
  BLOCKED: "Blocked",
  NEGOTIATION: "Negotiation",
  COMPLETED: "Completed",
  MISSED: "Missed",
  FAILED: "Failed",
};

const PRIORITY_COLORS: Record<Priority, string> = {
  LOW: colors.accentCool,
  MEDIUM: colors.secondary,
  HIGH: colors.warning,
  CRITICAL: colors.danger,
};

const SPRINT_STATUS_COLORS: Record<SprintStatus, string> = {
  PLANNED: colors.accentCool,
  ACTIVE: colors.success,
  COMPLETED: colors.primary,
  ARCHIVED: colors.textTertiary,
};

const MOCK_TASKS: Task[] = [
  {
    id: "TASK-001",
    title: "Implement user authentication",
    description: "Add login/signup functionality with JWT",
    status: "IN_PROGRESS",
    priority: "HIGH",
    storyPoints: 5,
    assignee: "John Doe",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "TASK-002",
    title: "Design database schema",
    description: "Create ERD and setup PostgreSQL tables",
    status: "COMPLETED",
    priority: "HIGH",
    storyPoints: 3,
    assignee: "Jane Smith",
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-18"),
  },
  {
    id: "TASK-003",
    title: "Create API documentation",
    description: "Write OpenAPI specs for all endpoints",
    status: "ASSIGNED",
    priority: "MEDIUM",
    storyPoints: 2,
    assignee: "Bob Wilson",
    createdAt: new Date("2024-01-12"),
    updatedAt: new Date("2024-01-12"),
  },
  {
    id: "TASK-004",
    title: "Fix navigation bug",
    description: "Router not working on mobile devices",
    status: "BLOCKED",
    priority: "CRITICAL",
    storyPoints: 1,
    assignee: "Alice Brown",
    createdAt: new Date("2024-01-14"),
    updatedAt: new Date("2024-01-19"),
  },
  {
    id: "TASK-005",
    title: "Add dark mode support",
    description: "Implement theme switching functionality",
    status: "UNDER_REVIEW",
    priority: "LOW",
    storyPoints: 3,
    assignee: "Charlie Davis",
    createdAt: new Date("2024-01-16"),
    updatedAt: new Date("2024-01-21"),
  },
];

// ==================== Helper Functions ====================
const filterTasksBySearch = (tasks: Task[], searchTerm: string): Task[] => {
  if (!searchTerm) return tasks;
  const term = searchTerm.toLowerCase();
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(term) ||
      task.id.toLowerCase().includes(term) ||
      task.assignee?.toLowerCase().includes(term),
  );
};

const filterTasksByStatus = (tasks: Task[], statuses: TaskStatus[]): Task[] => {
  if (statuses.length === 0) return tasks;
  return tasks.filter((task) => statuses.includes(task.status));
};

const filterTasksByPriority = (tasks: Task[], priorities: string[]): Task[] => {
  if (priorities.length === 0) return tasks;
  return tasks.filter((task) => priorities.includes(task.priority));
};

const calculateSprintVelocity = (sprints: Sprint[], tasks: Task[]): number => {
  const completedSprints = sprints.filter((s) => s.status === "COMPLETED");
  if (completedSprints.length === 0) return 0;

  const totalPoints = completedSprints.reduce((sum, sprint) => {
    const sprintTasks = tasks.filter(
      (t) => sprint.taskIds.includes(t.id) && t.status === "COMPLETED",
    );
    return sum + sprintTasks.reduce((s, t) => s + (t.storyPoints || 0), 0);
  }, 0);

  return Math.round(totalPoints / completedSprints.length);
};

const getSprintHealth = (
  sprint: Sprint,
  tasks: Task[],
): { status: "healthy" | "at-risk" | "critical"; message: string } => {
  if (sprint.status !== "ACTIVE")
    return { status: "healthy", message: "Sprint not active" };

  const today = new Date();
  const start = new Date(sprint.startDate);
  const end = new Date(sprint.deadline);
  const totalDuration = end.getTime() - start.getTime();
  const elapsed = today.getTime() - start.getTime();
  const timeProgress = (elapsed / totalDuration) * 100;

  const sprintTasks = tasks.filter((t) => sprint.taskIds.includes(t.id));
  const completedTasks = sprintTasks.filter(
    (t) => t.status === "COMPLETED",
  ).length;
  const taskProgress =
    sprintTasks.length > 0 ? (completedTasks / sprintTasks.length) * 100 : 0;

  const diff = taskProgress - timeProgress;

  if (diff < -20)
    return { status: "critical", message: "Significantly behind schedule" };
  if (diff < 0)
    return { status: "at-risk", message: "Slightly behind schedule" };
  return { status: "healthy", message: "On track" };
};

// ==================== Sub-Components ====================

interface ProgressBarProps {
  progress: number;
  height?: "sm" | "md" | "lg";
  showLabel?: boolean;
  color?: string;
  animated?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = "md",
  showLabel = false,
  color = colors.primary,
  animated = false,
}) => {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  const heightClasses = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-2 text-sm">
          <span className="font-medium" style={{ color: colors.textSecondary }}>
            Progress
          </span>
          <span className="font-semibold" style={{ color: colors.textPrimary }}>
            {clampedProgress}%
          </span>
        </div>
      )}
      <div
        className={`w-full rounded-full overflow-hidden ${heightClasses[height]}`}
        style={{ backgroundColor: colors.highlight }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className={`rounded-full ${animated ? "animate-pulse" : ""}`}
          style={{
            backgroundColor: color,
            height: "100%",
            boxShadow: `0 0 8px ${color}60`,
          }}
        />
      </div>
    </div>
  );
};

interface StatusBadgeProps {
  status: TaskStatus | SprintStatus;
  type?: "task" | "sprint";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  animated?: boolean;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = "task",
  size = "md",
  showLabel = true,
  animated = false,
}) => {
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-sm",
    lg: "px-3 py-1.5 text-base",
  };

  const color =
    type === "task"
      ? STATUS_COLORS[status as TaskStatus]
      : SPRINT_STATUS_COLORS[status as SprintStatus];

  const label = type === "task" ? STATUS_LABELS[status as TaskStatus] : status;

  return (
    <motion.span
      whileHover={{ scale: 1.05 }}
      className={`inline-flex items-center font-medium rounded-full ${sizeClasses[size]} ${
        animated ? "animate-pulse" : ""
      }`}
      style={{
        backgroundColor: `${color}15`,
        color: color,
        border: `1px solid ${color}25`,
        backdropFilter: "blur(4px)",
      }}
    >
      <motion.span
        animate={animated ? { scale: [1, 1.2, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1 }}
        className="w-1.5 h-1.5 rounded-full mr-1.5"
        style={{ backgroundColor: color }}
      />
      {showLabel && label}
    </motion.span>
  );
};

interface TaskCardProps {
  task: Task;
  onClick?: (task: Task) => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
  showStatusDropdown?: boolean;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (taskId: string, selected: boolean) => void;
  compact?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onClick,
  onStatusChange,
  showStatusDropdown = false,
  selectable = false,
  selected = false,
  onSelect,
  compact = false,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const priorityColor = PRIORITY_COLORS[task.priority];

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    onSelect?.(task.id, e.target.checked);
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    onStatusChange?.(task.id, newStatus);
    setShowDropdown(false);
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const taskStatusValues: TaskStatus[] = [
    "ASSIGNED",
    "ACCEPTED",
    "IN_PROGRESS",
    "UNDER_REVIEW",
    "MARK_AS_DONE",
    "READY_FOR_REVIEW",
    "SUBMITTED",
    "BLOCKED",
    "NEGOTIATION",
    "COMPLETED",
    "MISSED",
    "FAILED",
  ];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onClick?.(task)}
      className={`border rounded-xl transition-all duration-300 ${
        compact ? "p-4" : "p-5"
      } cursor-pointer relative`}
      style={{
        backgroundColor: colors.cardBg,
        borderColor: isHovered ? colors.primaryLight : colors.border,
        boxShadow: isHovered ? `0 8px 20px ${colors.shadow}` : "none",
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {selectable && (
              <input
                type="checkbox"
                checked={selected}
                onChange={handleCheckboxChange}
                onClick={(e) => e.stopPropagation()}
                className="rounded focus:ring-2"
                style={{
                  borderColor: colors.border,
                  color: colors.primary,
                }}
              />
            )}
            <span
              className="text-xs font-mono px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: colors.highlight,
                color: colors.textTertiary,
              }}
            >
              {task.id}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: `${priorityColor}15`,
                color: priorityColor,
                border: `1px solid ${priorityColor}25`,
              }}
            >
              {task.priority}
            </span>
            {task.storyPoints && (
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: colors.highlight,
                  color: colors.textSecondary,
                }}
              >
                {task.storyPoints} pts
              </span>
            )}
          </div>

          <h4
            className={`font-semibold mb-2 ${
              compact ? "text-sm" : "text-base"
            }`}
            style={{ color: colors.textPrimary }}
          >
            {task.title}
          </h4>

          {!compact && task.description && (
            <p
              className="text-sm mb-3 line-clamp-2 leading-relaxed"
              style={{ color: colors.textSecondary }}
            >
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-3 text-xs flex-wrap">
            {task.assignee && (
              <span
                className="flex items-center gap-1.5 px-2 py-1 rounded-full"
                style={{ backgroundColor: colors.highlight }}
              >
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-medium"
                  style={{
                    background: colors.gradientPrimary,
                  }}
                >
                  {task.assignee.charAt(0)}
                </span>
                <span style={{ color: colors.textSecondary }}>
                  {task.assignee}
                </span>
              </span>
            )}

            <span
              className="flex items-center gap-1"
              style={{ color: colors.textTertiary }}
            >
              <span className="text-sm">🔄</span>
              {formatDate(task.updatedAt)}
            </span>
          </div>
        </div>

        <div className="relative" onClick={(e) => e.stopPropagation()}>
          {showStatusDropdown ? (
            <>
              <div
                onClick={() => setShowDropdown(!showDropdown)}
                className="cursor-pointer transform transition-transform hover:scale-105"
              >
                <StatusBadge
                  status={task.status}
                  type="task"
                  animated={showDropdown}
                />
              </div>

              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl shadow-xl z-20 py-2"
                    style={{
                      backgroundColor: colors.surface,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <div
                      className="px-3 py-2 text-xs font-medium border-b"
                      style={{
                        color: colors.textTertiary,
                        borderColor: colors.divider,
                      }}
                    >
                      Change Status
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {taskStatusValues.map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(status)}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-opacity-20 transition-colors flex items-center gap-2"
                          style={{
                            color:
                              status === task.status
                                ? colors.primary
                                : colors.textSecondary,
                            backgroundColor:
                              status === task.status
                                ? `${colors.primary}10`
                                : "transparent",
                          }}
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: STATUS_COLORS[status] }}
                          />
                          {status}
                          {status === task.status && (
                            <span className="ml-auto text-xs">✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <StatusBadge status={task.status} type="task" />
          )}
        </div>
      </div>
    </motion.div>
  );
};

interface SprintCardProps {
  sprint: Sprint;
  taskCount: number;
  completedTaskCount: number;
  storyPoints: { completed: number; total: number };
  health?: { status: "healthy" | "at-risk" | "critical"; message: string };
  onClick?: () => void;
}

const SprintCard: React.FC<SprintCardProps> = ({
  sprint,
  taskCount,
  completedTaskCount,
  storyPoints,
  health,
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const progress = taskCount > 0 ? (completedTaskCount / taskCount) * 100 : 0;
  const pointsProgress =
    storyPoints.total > 0
      ? (storyPoints.completed / storyPoints.total) * 100
      : 0;

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const getHealthColor = () => {
    if (!health) return colors.textSecondary;
    switch (health.status) {
      case "healthy":
        return colors.success;
      case "at-risk":
        return colors.warning;
      case "critical":
        return colors.danger;
      default:
        return colors.textSecondary;
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className="border rounded-xl p-6 transition-all duration-300 cursor-pointer group"
      style={{
        backgroundColor: colors.surface,
        borderColor: isHovered ? colors.primaryLight : colors.border,
        boxShadow: isHovered ? `0 12px 24px ${colors.shadow}` : "none",
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3
              className="text-lg font-semibold transition-colors"
              style={{
                color: isHovered ? colors.primary : colors.textPrimary,
              }}
            >
              {sprint.name}
            </h3>
            {health && (
              <div className="relative group/tooltip">
                <span
                  className="w-2.5 h-2.5 rounded-full animate-pulse"
                  style={{ backgroundColor: getHealthColor() }}
                />
                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap pointer-events-none"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary,
                  }}
                >
                  {health.message}
                </motion.div>
              </div>
            )}
          </div>
          <StatusBadge status={sprint.status} type="sprint" size="sm" />
        </div>
        {sprint.goal && (
          <p
            className="text-sm max-w-xs text-right leading-relaxed"
            style={{ color: colors.textSecondary }}
          >
            {sprint.goal}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div
          className="rounded-lg p-3"
          style={{ backgroundColor: colors.background }}
        >
          <div className="text-xs mb-1" style={{ color: colors.textTertiary }}>
            Tasks
          </div>
          <div
            className="text-lg font-semibold"
            style={{ color: colors.textPrimary }}
          >
            {completedTaskCount}/{taskCount}
          </div>
          <div className="text-xs mt-1" style={{ color: colors.textSecondary }}>
            {Math.round(progress)}% complete
          </div>
        </div>
        <div
          className="rounded-lg p-3"
          style={{ backgroundColor: colors.background }}
        >
          <div className="text-xs mb-1" style={{ color: colors.textTertiary }}>
            Points
          </div>
          <div
            className="text-lg font-semibold"
            style={{ color: colors.textPrimary }}
          >
            {storyPoints.completed}/{storyPoints.total}
          </div>
          <div className="text-xs mt-1" style={{ color: colors.textSecondary }}>
            {Math.round(pointsProgress)}% done
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div
          className="flex items-center gap-2 text-xs"
          style={{ color: colors.textTertiary }}
        >
          <span className="flex items-center gap-1">
            <span className="text-sm">📅</span>
            {formatDate(sprint.startDate)} - {formatDate(sprint.deadline)}
          </span>
        </div>

        <ProgressBar progress={progress} height="sm" color={colors.primary} />
      </div>
    </motion.div>
  );
};

interface TaskPoolProps {
  tasks: Task[];
  selectedTasks: Set<string>;
  onTaskSelect: (taskId: string, selected: boolean) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilters: TaskStatus[];
  onStatusFilterChange: (statuses: TaskStatus[]) => void;
  priorityFilters: string[];
  onPriorityFilterChange: (priorities: string[]) => void;
  onAddToSprint: () => void;
}

const TaskPool: React.FC<TaskPoolProps> = ({
  tasks,
  selectedTasks,
  onTaskSelect,
  onSelectAll,
  onClearSelection,
  searchTerm,
  onSearchChange,
  statusFilters,
  onStatusFilterChange,
  priorityFilters,
  onPriorityFilterChange,
  onAddToSprint,
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const handleStatusToggle = (status: TaskStatus): void => {
    if (statusFilters.includes(status)) {
      onStatusFilterChange(statusFilters.filter((s) => s !== status));
    } else {
      onStatusFilterChange([...statusFilters, status]);
    }
  };

  const handlePriorityToggle = (priority: Priority): void => {
    if (priorityFilters.includes(priority)) {
      onPriorityFilterChange(priorityFilters.filter((p) => p !== priority));
    } else {
      onPriorityFilterChange([...priorityFilters, priority]);
    }
  };

  return (
    <div
      className="border rounded-xl shadow-sm overflow-hidden"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
      }}
    >
      <div className="p-6 border-b" style={{ borderColor: colors.divider }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3
              className="text-lg font-semibold"
              style={{ color: colors.textPrimary }}
            >
              Available Tasks
            </h3>
            <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
              {tasks.length} tasks available
            </p>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              className="p-2 rounded-lg transition-colors"
              style={{
                color: colors.textSecondary,
                backgroundColor: colors.highlight,
              }}
            >
              {viewMode === "grid" ? "☰" : "⊞"}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 text-sm rounded-lg transition-all"
              style={{
                backgroundColor: showFilters
                  ? colors.primary
                  : colors.highlight,
                color: showFilters ? "white" : colors.textSecondary,
              }}
            >
              Filters{" "}
              {statusFilters.length + priorityFilters.length > 0 &&
                `(${statusFilters.length + priorityFilters.length})`}
            </motion.button>
          </div>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <span
              className="absolute left-3 top-1/2 transform -translate-y-1/2"
              style={{ color: colors.textTertiary }}
            >
              🔍
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks by ID, title, or assignee..."
              className="w-full pl-9 pr-4 py-2.5 border rounded-lg transition-shadow focus:outline-none focus:ring-2"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textPrimary,
              }}
            />
          </div>

          <AnimatePresence>
            {selectedTasks.size > 0 && (
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onAddToSprint}
                className="px-5 py-2.5 text-white rounded-lg transition-all font-medium whitespace-nowrap shadow-sm"
                style={{
                  background: colors.gradientPrimary,
                }}
              >
                Add {selectedTasks.size} to Sprint
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="p-6 border-b overflow-hidden"
            style={{
              backgroundColor: colors.background,
              borderColor: colors.divider,
            }}
          >
            <div className="space-y-4">
              <div>
                <h4
                  className="text-sm font-medium mb-3"
                  style={{ color: colors.textPrimary }}
                >
                  Status
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(
                    Object.entries(STATUS_LABELS) as [TaskStatus, string][]
                  ).map(([status, label]) => (
                    <motion.button
                      key={status}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleStatusToggle(status)}
                      className={`px-3 py-1.5 text-sm rounded-full transition-all`}
                      style={{
                        backgroundColor: statusFilters.includes(status)
                          ? colors.primary
                          : colors.surface,
                        color: statusFilters.includes(status)
                          ? "white"
                          : colors.textSecondary,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      {label}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <h4
                  className="text-sm font-medium mb-3"
                  style={{ color: colors.textPrimary }}
                >
                  Priority
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(["LOW", "MEDIUM", "HIGH", "CRITICAL"] as Priority[]).map(
                    (priority) => (
                      <motion.button
                        key={priority}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handlePriorityToggle(priority)}
                        className={`px-3 py-1.5 text-sm rounded-full transition-all`}
                        style={{
                          backgroundColor: priorityFilters.includes(priority)
                            ? colors.primary
                            : colors.surface,
                          color: priorityFilters.includes(priority)
                            ? "white"
                            : colors.textSecondary,
                          border: `1px solid ${colors.border}`,
                        }}
                      >
                        {priority}
                      </motion.button>
                    ),
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <label
              className="flex items-center gap-2 text-sm"
              style={{ color: colors.textSecondary }}
            >
              <input
                type="checkbox"
                checked={
                  selectedTasks.size === tasks.length && tasks.length > 0
                }
                onChange={onSelectAll}
                className="rounded focus:ring-2"
                style={{
                  borderColor: colors.border,
                  color: colors.primary,
                }}
              />
              Select All
            </label>
            {selectedTasks.size > 0 && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClearSelection}
                className="text-sm transition-colors"
                style={{ color: colors.textTertiary }}
                whileHover={{ color: colors.danger }}
              >
                Clear ({selectedTasks.size})
              </motion.button>
            )}
          </div>
          <span className="text-xs" style={{ color: colors.textTertiary }}>
            {tasks.length} total
          </span>
        </div>

        <div
          className={`${
            viewMode === "grid"
              ? "grid grid-cols-1 lg:grid-cols-2 gap-3"
              : "space-y-3"
          } max-h-[500px] overflow-y-auto pr-2`}
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: `${colors.textTertiary} ${colors.highlight}`,
          }}
        >
          {tasks.length === 0 ? (
            <div
              className="text-center py-12 rounded-lg border-2 border-dashed"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textTertiary,
              }}
            >
              <p className="text-lg mb-2">✨ No tasks available</p>
              <p className="text-sm">Try adjusting your filters</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                selectable
                selected={selectedTasks.has(task.id)}
                onSelect={onTaskSelect}
                onClick={() =>
                  onTaskSelect(task.id, !selectedTasks.has(task.id))
                }
                compact={viewMode === "list"}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface SprintTasksProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
  onRemoveTasks?: (taskIds: string[]) => void;
  onReorder?: (taskIds: string[]) => void;
}

const SprintTasks: React.FC<SprintTasksProps> = ({
  tasks,
  onTaskClick,
  onStatusChange,
  onRemoveTasks,
  onReorder,
}) => {
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [draggedTask, setDraggedTask] = useState<string | null>(null);

  const handleTaskSelect = (taskId: string, selected: boolean): void => {
    setSelectedTasks((prev) => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(taskId);
      } else {
        newSet.delete(taskId);
      }
      return newSet;
    });
  };

  const handleSelectAll = (): void => {
    if (selectedTasks.size === tasks.length) {
      setSelectedTasks(new Set());
    } else {
      setSelectedTasks(new Set(tasks.map((t) => t.id)));
    }
  };

  const handleRemoveSelected = (): void => {
    if (selectedTasks.size > 0) {
      onRemoveTasks?.(Array.from(selectedTasks));
      setSelectedTasks(new Set());
    }
  };

  const handleDragStart = (taskId: string) => {
    setDraggedTask(taskId);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedTask || draggedTask === targetId) return;

    const currentOrder = tasks.map((t) => t.id);
    const draggedIndex = currentOrder.indexOf(draggedTask);
    const targetIndex = currentOrder.indexOf(targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newOrder = [...currentOrder];
    newOrder.splice(draggedIndex, 1);
    newOrder.splice(targetIndex, 0, draggedTask);

    onReorder?.(newOrder);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
  };

  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
  const progress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

  const getStatusBreakdown = () => {
    const breakdown: Record<string, number> = {};
    tasks.forEach((task) => {
      breakdown[task.status] = (breakdown[task.status] || 0) + 1;
    });
    return breakdown;
  };

  return (
    <div
      className="border rounded-xl shadow-sm overflow-hidden"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
      }}
    >
      <div className="p-6 border-b" style={{ borderColor: colors.divider }}>
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3
              className="text-lg font-semibold"
              style={{ color: colors.textPrimary }}
            >
              Sprint Tasks
            </h3>
            <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
              {tasks.length} tasks • {completedTasks} completed
            </p>
          </div>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {selectedTasks.size > 0 && (
                <motion.button
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleRemoveSelected}
                  className="px-4 py-2 text-white rounded-lg transition-all text-sm font-medium shadow-sm"
                  style={{ backgroundColor: colors.danger }}
                >
                  Remove {selectedTasks.size}
                </motion.button>
              )}
            </AnimatePresence>

            {tasks.length > 0 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSelectAll}
                className="px-4 py-2 text-sm rounded-lg transition-colors"
                style={{
                  color: colors.textSecondary,
                  backgroundColor: colors.highlight,
                }}
              >
                {selectedTasks.size === tasks.length
                  ? "Deselect All"
                  : "Select All"}
              </motion.button>
            )}
          </div>
        </div>

        <ProgressBar
          progress={progress}
          height="sm"
          showLabel
          color={colors.primary}
        />
      </div>

      {tasks.length > 0 && (
        <div
          className="px-6 py-3 border-b"
          style={{
            backgroundColor: colors.background,
            borderColor: colors.divider,
          }}
        >
          <div className="flex flex-wrap gap-3">
            {Object.entries(getStatusBreakdown()).map(([status, count]) => (
              <div key={status} className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: STATUS_COLORS[status as TaskStatus],
                  }}
                />
                <span
                  className="text-xs"
                  style={{ color: colors.textSecondary }}
                >
                  {STATUS_LABELS[status as TaskStatus]}: {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
          {tasks.length === 0 ? (
            <div
              className="text-center py-12 rounded-lg border-2 border-dashed"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textTertiary,
              }}
            >
              <p className="text-lg mb-2">📋 No tasks assigned</p>
              <p className="text-sm">
                Select tasks from the pool to add them to this sprint
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                draggable={!!onReorder}
                onDragStart={() => handleDragStart(task.id)}
                onDragOver={(e) => handleDragOver(e, task.id)}
                onDragEnd={handleDragEnd}
                className={`flex items-start gap-2 ${
                  draggedTask === task.id ? "opacity-50" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedTasks.has(task.id)}
                  onChange={(e) => handleTaskSelect(task.id, e.target.checked)}
                  className="mt-5 rounded focus:ring-2"
                  style={{
                    borderColor: colors.border,
                    color: colors.primary,
                  }}
                />
                {onReorder && (
                  <span
                    className="mt-5 cursor-move"
                    style={{ color: colors.textTertiary }}
                  >
                    ⋮⋮
                  </span>
                )}
                <div className="flex-1">
                  <TaskCard
                    task={task}
                    onClick={onTaskClick}
                    onStatusChange={onStatusChange}
                    showStatusDropdown
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface SprintHeaderProps {
  sprint: Sprint;
  onStatusChange?: (status: Sprint["status"]) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  taskStats: {
    total: number;
    completed: number;
    pointsCompleted: number;
    pointsTotal: number;
  };
  health?: { status: "healthy" | "at-risk" | "critical"; message: string };
  velocity?: number;
}

const SprintHeader: React.FC<SprintHeaderProps> = ({
  sprint,
  onStatusChange,
  onEdit,
  onDelete,
  taskStats,
  health,
  velocity,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const progress =
    taskStats.total > 0 ? (taskStats.completed / taskStats.total) * 100 : 0;
  const pointsProgress =
    taskStats.pointsTotal > 0
      ? Math.round((taskStats.pointsCompleted / taskStats.pointsTotal) * 100)
      : 0;

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  const getDaysRemaining = (): number => {
    const today = new Date();
    const end = new Date(sprint.deadline);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysRemaining();

  const getHealthColor = () => {
    if (!health) return colors.textSecondary;
    switch (health.status) {
      case "healthy":
        return colors.success;
      case "at-risk":
        return colors.warning;
      case "critical":
        return colors.danger;
      default:
        return colors.textSecondary;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border rounded-xl shadow-sm overflow-hidden"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
      }}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h1
                className="text-2xl font-bold"
                style={{ color: colors.textPrimary }}
              >
                {sprint.name}
              </h1>
              <StatusBadge status={sprint.status} type="sprint" size="md" />
              {health && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-2 px-3 py-1 rounded-full"
                  style={{ backgroundColor: colors.background }}
                >
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: getHealthColor() }}
                  />
                  <span
                    className="text-xs"
                    style={{ color: colors.textSecondary }}
                  >
                    {health.message}
                  </span>
                </motion.div>
              )}
            </div>

            {sprint.goal && (
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="mb-4 p-4 rounded-lg border-l-4"
                style={{
                  backgroundColor: colors.background,
                  borderLeftColor: colors.primary,
                }}
              >
                <p
                  className="text-sm font-medium mb-1"
                  style={{ color: colors.textSecondary }}
                >
                  Sprint Goal
                </p>
                <p className="text-lg" style={{ color: colors.textPrimary }}>
                  {sprint.goal}
                </p>
              </motion.div>
            )}

            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <span style={{ color: colors.textTertiary }}>📅</span>
                <span style={{ color: colors.textSecondary }}>
                  {formatDate(sprint.startDate)} - {formatDate(sprint.deadline)}
                </span>
              </div>

              {sprint.status === "ACTIVE" && (
                <motion.div
                  animate={daysRemaining < 3 ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className={`flex items-center gap-2 px-3 py-1 rounded-full`}
                  style={{
                    backgroundColor:
                      daysRemaining < 3
                        ? `${colors.danger}15`
                        : colors.background,
                  }}
                >
                  <span style={{ color: colors.textTertiary }}>⏳</span>
                  <span
                    style={{
                      color:
                        daysRemaining < 3
                          ? colors.danger
                          : colors.textSecondary,
                    }}
                  >
                    {daysRemaining} days remaining
                  </span>
                </motion.div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {sprint.status === "PLANNED" && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onStatusChange?.("ACTIVE")}
                className="px-5 py-2.5 text-white rounded-lg transition-all text-sm font-medium shadow-sm"
                style={{ backgroundColor: colors.success }}
              >
                Start Sprint
              </motion.button>
            )}
            {sprint.status === "ACTIVE" && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onStatusChange?.("COMPLETED")}
                className="px-5 py-2.5 text-white rounded-lg transition-all text-sm font-medium shadow-sm"
                style={{ background: colors.gradientPrimary }}
              >
                Complete Sprint
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onEdit}
              className="px-4 py-2.5 rounded-lg transition-all text-sm font-medium"
              style={{
                backgroundColor: colors.highlight,
                color: colors.textSecondary,
              }}
            >
              Edit
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onDelete}
              className="px-4 py-2.5 text-white rounded-lg transition-all text-sm font-medium"
              style={{ backgroundColor: colors.danger }}
            >
              Delete
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2.5 rounded-lg transition-colors"
              style={{
                color: colors.textTertiary,
                backgroundColor: colors.highlight,
              }}
            >
              {isExpanded ? "▼" : "▶"}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                {[
                  {
                    label: "Tasks",
                    value: `${taskStats.completed}/${taskStats.total}`,
                    sub: `${Math.round(progress)}% complete`,
                  },
                  {
                    label: "Story Points",
                    value: `${taskStats.pointsCompleted}/${taskStats.pointsTotal}`,
                    sub: `${pointsProgress}% completed`,
                  },
                  {
                    label: "Velocity",
                    value: velocity || taskStats.pointsCompleted,
                    sub: "points per sprint",
                  },
                  {
                    label: "Completion Rate",
                    value: `${taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%`,
                    sub: "of tasks completed",
                  },
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="rounded-lg p-4"
                    style={{ backgroundColor: colors.background }}
                  >
                    <div
                      className="text-sm mb-1"
                      style={{ color: colors.textTertiary }}
                    >
                      {stat.label}
                    </div>
                    <div
                      className="text-2xl font-bold"
                      style={{ color: colors.textPrimary }}
                    >
                      {stat.value}
                    </div>
                    <div
                      className="text-xs mt-1"
                      style={{ color: colors.textSecondary }}
                    >
                      {stat.sub}
                    </div>
                  </motion.div>
                ))}
              </div>

              <ProgressBar
                progress={progress}
                height="lg"
                showLabel
                color={colors.primary}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

interface CreateSprintModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateSprint: (sprint: CreateSprintDTO) => void;
  velocity?: number;
}

const CreateSprintModal: React.FC<CreateSprintModalProps> = ({
  isOpen,
  onClose,
  onCreateSprint,
  velocity,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    goal: "",
    startDate: "",
    deadline: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Sprint name is required";
    }

    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    }

    if (!formData.deadline) {
      newErrors.deadline = "End date is required";
    }

    if (formData.startDate && formData.deadline) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.deadline);
      if (end <= start) {
        newErrors.deadline = "End date must be after start date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();

    if (!validateForm()) return;

    const sprintData: CreateSprintDTO = {
      name: formData.name,
      goal: formData.goal || undefined,
      startDate: new Date(formData.startDate),
      deadline: new Date(formData.deadline),
      status: "PLANNED",
    };

    onCreateSprint(sprintData);
    setFormData({ name: "", goal: "", startDate: "", deadline: "" });
    setErrors({});
    onClose();
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const suggesteddeadline =
    formData.startDate && velocity
      ? new Date(new Date(formData.startDate).getTime() + velocity * 86400000)
      : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 20 }}
            className="rounded-xl w-full max-w-md shadow-2xl"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="p-6 border-b"
              style={{ borderColor: colors.divider }}
            >
              <div className="flex items-center justify-between">
                <h2
                  className="text-2xl font-bold"
                  style={{ color: colors.textPrimary }}
                >
                  Create New Sprint
                </h2>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="transition-colors"
                  style={{ color: colors.textTertiary }}
                >
                  ✕
                </motion.button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-5">
                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{ color: colors.textSecondary }}
                  >
                    Sprint Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-lg transition-all focus:outline-none focus:ring-2`}
                    style={{
                      backgroundColor: colors.background,
                      borderColor: errors.name ? colors.danger : colors.border,
                      color: colors.textPrimary,
                    }}
                    placeholder="e.g., Sprint 4: Feature Development"
                  />
                  {errors.name && (
                    <p
                      className="mt-1 text-xs"
                      style={{ color: colors.danger }}
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    className="block text-sm font-medium mb-2"
                    style={{ color: colors.textSecondary }}
                  >
                    Sprint Goal
                  </label>
                  <textarea
                    name="goal"
                    value={formData.goal}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-3 border rounded-lg transition-all focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    }}
                    placeholder="What do we want to achieve in this sprint?"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      className="block text-sm font-medium mb-2"
                      style={{ color: colors.textSecondary }}
                    >
                      Start Date *
                    </label>
                    <MaskedDateInput
                      value={formData.startDate}
                      onChange={(val) => {
                        setFormData((prev) => ({ ...prev, startDate: val }));
                        if (errors.startDate) setErrors((prev) => ({ ...prev, startDate: "" }));
                      }}
                      className={`w-full px-4 py-3 border rounded-lg transition-all focus:outline-none focus:ring-2`}
                      style={{
                        backgroundColor: colors.background,
                        borderColor: errors.startDate
                          ? colors.danger
                          : colors.border,
                        color: colors.textPrimary,
                      }}
                    />
                    {errors.startDate && (
                      <p
                        className="mt-1 text-xs"
                        style={{ color: colors.danger }}
                      >
                        {errors.startDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      className="block text-sm font-medium mb-2"
                      style={{ color: colors.textSecondary }}
                    >
                      End Date *
                    </label>
                    <MaskedDateInput
                      value={formData.deadline}
                      onChange={(val) => {
                        setFormData((prev) => ({ ...prev, deadline: val }));
                        if (errors.deadline) setErrors((prev) => ({ ...prev, deadline: "" }));
                      }}
                      className={`w-full px-4 py-3 border rounded-lg transition-all focus:outline-none focus:ring-2`}
                      style={{
                        backgroundColor: colors.background,
                        borderColor: errors.deadline
                          ? colors.danger
                          : colors.border,
                        color: colors.textPrimary,
                      }}
                    />
                    {errors.deadline && (
                      <p
                        className="mt-1 text-xs"
                        style={{ color: colors.danger }}
                      >
                        {errors.deadline}
                      </p>
                    )}
                  </div>
                </div>

                {suggesteddeadline && !formData.deadline && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg text-sm"
                    style={{ backgroundColor: colors.highlight }}
                  >
                    <span style={{ color: colors.textSecondary }}>
                      Suggested end date:{" "}
                    </span>
                    <span
                      className="font-medium"
                      style={{ color: colors.textPrimary }}
                    >
                      {suggesteddeadline.toLocaleDateString()}
                    </span>
                    <span
                      className="ml-2"
                      style={{ color: colors.textTertiary }}
                    >
                      (based on velocity)
                    </span>
                  </motion.div>
                )}

                {velocity && (
                  <div
                    className="p-4 rounded-lg"
                    style={{ backgroundColor: colors.background }}
                  >
                    <div
                      className="text-sm mb-1"
                      style={{ color: colors.textSecondary }}
                    >
                      Team Velocity
                    </div>
                    <div
                      className="text-lg font-semibold"
                      style={{ color: colors.textPrimary }}
                    >
                      {velocity} points/sprint
                    </div>
                  </div>
                )}
              </div>

              <div
                className="flex justify-end gap-3 mt-6 pt-4 border-t"
                style={{ borderColor: colors.divider }}
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-lg transition-colors font-medium"
                  style={{
                    color: colors.textSecondary,
                    backgroundColor: colors.highlight,
                  }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  className="px-5 py-2.5 text-white rounded-lg transition-all font-medium shadow-sm"
                  style={{ background: colors.gradientPrimary }}
                >
                  Create Sprint
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface SprintListProps {
  sprints: Sprint[];
  onSprintClick: (sprint: Sprint) => void;
  onCreateClick: () => void;
  taskCounts: Record<
    string,
    {
      total: number;
      completed: number;
      points: { completed: number; total: number };
    }
  >;
  health?: Record<
    string,
    { status: "healthy" | "at-risk" | "critical"; message: string }
  >;
  velocity?: number;
}

const SprintList: React.FC<SprintListProps> = ({
  sprints,
  onSprintClick,
  onCreateClick,
  taskCounts,
  health,
  velocity,
}) => {
  const [filter, setFilter] = useState<
    "ALL" | "PLANNED" | "ACTIVE" | "COMPLETED"
  >("ALL");
  const [sortBy, setSortBy] = useState<"date" | "progress" | "name">("date");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredSprints = useMemo(() => {
    let filtered = sprints.filter((sprint) =>
      filter === "ALL" ? true : sprint.status === filter,
    );

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (sprint) =>
          sprint.name.toLowerCase().includes(term) ||
          sprint.goal?.toLowerCase().includes(term) ||
          sprint.id.toLowerCase().includes(term),
      );
    }

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "date":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case "progress": {
          const aProgress =
            taskCounts[a.id]?.total > 0
              ? (taskCounts[a.id].completed / taskCounts[a.id].total) * 100
              : 0;
          const bProgress =
            taskCounts[b.id]?.total > 0
              ? (taskCounts[b.id].completed / taskCounts[b.id].total) * 100
              : 0;
          return bProgress - aProgress;
        }
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });
  }, [sprints, filter, sortBy, searchTerm, taskCounts]);

  const stats = useMemo(() => {
    const active = sprints.filter((s) => s.status === "ACTIVE").length;
    const planned = sprints.filter((s) => s.status === "PLANNED").length;
    const completed = sprints.filter((s) => s.status === "COMPLETED").length;

    const totalPoints = sprints.reduce(
      (sum, sprint) => sum + (taskCounts[sprint.id]?.points.total || 0),
      0,
    );
    const completedPoints = sprints.reduce(
      (sum, sprint) => sum + (taskCounts[sprint.id]?.points.completed || 0),
      0,
    );

    return { active, planned, completed, totalPoints, completedPoints };
  }, [sprints, taskCounts]);

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-6 text-white shadow-lg"
        style={{ background: colors.gradientPrimary }}
      >
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">Sprint Manager</h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onCreateClick}
            className="px-5 py-2.5 rounded-lg transition-all font-medium shadow-md hover:shadow-lg"
            style={{
              backgroundColor: "white",
              color: colors.primary,
            }}
          >
            + New Sprint
          </motion.button>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Active Sprints", value: stats.active },
            { label: "Planned", value: stats.planned },
            { label: "Completed", value: stats.completed },
            {
              label: "Points Completed",
              value: `${stats.completedPoints}/${stats.totalPoints}`,
            },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm"
            >
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-sm opacity-90">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Filters and Search */}
      <div
        className="border rounded-xl p-5 shadow-sm"
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
        }}
      >
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2">
            {(["ALL", "ACTIVE", "PLANNED", "COMPLETED"] as const).map(
              (status) => (
                <motion.button
                  key={status}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all`}
                  style={{
                    backgroundColor:
                      filter === status ? colors.primary : colors.highlight,
                    color: filter === status ? "white" : colors.textSecondary,
                  }}
                >
                  {status}
                </motion.button>
              ),
            )}
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textPrimary,
              }}
            >
              <option value="date">Sort by Date</option>
              <option value="progress">Sort by Progress</option>
              <option value="name">Sort by Name</option>
            </select>

            <div className="relative">
              <span
                className="absolute left-3 top-1/2 transform -translate-y-1/2"
                style={{ color: colors.textTertiary }}
              >
                🔍
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search sprints..."
                className="pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 w-64"
                style={{
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sprint Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSprints.map((sprint, index) => (
          <motion.div
            key={sprint.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <SprintCard
              sprint={sprint}
              taskCount={taskCounts[sprint.id]?.total || 0}
              completedTaskCount={taskCounts[sprint.id]?.completed || 0}
              storyPoints={{
                completed: taskCounts[sprint.id]?.points.completed || 0,
                total: taskCounts[sprint.id]?.points.total || 0,
              }}
              health={health?.[sprint.id]}
              onClick={() => onSprintClick(sprint)}
            />
          </motion.div>
        ))}
      </div>

      {filteredSprints.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <div className="text-6xl mb-4">📋</div>
          <h3
            className="text-xl font-semibold mb-2"
            style={{ color: colors.textPrimary }}
          >
            No sprints found
          </h3>
          <p className="mb-4" style={{ color: colors.textSecondary }}>
            Get started by creating your first sprint
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onCreateClick}
            className="px-5 py-2.5 text-white rounded-lg transition-all font-medium inline-flex items-center gap-2"
            style={{ background: colors.gradientPrimary }}
          >
            <span>+</span>
            Create Sprint
          </motion.button>
        </motion.div>
      )}

      {velocity && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border rounded-xl p-4 text-center shadow-sm"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
          }}
        >
          <span style={{ color: colors.textSecondary }}>Team Velocity: </span>
          <span
            className="text-lg font-bold"
            style={{ color: colors.textPrimary }}
          >
            {velocity}
          </span>
          <span className="ml-1" style={{ color: colors.textSecondary }}>
            points per sprint
          </span>
        </motion.div>
      )}
    </div>
  );
};

interface SprintDetailsProps {
  sprint: Sprint;
  onUpdateSprint: (id: string, updates: Partial<Sprint>) => void;
  onAddTasks: (sprintId: string, taskIds: string[]) => void;
  onRemoveTasks: (sprintId: string, taskIds: string[]) => void;
  onBack: () => void;
  allTasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  velocity?: number;
}

const SprintDetails: React.FC<SprintDetailsProps> = ({
  sprint,
  onUpdateSprint,
  onAddTasks,
  onRemoveTasks,
  onBack,
  allTasks,
  onUpdateTaskStatus,
  velocity,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilters, setStatusFilters] = useState<TaskStatus[]>([]);
  const [priorityFilters, setPriorityFilters] = useState<string[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());

  const sprintTasks = useMemo(() => {
    return allTasks.filter((task) => sprint.taskIds.includes(task.id));
  }, [allTasks, sprint.taskIds]);

  const availableTasks = useMemo(() => {
    return allTasks.filter((task) => !sprint.taskIds.includes(task.id));
  }, [allTasks, sprint.taskIds]);

  const filteredAvailableTasks = useMemo(() => {
    let filtered = availableTasks;
    filtered = filterTasksBySearch(filtered, searchTerm);
    filtered = filterTasksByStatus(filtered, statusFilters);
    filtered = filterTasksByPriority(filtered, priorityFilters);
    return filtered;
  }, [availableTasks, searchTerm, statusFilters, priorityFilters]);

  const taskStats = useMemo(
    () => ({
      total: sprintTasks.length,
      completed: sprintTasks.filter((t) => t.status === "COMPLETED").length,
      pointsCompleted: sprintTasks
        .filter((t) => t.status === "COMPLETED")
        .reduce((sum, t) => sum + (t.storyPoints || 0), 0),
      pointsTotal: sprintTasks.reduce(
        (sum, t) => sum + (t.storyPoints || 0),
        0,
      ),
    }),
    [sprintTasks],
  );

  const health = useMemo(
    () => getSprintHealth(sprint, allTasks),
    [sprint, allTasks],
  );

  const handleTaskSelect = (taskId: string, selected: boolean): void => {
    setSelectedTasks((prev) => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(taskId);
      } else {
        newSet.delete(taskId);
      }
      return newSet;
    });
  };

  const handleSelectAll = (): void => {
    if (selectedTasks.size === filteredAvailableTasks.length) {
      setSelectedTasks(new Set());
    } else {
      setSelectedTasks(new Set(filteredAvailableTasks.map((t) => t.id)));
    }
  };

  const handleClearSelection = (): void => {
    setSelectedTasks(new Set());
  };

  const handleAddToSprint = (): void => {
    if (selectedTasks.size > 0) {
      onAddTasks(sprint.id, Array.from(selectedTasks));
      setSelectedTasks(new Set());
    }
  };

  const handleRemoveFromSprint = (taskIds: string[]): void => {
    onRemoveTasks(sprint.id, taskIds);
  };

  const handleReorderTasks = (taskIds: string[]): void => {
    onUpdateSprint(sprint.id, { taskIds });
  };

  const handleSprintStatusChange = (newStatus: Sprint["status"]): void => {
    onUpdateSprint(sprint.id, { status: newStatus });
  };

  const handleEditSprint = (): void => {
    const newName = prompt("Enter new sprint name:", sprint.name);
    if (newName && newName !== sprint.name) {
      onUpdateSprint(sprint.id, { name: newName });
    }
  };

  const handleDeleteSprint = (): void => {
    if (window.confirm("Are you sure you want to archive this sprint?")) {
      onUpdateSprint(sprint.id, { status: "ARCHIVED" });
    }
  };

  return (
    <div className="space-y-6">
      <motion.button
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        whileHover={{ x: -5 }}
        onClick={onBack}
        className="group flex items-center gap-2 transition-colors px-3 py-2 -ml-3 rounded-lg"
        style={{
          color: colors.textSecondary,
          backgroundColor: colors.highlight,
        }}
      >
        <span className="transform group-hover:-translate-x-1 transition-transform">
          ←
        </span>
        <span>Back to Sprints</span>
      </motion.button>

      <SprintHeader
        sprint={sprint}
        onStatusChange={handleSprintStatusChange}
        onEdit={handleEditSprint}
        onDelete={handleDeleteSprint}
        taskStats={taskStats}
        health={health}
        velocity={velocity}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TaskPool
          tasks={filteredAvailableTasks}
          selectedTasks={selectedTasks}
          onTaskSelect={handleTaskSelect}
          onSelectAll={handleSelectAll}
          onClearSelection={handleClearSelection}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilters={statusFilters}
          onStatusFilterChange={setStatusFilters}
          priorityFilters={priorityFilters}
          onPriorityFilterChange={setPriorityFilters}
          onAddToSprint={handleAddToSprint}
        />

        <SprintTasks
          tasks={sprintTasks}
          onTaskClick={(task) => console.log("Task clicked", task)}
          onStatusChange={onUpdateTaskStatus}
          onRemoveTasks={handleRemoveFromSprint}
          onReorder={handleReorderTasks}
        />
      </div>
    </div>
  );
};

// ==================== Main Hook ====================
const useSprints = () => {
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSprints = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as StoredSprint[];
        const sprintsWithDates = parsed.map((sprint) => ({
          ...sprint,
          startDate: new Date(sprint.startDate),
          deadline: new Date(sprint.deadline),
          createdAt: new Date(sprint.createdAt),
        })) as Sprint[];
        setSprints(sprintsWithDates);
      } else {
        const sampleSprints: Sprint[] = [
          {
            id: "SPRINT-001",
            name: "Authentication Sprint",
            goal: "Implement complete user authentication system with JWT",
            startDate: new Date("2024-01-01"),
            deadline: new Date("2024-01-14"),
            status: "COMPLETED",
            taskIds: ["TASK-001", "TASK-002"],
            createdAt: new Date("2023-12-28"),
          },
          {
            id: "SPRINT-002",
            name: "Core Features Sprint",
            goal: "Build main application features and dashboard",
            startDate: new Date("2024-01-15"),
            deadline: new Date("2024-01-28"),
            status: "ACTIVE",
            taskIds: ["TASK-003", "TASK-004", "TASK-005"],
            createdAt: new Date("2024-01-10"),
          },
          {
            id: "SPRINT-003",
            name: "UI Enhancement Sprint",
            goal: "Improve user interface and add dark mode",
            startDate: new Date("2024-01-29"),
            deadline: new Date("2024-02-11"),
            status: "PLANNED",
            taskIds: [],
            createdAt: new Date("2024-01-20"),
          },
        ];
        setSprints(sampleSprints);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleSprints));
      }
    } catch {
      setError("Failed to load sprints");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSprints();
  }, [loadSprints]);

  const createSprint = useCallback(
    (data: CreateSprintDTO): Sprint => {
      const newSprint: Sprint = {
        id: `SPRINT-${String(sprints.length + 1).padStart(3, "0")}`,
        ...data,
        status: data.status || "PLANNED",
        taskIds: [],
        createdAt: new Date(),
      };

      setSprints((prev) => {
        const updated = [...prev, newSprint];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });

      return newSprint;
    },
    [sprints.length],
  );

  const updateSprint = useCallback(
    (id: string, updates: Partial<Sprint>): void => {
      setSprints((prev) => {
        const updated = prev.map((sprint) =>
          sprint.id === id ? { ...sprint, ...updates } : sprint,
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [],
  );

  const addTasksToSprint = useCallback(
    (sprintId: string, taskIds: string[]): void => {
      setSprints((prev) => {
        const updated = prev.map((sprint) =>
          sprint.id === sprintId
            ? {
                ...sprint,
                taskIds: [...new Set([...sprint.taskIds, ...taskIds])],
              }
            : sprint,
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [],
  );

  const removeTasksFromSprint = useCallback(
    (sprintId: string, taskIds: string[]): void => {
      setSprints((prev) => {
        const updated = prev.map((sprint) =>
          sprint.id === sprintId
            ? {
                ...sprint,
                taskIds: sprint.taskIds.filter((id) => !taskIds.includes(id)),
              }
            : sprint,
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [],
  );

  return {
    sprints,
    loading,
    error,
    loadSprints,
    createSprint,
    updateSprint,
    addTasksToSprint,
    removeTasksFromSprint,
  };
};

// ==================== Main Component ====================
const SprintManager: React.FC = () => {
  const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);

  const {
    sprints,
    loading: sprintsLoading,
    error: sprintsError,
    loadSprints,
    createSprint,
    updateSprint,
    addTasksToSprint,
    removeTasksFromSprint,
  } = useSprints();

  useEffect(() => {
    try {
      const tasksWithDates = MOCK_TASKS.map((task) => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
      }));
      setAllTasks(tasksWithDates);
    } catch {
      console.error("Failed to load tasks");
    } finally {
      setTasksLoading(false);
    }
  }, []);

  const taskCounts = useMemo(() => {
    const counts: Record<
      string,
      {
        total: number;
        completed: number;
        points: { completed: number; total: number };
      }
    > = {};

    sprints.forEach((sprint) => {
      const sprintTasks = allTasks.filter((task) =>
        sprint.taskIds.includes(task.id),
      );
      counts[sprint.id] = {
        total: sprintTasks.length,
        completed: sprintTasks.filter((t) => t.status === "COMPLETED").length,
        points: {
          total: sprintTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0),
          completed: sprintTasks
            .filter((t) => t.status === "COMPLETED")
            .reduce((sum, t) => sum + (t.storyPoints || 0), 0),
        },
      };
    });

    return counts;
  }, [sprints, allTasks]);

  const sprintHealth = useMemo(() => {
    const health: Record<
      string,
      { status: "healthy" | "at-risk" | "critical"; message: string }
    > = {};
    sprints.forEach((sprint) => {
      health[sprint.id] = getSprintHealth(sprint, allTasks);
    });
    return health;
  }, [sprints, allTasks]);

  const velocity = useMemo(
    () => calculateSprintVelocity(sprints, allTasks),
    [sprints, allTasks],
  );

  const handleCreateSprint = (sprintData: CreateSprintDTO): void => {
    createSprint(sprintData);
  };

  const handleSprintClick = (sprint: Sprint): void => {
    setSelectedSprint(sprint);
  };

  const handleBackToList = (): void => {
    setSelectedSprint(null);
  };

  const handleUpdateSprint = (id: string, updates: Partial<Sprint>): void => {
    updateSprint(id, updates);
    if (selectedSprint && selectedSprint.id === id) {
      setSelectedSprint((prev) => (prev ? { ...prev, ...updates } : null));
    }
  };

  const handleAddTasks = (sprintId: string, taskIds: string[]): void => {
    addTasksToSprint(sprintId, taskIds);
  };

  const handleRemoveTasks = (sprintId: string, taskIds: string[]): void => {
    removeTasksFromSprint(sprintId, taskIds);
  };

  const handleUpdateTaskStatus = (
    taskId: string,
    newStatus: TaskStatus,
  ): void => {
    setAllTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, status: newStatus, updatedAt: new Date() }
          : task,
      ),
    );
  };

  if (sprintsLoading || tasksLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-16 h-16 border-4 rounded-full mx-auto mb-4"
            style={{
              borderColor: colors.primary,
              borderTopColor: "transparent",
            }}
          />
          <div style={{ color: colors.textSecondary }}>
            Loading Sprint Manager...
          </div>
        </div>
      </div>
    );
  }

  if (sprintsError) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <div
          className="border rounded-xl p-6 max-w-md text-center"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.danger,
          }}
        >
          <div className="text-4xl mb-4">⚠️</div>
          <h2
            className="text-xl font-semibold mb-2"
            style={{ color: colors.textPrimary }}
          >
            Error Loading Sprints
          </h2>
          <p className="mb-4" style={{ color: colors.textSecondary }}>
            {sprintsError}
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => loadSprints()}
            className="px-4 py-2 text-white rounded-lg transition-colors"
            style={{ backgroundColor: colors.primary }}
          >
            Retry
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: colors.background }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedSprint ? (
          <SprintDetails
            sprint={selectedSprint}
            onUpdateSprint={handleUpdateSprint}
            onAddTasks={handleAddTasks}
            onRemoveTasks={handleRemoveTasks}
            onBack={handleBackToList}
            allTasks={allTasks}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            velocity={velocity}
          />
        ) : (
          <SprintList
            sprints={sprints}
            onSprintClick={handleSprintClick}
            onCreateClick={() => setIsCreateModalOpen(true)}
            taskCounts={taskCounts}
            health={sprintHealth}
            velocity={velocity}
          />
        )}
      </div>

      <CreateSprintModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateSprint={handleCreateSprint}
        velocity={velocity}
      />
    </div>
  );
};

export default SprintManager;
