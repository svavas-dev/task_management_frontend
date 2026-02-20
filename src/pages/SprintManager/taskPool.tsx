// @/pages/SprintManager/taskPool.tsx

import React, { useState } from 'react';
import TaskCard from "@/pages/SprintManager/taskCard";
import { Task, TaskStatus } from "@/pages/SprintManager/types/sprint.types";
import { STATUS_LABELS } from "@/pages/SprintManager/utils/constants";

interface TaskPoolProps {
  tasks: Task[];
  selectedTasks: Set<string>;
  onTaskSelect: (taskId: string, selected: boolean) => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilters: TaskStatus[];
  onStatusFilterChange: (statuses: TaskStatus[]) => void;
  onAddToSprint: () => void;
}

const TaskPool: React.FC<TaskPoolProps> = ({
  tasks,
  selectedTasks,
  onTaskSelect,
  onSelectAll,
  onClearSelection,
  searchTerm,
  onSearchChange,
  statusFilters,
  onStatusFilterChange,
  onAddToSprint
}) => {
  const [showFilters, setShowFilters] = useState(false);

  const handleStatusToggle = (status: TaskStatus) => {
    if (statusFilters.includes(status)) {
      onStatusFilterChange(statusFilters.filter(s => s !== status));
    } else {
      onStatusFilterChange([...statusFilters, status]);
    }
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          Available Tasks ({tasks.length})
        </h3>
        <div className="flex items-center gap-2">
          {selectedTasks.size > 0 && (
            <>
              <button
                onClick={onClearSelection}
                className="px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Clear ({selectedTasks.size})
              </button>
              <button
                onClick={onAddToSprint}
                className="px-4 py-1.5 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-dark)] transition-colors text-sm font-medium"
              >
                Add to Sprint
              </button>
            </>
          )}
          <button
            onClick={onSelectAll}
            className="px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Select All
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-3 py-1.5 text-sm bg-[var(--highlight)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--border)] transition-colors"
          >
            Filters
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks by ID, title, or assignee..."
          className="w-full px-4 py-2 bg-[var(--background)] border border-[var(--border)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-light)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)]"
        />
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="mb-4 p-3 bg-[var(--background)] rounded-lg">
          <h4 className="text-sm font-medium text-[var(--text-primary)] mb-2">Filter by Status</h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(STATUS_LABELS).map(([status, label]) => (
              <button
                key={status}
                onClick={() => handleStatusToggle(status as TaskStatus)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  statusFilters.includes(status as TaskStatus)
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tasks Grid */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-[var(--text-tertiary)]">
            No tasks available
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              selectable
              selected={selectedTasks.has(task.id)}
              onSelect={onTaskSelect}
              onClick={() => onTaskSelect(task.id, !selectedTasks.has(task.id))}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default TaskPool;