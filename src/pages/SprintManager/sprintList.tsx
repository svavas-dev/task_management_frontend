// @/pages/SprintManager/sprintList.tsx

import React, { useState } from 'react';
import SprintCard from "@/pages/SprintManager/sprintCard";
import { Sprint } from "@/pages/SprintManager/types/sprint.types";

interface SprintListProps {
  sprints: Sprint[];
  onSprintClick: (sprint: Sprint) => void;
  onCreateClick: () => void;
  taskCounts: Record<string, { total: number; completed: number }>;
}

const SprintList: React.FC<SprintListProps> = ({
  sprints,
  onSprintClick,
  onCreateClick,
  taskCounts
}) => {
  const [filter, setFilter] = useState<'ALL' | 'PLANNED' | 'ACTIVE' | 'COMPLETED'>('ALL');

  const filteredSprints = sprints.filter(sprint => 
    filter === 'ALL' ? true : sprint.status === filter
  );

  const groupedSprints = {
    ACTIVE: filteredSprints.filter(s => s.status === 'ACTIVE'),
    PLANNED: filteredSprints.filter(s => s.status === 'PLANNED'),
    COMPLETED: filteredSprints.filter(s => s.status === 'COMPLETED'),
    ARCHIVED: filteredSprints.filter(s => s.status === 'ARCHIVED')
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Sprints</h2>
        <button
          onClick={onCreateClick}
          className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors font-medium"
        >
          + New Sprint
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {(['ALL', 'ACTIVE', 'PLANNED', 'COMPLETED'] as const).map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === status
                ? 'bg-[var(--primary)] text-white'
                : 'bg-[var(--background)] text-[var(--text-secondary)] hover:bg-[var(--highlight)]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Sprint Groups */}
      <div className="space-y-8">
        {filter === 'ALL' ? (
          <>
            {groupedSprints.ACTIVE.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-[var(--text-tertiary)] mb-3">ACTIVE</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groupedSprints.ACTIVE.map(sprint => (
                    <SprintCard
                      key={sprint.id}
                      sprint={sprint}
                      taskCount={taskCounts[sprint.id]?.total || 0}
                      completedTaskCount={taskCounts[sprint.id]?.completed || 0}
                      onClick={() => onSprintClick(sprint)}
                    />
                  ))}
                </div>
              </div>
            )}

            {groupedSprints.PLANNED.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-[var(--text-tertiary)] mb-3">PLANNED</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groupedSprints.PLANNED.map(sprint => (
                    <SprintCard
                      key={sprint.id}
                      sprint={sprint}
                      taskCount={taskCounts[sprint.id]?.total || 0}
                      completedTaskCount={taskCounts[sprint.id]?.completed || 0}
                      onClick={() => onSprintClick(sprint)}
                    />
                  ))}
                </div>
              </div>
            )}

            {groupedSprints.COMPLETED.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-[var(--text-tertiary)] mb-3">COMPLETED</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groupedSprints.COMPLETED.map(sprint => (
                    <SprintCard
                      key={sprint.id}
                      sprint={sprint}
                      taskCount={taskCounts[sprint.id]?.total || 0}
                      completedTaskCount={taskCounts[sprint.id]?.completed || 0}
                      onClick={() => onSprintClick(sprint)}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSprints.map(sprint => (
              <SprintCard
                key={sprint.id}
                sprint={sprint}
                taskCount={taskCounts[sprint.id]?.total || 0}
                completedTaskCount={taskCounts[sprint.id]?.completed || 0}
                onClick={() => onSprintClick(sprint)}
              />
            ))}
          </div>
        )}

        {filteredSprints.length === 0 && (
          <div className="text-center py-12 text-[var(--text-tertiary)]">
            No sprints found
          </div>
        )}
      </div>
    </div>
  );
};

export default SprintList;