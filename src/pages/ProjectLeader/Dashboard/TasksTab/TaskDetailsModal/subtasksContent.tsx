// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/subtasksContent.tsx
import React from "react";
import {
  ListChecks,
  RefreshCw,
  User,
  Clock,
  ChevronDown,
  ChevronUp,
  Check,
} from "lucide-react";
import { TaskState, Subtask } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";

interface SubtasksContentProps {
  subtasks: Subtask[];
  taskState: TaskState;
  colors: Record<string, string>;
  expandedSubtasks: Record<string, boolean>;
  setExpandedSubtasks: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onMarkComplete: () => void;
  isLoading: boolean;
}

const SubtasksContent: React.FC<SubtasksContentProps> = ({
  subtasks,
  taskState,
  colors,
  expandedSubtasks,
  setExpandedSubtasks,
  onMarkComplete,
  isLoading,
}) => (
  <div className="p-4">
    <div
      className="rounded-xl p-5"
      style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
    >
      <div className="flex items-center gap-2 mb-4">
        <ListChecks size={18} style={{ color: colors.primary }} />
        <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
          Task Outcomes / Subtasks
        </h4>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <RefreshCw className="animate-spin" size={24} style={{ color: colors.primary }} />
        </div>
      ) : subtasks.length > 0 ? (
        <div className="space-y-3">
          {subtasks.map((subtask) => (
            <div
              key={subtask.id}
              className="rounded-lg p-3"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      subtask.status === "completed"
                        ? "bg-green-500"
                        : subtask.status === "in-progress"
                          ? "bg-yellow-500"
                          : subtask.status === "blocked"
                            ? "bg-red-500"
                            : "bg-gray-300"
                    }`}
                  />
                  <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                    {subtask.title}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <User size={12} style={{ color: colors.textTertiary }} />
                  <span className="text-xs" style={{ color: colors.textTertiary }}>
                    {subtask.assignee}
                  </span>
                </div>
              </div>
              <p className="text-xs mb-2" style={{ color: colors.textSecondary }}>
                {subtask.description || 'No description'}
              </p>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Clock size={10} style={{ color: colors.textTertiary }} />
                    <span style={{ color: colors.textTertiary }}>Est: {subtask.estimatedHours}h</span>
                  </div>
                  {subtask.actualHours && (
                    <div className="flex items-center gap-1">
                      <Clock size={10} style={{ color: colors.textTertiary }} />
                      <span style={{ color: subtask.actualHours > subtask.estimatedHours ? colors.danger : colors.textTertiary }}>
                        Actual: {subtask.actualHours}h
                      </span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setExpandedSubtasks(prev => ({ ...prev, [subtask.id]: !prev[subtask.id] }))}
                  className="p-1"
                >
                  {expandedSubtasks[subtask.id] ? (
                    <ChevronUp size={12} style={{ color: colors.textTertiary }} />
                  ) : (
                    <ChevronDown size={12} style={{ color: colors.textTertiary }} />
                  )}
                </button>
              </div>

              {expandedSubtasks[subtask.id] && (
                <div className="mt-3 pt-3 border-t" style={{ borderColor: colors.divider }}>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span style={{ color: colors.textTertiary }}>Status:</span>
                      <span className="ml-2 font-medium capitalize" style={{ color: colors.textPrimary }}>
                        {subtask.status.replace('-', ' ')}
                      </span>
                    </div>
                    <div>
                      <span style={{ color: colors.textTertiary }}>Timeline:</span>
                      <span className="ml-2 font-medium" style={{ color: colors.textPrimary }}>
                        {new Date(subtask.startDate).toLocaleDateString()} - {new Date(subtask.deadline).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span style={{ color: colors.textTertiary }}>Estimated Hours:</span>
                      <span className="ml-2 font-medium" style={{ color: colors.textPrimary }}>
                        {subtask.estimatedHours}h
                      </span>
                    </div>
                    {subtask.actualHours && (
                      <div>
                        <span style={{ color: colors.textTertiary }}>Actual Hours:</span>
                        <span className="ml-2 font-medium" style={{ 
                          color: subtask.actualHours > subtask.estimatedHours ? colors.danger : colors.success 
                        }}>
                          {subtask.actualHours}h
                        </span>
                      </div>
                    )}
                    {subtask.notes && (
                      <div className="col-span-2">
                        <span style={{ color: colors.textTertiary }}>Notes:</span>
                        <p className="mt-1" style={{ color: colors.textSecondary }}>{subtask.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6">
          <ListChecks size={32} className="mx-auto mb-2 opacity-30" style={{ color: colors.textTertiary }} />
          <p style={{ color: colors.textTertiary }} className="text-sm">No outcomes defined for this task</p>
        </div>
      )}

      {/* Complete Task Button - Only for IN_PROGRESS */}
      {taskState === "IN_PROGRESS" && !isLoading && subtasks.length > 0 && (
        <div className="mt-4 pt-4 border-t" style={{ borderColor: colors.divider }}>
          <button
            onClick={onMarkComplete}
            className="w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.success, color: "white" }}
          >
            <Check size={16} />
            Mark Task as Complete
          </button>
          <p className="text-xs text-center mt-2" style={{ color: colors.textTertiary }}>
            This will move the task to "Under Review" for leader approval
          </p>
        </div>
      )}
    </div>
  </div>
);

export default SubtasksContent;