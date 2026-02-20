// @/pages/SprintManager/hooks/useSprintTasks.ts

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Task, TaskStatus } from "@/pages/SprintManager/types/sprint.types";
import { MOCK_TASKS } from "@/pages/SprintManager/utils/constants";
import { 
  filterTasksBySearch, 
  filterTasksByStatus, 
  filterTasksByPriority 
} from "@/pages/SprintManager/utils/sprintHelpers";

export const useSprintTasks = (sprintTaskIds: string[] = []) => {
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilters, setStatusFilters] = useState<TaskStatus[]>([]);
  const [priorityFilters, setPriorityFilters] = useState<string[]>([]);

  useEffect(() => {
    try {
      // In a real app, this would be an API call
      // For now, we'll use mock data with proper date objects
      const tasksWithDates = MOCK_TASKS.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt)
      }));
      setAllTasks(tasksWithDates);
    } catch {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const sprintTasks = useMemo(() => {
    return allTasks.filter(task => sprintTaskIds.includes(task.id));
  }, [allTasks, sprintTaskIds]);

  const availableTasks = useMemo(() => {
    return allTasks.filter(task => !sprintTaskIds.includes(task.id));
  }, [allTasks, sprintTaskIds]);

  const filteredAvailableTasks = useMemo(() => {
    let filtered = availableTasks;
    
    filtered = filterTasksBySearch(filtered, searchTerm);
    filtered = filterTasksByStatus(filtered, statusFilters);
    filtered = filterTasksByPriority(filtered, priorityFilters);
    
    return filtered;
  }, [availableTasks, searchTerm, statusFilters, priorityFilters]);

  const updateTaskStatus = useCallback((taskId: string, newStatus: TaskStatus) => {
    setAllTasks(prev => 
      prev.map(task => 
        task.id === taskId 
          ? { ...task, status: newStatus, updatedAt: new Date() }
          : task
      )
    );
  }, []);

  const getTasksByStatus = useCallback((status: TaskStatus) => {
    return allTasks.filter(task => task.status === status);
  }, [allTasks]);

  const getTasksByPriority = useCallback((priority: string) => {
    return allTasks.filter(task => task.priority === priority);
  }, [allTasks]);

  const getTaskById = useCallback((id: string) => {
    return allTasks.find(task => task.id === id);
  }, [allTasks]);

  return {
    allTasks,
    sprintTasks,
    availableTasks,
    filteredAvailableTasks,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    statusFilters,
    setStatusFilters,
    priorityFilters,
    setPriorityFilters,
    updateTaskStatus,
    getTasksByStatus,
    getTasksByPriority,
    getTaskById
  };
};