// @/pages/ProjectLeader/Dashboard/TasksTab/types.ts

export interface Task {
  id: string;
  title: string;
  description: string;
  expectedOutcome: string[];
  status:
    | "assigned"
    | "accepted"
    | "in-progress"
    | "submitted"
    | "under-review"
    | "completed"
    | "blocked"
    | "blocker-pending"
    | "negotiation"
    | "missed"
    | "failed"
    | "rejected";
  priority: "low" | "medium" | "high";
  assignee: string;
  assigneeIds: string[];
  startDate: string;
  deadline: string;
  duration: number;
  csfId: string;
  csfName?: string;
  createdAt: string;
  tags: string[];
  proposedDeadline?: string;
  negotiationReason?: string;
  negotiationDetails?: string;
  kraId?: string;
  subKraId?: string;
  targetId?: string;
  targetType?: string;
  target?: any;
}

export interface CSF {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface ProjectMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  category?: string;
  username?: string;
  email?: string;
}

export interface TaskModalData {
  title: string;
  description: string;
  expectedOutcome: string[];
  priority: "low" | "medium" | "high";
  assigneeIds: string[];
  startDate: string;
  deadline: string;
  csfId?: string;
  projectId: string;
  targetId: string;
  targetType: string;
}

export interface Attachment {
  name: string;
  url: string;
  uploadedAt: string;
}

export interface SubtaskItem {
  id: string;
  title: string;
  description: string;
  status: "not-started" | "in-progress" | "completed" | "blocked" | "assigned" | "under-review";
  assignee: string;
  estimatedHours?: number;
  actualHours?: number;
  startDate?: string;
  deadline?: string;
  notes?: string;
  approved?: boolean;
}

export interface Submission {
  id: string;
  subtaskId: string;
  submittedBy: string;
  submittedAt: string;
  description: string;
  attachments: Attachment[];
  status: "pending" | "approved" | "rejected";
}

export interface TaskDetails {
  _id: string;
  id?: string;
  title: string;
  description: string;
  expectedOutcome: string;
  priority: "low" | "medium" | "high" | "critical";
  status: Task["status"] | "not-started";
  assignee: string;
  assigneeRole: string;
  assigneeIds?: string[];
  startDate: string | Date;
  deadline: string | Date;
  duration: number;
  csfId?: string;
  csf?: {
    id: string;
    name: string;
    description?: string;
  };
  attachments: Attachment[];
  comments: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  
  // Optional fields
  projectId?: string;
  projectName?: string;
  taskType?: string;
  dependencies?: string[];
  tags?: string[];
  estimatedHours?: number;
  actualHours?: number;
  progress?: number;
  blockers?: string;
  resolutionNotes?: string;
  parentTaskId?: string;
  level?: number;
  subTasks?: string[];
  subtasks?: SubtaskItem[];
  createdBy?: string;
  lastUpdatedBy?: string;
  completionDate?: string | Date;
  approvalStatus?: "pending" | "approved" | "rejected";
  approvalNotes?: string;
  
  // Additional fields for detailed task view
  submissions?: Submission[];
  keyOutcomes?: string[];
  canConvertOutcomes?: boolean;
  expectedOutcomes?: string[];
  startedAt?: string;
  submittedAt?: string;
  acceptedAt?: string;
  completedAt?: string;
  approvedAt?: string;
  blockReason?: string;
  suggestedDeadline?: string;
  blockDetails?: string;
  blockType?: string;
  rejectionReason?: string;
  proposedDeadline?: string;
  negotiationReason?: string;
  negotiationDetails?: string;
  timeSummary?: {
    totalEstimatedHours: number;
    totalActualHours: number;
    subtaskBreakdown: Array<{
      subtaskId: string;
      subtaskTitle: string;
      estimatedHours: number;
      actualHours: number;
      timeDifference: number;
      reason: string;
    }>;
    delays: Array<{
      reason: string;
      delayHours: number;
      resolved: boolean;
    }>;
  };
  approvalHistory?: Array<{
    action: string;
    by: string;
    at: string;
    notes: string;
  }>;
  isAtRisk?: boolean;
}

export interface GanttTask {
  id: string;
  title: string;
  start: Date;
  end: Date;
  progress: number;
  color: string;
}

export interface ApiAttachment {
  fileName?: string;
  name?: string;
  fileUrl?: string;
  url?: string;
  uploadedAt?: string;
  createdAt?: string;
}

export interface ApiTask {
  id?: string;
  _id?: string;
  title?: string;
  name?: string;
  description?: string;
  desc?: string;
  expectedOutcome?: string | string[];
  outcome?: string;
  status?: string;
  priority?: string;

  assigneeIds?: string[];
  assignee?: {
    id?: string[];
    name?: string;
  };
  startDate?: string;
  start?: string;

  end?: string;
  deadline?: string;
  dueDate?: string;
  duration?: number;
  csfId?: string;
  kraId?: string;
  subKraId?: string;
  targetId?: string;
  targetType?: string;
  target?: any;
  csf?: {
    id: string;
    name: string;
  };
  createdAt?: string;
  created?: string;
  updatedAt?: string;
  modifiedAt?: string;
  tags?: string[] | string;
  labels?: string[];
  attachments?: ApiAttachment[];
  comments?: number;
  commentCount?: number;
  projectId?: string;
  projectName?: string;
  level?: number;
  parentTaskId?: string;
  progress?: number;
  actualHours?: number;
  blockReason?: string;
  isAtRisk?: boolean;
  creatorId?: string;
  lastUpdatedBy?: string;
  completedAt?: string;
  submittedAt?: string;
  startedAt?: string;
  acceptedAt?: string;
}

export interface ApiCSF {
  id?: string;
  objective?: string;
  name?: string;
  description?: string;
  category?: string;
}

export interface ApiResponse<T = unknown> {
  status?: number;
  data: T;
  message?: string;
  headers?: Record<string, string>;
}

export interface MembersApiResponse {
  data: Array<{
    id?: string;
    userId?: string;
    user_id?: string;
    name?: string;
    username?: string;
    fullName?: string;
    email?: string;
    role?: string;
  }>;
}

export interface TasksApiResponse {
  data?: {
    data?: ApiTask[];
    tasks?: ApiTask[];
    items?: ApiTask[];
  };
  tasks?: ApiTask[];
  items?: ApiTask[];
}

export interface CSFApiResponse {
  data?: ApiCSF[];
  csfs?: ApiCSF[];
}

export interface LoadingState {
  tasks: boolean;
  csfs: boolean;
  members: boolean;
  taskDetails: boolean;
  creatingTask: boolean;
}

export interface ErrorState {
  tasks: string;
  csfs: string;
  members: string;
  taskDetails: string;
  createTask: string;
}

export interface TaskMetrics {
  total: number;
  completed: number;
  inProgress: number;
  overdue: number;
}

export interface SubtaskApiResponse {

  id: string;
  title: string;
  description: string;
  status: string;
  assigneeIds?: string[];
  startDate?: string;
  deadline?: string;
  progress?: number;
  blockReason?: string;
  assignee?: string;
notes?: string;

}

export interface TaskActionPayload {
  status?: string;
  reason?: string;
  notes?: string;
  [key: string]: unknown;
}

export interface ApiMember {
  userId?: string;
  id?: string;
  user_id?: string;
  fullName?: string;
  name?: string;
  username?: string;
  email?: string;
  projectRole: "LEADER" | "MEMBER";
  role?: string;
  category?: string;
}

// ========== BLOCKED TASKS EXTENDED TYPE (DOES NOT MODIFY EXISTING TASK INTERFACE) ==========
export interface BlockedTask extends Task {
  // Block & Negotiation Fields
  blockReason?: string;
  blockDetails?: string;
  blockerType?: 'DEPENDENCY_TASK' | 'REQUIREMENTS_MISSING' | 'EXTERNAL_DEPENDENCY' | 'OTHER';
  blockedByTaskId?: string;
  blockedByTaskTitle?: string;
  missingRequirementsList?: string[];
  externalDependencyName?: string;
  externalDependencyEta?: string;
  blockedAt?: string;
  blockedBy?: string;
  suggestedDeadline?: string;
  negotiationCount?: number;
  lastNegotiationAt?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  // Extended status values for blocker states (used only for blocked tasks view)
  blockerStatus?: 'BLOCKER_PENDING_APPROVAL' | 'BLOCKED' | 'NEGOTIATION' | 'MISSED' | 'FAILED';
}