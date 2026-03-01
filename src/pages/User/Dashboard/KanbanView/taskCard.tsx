// @/pages/User/Dashboard/KanbanView/taskCard.tsx
import React from "react";
import { motion } from "framer-motion";
import { Tag, User, Clock, Calendar, ChevronRight, AlertTriangle, AlertCircle, CheckCircle } from "lucide-react";
import { Task } from "@/pages/User/Dashboard/types";
import { StatusConfig } from "@/pages/User/Dashboard/KanbanView/types";

interface TaskCardProps {
  task: Task;
  colors: any;
  statusConfig: Record<string, StatusConfig>;
  onClick: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, colors, statusConfig, onClick }) => {
  const config = statusConfig[task.status];
  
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

  const isOverdue = (task: Task) => {
    if (!task.deadline || task.status === "completed") return false;
    return new Date(task.deadline) < new Date();
  };

  const getDurationInDays = (task: Task) => {
    if (task.startDate && task.deadline) {
      const start = new Date(task.startDate);
      const end = new Date(task.deadline);
      return Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    }
    return task.duration || 0;
  };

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
      onClick={() => onClick(task.id)}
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
                border: `1px solid ${priorityConfig.borderColor}40`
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
                  border: `1px solid ${colors.danger}30`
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
              color: config.color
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
        <div className="pt-2" style={{ borderTop: `1px solid ${colors.divider}` }}>
          <div className="flex items-center justify-between">
            {/* Assignee with smaller avatar */}
            <div className="flex items-center gap-1.5">
              <div 
                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ 
                  backgroundColor: `${colors.primary}15`,
                  color: colors.primary,
                  fontSize: '10px'
                }}
              >
                {task.assignee ? (
                  <span className="font-semibold">
                    {task.assignee.split(" ").map(n => n[0]).join("")}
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
                  color: overdue ? colors.danger : colors.textPrimary 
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
                  color: colors.primary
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