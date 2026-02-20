// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/helpers.ts
import { TaskDetails } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { TaskState, Subtask } from "./types";

export const getTaskId = (task: TaskDetails | null): string | undefined => {
  if (!task) return undefined;
  
  const taskWithId = task as unknown as Record<string, unknown>;
  
  if ("taskId" in taskWithId && typeof taskWithId.taskId === "string") {
    return taskWithId.taskId;
  }
  if ("id" in taskWithId && typeof taskWithId.id === "string") {
    return taskWithId.id;
  }
  if ("_id" in taskWithId && typeof taskWithId._id === "string") {
    return taskWithId._id;
  }
  
  return undefined;
};

export const mapBackendStatusToState = (status: string): TaskState => {
  const statusMap: Record<string, TaskState> = {
    "ASSIGNED": "ASSIGNED",
    "TO_DO": "TO_DO",
    "TODO": "TO_DO",
    "IN_PROGRESS": "IN_PROGRESS",
    "INPROGRESS": "IN_PROGRESS",
    "UNDER_REVIEW": "UNDER_REVIEW",
    "UNDERREVIEW": "UNDER_REVIEW",
    "COMPLETED": "COMPLETED",
  };
  
  return statusMap[status] || "ASSIGNED";
};

export const mapBackendSubtaskStatus = (status: string): Subtask["status"] => {
  const statusMap: Record<string, Subtask["status"]> = {
    "NOT_STARTED": "not-started",
    "NOTSTARTED": "not-started",
    "TO_DO": "not-started",
    "TODO": "not-started",
    "IN_PROGRESS": "in-progress",
    "INPROGRESS": "in-progress",
    "COMPLETED": "completed",
    "BLOCKED": "blocked",
  };
  return statusMap[status] || "not-started";
};

export const formatFileSize = (bytes?: number): string => {
  if (!bytes) return '0 KB';
  return (bytes / 1024).toFixed(2) + ' KB';
};

export const calculateDuration = (startDate?: string | Date, deadline?: string | Date): number => {
  if (!startDate || !deadline) return 0;
  
  const start = new Date(startDate);
  const end = new Date(deadline);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays || 0;
};

export const parseExpectedOutcomes = (expectedOutcome?: string | string[]): string[] => {
  if (!expectedOutcome) return [];
  
  if (Array.isArray(expectedOutcome)) {
    return expectedOutcome;
  }
  
  if (typeof expectedOutcome === 'string' && expectedOutcome.includes(',')) {
    return expectedOutcome.split(',').map(item => item.trim()).filter(Boolean);
  }
  
  return [expectedOutcome];
};