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

// Mock data for existing tasks
export const MOCK_TASKS = [
  {
    id: 'TASK-001',
    title: 'Implement user authentication',
    description: 'Add login/signup functionality with JWT',
    status: 'IN_PROGRESS' as TaskStatus,
    priority: 'HIGH' as Priority,
    storyPoints: 5,
    assignee: 'John Doe',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-20')
  },
  {
    id: 'TASK-002',
    title: 'Design database schema',
    description: 'Create ERD and setup PostgreSQL tables',
    status: 'COMPLETED' as TaskStatus,
    priority: 'HIGH' as Priority,
    storyPoints: 3,
    assignee: 'Jane Smith',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-18')
  },
  {
    id: 'TASK-003',
    title: 'Create API documentation',
    description: 'Write OpenAPI specs for all endpoints',
    status: 'ASSIGNED' as TaskStatus,
    priority: 'MEDIUM' as Priority,
    storyPoints: 2,
    assignee: 'Bob Wilson',
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-12')
  },
  {
    id: 'TASK-004',
    title: 'Fix navigation bug',
    description: 'Router not working on mobile devices',
    status: 'BLOCKED' as TaskStatus,
    priority: 'CRITICAL' as Priority,
    storyPoints: 1,
    assignee: 'Alice Brown',
    createdAt: new Date('2024-01-14'),
    updatedAt: new Date('2024-01-19')
  },
  {
    id: 'TASK-005',
    title: 'Add dark mode support',
    description: 'Implement theme switching functionality',
    status: 'UNDER_REVIEW' as TaskStatus,
    priority: 'LOW' as Priority,
    storyPoints: 3,
    assignee: 'Charlie Davis',
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-21')
  }
];