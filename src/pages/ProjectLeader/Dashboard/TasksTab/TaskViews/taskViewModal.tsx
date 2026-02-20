// @/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/taskViewModal.tsx
import React from "react";
import { motion } from "framer-motion";
import { X, Calendar, Tag, FileText, Clock } from "lucide-react";
import { Task } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";

interface TaskViewModalProps {
  task: Task;
  onClose: () => void;
  colors: {
    surface: string;
    border: string;
    divider: string;
    cardBg: string;
    primary: string;
    textPrimary: string;
    textSecondary: string;
    textTertiary: string;
    warmBrown: string;
    deepGreen: string;
    highlight: string;
    gradientPrimary: string;
  };
}

const TaskViewModal: React.FC<TaskViewModalProps> = ({
  task,
  onClose,
  colors
}) => {
  // Calculate duration between dates
  const getDuration = () => {
    if (task.startDate && task.deadline) {
      const start = new Date(task.startDate);
      const end = new Date(task.deadline);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;
    }
    return 'Not specified';
  };

  // Get priority color
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'high':
        return { bg: 'rgba(200, 130, 120, 0.1)', text: 'rgb(200, 130, 120)', border: 'rgba(200, 130, 120, 0.2)' };
      case 'medium':
        return { bg: 'rgba(204, 160, 85, 0.1)', text: 'rgb(204, 160, 85)', border: 'rgba(204, 160, 85, 0.2)' };
      case 'low':
        return { bg: 'rgba(135, 157, 115, 0.1)', text: 'rgb(135, 157, 115)', border: 'rgba(135, 157, 115, 0.2)' };
      default:
        return { bg: `${colors.primary}10`, text: colors.primary, border: `${colors.primary}20` };
    }
  };

  const priorityStyle = getPriorityStyle(task.priority);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100]"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-[101] p-4"
        style={{ pointerEvents: 'none' }}
      >
        <div 
          className="rounded-xl shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col pointer-events-auto"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 24px 48px rgba(0, 0, 0, 0.15)`
          }}
        >
          {/* Header - More compact */}
          <div 
            className="px-4 py-3 border-b"
            style={{ 
              borderColor: colors.divider,
              backgroundColor: colors.cardBg
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="p-1.5 rounded-lg"
                  style={{ 
                    backgroundColor: `${colors.primary}10`,
                    color: colors.primary
                  }}
                >
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="text-base font-semibold" style={{ color: colors.textPrimary }}>
                    Task Details
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                    View task information
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg transition-colors hover:bg-opacity-10"
                style={{ 
                  backgroundColor: 'transparent',
                  color: colors.textSecondary
                }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Body - More compact padding */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-4">
              {/* Title and Priority - More compact */}
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: colors.textSecondary }}>
                    Task Title
                  </label>
                  <h2 className="text-base font-semibold line-clamp-2" style={{ color: colors.textPrimary }}>
                    {task.title}
                  </h2>
                </div>
                <div 
                  className="px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap"
                  style={{ 
                    backgroundColor: priorityStyle.bg,
                    color: priorityStyle.text,
                    border: `1px solid ${priorityStyle.border}`
                  }}
                >
                  {task.priority.toUpperCase()}
                </div>
              </div>

              {/* Status Badge - More compact */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: colors.textSecondary }}>
                  Current Status
                </label>
                <div 
                  className="inline-flex items-center gap-2 px-2 py-1 rounded-lg text-xs capitalize"
                  style={{ 
                    backgroundColor: `${colors.warmBrown}10`,
                    color: colors.warmBrown,
                    border: `1px solid ${colors.warmBrown}20`
                  }}
                >
                  {task.status}
                </div>
              </div>

              {/* Description - More compact */}
              {task.description && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: colors.textSecondary }}>
                    Description
                  </label>
                  <div 
                    className="p-3 rounded-lg text-sm leading-relaxed max-h-24 overflow-y-auto"
                    style={{ 
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  >
                    {task.description}
                  </div>
                </div>
              )}

              {/* Expected Outcomes - More compact */}
              {task.expectedOutcome && task.expectedOutcome.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: colors.textSecondary }}>
                    Expected Outcomes
                  </label>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {task.expectedOutcome.map((outcome, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 p-2 rounded-lg"
                        style={{ 
                          backgroundColor: colors.cardBg,
                          border: `1px solid ${colors.border}`
                        }}
                      >
                        <div 
                          className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-medium flex-shrink-0 mt-0.5"
                          style={{ 
                            backgroundColor: `${colors.primary}15`,
                            color: colors.primary
                          }}
                        >
                          {index + 1}
                        </div>
                        <span className="text-xs" style={{ color: colors.textPrimary }}>
                          {outcome}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dates Grid - More compact */}
              <div className="grid grid-cols-3 gap-2">
                <div 
                  className="p-2 rounded-lg"
                  style={{ 
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.border}`
                  }}
                >
                  <div className="flex items-center gap-1 mb-1">
                    <Calendar size={12} style={{ color: colors.primary }} />
                    <span className="text-[10px] font-medium" style={{ color: colors.textSecondary }}>
                      Start
                    </span>
                  </div>
                  <span className="text-xs font-medium line-clamp-1" style={{ color: colors.textPrimary }}>
                    {task.startDate ? new Date(task.startDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    }) : 'Not set'}
                  </span>
                </div>

                <div 
                  className="p-2 rounded-lg"
                  style={{ 
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.border}`
                  }}
                >
                  <div className="flex items-center gap-1 mb-1">
                    <Calendar size={12} style={{ color: colors.primary }} />
                    <span className="text-[10px] font-medium" style={{ color: colors.textSecondary }}>
                      End
                    </span>
                  </div>
                  <span className="text-xs font-medium line-clamp-1" style={{ color: colors.textPrimary }}>
                    {task.deadline ? new Date(task.deadline).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    }) : 'Not set'}
                  </span>
                </div>

                <div 
                  className="p-2 rounded-lg"
                  style={{ 
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.border}`
                  }}
                >
                  <div className="flex items-center gap-1 mb-1">
                    <Clock size={12} style={{ color: colors.primary }} />
                    <span className="text-[10px] font-medium" style={{ color: colors.textSecondary }}>
                      Duration
                    </span>
                  </div>
                  <span className="text-xs font-medium line-clamp-1" style={{ color: colors.textPrimary }}>
                    {getDuration()}
                  </span>
                </div>
              </div>

              {/* Assignee - More compact */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: colors.textSecondary }}>
                  Assigned To
                </label>
                <div className="flex items-center gap-2 p-2 rounded-lg" style={{ 
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.border}`
                }}>
                  <div 
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
                    style={{ 
                      backgroundColor: colors.primary,
                      color: colors.surface
                    }}
                  >
                    {task.assignee ? task.assignee.split(" ").map(n => n[0]).join("") : '?'}
                  </div>
                  <div>
                    <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                      {task.assignee || 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>

              {/* CSF - More compact */}
              {task.csfId && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: colors.textSecondary }}>
                    Linked CSF
                  </label>
                  <div className="flex items-center gap-2 p-2 rounded-lg" style={{ 
                    backgroundColor: `${colors.deepGreen}10`,
                    border: `1px solid ${colors.deepGreen}20`
                  }}>
                    <Tag size={12} style={{ color: colors.deepGreen }} />
                    <span className="text-xs font-medium" style={{ color: colors.deepGreen }}>
                      CSF #{task.csfId}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer - Just close button */}
          <div 
            className="px-4 py-3 border-t"
            style={{ 
              borderColor: colors.divider,
              backgroundColor: colors.cardBg
            }}
          >
            <button
              onClick={onClose}
              className="w-full px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 hover:opacity-80"
              style={{ 
                backgroundColor: colors.primary,
                color: colors.surface
              }}
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default TaskViewModal;