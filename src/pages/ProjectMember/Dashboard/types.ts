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
  // ✅ COMPLETE STATUS LIST MATCHING BACKEND ENUM
   status: 'ASSIGNED' | 'ACCEPTED' | 'IN_PROGRESS' | 'SUBMITTED' | 'READY_FOR_REVIEW' | 'UNDER_REVIEW' | 'MARK_AS_DONE' | 'BLOCKER_PENDING_APPROVAL' | 'BLOCKED' | 'NEGOTIATION' | 'COMPLETED' | 'MISSED' | 'FAILED' | 'REJECTED';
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
  
  // ✅ BLOCK & NEGOTIATION FIELDS
  blockReason?: string;
  blockDetails?: string;
 
  blockedAt?: string;
  blockedBy?: string;
    blockType?: 'DEPENDENCY_TASK' | 'REQUIREMENTS_MISSING' | 'EXTERNAL_DEPENDENCY' | 'OTHER';
  blockedByTaskTitle?: string;
  missingRequirementsList?: string[];
  externalDependencyName?: string;
  externalDependencyEta?: string;
  suggestedDeadline?: string;
  negotiationCount?: number;
  lastNegotiationAt?: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface SubTask {
  estimatedHours: number;
  id: string;
  taskId: string;
  parentTaskId: string | null;
  title: string;
  description?: string;
  // ✅ COMPLETE STATUS LIST FOR SUBTASKS
  status: 'PENDING' | 'IN_PROGRESS' | 'SUBMITTED' | 'READY_FOR_REVIEW' | 'UNDER_REVIEW' | 'MARK_AS_DONE' | 'COMPLETED' | 'BLOCKED';
  isExpectedOutcome: boolean;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  submittedAt?: string;
  
  // ✅ BLOCK FIELDS FOR SUBTASKS
  blockReason?: string;
  blockDetails?: string;
  blockType?: string; // Added for blocker type categorization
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
  | 'RAISE_BLOCKER'    // ⭐ Team Member → BLOCKED
  | 'NEGOTIATE'        // ⭐ Team Member → NEGOTIATION
  | 'REASSIGN_TASK'
  | 'CANCEL_NEGOTIATION'; // ⭐ Team Member → IN_PROGRESS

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
  action: 'RAISE_BLOCKER' | 'NEGOTIATE' | 'REJECT_TASK';
  blockerType?: string;  // Only for RAISE_BLOCKER
  
  // For DEPENDENCY_TASK (RAISE_BLOCKER only)
  blockedByTaskId?: string;
  
  // For REQUIREMENTS_MISSING (RAISE_BLOCKER only)
  missingRequirements?: string[];
  
  // For EXTERNAL_DEPENDENCY (RAISE_BLOCKER only)
  externalDependencyName?: string;
  externalDependencyEta?: string;
  
  // For OTHER (RAISE_BLOCKER only) and NEGOTIATE/REJECT_TASK
  reason?: string;
  details?: string;
  
  // For NEGOTIATE only
  suggestedDeadline?: string;
  
  attachments?: File[];
}

export interface TaskDropdownItem {
  id: string;
  title: string;
  status: string;
  assigneeName?: string;
  progress?: number;
}

export interface TaskDropdownItem {
  id: string;
  title: string;
  status: string;
  assigneeName?: string;
  progress?: number;
}

// ✅ UPDATED MODAL TYPES - Added viewBlock
export type ModalType = 'taskDetail' | 'taskSubmission' | 'subtaskSubmission' | 'blockNegotiate' | 'viewBlock' | null;

export interface CollaborationMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  type: 'text' | 'file' | 'meeting';
}

// ✅ NEW: Block Information Interface
export interface BlockInfo {
  id: string;
  taskId: string;
  reason: string;
  details: string;
  blockType?: string; // Added for blocker type
  raisedBy: string;
  raisedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolution?: string;
  status: 'ACTIVE' | 'RESOLVED' | 'REJECTED';
  suggestedDeadline?: string;
}

// ✅ NEW: Negotiation Information Interface
export interface NegotiationInfo {
  id: string;
  taskId: string;
  proposedBy: string;
  proposedAt: string;
  reason: string;
  details: string;
  suggestedDeadline?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  responseMessage?: string;
  respondedBy?: string;
  respondedAt?: string;
}

// ✅ NEW: Task Activity Log Entry
export interface TaskActivityLog {
  id: string;
  taskId: string;
  action: TaskAction;
  performedBy: string;
  performedAt: string;
  previousStatus?: string;
  newStatus?: string;
  metadata?: Record<string, unknown>;
  comment?: string;
}

// ✅ NEW: Dashboard Filter Options
export interface TaskFilterOptions {
  status?: Task['status'][];
  priority?: Task['priority'][];
  assigneeId?: string;
  searchQuery?: string;
  showBlockedOnly?: boolean;
  showAtRiskOnly?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
}

// ✅ NEW: Task Statistics
export interface TaskStatistics {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  blocked: number;
  atRisk: number;
  negotiation: number;
  completionRate: number;
  averageCompletionTime: number;
  blockedTasksCount: number;
  negotiatedTasksCount: number;
}

// ✅ NEW: Blocker Type Enum for analytics
export type BlockerType = 
  | 'DEPENDENCY_PENDING'
  | 'APPROVAL_NEEDED'
  | 'NEED_CLARIFICATION'
  | 'RESOURCE_UNAVAILABLE'
  | 'ACCESS_ISSUE'
  | 'EXTERNAL_DEPENDENCY'
  | 'OTHER';

// ✅ NEW: Blocker Analytics Interface
export interface BlockerAnalytics {
  type: BlockerType;
  count: number;
  averageResolutionTime: number;
  mostAffectedProjects: string[];
}

// ✅ NEW: Negotiation Analytics Interface
export interface NegotiationAnalytics {
  totalNegotiations: number;
  approvedNegotiations: number;
  rejectedNegotiations: number;
  averageResponseTime: number;
  commonReasons: { reason: string; count: number }[];
}