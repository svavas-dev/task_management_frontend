// @/pages/SprintManager/types/sprint.types.ts

export type TaskStatus = 
  | "ASSIGNED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "UNDER_REVIEW"
  | "MARK_AS_DONE"
  | "READY_FOR_REVIEW"
  | "SUBMITTED"
  | "BLOCKED"
  | "NEGOTIATION"
  | "COMPLETED"
  | "MISSED"
  | "FAILED";

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type SprintStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  storyPoints?: number;
  assignee?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Sprint {
  id: string;
  name: string;
  goal?: string;
  startDate: Date;
  deadline: Date;
  status: SprintStatus;
  taskIds: string[];
  createdAt: Date;
}

export interface CreateSprintDTO {
  name: string;
  goal?: string;
  startDate: Date;
  deadline: Date;
  status?: SprintStatus;
}