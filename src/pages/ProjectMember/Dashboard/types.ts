// ========== Type Definitions (Matched with Backend) ==========
export interface Task {
  id: string;
  projectId: string;
  csfId: string;
  creatorId: string;
  assigneeIds: string[];
  title: string;
  description?: string;
  expectedOutcome: string[];
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  // ✅ ADDED MISSING STATUSES: MARK_AS_DONE (matches your backend ENUM)
  status: 'ASSIGNED' | 'ACCEPTED' | 'IN_PROGRESS' | 'SUBMITTED' | 'READY_FOR_REVIEW' | 'UNDER_REVIEW' | 'MARK_AS_DONE' | 'BLOCKED' | 'NEGOTIATION' | 'COMPLETED' | 'MISSED' | 'FAILED';
  parentTaskId?: string;
  level: number;
  startDate?: string;
  deadline: string;
  acceptanceSLA?: number;
  progress: number;
  isAtRisk: boolean;
  createdAt: string;
  updatedAt: string;
  subtasks?: SubTask[];
}

export interface SubTask {
  estimatedHours: number;
  id: string;
  taskId: string;
  parentTaskId: string | null;
  title: string;
  description?: string;
  // ✅ ADDED MISSING STATUSES: MARK_AS_DONE, READY_FOR_REVIEW, UNDER_REVIEW
  status: 'PENDING' | 'IN_PROGRESS' | 'SUBMITTED' | 'READY_FOR_REVIEW' | 'UNDER_REVIEW' | 'MARK_AS_DONE' | 'COMPLETED' | 'BLOCKED';
  isExpectedOutcome: boolean;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  submittedAt?: string;
}

export type TaskAction = 
  | 'ACCEPT_TASK' 
  | 'REJECT_TASK' 
  | 'START_WORK' 
  | 'SUBMIT_WORK'      // ⭐ Team Member → SUBMITTED
  | 'MARK_AS_DONE'     // ⭐ Team Member (Parent) → READY_FOR_REVIEW
  | 'MOVE_TO_REVIEW'   // ⭐ Team Lead → UNDER_REVIEW
  | 'APPROVE_WORK'     // ⭐ Team Lead → COMPLETED
  | 'REJECT_WORK'      // ⭐ Team Lead → IN_PROGRESS
  | 'REOPEN_TASK'      // ⭐ Team Lead → IN_PROGRESS
  | 'RAISE_BLOCKER' 
  | 'NEGOTIATE'
  | 'RESOLVE_BLOCKER'
  | 'APPROVE_NEGOTIATION'
  | 'REASSIGN_TASK';

export interface TaskAttachment {
  id: string;
  taskId: string;
  fileName: string;
  fileUrl: string;
  uploadedBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  message: string;
  createdAt?: string;
  updatedAt?: string;
  user?: {
    name: string;
    role: string;
    avatar?: string;
  };
}

export interface TaskVersion {
  id: string;
  taskId: string;
  versionNumber: number;
  changes: Record<string, unknown>;
  createdBy: string;
  createdAt: string;
}

export interface PerformanceMetric {
  label: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

export interface TeamMessage {
  id: string;
  sender: string;
  senderRole: string;
  content: string;
  timestamp: string;
  type: 'announcement' | 'update' | 'question';
  read: boolean;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  owner: string;
  lastModified: string;
  size: string;
  sharedWith: string[];
  category: string;
}

export interface Meeting {
  id: string;
  title: string;
  organizer: string;
  date: string;
  time: string;
  duration: number;
  participants: string[];
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  agenda: string[];
}


export interface TaskSubmissionData {
  workDescription: string;
  attachments: File[];
  notes?: string;
}

export interface TaskBlockNegotiateData {
  action: string;
  reason: string;
  details: string;
  suggestedDeadline?: string;
  attachments?: File[];
}

export type ModalType = 'taskDetail' | 'taskSubmission' | 'subtaskSubmission' | 'blockNegotiate' | null;

export interface CollaborationMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  type: 'text' | 'file' | 'meeting';
}