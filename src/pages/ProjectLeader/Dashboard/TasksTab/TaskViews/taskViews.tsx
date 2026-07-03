import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AlertCircle, 
  Search, 
  Calendar, 
  Tag, 
  ChevronRight, 
  User, 
  AlertTriangle 
} from "lucide-react";
import KanbanView from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/kanbanView";
import StatusTabViews from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/statusTabViews";
import GanttView from "./ganttView";
import { Task, ProjectMember, CSF } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { TasksPageSkeleton } from "@/components/skeleton";

interface TaskViewsProps {
  activeView: "kanban" | "gantt";
  tasks: Task[];
  handleTaskClick: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
  getStatusColor: (status: Task["status"]) => string;
  getStatusIcon: (status: Task["status"]) => React.ReactNode;
  ganttTasks?: any[];
  loading: boolean;
  errors: {
    tasks: string;
  };
  fetchTasks: () => Promise<void>;
  colors: any;
  projectId: string;
  projectMembers: ProjectMember[];
  csfs: CSF[];
  activeCharter?: any;
  taskTargets?: any[];
  onEditTask?: (task: Task) => Promise<void>;
  onRestartTask?: (taskId: string) => Promise<void>;
}

const TaskListView: React.FC<{
  tasks: Task[];
  handleTaskClick: (taskId: string) => Promise<void>;
  colors: any;
}> = ({ tasks, handleTaskClick, colors }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const listStatusColors: Record<string, string> = {
    assigned: colors.statusAssigned || "#6B7280",
    accepted: colors.accepted || "#0D9488",
    "in-progress": colors.statusInProgress || "#2563EB",
    "under-review": colors.statusUnderReview || "#8B5CF6",
    negotiation: colors.warning || "#F59E0B",
    completed: colors.statusCompleted || "#10B981",
    blocked: colors.danger || "#EF4444",
    missed: colors.warning || "#F59E0B",
    rejected: colors.danger || "#EF4444",
    failed: colors.danger || "#EF4444"
  };

  const statusLabels: Record<string, string> = {
    assigned: "Assigned",
    accepted: "Accepted",
    "in-progress": "In Progress",
    "under-review": "Review",
    negotiation: "Negotiation",
    completed: "Completed",
    blocked: "Blocked",
    missed: "Missed",
    rejected: "Rejected",
    failed: "Failed"
  };

  const isOverdue = (task: Task) => {
    if (!task.deadline || task.status === "completed") return false;
    const deadline = new Date(task.deadline);
    const today = new Date();
    deadline.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return deadline < today;
  };

  const getPriorityConfig = (priority: Task["priority"]) => {
    const priorityColors = {
      high: colors.priorityHigh || "#C88278",
      medium: colors.priorityMedium || "#CCA055",
      low: colors.priorityLow || "#879D73"
    };

    switch (priority) {
      case "high":
        return {
          bgColor: `${priorityColors.high}18`,
          textColor: priorityColors.high,
          borderColor: priorityColors.high
        };
      case "medium":
        return {
          bgColor: `${priorityColors.medium}18`,
          textColor: priorityColors.medium,
          borderColor: priorityColors.medium
        };
      case "low":
        return {
          bgColor: `${priorityColors.low}18`,
          textColor: priorityColors.low,
          borderColor: priorityColors.low
        };
      default:
        return {
          bgColor: `${colors.textTertiary || '#9CA3AF'}12`,
          textColor: colors.textTertiary || "#5A5046",
          borderColor: colors.textTertiary || "#5A5046"
        };
    }
  };

  const filteredTasks = tasks.filter(task => {
    return (task.title || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
      (task.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.assignee || "").toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search tasks by title, desc or assignee..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] transition-all"
          style={{ color: colors.textPrimary }}
        />
      </div>

      {/* Stacked Status Sections */}
      <div className="flex flex-col gap-6">
        {filteredTasks.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
            <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-semibold" style={{ color: colors.textPrimary }}>No tasks found</p>
            <p className="text-xs text-gray-400 mt-1">Try adjusting your search query</p>
          </div>
        ) : (
          Object.keys(statusLabels).map((status) => {
            const label = statusLabels[status];
            const statusColor = listStatusColors[status] || colors.primary;
            
            const tasksInStatus = filteredTasks.filter(task => task.status === status);
            if (tasksInStatus.length === 0) return null;

            return (
              <div key={status} className="flex flex-col gap-2">
                {/* Status Section Header */}
                <div className="flex items-center justify-between px-1 py-1 border-b border-gray-150">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: statusColor }} />
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.textPrimary }}>
                      {label}
                    </span>
                  </div>
                  <span 
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{
                      backgroundColor: `${statusColor}12`,
                      color: statusColor
                    }}
                  >
                    {tasksInStatus.length} {tasksInStatus.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                {/* Tasks List in this status */}
                <div className="flex flex-col gap-3">
                  {tasksInStatus.map((task) => {
                    const priorityConfig = getPriorityConfig(task.priority);
                    const overdue = isOverdue(task);
                    const durationDays = task.duration || 0;

                    return (
                      <div
                        key={task.id}
                        onClick={() => handleTaskClick(task.id)}
                        className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all active:scale-[0.99] cursor-pointer text-left"
                        style={{
                          borderLeft: `4px solid ${statusColor}`
                        }}
                      >
                        {/* Header: Priority and Status badges */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span 
                              className="px-2 py-0.5 rounded text-[9px] font-bold uppercase border"
                              style={{
                                backgroundColor: priorityConfig.bgColor,
                                color: priorityConfig.textColor,
                                borderColor: `${priorityConfig.borderColor}30`
                              }}
                            >
                              {task.priority}
                            </span>
                            
                            {overdue && (
                              <span className="bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded text-[9px] font-bold uppercase flex items-center gap-1">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                Overdue
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Body: Title and Description */}
                        <div>
                          <h3 className="text-sm font-bold leading-tight" style={{ color: colors.textPrimary }}>
                            {task.title}
                          </h3>
                          {task.description && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                              {task.description}
                            </p>
                          )}
                        </div>

                        {/* Footer: Assignee and Deadline info */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100 flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-[9px]"
                              style={{
                                backgroundColor: `${colors.primary}12`,
                                color: colors.primary,
                              }}
                            >
                              {task.assignee ? (
                                <span>
                                  {task.assignee.split(" ").map(n => n[0]).join("")}
                                </span>
                              ) : (
                                <User className="w-2.5 h-2.5" />
                              )}
                            </div>
                            <span className="text-xs font-semibold" style={{ color: colors.textSecondary }}>
                              {task.assignee || "Unassigned"}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            {task.csfId && (
                              <span 
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase"
                                style={{
                                  backgroundColor: `${colors.primary}10`,
                                  color: colors.primary
                                }}
                              >
                                <Tag className="w-2.5 h-2.5" />
                                CSF
                              </span>
                            )}

                            <div className="flex items-center gap-1 text-gray-500">
                              <Calendar className="w-3 h-3" />
                              <span className="text-[11px] font-medium">
                                {task.deadline ? new Date(task.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "-"}
                              </span>
                              <span className="text-[10px] text-gray-400">({durationDays}d)</span>
                            </div>
                            
                            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const TaskViews: React.FC<TaskViewsProps> = React.memo(({
  activeView,
  tasks,
  handleTaskClick,
  getPriorityColor,
  getStatusIcon,
  loading,
  errors,
  fetchTasks,
  colors,
  projectId,
  projectMembers,
  csfs,
  activeCharter,
  taskTargets = [],
  onEditTask, 
  onRestartTask, 
}) => {
  const kanbanStatuses = ["assigned", "accepted", "in-progress", "under-review", "negotiation"];
  const kanbanTasks = tasks.filter(task => kanbanStatuses.includes(task.status));

  const renderView = () => {
    if (loading && tasks.length === 0) {
      return <TasksPageSkeleton />;
    }

    if (errors.tasks && tasks.length === 0) {
      return (
        <div className="bg-white/50 rounded-2xl p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
          <h3 className="text-lg font-bold text-red-500 mb-2">Failed to Load Tasks</h3>
          <p className="text-gray-600 mb-4">{errors.tasks}</p>
          <button onClick={fetchTasks} className="px-6 py-2 bg-[#8B4513] text-white rounded-lg hover:bg-[#D2691E] transition-colors">
            Retry Loading Tasks
          </button>
        </div>
      );
    }

    if (activeView === "gantt") {
      return (
        <GanttView
          tasks={tasks}
          csfs={csfs}
          activeCharter={activeCharter}
          colors={colors}
          handleTaskClick={handleTaskClick}
        />
      );
    }

    return (
      <>
        {/* Desktop View */}
        <div className="hidden xl:block">
          <KanbanView
            tasks={kanbanTasks}
            handleTaskClick={handleTaskClick}
            getPriorityColor={getPriorityColor}
            getStatusIcon={getStatusIcon}
            colors={colors}
          />

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <StatusTabViews
              tasks={tasks}
              handleTaskClick={handleTaskClick}
              getPriorityColor={getPriorityColor}
              onEditTask={onEditTask}
              onRestartTask={onRestartTask}
              projectId={projectId}
              projectMembers={projectMembers}
              csfs={csfs}
              taskTargets={taskTargets}
              onRefreshTasks={fetchTasks}
            />
          </motion.div>
        </div>

        {/* Mobile / Tablet List View */}
        <div className="block xl:hidden">
          <TaskListView
            tasks={tasks}
            handleTaskClick={handleTaskClick}
            colors={colors}
          />
        </div>
      </>
    );
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeView}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        {renderView()}
      </motion.div>
    </AnimatePresence>
  );
});

TaskViews.displayName = "TaskViews";

export default TaskViews;