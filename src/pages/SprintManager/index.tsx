// @/pages/SprintManager/SprintManager.tsx

import React, { useState, useMemo } from 'react';
import SprintList from "@/pages/SprintManager/sprintList";
import SprintDetails from "@/pages/SprintManager/sprintDetails";
import CreateSprintModal from "@/pages/SprintManager/createSprintModal";
import { useSprints } from "@/pages/SprintManager/hooks/useSprints";
import { useSprintTasks } from "@/pages/SprintManager/hooks/useSprintTasks";
import { Sprint, CreateSprintDTO } from "@/pages/SprintManager/types/sprint.types";

const SprintManager: React.FC = () => {
  const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const {
    sprints,
    loading: sprintsLoading,
    error: sprintsError,
    createSprint,
    updateSprint,
    addTasksToSprint,
    removeTasksFromSprint
  } = useSprints();

  const { allTasks } = useSprintTasks();

  // Calculate task counts for each sprint
  const taskCounts = useMemo(() => {
    const counts: Record<string, { total: number; completed: number }> = {};
    
    sprints.forEach(sprint => {
      const sprintTasks = allTasks.filter(task => sprint.taskIds.includes(task.id));
      counts[sprint.id] = {
        total: sprintTasks.length,
        completed: sprintTasks.filter(t => t.status === 'COMPLETED').length
      };
    });
    
    return counts;
  }, [sprints, allTasks]);

  const handleCreateSprint = (sprintData: CreateSprintDTO) => {
    createSprint(sprintData);
  };

  const handleSprintClick = (sprint: Sprint) => {
    setSelectedSprint(sprint);
  };

  const handleBackToList = () => {
    setSelectedSprint(null);
  };

  const handleUpdateSprint = (id: string, updates: Partial<Sprint>) => {
    updateSprint(id, updates);
    if (selectedSprint && selectedSprint.id === id) {
      setSelectedSprint(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const handleAddTasks = (sprintId: string, taskIds: string[]) => {
    addTasksToSprint(sprintId, taskIds);
  };

  const handleRemoveTasks = (sprintId: string, taskIds: string[]) => {
    removeTasksFromSprint(sprintId, taskIds);
  };

  if (sprintsLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-[var(--text-secondary)]">Loading sprints...</div>
      </div>
    );
  }

  if (sprintsError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-[var(--danger)]">Error: {sprintsError}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] p-6">
      <div className="max-w-7xl mx-auto">
        {selectedSprint ? (
          <SprintDetails
            sprint={selectedSprint}
            onUpdateSprint={handleUpdateSprint}
            onAddTasks={handleAddTasks}
            onRemoveTasks={handleRemoveTasks}
            onBack={handleBackToList}
          />
        ) : (
          <SprintList
            sprints={sprints}
            onSprintClick={handleSprintClick}
            onCreateClick={() => setIsCreateModalOpen(true)}
            taskCounts={taskCounts}
          />
        )}
      </div>

      <CreateSprintModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateSprint={handleCreateSprint}
      />
    </div>
  );
};

export default SprintManager;