// @/pages/SprintManager/sprintCard.tsx

import React from 'react';
import { Sprint } from "@/pages/SprintManager/types/sprint.types";
import { SPRINT_STATUS_COLORS } from "@/pages/SprintManager/utils/constants";

interface SprintCardProps {
  sprint: Sprint;
  taskCount: number;
  completedTaskCount: number;
  onClick?: () => void;
}

const SprintCard: React.FC<SprintCardProps> = ({
  sprint,
  taskCount,
  completedTaskCount,
  onClick
}) => {
  const progress = taskCount > 0 ? (completedTaskCount / taskCount) * 100 : 0;

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
  };

  return (
    <div
      onClick={onClick}
      className="bg-[var(--card-bg)] border border-[var(--border)] rounded-lg p-5 hover:shadow-md transition-all duration-200 cursor-pointer"
      style={{
        boxShadow: 'var(--shadow)'
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">{sprint.name}</h3>
        <span 
          className="px-2 py-1 text-xs rounded-full"
          style={{
            backgroundColor: `${SPRINT_STATUS_COLORS[sprint.status]}20`,
            color: SPRINT_STATUS_COLORS[sprint.status],
            border: `1px solid ${SPRINT_STATUS_COLORS[sprint.status]}30`
          }}
        >
          {sprint.status}
        </span>
      </div>

      {sprint.goal && (
        <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2">{sprint.goal}</p>
      )}

      <div className="flex items-center gap-3 text-xs text-[var(--text-tertiary)] mb-3">
        <span>📅 {formatDate(sprint.startDate)} - {formatDate(sprint.deadline)}</span>
        <span>📊 {taskCount} tasks</span>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-[var(--text-secondary)]">Progress</span>
          <span className="text-[var(--text-primary)] font-medium">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-1.5 bg-[var(--highlight)] rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progress}%`,
              backgroundColor: progress === 100 ? 'var(--success)' : 'var(--primary)'
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SprintCard;