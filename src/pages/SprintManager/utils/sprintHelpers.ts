// @/pages/SprintManager/utils/sprintHelpers.ts

import { Sprint, Task, TaskStatus } from "@/pages/SprintManager/types/sprint.types";

export const calculateSprintProgress = (sprint: Sprint, tasks: Task[]): number => {
  const sprintTasks = tasks.filter(task => sprint.taskIds.includes(task.id));
  if (sprintTasks.length === 0) return 0;
  
  const completedTasks = sprintTasks.filter(task => task.status === 'COMPLETED').length;
  return Math.round((completedTasks / sprintTasks.length) * 100);
};

export const calculateStoryPointsCompleted = (sprint: Sprint, tasks: Task[]): { completed: number; total: number } => {
  const sprintTasks = tasks.filter(task => sprint.taskIds.includes(task.id));
  const total = sprintTasks.reduce((sum, task) => sum + (task.storyPoints || 0), 0);
  const completed = sprintTasks
    .filter(task => task.status === 'COMPLETED')
    .reduce((sum, task) => sum + (task.storyPoints || 0), 0);
  
  return { completed, total };
};

export const getTasksByStatus = (tasks: Task[]): Record<string, Task[]> => {
  return tasks.reduce((acc, task) => {
    if (!acc[task.status]) {
      acc[task.status] = [];
    }
    acc[task.status].push(task);
    return acc;
  }, {} as Record<string, Task[]>);
};

export const filterTasksBySearch = (tasks: Task[], searchTerm: string): Task[] => {
  if (!searchTerm) return tasks;
  const term = searchTerm.toLowerCase();
  return tasks.filter(task => 
    task.title.toLowerCase().includes(term) ||
    task.id.toLowerCase().includes(term) ||
    task.assignee?.toLowerCase().includes(term)
  );
};

export const filterTasksByStatus = (tasks: Task[], statuses: TaskStatus[]): Task[] => {
  if (statuses.length === 0) return tasks;
  return tasks.filter(task => statuses.includes(task.status));
};

export const filterTasksByPriority = (tasks: Task[], priorities: string[]): Task[] => {
  if (priorities.length === 0) return tasks;
  return tasks.filter(task => priorities.includes(task.priority));
};