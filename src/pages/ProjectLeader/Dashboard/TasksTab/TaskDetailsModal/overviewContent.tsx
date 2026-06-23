import React from "react";
import {
  FileText,
  Flag,
  Calendar,
  Target,
  User,
  RefreshCw,
} from "lucide-react";
import { TaskDetails } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { TaskState, Subtask } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";

interface OverviewContentProps {
  task: TaskDetails;
  taskState?: TaskState;
  colors: Record<string, string>;
  subtasks: Subtask[];
  expectedOutcomes: string[];
  isLoadingSubtasks: boolean;
  onMarkComplete?: () => void;
  onAcceptWork?: () => void;
  duration: number;
  resolveMemberName?: (userId?: string) => string;
}

const OverviewContent: React.FC<OverviewContentProps> = ({
  task,
  colors,
  subtasks,
  expectedOutcomes,
  isLoadingSubtasks,
  duration,
  resolveMemberName,
}) => {
  // Helper to safely render CSF
  const renderCSF = () => {
    if (!task.csf) return null;
    if (typeof task.csf === 'string') return task.csf;
    if (typeof task.csf === 'object' && task.csf !== null) {
      return (task.csf as { name?: string }).name || 'Linked CSF';
    }
    return 'Linked CSF';
  };

  // Helper to render assignee safely
  const renderAssignee = () => {
    // Try to resolve using assigneeIds array first
    if (task.assigneeIds && Array.isArray(task.assigneeIds) && task.assigneeIds.length > 0) {
      if (resolveMemberName) {
        const resolvedNames = task.assigneeIds
          .map(id => resolveMemberName(id))
          .filter(name => name && (name.split('-').length - 1) < 3 && !name.startsWith("User-"));
        if (resolvedNames.length > 0) {
          return resolvedNames.length > 1
            ? `${resolvedNames[0]} +${resolvedNames.length - 1} others`
            : resolvedNames[0];
        }
      }
    }

    if (!task.assignee) return 'Unassigned';
    
    let rawAssignee = 'Unassigned';
    if (typeof task.assignee === 'string') {
      rawAssignee = task.assignee;
    } else if (typeof task.assignee === 'object' && task.assignee !== null) {
      rawAssignee = (task.assignee as { name?: string }).name || (task.assignee as { id?: string }).id || 'Unassigned';
    }

    if (resolveMemberName) {
      return resolveMemberName(rawAssignee);
    }
    return rawAssignee;
  };

  // Helper to get assignee initials
  const getAssigneeInitials = () => {
    const assignee = renderAssignee();
    return assignee !== 'Unassigned' 
      ? assignee.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
      : 'NA';
  };

  return (
    <div className="p-5">
      {/* Basic Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="lg:col-span-2">
          {/* Description */}
          <div
            className="rounded-xl p-4 mb-4"
            style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <FileText size={16} style={{ color: colors.primary }} />
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                Description
              </h4>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
              {task.description || 'No description provided'}
            </p>
          </div>

          {/* Expected Outcomes */}
          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Flag size={16} style={{ color: colors.primary }} />
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                Expected Outcomes
              </h4>
            </div>
            
            {isLoadingSubtasks ? (
              <div className="flex justify-center py-4">
                <RefreshCw className="animate-spin" size={20} style={{ color: colors.primary }} />
              </div>
            ) : expectedOutcomes.length > 0 ? (
              <div className="space-y-2">
                {expectedOutcomes.map((outcome, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div
                      className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                      style={{ backgroundColor: colors.primary }}
                    />
                    <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
                      {outcome}
                    </p>
                  </div>
                ))}
              </div>
            ) : subtasks.length > 0 ? (
              <div className="space-y-2">
                {subtasks.map((subtask) => (
                  <div key={subtask.id} className="flex items-start gap-2">
                    <div
                      className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                        subtask.status === 'completed' ? 'bg-green-500' : 
                        subtask.status === 'in-progress' ? 'bg-yellow-500' : 'bg-gray-400'
                      }`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                        {subtask.title}
                      </p>
                      <p className="text-xs" style={{ color: colors.textTertiary }}>
                        Status: {subtask.status.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} • Assignee: {resolveMemberName ? resolveMemberName(subtask.assignee) : subtask.assignee}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: colors.textTertiary }}>
                {task.expectedOutcome || 'No expected outcomes specified'}
              </p>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Timeline */}
          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Calendar size={16} style={{ color: colors.primary }} />
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                Timeline
              </h4>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-xs" style={{ color: colors.textTertiary }}>Start Date:</span>
                <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                  {task.startDate ? new Date(task.startDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  }) : "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs" style={{ color: colors.textTertiary }}>End Date:</span>
                <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                  {task.deadline ? new Date(task.deadline).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  }) : "N/A"}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t" style={{ borderColor: colors.divider }}>
                <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>Total Duration:</span>
                <span className="text-xs font-semibold" style={{ color: colors.primary }}>
                  {duration} {duration === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>
          </div>

          {/* CSF */}
          {task.csf && (
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Target size={16} style={{ color: colors.primary }} />
                <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                  Linked CSF
                </h4>
              </div>
              <p className="text-sm font-medium" style={{ color: colors.textSecondary }}>
                {renderCSF()}
              </p>
            </div>
          )}

          {/* Assignee */}
          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <User size={16} style={{ color: colors.primary }} />
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                Task Assignee
              </h4>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{ background: colors.gradientPrimary }}
              >
                {getAssigneeInitials()}
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                  {renderAssignee()}
                </p>
                <p className="text-xs" style={{ color: colors.textTertiary }}>
                  {task.assigneeRole || 'Team Member'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewContent;