// @/pages/SprintManager/hooks/useSprints.ts

import { useState, useEffect, useCallback } from 'react';
import { Sprint, CreateSprintDTO, SprintStatus } from "@/pages/SprintManager/types/sprint.types";

const STORAGE_KEY = 'sprint_manager_sprints';

export const useSprints = () => {
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert date strings back to Date objects
        const sprintsWithDates = parsed.map((sprint: Record<string, unknown>) => ({
          ...sprint,
          startDate: new Date(sprint.startDate as string),
          deadline: new Date(sprint.deadline as string),
          createdAt: new Date(sprint.createdAt as string)
        })) as Sprint[];
        setSprints(sprintsWithDates);
      } else {
        // Initialize with sample sprints
        const sampleSprints: Sprint[] = [
          {
            id: 'SPRINT-001',
            name: 'Sprint 1: Authentication',
            goal: 'Implement user authentication system',
            startDate: new Date('2024-01-01'),
            deadline: new Date('2024-01-14'),
            status: 'COMPLETED',
            taskIds: ['TASK-001', 'TASK-002'],
            createdAt: new Date('2023-12-28')
          },
          {
            id: 'SPRINT-002',
            name: 'Sprint 2: Core Features',
            goal: 'Build main application features',
            startDate: new Date('2024-01-15'),
            deadline: new Date('2024-01-28'),
            status: 'ACTIVE',
            taskIds: ['TASK-003', 'TASK-004'],
            createdAt: new Date('2024-01-10')
          }
        ];
        setSprints(sampleSprints);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleSprints));
      }
    } catch {
      setError('Failed to load sprints');
    } finally {
      setLoading(false);
    }
  }, []);

  const createSprint = useCallback((data: CreateSprintDTO) => {
    const newSprint: Sprint = {
      id: `SPRINT-${String(sprints.length + 1).padStart(3, '0')}`,
      ...data,
      status: data.status || 'PLANNED',
      taskIds: [],
      createdAt: new Date()
    };

    setSprints(prev => {
      const updated = [...prev, newSprint];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    return newSprint;
  }, [sprints.length]);

  const updateSprint = useCallback((id: string, updates: Partial<Sprint>) => {
    setSprints(prev => {
      const updated = prev.map(sprint => 
        sprint.id === id ? { ...sprint, ...updates } : sprint
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteSprint = useCallback((id: string) => {
    setSprints(prev => {
      const updated = prev.filter(sprint => sprint.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addTasksToSprint = useCallback((sprintId: string, taskIds: string[]) => {
    setSprints(prev => {
      const updated = prev.map(sprint => 
        sprint.id === sprintId 
          ? { ...sprint, taskIds: [...new Set([...sprint.taskIds, ...taskIds])] }
          : sprint
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeTasksFromSprint = useCallback((sprintId: string, taskIds: string[]) => {
    setSprints(prev => {
      const updated = prev.map(sprint => 
        sprint.id === sprintId 
          ? { ...sprint, taskIds: sprint.taskIds.filter(id => !taskIds.includes(id)) }
          : sprint
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getSprintById = useCallback((id: string) => {
    return sprints.find(sprint => sprint.id === id);
  }, [sprints]);

  const getSprintsByStatus = useCallback((status: SprintStatus) => {
    return sprints.filter(sprint => sprint.status === status);
  }, [sprints]);

  return {
    sprints,
    loading,
    error,
    createSprint,
    updateSprint,
    deleteSprint,
    addTasksToSprint,
    removeTasksFromSprint,
    getSprintById,
    getSprintsByStatus
  };
};