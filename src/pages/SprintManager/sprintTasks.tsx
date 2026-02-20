// @/pages/SprintManager/sprintTasks.tsx

import React from 'react';
import TaskCard from "@/pages/SprintManager/taskCard";
import { Task, TaskStatus } from "@/pages/SprintManager/types/sprint.types";

interface SprintTasksProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
  onRemoveTasks?: (taskIds: string[]) => void;
}

const SprintTasks: React.FC<SprintTasksProps> = ({
  tasks,
  onTaskClick,
  onStatusChange,
  onRemoveTasks
}) => {
  const [selectedTasks, setSelectedTasks] = React.useState<Set<string>>(new Set());

  const handleTaskSelect = (taskId: string, selected: boolean) => {
    setSelectedTasks(prev => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(taskId);
      } else {
        newSet.delete(taskId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedTasks.size === tasks.length) {
      setSelectedTasks(new Set());
    } else {
      setSelectedTasks(new Set(tasks.map(t => t.id)));
    }
  };

  const handleRemoveSelected = () => {
    if (selectedTasks.size > 0) {
      onRemoveTasks?.(Array.from(selectedTasks));
      setSelectedTasks(new Set());
    }
  };

  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
  const progress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Sprint Tasks ({tasks.length})
          </h3>
          {tasks.length > 0 && (
            <p className="text-sm text-[var(--text-secondary)]">
              {completedTasks} completed ({Math.round(progress)}%)
            </p>
          )}
        </div>
        
        {selectedTasks.size > 0 && (
          <button
            onClick={handleRemoveSelected}
            className="px-4 py-1.5 bg-[var(--danger)] text-white rounded-lg hover:opacity-90 transition-colors text-sm font-medium"
          >
            Remove Selected ({selectedTasks.size})
          </button>
        )}
        
        {tasks.length > 0 && (
          <button
            onClick={handleSelectAll}
            className="px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            {selectedTasks.size === tasks.length ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>

      {/* Tasks List */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-[var(--text-tertiary)] border-2 border-dashed border-[var(--border)] rounded-lg">
            <p className="mb-2">No tasks assigned to this sprint</p>
            <p className="text-sm">Drag tasks from the pool or use the Add button</p>
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={onTaskClick}
              onStatusChange={onStatusChange}
              showStatusDropdown
              selectable
              selected={selectedTasks.has(task.id)}
              onSelect={handleTaskSelect}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default SprintTasks;