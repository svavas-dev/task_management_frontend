// @/pages/SprintManager/sprintHeader.tsx

import React from 'react';
import { Sprint } from "@/pages/SprintManager/types/sprint.types";
import ProgressBar from "@/pages/SprintManager/progressBar";
import { SPRINT_STATUS_COLORS } from "@/pages/SprintManager/utils/constants";

interface SprintHeaderProps {
  sprint: Sprint;
  onStatusChange?: (status: Sprint['status']) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  taskStats: {
    total: number;
    completed: number;
    pointsCompleted: number;
    pointsTotal: number;
  };
}

const SprintHeader: React.FC<SprintHeaderProps> = ({
  sprint,
  onStatusChange,
  onEdit,
  onDelete,
  taskStats
}) => {
  const progress = taskStats.total > 0 ? (taskStats.completed / taskStats.total) * 100 : 0;
  const pointsProgress = taskStats.pointsTotal > 0 
    ? Math.round((taskStats.pointsCompleted / taskStats.pointsTotal) * 100) 
    : 0;

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  const getDaysRemaining = () => {
    const today = new Date();
    const end = new Date(sprint.deadline);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysRemaining();

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-6 mb-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">{sprint.name}</h2>
            <span 
              className="px-3 py-1 text-sm rounded-full"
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
            <p className="text-[var(--text-secondary)] mb-2">Goal: {sprint.goal}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-[var(--text-tertiary)]">
            <span>📅 {formatDate(sprint.startDate)} - {formatDate(sprint.deadline)}</span>
            {sprint.status === 'ACTIVE' && (
              <span className={daysRemaining < 3 ? 'text-[var(--danger)]' : 'text-[var(--text-secondary)]'}>
                ⏳ {daysRemaining} days remaining
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {sprint.status === 'PLANNED' && (
            <button
              onClick={() => onStatusChange?.('ACTIVE')}
              className="px-4 py-2 bg-[var(--success)] text-white rounded-lg hover:opacity-90 transition-colors text-sm font-medium"
            >
              Start Sprint
            </button>
          )}
          {sprint.status === 'ACTIVE' && (
            <button
              onClick={() => onStatusChange?.('COMPLETED')}
              className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors text-sm font-medium"
            >
              Complete Sprint
            </button>
          )}
          <button
            onClick={onEdit}
            className="px-4 py-2 bg-[var(--highlight)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--border)] transition-colors text-sm font-medium"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="px-4 py-2 bg-[var(--danger)] text-white rounded-lg hover:opacity-90 transition-colors text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="bg-[var(--background)] rounded-lg p-4">
          <div className="text-sm text-[var(--text-tertiary)] mb-1">Tasks</div>
          <div className="text-2xl font-bold text-[var(--text-primary)]">
            {taskStats.completed}/{taskStats.total}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">
            {Math.round(progress)}% complete
          </div>
        </div>

        <div className="bg-[var(--background)] rounded-lg p-4">
          <div className="text-sm text-[var(--text-tertiary)] mb-1">Story Points</div>
          <div className="text-2xl font-bold text-[var(--text-primary)]">
            {taskStats.pointsCompleted}/{taskStats.pointsTotal}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">
            {pointsProgress}% completed
          </div>
        </div>

        <div className="bg-[var(--background)] rounded-lg p-4">
          <div className="text-sm text-[var(--text-tertiary)] mb-1">Velocity</div>
          <div className="text-2xl font-bold text-[var(--text-primary)]">
            {taskStats.pointsCompleted}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">
            points completed
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <ProgressBar progress={progress} height="lg" showLabel />
    </div>
  );
};

export default SprintHeader;