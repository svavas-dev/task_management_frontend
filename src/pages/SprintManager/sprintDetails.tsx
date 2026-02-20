// @/pages/SprintManager/SprintDetails.tsx

import React, { useState } from 'react';
import SprintHeader from "@/pages/SprintManager/sprintHeader";
import TaskPool from "@/pages/SprintManager/taskPool";
import SprintTasks from "@/pages/SprintManager/sprintTasks";
import { Sprint, TaskStatus } from "@/pages/SprintManager/types/sprint.types";
import { useSprintTasks } from "@/pages/SprintManager/hooks/useSprintTasks";

interface SprintDetailsProps {
  sprint: Sprint;
  onUpdateSprint: (id: string, updates: Partial<Sprint>) => void;
  onAddTasks: (sprintId: string, taskIds: string[]) => void;
  onRemoveTasks: (sprintId: string, taskIds: string[]) => void;
  onBack: () => void;
}

const SprintDetails: React.FC<SprintDetailsProps> = ({
  sprint,
  onUpdateSprint,
  onAddTasks,
  onRemoveTasks,
  onBack
}) => {
  const {
    sprintTasks,
    filteredAvailableTasks,
    searchTerm,
    setSearchTerm,
    statusFilters,
    setStatusFilters,
    updateTaskStatus
  } = useSprintTasks(sprint.taskIds);

  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());

  // Calculate task stats
  const taskStats = {
    total: sprintTasks.length,
    completed: sprintTasks.filter(t => t.status === 'COMPLETED').length,
    pointsCompleted: sprintTasks
      .filter(t => t.status === 'COMPLETED')
      .reduce((sum, t) => sum + (t.storyPoints || 0), 0),
    pointsTotal: sprintTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0)
  };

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
    if (selectedTasks.size === filteredAvailableTasks.length) {
      setSelectedTasks(new Set());
    } else {
      setSelectedTasks(new Set(filteredAvailableTasks.map(t => t.id)));
    }
  };

  const handleClearSelection = () => {
    setSelectedTasks(new Set());
  };

  const handleAddToSprint = () => {
    if (selectedTasks.size > 0) {
      onAddTasks(sprint.id, Array.from(selectedTasks));
      setSelectedTasks(new Set());
    }
  };

  const handleRemoveFromSprint = (taskIds: string[]) => {
    onRemoveTasks(sprint.id, taskIds);
  };

  const handleTaskStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTaskStatus(taskId, newStatus);
  };

  const handleSprintStatusChange = (newStatus: Sprint['status']) => {
    onUpdateSprint(sprint.id, { status: newStatus });
  };

  const handleEditSprint = () => {
    // You can implement edit modal here
    console.log('Edit sprint', sprint.id);
  };

  const handleDeleteSprint = () => {
    if (window.confirm('Are you sure you want to delete this sprint?')) {
      // Handle delete
    }
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
      >
        <span>←</span>
        <span>Back to Sprints</span>
      </button>

      {/* Sprint Header */}
      <SprintHeader
        sprint={sprint}
        onStatusChange={handleSprintStatusChange}
        onEdit={handleEditSprint}
        onDelete={handleDeleteSprint}
        taskStats={taskStats}
      />

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Tasks */}
        <TaskPool
          tasks={filteredAvailableTasks}
          selectedTasks={selectedTasks}
          onTaskSelect={handleTaskSelect}
          onSelectAll={handleSelectAll}
          onClearSelection={handleClearSelection}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilters={statusFilters}
          onStatusFilterChange={setStatusFilters}
          onAddToSprint={handleAddToSprint}
        />

        {/* Sprint Tasks */}
        <SprintTasks
          tasks={sprintTasks}
          onTaskClick={(task) => console.log('Task clicked', task)}
          onStatusChange={handleTaskStatusChange}
          onRemoveTasks={(taskIds) => handleRemoveFromSprint(taskIds)}
        />
      </div>
    </div>
  );
};

export default SprintDetails;