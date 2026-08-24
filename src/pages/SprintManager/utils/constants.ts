// @/pages/SprintManager/utils/constants.ts

import { TaskStatus, Priority, SprintStatus } from "@/pages/SprintManager/types/sprint.types";

export const STATUS_COLORS: Record<TaskStatus, string> = {
  ASSIGNED: 'var(--accent-cool)',
  ACCEPTED: 'var(--accent-warm)',
  IN_PROGRESS: 'var(--primary-light)',
  UNDER_REVIEW: 'var(--warning)',
  MARK_AS_DONE: 'var(--success)',
  READY_FOR_REVIEW: 'var(--secondary)',
  SUBMITTED: 'var(--primary)',
  BLOCKED: 'var(--danger)',
  NEGOTIATION: 'var(--warning)',
  COMPLETED: 'var(--success)',
  MISSED: 'var(--danger)',
  FAILED: 'var(--danger)'
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  ASSIGNED: 'Assigned',
  ACCEPTED: 'Accepted',
  IN_PROGRESS: 'In Progress',
  UNDER_REVIEW: 'Under Review',
  MARK_AS_DONE: 'Mark as Done',
  READY_FOR_REVIEW: 'Ready for Review',
  SUBMITTED: 'Submitted',
  BLOCKED: 'Blocked',
  NEGOTIATION: 'Negotiation',
  COMPLETED: 'Completed',
  MISSED: 'Missed',
  FAILED: 'Failed'
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  LOW: 'var(--accent-cool)',
  MEDIUM: 'var(--secondary)',
  HIGH: 'var(--warning)',
  CRITICAL: 'var(--danger)'
};

export const SPRINT_STATUS_COLORS: Record<SprintStatus, string> = {
  PLANNED: 'var(--accent-cool)',
  ACTIVE: 'var(--success)',
  COMPLETED: 'var(--primary)',
  ARCHIVED: 'var(--text-tertiary)'
};

export const MOCK_TASKS: any[] = [];