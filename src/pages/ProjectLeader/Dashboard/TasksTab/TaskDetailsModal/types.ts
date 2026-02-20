// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts
import { TaskDetails, LoadingState, ErrorState } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";

export type TaskState = "ASSIGNED" | "TO_DO" | "IN_PROGRESS" | "UNDER_REVIEW" | "COMPLETED";
export type TabType = "overview" | "subtasks" | "submissions" | "history" | "attachments";

// ============ SUBTASK TYPES ============
export interface Subtask {
  id: string;
  title: string;
  description: string;
  status: "not-started" | "in-progress" | "completed" | "blocked";
  assignee: string;
  assigneeIds?: string;
  estimatedHours: number;
  actualHours?: number;
  startDate: string;
  deadline: string;
  notes?: string;
  approved?: boolean;
  reworkNotes?: string;
}

export interface SubtaskApiItem {
  id?: string;
  _id?: string;
  title: string;
  description?: string;
  status: string;
  assignee?: {
    name?: string;
    id?: string;
  } | string;
  assigneeIds?: string;
  estimatedHours?: number;
  actualHours?: number;
  startDate?: string;
  deadline?: string;
  notes?: string;
}

// ============ SUBMISSION/VERSION TYPES ============
export interface SubmissionFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize?: number;
  uploadedAt?: string;
}

export interface SubmissionComment {
  id: string;
  text: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email?: string;
  } | string;
}

export interface TaskVersion {
  id: string;
  versionNumber: number;
  description?: string;
  submittedAt: string;
  submittedBy: {
    id: string;
    name: string;
    email?: string;
  } | string;
  status: 'pending' | 'approved' | 'rejected';
  files?: SubmissionFile[];
  comments?: SubmissionComment[];
  taskId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubmissionApiItem {
  id: string;
  _id?: string;
  versionNumber: number;
  description?: string;
  submittedAt: string;
  submittedBy: {
    id: string;
    name: string;
    email?: string;
  } | string;
  status: 'pending' | 'approved' | 'rejected';
  files?: Array<{
    id: string;
    fileName: string;
    fileUrl: string;
    fileSize?: number;
  }>;
  comments?: Array<{
    id: string;
    text: string;
    createdAt: string;
    user: {
      id: string;
      name: string;
    };
  }>;
  taskId?: string;
}

export interface Submission {
  id: string;
  versionNumber: number;
  description: string;
  submittedAt: string;
  submittedBy: string;
  submittedById?: string;
  status: 'pending' | 'approved' | 'rejected';

  files: {
    id: string;
    name: string;
    url: string;
    size?: number;
  }[];

  comments?: {
    id: string;
    text: string;
    createdAt: string;
    userName: string;
  }[];
}


// ============ ATTACHMENT TYPES ============
export interface Attachment {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
  size?: number;
}

export interface AttachmentApiItem {
  id?: string;
  _id?: string;
  fileName?: string;
  name?: string;
  url: string;
  uploadedAt?: string;
  createdAt?: string;
  uploadedBy?: {
    name?: string;
    id?: string;
  } | string;
  size?: number;
}

// ============ HISTORY TYPES ============
export interface HistoryItem {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
}

export interface HistoryApiItem {
  id?: string;
  _id?: string;
  action: string;
  user?: {
    name?: string;
    id?: string;
  } | string;
  timestamp?: string;
  createdAt?: string;
  details?: string;
  description?: string;
}

// ============ TASK DETAIL TYPES ============
export interface TaskDetailResponse {
  id?: string;
  _id?: string;
  taskId?: string;
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  expectedOutcome?: string | string[];
  assignee?: {
    name?: string;
    id?: string;
  } | string;
  assigneeRole?: string;
  startDate?: string;
  deadline?: string;
  duration?: number;
  projectName?: string;
  csf?: {
    name?: string;
    id?: string;
  } | string;
  // Nested related data
  subtasks?: SubtaskApiItem[];
  attachments?: AttachmentApiItem[];
  versions?: TaskVersion[];
  history?: HistoryApiItem[];
}

// ============ TAB CONFIGURATION ============
export interface TabConfig {
  id: TabType;
  label: string;
  icon: React.ReactNode;
  showForStates: TaskState[];
}

// ============ API RESPONSE TYPES ============
export interface ApiResponse<T = unknown> {
  data?: {
    data?: T;
  };
  message?: string;
  success?: boolean;
}

// ============ SUBTASKS API RESPONSE ============
export interface SubtasksApiResponse {
  data?: {
    data?: SubtaskApiItem[];
  };
}

// ============ SUBMISSIONS API RESPONSE ============
export interface SubmissionsApiResponse {
  data?: {
    data?: TaskVersion[]; // Versions array
  };
  message?: string;
  success?: boolean;
}

// ============ ATTACHMENTS API RESPONSE ============
export interface AttachmentsApiResponse {
  data?: {
    data?: AttachmentApiItem[];
  };
}

// ============ HISTORY API RESPONSE ============
export interface HistoryApiResponse {
  data?: {
    data?: HistoryApiItem[];
  };
}

// ============ PROPS TYPES ============
export interface TaskDetailsModalProps {
  selectedTaskDetails: TaskDetails | null;
  loading: LoadingState;
  errors: ErrorState;
  setShowTaskDetailsModal: (show: boolean) => void;
  getPriorityColor: (priority: TaskDetails["priority"]) => string;
  getStatusColor: (status: string) => string;
  onTaskAction: (
    taskId: string,
    action: string,
    payload?: Record<string, unknown>,
  ) => void;
  colors: Record<string, string>;
}

// ============ SUBMISSION CARD PROPS ============
export interface SubmissionCardProps {
  submission: Submission;
  colors: Record<string, string>;
  subtasks: Subtask[];
  onApprove?: (submissionId: string) => void;
  onReject?: (submissionId: string, reason: string) => void;
  onViewDetails?: (submissionId: string) => void;
}

// ============ OVERVIEW CONTENT PROPS ============
export interface OverviewContentProps {
  task: TaskDetails;
  taskState: TaskState;
  colors: Record<string, string>;
  subtasks: Subtask[];
  expectedOutcomes: string[];
  isLoadingSubtasks: boolean;
  onMarkComplete: () => void;
  onAcceptWork: () => void;
  duration: string;
}

// ============ SUBTASKS CONTENT PROPS ============
export interface SubtasksContentProps {
  subtasks: Subtask[];
  taskState: TaskState;
  colors: Record<string, string>;
  expandedSubtasks: Record<string, boolean>;
  setExpandedSubtasks: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onMarkComplete: () => void;
  isLoading: boolean;
}

// ============ ATTACHMENTS CONTENT PROPS ============
export interface AttachmentsContentProps {
  attachments: Attachment[];
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  uploadingAttachment: boolean;
  onFileUpload: () => void;
  colors: Record<string, string>;
  isLoading: boolean;
}

// ============ HISTORY CONTENT PROPS ============
export interface HistoryContentProps {
  history: HistoryItem[];
  colors: Record<string, string>;
  isLoading: boolean;
}

// ============ MODAL HEADER PROPS ============
export interface ModalHeaderProps {
  task: TaskDetails;
  taskState: TaskState;
  getStatusColor: (status: string) => string;
  colors: Record<string, string>;
  onClose: () => void;
}

// ============ HELPER FUNCTION TYPES ============
export type MapBackendStatusToState = (backendStatus: string) => TaskState;
export type MapBackendSubtaskStatus = (backendStatus: string) => Subtask['status'];
export type CalculateDuration = (startDate?: string, deadline?: string) => string;
export type ParseExpectedOutcomes = (outcome: string | string[] | undefined) => string[];
export type GetTaskId = (taskDetails: TaskDetails | null) => string | null;