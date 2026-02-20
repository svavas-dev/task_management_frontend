// @/components/kanban/KanbanView.tsx
import React, { useState } from "react";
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
  Calendar
} from "lucide-react";
import { KanbanViewProps, Task } from "./types";

const KanbanView: React.FC<KanbanViewProps> = ({
  tasks = [],
  handleTaskClick,
}) => {
  const [expandedColumns, setExpandedColumns] = useState<Record<string, boolean>>({
    "assigned": true,
    "in-progress": true,
    "under-review": true,
    "completed": true
  });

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
    statusAssigned: "rgb(181, 153, 127)",     // Warm taupe
    statusInProgress: "rgb(206, 158, 106)",   // Warm amber-brown
    statusUnderReview: "rgb(156, 141, 124)",  // Cool taupe
    statusCompleted: "rgb(135, 157, 115)",    // Muted sage green
    
    // Priority colors
    priorityHigh: "rgb(200, 130, 120)",       // Muted coral
    priorityMedium: "rgb(204, 160, 85)",      // Golden amber
    priorityLow: "rgb(135, 157, 115)",        // Muted sage green
    
    // UI elements
    border: "rgba(139, 105, 73, 0.15)",
    divider: "rgba(139, 105, 73, 0.08)",
    shadow: "rgba(0, 0, 0, 0.03)",
    shadowStrong: "rgba(0, 0, 0, 0.08)",
    highlight: "rgba(245, 240, 233, 0.6)",
    danger: "rgb(200, 130, 120)",
    
    // Gradients
    gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
    gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
    gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.8), rgba(245, 240, 233, 0.6))",
  };

  // Enhanced status colors with urgency indicators
  const statusConfig = {
    "assigned": { 
      title: "Assigned", 
      subtitle: "Ready to start",
      color: colors.statusAssigned,
      bgColor: `${colors.statusAssigned}15`,
      icon: <Target size={16} />,
      iconColor: colors.statusAssigned,
      urgency: "normal" as const
    },
    "in-progress": { 
      title: "In Progress", 
      subtitle: "Active development",
      color: colors.statusInProgress,
      bgColor: `${colors.statusInProgress}15`,
      icon: <PlayCircle size={16} />,
      iconColor: colors.statusInProgress,
      urgency: "medium" as const
    },
    "under-review": { 
      title: "Under Review", 
      subtitle: "Quality assessment",
      color: colors.statusUnderReview,
      bgColor: `${colors.statusUnderReview}15`,
      icon: <Eye size={16} />,
      iconColor: colors.statusUnderReview,
      urgency: "high" as const
    },
    "completed": { 
      title: "Completed", 
      subtitle: "Finished & delivered",
      color: colors.statusCompleted,
      bgColor: `${colors.statusCompleted}15`,
      icon: <Award size={16} />,
      iconColor: colors.statusCompleted,
      urgency: "completed" as const
    },
  };

  // Get priority icon and style
  const getPriorityConfig = (priority: Task["priority"]) => {
    switch (priority) {
      case "high":
        return {
          icon: <AlertTriangle size={10} />,
          bgColor: `${colors.priorityHigh}20`,
          textColor: colors.priorityHigh,
          borderColor: colors.priorityHigh
        };
      case "medium":
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${colors.priorityMedium}20`,
          textColor: colors.priorityMedium,
          borderColor: colors.priorityMedium
        };
      case "low":
        return {
          icon: <CheckCircle size={10} />,
          bgColor: `${colors.priorityLow}20`,
          textColor: colors.priorityLow,
          borderColor: colors.priorityLow
        };
      default:
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${colors.textTertiary}20`,
          textColor: colors.textTertiary,
          borderColor: colors.textTertiary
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

  const filteredTasks = tasks.filter(task => 
    ["assigned", "in-progress", "under-review", "completed"].includes(task.status)
  );

  const TaskCard = ({ task }: { task: Task }) => {
    const config = statusConfig[task.status as keyof typeof statusConfig];
    const priorityConfig = getPriorityConfig(task.priority);
    const overdue = isOverdue(task);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ 
          y: -2,
          boxShadow: `0 8px 20px ${colors.shadowStrong}`,
          borderColor: overdue ? colors.danger : config.color
        }}
        onClick={() => handleTaskClick(task.id)}
        className="rounded-lg cursor-pointer transition-all duration-200 group"
        style={{ 
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          borderLeft: `4px solid ${overdue ? colors.danger : config.color}`,
          boxShadow: `0 2px 6px ${colors.shadow}`,
        }}
      >
        <div className="p-3.5">
          {/* Compact Header with Priority and Status */}
          <div className="flex justify-between items-start mb-2.5">
            {/* Priority Badge */}
            <div className="flex items-center gap-1.5">
              <div 
                className="flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold"
                style={{ 
                  backgroundColor: priorityConfig.bgColor,
                  color: priorityConfig.textColor,
                  border: `1px solid ${priorityConfig.borderColor}30`
                }}
              >
                {priorityConfig.icon}
                <span className="uppercase text-[10px]">{task.priority}</span>
              </div>
              
              {/* Overdue Badge */}
              {overdue && (
                <div 
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-semibold"
                  style={{ 
                    backgroundColor: `${colors.danger}15`,
                    color: colors.danger,
                    border: `1px solid ${colors.danger}30`
                  }}
                >
                  <AlertTriangle size={9} />
                  <span className="text-[10px]">Overdue</span>
                </div>
              )}
            </div>
            
            {/* Status Icon */}
            <div 
              className="p-1.5 rounded-md"
              style={{ 
                backgroundColor: config.bgColor,
                color: config.color
              }}
            >
              {config.icon}
            </div>
          </div>

          {/* Compact Task Title */}
          <h3 
            className="font-semibold text-sm mb-2 line-clamp-2 leading-snug"
            style={{ color: colors.textPrimary }}
          >
            {task.title}
          </h3>

          {/* Compact Description - only show if exists */}
          {task.description && (
            <p 
              className="text-xs mb-3 line-clamp-2 leading-relaxed"
              style={{ color: colors.textSecondary }}
            >
              {task.description}
            </p>
          )}

          {/* Compact Meta Information */}
          <div className="pt-2.5" style={{ borderTop: `1px solid ${colors.divider}` }}>
            <div className="flex items-center justify-between">
              {/* Assignee with smaller avatar */}
              <div className="flex items-center gap-1.5">
                <div 
                  className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 text-xs font-semibold"
                  style={{ 
                    background: colors.gradientPrimary,
                    color: 'white'
                  }}
                >
                  {task.assignee ? (
                    <span>
                      {task.assignee.split(" ").map(n => n[0]).join("")}
                    </span>
                  ) : (
                    <User size={10} />
                  )}
                </div>
                <span 
                  className="text-xs truncate max-w-[70px] font-medium"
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
                    color: overdue ? colors.danger : colors.textSecondary 
                  }}
                >
                  {task.deadline
                    ? new Date(task.deadline).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "No date"}
                </span>
              </div>
            </div>

            {/* Tags and CSF - even more compact */}
            <div className="flex items-center justify-between mt-2">
              {task.csfId && (
                <div 
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium"
                  style={{ 
                    backgroundColor: `${colors.primary}10`,
                    color: colors.primary
                  }}
                >
                  <Tag size={8} />
                  <span>CSF</span>
                </div>
              )}
              
              {/* Duration indicator */}
              <div className="flex items-center gap-1">
                <Calendar size={10} style={{ color: colors.textTertiary }} />
                <span 
                  className="text-[10px] font-medium"
                  style={{ color: colors.textTertiary }}
                >
                  {task.duration || 0}d
                </span>
              </div>
              
              <ChevronRight 
                size={14} 
                className="transition-all opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5"
                style={{ color: colors.primary }}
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
        className="h-32 rounded-lg flex flex-col items-center justify-center p-5"
        style={{ 
          backgroundColor: colors.cardBg,
          border: `1.5px dashed ${colors.border}`,
        }}
      >
        <div 
          className="mb-2 opacity-40"
          style={{ color: config.color }}
        >
          {config.icon}
        </div>
        <p 
          className="text-xs font-medium text-center"
          style={{ color: colors.textSecondary }}
        >
          No tasks in {config.title}
        </p>
        <p 
          className="text-[10px] text-center mt-1"
          style={{ color: colors.textTertiary }}
        >
          {config.subtitle}
        </p>
      </motion.div>
    );
  };

  const KanbanColumn = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    const columnTasks = filteredTasks.filter(t => t.status === status);
    const isExpanded = expandedColumns[status];
    
    return (
      <div className="flex flex-col h-full">
        {/* Compact Column Header */}
        <motion.div
          whileHover={{ y: -1 }}
          onClick={() => setExpandedColumns(prev => ({ ...prev, [status]: !prev[status] }))}
          className="rounded-xl p-3.5 mb-3 cursor-pointer transition-all"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 2px 4px ${colors.shadow}`
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="p-2 rounded-lg"
                style={{ 
                  background: config.bgColor,
                  color: config.color 
                }}
              >
                {config.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 
                    className="font-bold text-sm"
                    style={{ color: colors.textPrimary }}
                  >
                    {config.title}
                  </h3>
                  <div 
                    className="px-2 py-0.5 rounded-md text-xs font-semibold"
                    style={{ 
                      backgroundColor: config.bgColor,
                      color: config.color 
                    }}
                  >
                    {columnTasks.length}
                  </div>
                </div>
                <p 
                  className="text-[11px] mt-0.5"
                  style={{ color: colors.textTertiary }}
                >
                  {config.subtitle}
                </p>
              </div>
            </div>
            <motion.div 
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              style={{ color: colors.primary }}
            >
              {isExpanded ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
            </motion.div>
          </div>
        </motion.div>

        {/* Compact Task List */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-1 space-y-2.5 overflow-y-auto pr-1 custom-scrollbar"
              style={{ maxHeight: "calc(100vh - 280px)" }}
            >
              {columnTasks.length > 0 ? (
                columnTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))
              ) : (
                <EmptyColumn status={status} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="min-h-screen p-4 md:p-6" style={{ backgroundColor: colors.background }}>
      <div className="max-w-[2000px] mx-auto">
        {/* Main Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {Object.keys(statusConfig).map((status) => (
            <KanbanColumn key={status} status={status} />
          ))}
        </div>

        {/* Compact Executive Summary Footer */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6"
        >
          <div 
            className="rounded-xl p-4"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 4px 12px ${colors.shadow}`
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div 
                  className="p-2 rounded-lg"
                  style={{ 
                    background: colors.gradientPrimary,
                    color: 'white'
                  }}
                >
                  <BarChart3 size={16} />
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
                    {filteredTasks.length} active tasks • {filteredTasks.filter(t => isOverdue(t)).length} overdue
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
                      ? Math.round((filteredTasks.filter(t => t.status === "completed").length / filteredTasks.length) * 100)
                      : 0}%
                  </div>
                  <p 
                    className="text-[10px] font-medium mt-0.5 uppercase tracking-wider"
                    style={{ color: colors.textTertiary }}
                  >
                    Completed
                  </p>
                </div>
                <div className="text-center">
                  <div 
                    className="text-lg font-bold"
                    style={{ color: colors.statusInProgress }}
                  >
                    {filteredTasks.filter(t => t.status === "in-progress").length}
                  </div>
                  <p 
                    className="text-[10px] font-medium mt-0.5 uppercase tracking-wider"
                    style={{ color: colors.textTertiary }}
                  >
                    In Progress
                  </p>
                </div>
                <div className="text-center">
                  <div 
                    className="text-lg font-bold"
                    style={{ color: colors.statusUnderReview }}
                  >
                    {filteredTasks.filter(t => t.status === "under-review").length}
                  </div>
                  <p 
                    className="text-[10px] font-medium mt-0.5 uppercase tracking-wider"
                    style={{ color: colors.textTertiary }}
                  >
                    Under Review
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Custom scrollbar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: ${colors.background};
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${colors.border};
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${colors.textTertiary};
        }
      `}</style>
    </div>
  );
};

export default KanbanView;