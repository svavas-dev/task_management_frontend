// @/pages/SprintManager/TaskCard.tsx

import React, { useState } from 'react';
import { Task, TaskStatus } from "@/pages/SprintManager/types/sprint.types";
import StatusBadge from "@/pages/SprintManager/statusBadge";
import { PRIORITY_COLORS } from "@/pages/SprintManager/utils/constants";

interface TaskCardProps {
  task: Task;
  onClick?: (task: Task) => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
  showStatusDropdown?: boolean;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (taskId: string, selected: boolean) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onClick,
  onStatusChange,
  showStatusDropdown = false,
  selectable = false,
  selected = false,
  onSelect
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const priorityColor = PRIORITY_COLORS[task.priority];

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    onSelect?.(task.id, e.target.checked);
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    onStatusChange?.(task.id, newStatus);
    setShowDropdown(false);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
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
    "FAILED"
  ];

  return (
    <div
      onClick={() => onClick?.(task)}
      className="bg-[var(--card-bg)] border border-[var(--border)] rounded-lg p-4 hover:shadow-md transition-all duration-200 cursor-pointer relative group"
      style={{
        boxShadow: 'var(--shadow)'
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {selectable && (
              <input
                type="checkbox"
                checked={selected}
                onChange={handleCheckboxChange}
                onClick={(e) => e.stopPropagation()}
                className="rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--primary-light)]"
              />
            )}
            <span className="text-xs font-mono text-[var(--text-tertiary)]">{task.id}</span>
            <span 
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: `${priorityColor}20`,
                color: priorityColor,
                border: `1px solid ${priorityColor}30`
              }}
            >
              {task.priority}
            </span>
          </div>
          
          <h4 className="text-[var(--text-primary)] font-medium mb-2">{task.title}</h4>
          
          {task.description && (
            <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2">
              {task.description}
            </p>
          )}
          
          <div className="flex items-center gap-3 text-xs text-[var(--text-tertiary)]">
            {task.assignee && (
              <span className="flex items-center gap-1">
                <span className="w-5 h-5 rounded-full bg-[var(--highlight)] flex items-center justify-center text-[var(--text-secondary)]">
                  {task.assignee.charAt(0)}
                </span>
                {task.assignee}
              </span>
            )}
            
            {task.storyPoints && (
              <span className="flex items-center gap-1">
                <span className="text-lg leading-none">📊</span>
                {task.storyPoints} pts
              </span>
            )}
            
            <span className="flex items-center gap-1">
              <span className="text-lg leading-none">🔄</span>
              {formatDate(task.updatedAt)}
            </span>
          </div>
        </div>
        
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          {showStatusDropdown ? (
            <>
              <div 
                onClick={() => setShowDropdown(!showDropdown)}
                className="cursor-pointer"
              >
                <StatusBadge status={task.status} />
              </div>
              
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-lg z-10 py-1">
                  {taskStatusValues.map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(status)}
                      className="w-full text-left px-4 py-2 text-sm hover:bg-[var(--highlight)] transition-colors"
                      style={{
                        color: status === task.status ? 'var(--primary)' : 'var(--text-secondary)'
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <StatusBadge status={task.status} />
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;