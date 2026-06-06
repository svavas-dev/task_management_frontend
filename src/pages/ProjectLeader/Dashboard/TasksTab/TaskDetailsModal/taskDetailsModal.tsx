// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/taskDetailsModal.tsx

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  RefreshCw,
  Calendar,
  User,
  FileText,
  Clock,
  Flag,
  Paperclip,
  Eye,
  Send,
  ThumbsUp,
  ChevronDown,
  ChevronUp,
  Download as DownloadIcon,
  Upload,
  ListChecks,
  FileUp,
  Target,
  History,
  Check,
  CornerUpLeft,
  X,
} from "lucide-react";
import {
  TaskDetails,
  LoadingState,
  ErrorState,
} from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { toast } from "react-hot-toast";

// Import APIs
import {
  performTaskAction,
  uploadTaskAttachment,
  getTaskAttachments,
  getTaskVersions,
  getTaskDetail,
  getSubtasks,
  getTaskSubmissions, // Make sure this is exported from your service
} from "@/services/tms.service";

// ============ TYPES & INTERFACES - MUST BE DEFINED FIRST ============

type TaskState = "ASSIGNED" | "TO_DO" | "IN_PROGRESS" | "UNDER_REVIEW" | "COMPLETED";
type TabType = "overview" | "subtasks" | "submissions" | "history" | "attachments";

// ============ SUBMISSION/VERSION TYPES - DEFINED BEFORE USE ============
interface SubmissionFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize?: number;
  uploadedAt?: string;
}

interface SubmissionComment {
  id: string;
  text: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email?: string;
  } | string;
}

interface TaskVersion {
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

interface Submission {
  id: string;
  versionNumber: number;
  description: string;
  submittedAt: string;
  submittedBy: string;
  submittedById?: string;
  status: 'pending' | 'approved' | 'rejected';
  files?: Array<{
    id: string;
    name: string;
    url: string;
    size?: number;
  }>;
  comments?: Array<{
    id: string;
    text: string;
    createdAt: string;
    userName: string;
  }>;
}

// ============ SUBTASK TYPES ============
interface Subtask {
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

interface SubtaskApiItem {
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

// ============ ATTACHMENT TYPES ============
interface Attachment {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
  size?: number;
}

interface AttachmentApiItem {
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
interface HistoryItem {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
}

interface HistoryApiItem {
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

// ============ TAB CONFIGURATION ============
interface TabConfig {
  id: TabType;
  label: string;
  icon: React.ReactNode;
  showForStates: TaskState[];
}

// ============ PROPS TYPES ============
interface TaskDetailsModalProps {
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

// ============ API RESPONSE TYPES ============
interface ApiResponse<T = unknown> {
  data?: {
    data?: T;
  };
}

interface TaskDetailResponse {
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
}

// Tab configuration
const TAB_CONFIG: TabConfig[] = [
  { id: "overview", label: "Overview", icon: <Eye size={14} />, showForStates: ["TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] },
  { id: "subtasks", label: "Subtasks", icon: <ListChecks size={14} />, showForStates: ["TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] },
  { id: "attachments", label: "Attachments", icon: <Paperclip size={14} />, showForStates: ["TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] },
  { id: "history", label: "History", icon: <History size={14} />, showForStates: ["IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] },
  { id: "submissions", label: "Submissions", icon: <FileUp size={14} />, showForStates: ["UNDER_REVIEW"] },
];

// ============ HELPER FUNCTIONS ============
const getTaskId = (task: TaskDetails | null): string | undefined => {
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

const mapBackendStatusToState = (status: string): TaskState => {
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

const mapBackendSubtaskStatus = (status: string): Subtask["status"] => {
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

const formatFileSize = (bytes?: number): string => {
  if (!bytes) return '0 KB';
  return (bytes / 1024).toFixed(2) + ' KB';
};

const calculateDuration = (startDate?: string | Date, deadline?: string | Date): number => {
  if (!startDate || !deadline) return 0;
  
  const start = new Date(startDate);
  const end = new Date(deadline);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays || 0;
};

const parseExpectedOutcomes = (expectedOutcome?: string | string[]): string[] => {
  if (!expectedOutcome) return [];
  
  if (Array.isArray(expectedOutcome)) {
    return expectedOutcome;
  }
  
  if (typeof expectedOutcome === 'string' && expectedOutcome.includes(',')) {
    return expectedOutcome.split(',').map(item => item.trim()).filter(Boolean);
  }
  
  return [expectedOutcome];
};

// ============ SUB-COMPONENTS ============

// Modal Header Component
const ModalHeader: React.FC<{
  task: TaskDetails;
  taskState: TaskState;
  getStatusColor: (status: string) => string;
  colors: Record<string, string>;
  onClose: () => void;
}> = ({ task, taskState, getStatusColor, colors, onClose }) => (
  <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: colors.divider }}>
    <div className="flex items-center gap-3">
      <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}>
        <FileText size={20} />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
            {task.title}
          </h3>
          <span className="text-xs px-2 py-1 rounded font-medium" style={{
            backgroundColor: getStatusColor(task.status || "not-started") + "15",
            color: getStatusColor(task.status || "not-started"),
          }}>
            {taskState.replace("_", " ")}
          </span>
        </div>
        <p className="text-sm" style={{ color: colors.textTertiary }}>
          {task.projectName || "Project"}
        </p>
      </div>
    </div>
    <button onClick={onClose} className="p-2 rounded-lg transition-colors hover:bg-gray-100" style={{ color: colors.textTertiary }}>
      <X size={20} />
    </button>
  </div>
);

// Submission Card Component
const SubmissionCard: React.FC<{
  submission: Submission;
  colors: Record<string, string>;
  subtasks: Subtask[];
}> = ({
  submission,
  colors,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showReassignForm, setShowReassignForm] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg p-4 mb-4"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h5 className="text-sm font-medium" style={{ color: colors.textPrimary }}>
              Version {submission.versionNumber}
            </h5>
            <span
              className="px-2 py-0.5 rounded text-xs font-medium"
              style={{
                backgroundColor: submission.status === 'pending' 
                  ? `${colors.warning}15`
                  : submission.status === 'approved'
                    ? `${colors.success}15`
                    : `${colors.danger}15`,
                color: submission.status === 'pending'
                  ? colors.warning
                  : submission.status === 'approved'
                    ? colors.success
                    : colors.danger,
              }}
            >
              {submission.status}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1">
              <User size={12} style={{ color: colors.textTertiary }} />
              <span style={{ color: colors.textSecondary }}>{submission.submittedBy}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={12} style={{ color: colors.textTertiary }} />
              <span style={{ color: colors.textTertiary }}>
                {new Date(submission.submittedAt).toLocaleDateString()} at{' '}
                {new Date(submission.submittedAt).toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 rounded hover:bg-gray-100 transition-colors"
        >
          {isExpanded ? (
            <ChevronUp size={16} style={{ color: colors.textTertiary }} />
          ) : (
            <ChevronDown size={16} style={{ color: colors.textTertiary }} />
          )}
        </button>
      </div>

      <div className="mb-3 p-3 rounded-lg" style={{ backgroundColor: `${colors.primary}08` }}>
        <p className="text-xs mb-1" style={{ color: colors.textTertiary }}>Work Description:</p>
        <p className="text-sm" style={{ color: colors.textSecondary }}>
          {submission.description}
        </p>
      </div>

      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-3 space-y-4"
        >
          {submission.files && submission.files.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                Attachments ({submission.files.length})
              </p>
              <div className="space-y-2">
                {submission.files.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg"
                    style={{ backgroundColor: colors.highlight }}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <FileText size={14} style={{ color: colors.primary }} />
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>
                          {file.name}
                        </p>
                        {file.size && (
                          <p className="text-xs" style={{ color: colors.textTertiary }}>
                            {formatFileSize(file.size)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <a
                        href={file.url}
                        download
                        className="p-1.5 rounded hover:bg-gray-200 transition-colors"
                        style={{ color: colors.primary }}
                      >
                        <DownloadIcon size={14} />
                      </a>
                      <button
                        onClick={() => window.open(file.url, '_blank')}
                        className="p-1.5 rounded hover:bg-gray-200 transition-colors"
                        style={{ color: colors.primary }}
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {submission.comments && submission.comments.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                Comments
              </p>
              <div className="space-y-2">
                {submission.comments.map((comment) => (
                  <div key={comment.id} className="text-sm">
                    <span className="font-medium" style={{ color: colors.textPrimary }}>
                      {comment.userName}:
                    </span>
                    <span className="ml-2" style={{ color: colors.textSecondary }}>
                      {comment.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {submission.status === 'pending' && (
        <div className="mt-4 pt-3 border-t" style={{ borderColor: colors.divider }}>
          {!showReassignForm ? (
            <div className="flex gap-2">
              <button
                onClick={() => toast.error('Approve Submission API not implemented yet')}
                className="flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 opacity-75 cursor-not-allowed"
                style={{
                  backgroundColor: colors.success,
                  color: 'white',
                  opacity: 0.6,
                }}
                disabled
                title="API not implemented"
              >
                <ThumbsUp size={14} />
                Approve Submission
              </button>
              <button
                onClick={() => setShowReassignForm(true)}
                className="flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2"
                style={{
                  backgroundColor: `${colors.warning}15`,
                  color: colors.warning,
                  border: `1px solid ${colors.warning}30`,
                }}
              >
                <CornerUpLeft size={14} />
                Request Rework
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: colors.textPrimary }}>
                  Reason for Rework <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="What needs to be improved?"
                  className="w-full p-2 rounded-lg text-sm opacity-75 cursor-not-allowed"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
                  disabled
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: colors.textPrimary }}>
                  Additional Instructions
                </label>
                <textarea
                  placeholder="Provide specific feedback..."
                  rows={3}
                  className="w-full p-2 rounded-lg text-sm resize-none opacity-75 cursor-not-allowed"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
                  disabled
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => toast.error('Rework request API not implemented yet')}
                  className="flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 opacity-50 cursor-not-allowed"
                  style={{
                    backgroundColor: colors.warning,
                    color: 'white',
                  }}
                  disabled
                >
                  <CornerUpLeft size={14} />
                  Submit Rework Request
                </button>
                <button
                  onClick={() => setShowReassignForm(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary,
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

// ============ MAIN COMPONENT ============
const TaskDetailsModal: React.FC<TaskDetailsModalProps> = ({
  selectedTaskDetails,
  loading,
  errors,
  setShowTaskDetailsModal,
  getStatusColor,
  onTaskAction,
  colors,
}) => {
  const [taskState, setTaskState] = useState<TaskState>("ASSIGNED");
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [taskHistory, setTaskHistory] = useState<HistoryItem[]>([]);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [expandedSubtasks, setExpandedSubtasks] = useState<Record<string, boolean>>({});
  const [isLoadingSubtasks, setIsLoadingSubtasks] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingAttachments, setIsLoadingAttachments] = useState(false);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
  const [isLoadingTaskDetails] = useState(false);
  const [expectedOutcomes, setExpectedOutcomes] = useState<string[]>([]);

  const taskId = useMemo(() => getTaskId(selectedTaskDetails), [selectedTaskDetails]);

  const visibleTabs = useMemo(() => {
    return TAB_CONFIG.filter(tab => tab.showForStates.includes(taskState));
  }, [taskState]);

  const fetchTaskState = useCallback(async () => {
    if (!taskId) return;

    try {
      const response = await performTaskAction(taskId, "get-state", {});
      if (response.data?.state) {
        const backendState = response.data.state;
        setTaskState(mapBackendStatusToState(backendState));
        return;
      }
    } catch (error) {
      console.error("Error fetching task state via action:", error);
    }
    
    try {
      const response = await getTaskDetail(taskId) as ApiResponse<TaskDetailResponse>;
      const taskData = response.data?.data;
      if (taskData?.status) {
        setTaskState(mapBackendStatusToState(taskData.status));
        
        if (taskData.expectedOutcome) {
          setExpectedOutcomes(parseExpectedOutcomes(taskData.expectedOutcome));
        }
      }
    } catch (error) {
      console.error("Error fetching task details for status:", error);
      if (selectedTaskDetails?.status) {
        setTaskState(mapBackendStatusToState(selectedTaskDetails.status));
      }
      
      if (selectedTaskDetails?.expectedOutcome) {
        setExpectedOutcomes(parseExpectedOutcomes(selectedTaskDetails.expectedOutcome));
      }
    }
  }, [taskId, selectedTaskDetails?.status, selectedTaskDetails?.expectedOutcome]);

  const fetchSubtasks = useCallback(async () => {
    if (!taskId) return;

    setIsLoadingSubtasks(true);

    try {
      const response = await getSubtasks(taskId) as ApiResponse<SubtaskApiItem[]>;
      const subtaskArray = response.data?.data;

      if (Array.isArray(subtaskArray)) {
        const fetchedSubtasks: Subtask[] = subtaskArray.map((item) => ({
          id: item.id || item._id || '',
          title: item.title || 'Untitled Subtask',
          description: item.description || '',
          status: mapBackendSubtaskStatus(item.status),
          assignee:
            typeof item.assignee === 'object' && item.assignee?.name
              ? item.assignee.name
              : typeof item.assignee === 'string'
                ? item.assignee
                : 'Unassigned',
          assigneeIds:
            item.assigneeIds ||
            (typeof item.assignee === 'object' ? item.assignee?.id : undefined),
          estimatedHours: item.estimatedHours ?? 0,
          actualHours: item.actualHours,
          startDate: item.startDate ?? new Date().toISOString(),
          deadline: item.deadline ?? new Date().toISOString(),
          notes: item.notes,
        }));

        setSubtasks(fetchedSubtasks);
      } else {
        setSubtasks([]);
      }
    } catch (error) {
      console.error("Error fetching subtasks:", error);
      toast.error("Failed to load subtasks");
      setSubtasks([]);
    } finally {
      setIsLoadingSubtasks(false);
    }
  }, [taskId]);

  const fetchAttachments = useCallback(async () => {
    if (!taskId) return;
    
    setIsLoadingAttachments(true);
    try {
      const response = await getTaskAttachments(taskId) as ApiResponse<AttachmentApiItem[]>;
      const attachmentsData = response.data?.data;
      if (Array.isArray(attachmentsData)) {
        const fetchedAttachments: Attachment[] = attachmentsData.map((item: AttachmentApiItem) => ({
          id: item.id || item._id || '',
          name: item.fileName || item.name || 'Unknown',
          url: item.url,
          uploadedAt: item.uploadedAt || item.createdAt || new Date().toISOString(),
          uploadedBy: typeof item.uploadedBy === 'object' && item.uploadedBy?.name 
            ? item.uploadedBy.name 
            : typeof item.uploadedBy === 'string'
              ? item.uploadedBy 
              : 'Unknown',
          size: item.size,
        }));
        setAttachments(fetchedAttachments);
      }
    } catch (error) {
      console.error("Error fetching attachments:", error);
      toast.error("Failed to load attachments");
    } finally {
      setIsLoadingAttachments(false);
    }
  }, [taskId]);

  const fetchHistory = useCallback(async () => {
    if (!taskId || !["IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"].includes(taskState)) {
      return;
    }
    
    setIsLoadingHistory(true);
    try {
      const response = await getTaskVersions(taskId) as ApiResponse<HistoryApiItem[]>;
      const historyData = response.data?.data;
      if (Array.isArray(historyData)) {
        const fetchedHistory: HistoryItem[] = historyData.map((item: HistoryApiItem) => ({
          id: item.id || item._id || '',
          action: item.action,
          user: typeof item.user === 'object' && item.user?.name 
            ? item.user.name 
            : typeof item.user === 'string'
              ? item.user 
              : 'System',
          timestamp: item.timestamp || item.createdAt || new Date().toISOString(),
          details: item.details || item.description || '',
        }));
        setTaskHistory(fetchedHistory);
      }
    } catch (error) {
      console.error("Error fetching task history:", error);
      toast.error("Failed to load history");
    } finally {
      setIsLoadingHistory(false);
    }
  }, [taskId, taskState]);

  const fetchSubmissions = useCallback(async () => {
    if (!taskId || taskState !== "UNDER_REVIEW") {
      setSubmissions([]);
      return;
    }
    
    setIsLoadingSubmissions(true);
    
    try {
      const response = await getTaskSubmissions(taskId) as ApiResponse<{ data: TaskVersion[] }>;
      const versions = response?.data?.data || [];
      
      if (Array.isArray(versions) && versions.length > 0) {
        const fetchedSubmissions: Submission[] = versions.map((version: TaskVersion) => ({
          id: version.id,
          versionNumber: version.versionNumber,
          description: version.description || `Version ${version.versionNumber}`,
          submittedAt: version.submittedAt || version.createdAt || new Date().toISOString(),
          submittedBy: typeof version.submittedBy === 'object' && version.submittedBy?.name 
            ? version.submittedBy.name 
            : typeof version.submittedBy === 'string'
              ? version.submittedBy 
              : 'Team Member',
          submittedById: typeof version.submittedBy === 'object' ? version.submittedBy.id : undefined,
          status: version.status || 'pending',
          files: version.files?.map((file: SubmissionFile) => ({
            id: file.id,
            name: file.fileName,
            url: file.fileUrl,
            size: file.fileSize,
          })) || [],
          comments: version.comments?.map((comment: SubmissionComment) => ({
            id: comment.id,
            text: comment.text,
            createdAt: comment.createdAt,
            userName: typeof comment.user === 'object' && comment.user?.name 
              ? comment.user.name 
              : typeof comment.user === 'string'
                ? comment.user 
                : 'User',
          })) || [],
        }));
        
        setSubmissions(fetchedSubmissions);
      } else {
        setSubmissions([]);
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
      toast.error("Failed to load submissions");
      setSubmissions([]);
    } finally {
      setIsLoadingSubmissions(false);
    }
  }, [taskId, taskState]);

  useEffect(() => {
    if (taskId) {
      fetchTaskState();
    }
  }, [taskId, fetchTaskState]);

  useEffect(() => {
    if (taskId && taskState) {
      fetchSubtasks();
      fetchAttachments();
      fetchSubmissions();
      
      if (["IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"].includes(taskState)) {
        fetchHistory();
      }
    }
  }, [taskId, taskState, fetchSubtasks, fetchAttachments, fetchSubmissions, fetchHistory]);

  const handleFileUpload = async () => {
    if (!selectedFile || !taskId) return;

    setUploadingAttachment(true);
    try {
      await uploadTaskAttachment(taskId, selectedFile);
      toast.success("File uploaded successfully");
      setSelectedFile(null);
      await fetchAttachments();
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to upload file");
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!taskId) return;

    try {
      await performTaskAction(taskId, "mark-complete", {
        completedAt: new Date().toISOString(),
        notes: "Task marked as complete",
      });
      toast.success("Task moved to under review");
      onTaskAction(taskId, "update-status", { status: "under-review" });
      setTaskState("UNDER_REVIEW");
    } catch (error) {
      console.error("Error marking task complete:", error);
      toast.error("Failed to mark task as complete");
    }
  };

  const handleAcceptWork = async () => {
    if (!taskId) return;

    try {
      await performTaskAction(taskId, "accept-work", {
        acceptedAt: new Date().toISOString(),
        acceptedBy: "Project Leader",
      });
      toast.success("Work accepted");
      onTaskAction(taskId, "update-status", { status: "completed" });
      setShowTaskDetailsModal(false);
    } catch (error) {
      console.error("Error accepting work:", error);
      toast.error("Failed to accept work");
    }
  };

  const renderSubmissionsContent = () => {
    if (isLoadingSubmissions) {
      return (
        <div className="p-8 text-center">
          <RefreshCw className="animate-spin mb-4 mx-auto" size={32} style={{ color: colors.primary }} />
          <p className="text-sm" style={{ color: colors.textSecondary }}>Loading submissions...</p>
        </div>
      );
    }

    if (submissions.length === 0) {
      return (
        <div className="p-8 text-center">
          <FileUp size={48} className="mx-auto mb-3 opacity-30" style={{ color: colors.textTertiary }} />
          <h4 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
            No Submissions Yet
          </h4>
          <p className="text-xs" style={{ color: colors.textTertiary }}>
            Team members haven't submitted any work for review
          </p>
        </div>
      );
    }

    return (
      <div className="p-4">
        <div className="mb-4">
          <h4 className="text-sm font-semibold flex items-center gap-2" style={{ color: colors.textPrimary }}>
            <FileUp size={16} style={{ color: colors.primary }} />
            Pending Review ({submissions.filter(s => s.status === 'pending').length})
          </h4>
        </div>
        
        <div className="space-y-3">
          {submissions
            .filter(s => s.status === 'pending')
            .map(submission => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                colors={colors}
                subtasks={subtasks}
              />
            ))}
        </div>
        
        {submissions.filter(s => s.status !== 'pending').length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-semibold mb-3" style={{ color: colors.textSecondary }}>
              Previous Submissions
            </h4>
            <div className="space-y-3 opacity-75">
              {submissions
                .filter(s => s.status !== 'pending')
                .map(submission => (
                  <SubmissionCard
                    key={submission.id}
                    submission={submission}
                    colors={colors}
                    subtasks={subtasks}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTabs = () => {
    if (taskState === "ASSIGNED" || visibleTabs.length <= 1) return null;

    return (
      <div className="flex border-b px-4" style={{ borderColor: colors.divider }}>
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === tab.id ? "" : "hover:bg-gray-50"
            }`}
            style={{
              borderBottom: `2px solid ${activeTab === tab.id ? colors.primary : "transparent"}`,
              color: activeTab === tab.id ? colors.primary : colors.textSecondary,
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>
    );
  };

  const renderMainContent = () => {
    if (!selectedTaskDetails) return null;

    const startDate = selectedTaskDetails.startDate;
    const deadline = selectedTaskDetails.deadline;
    const calculatedDuration = calculateDuration(startDate, deadline);
    const duration = selectedTaskDetails.duration || calculatedDuration;

    switch (activeTab) {
      case "overview":
        return (
          <OverviewContent 
            task={selectedTaskDetails} 
            taskState={taskState}
            colors={colors}
            subtasks={subtasks}
            expectedOutcomes={expectedOutcomes}
            isLoadingSubtasks={isLoadingTaskDetails || isLoadingSubtasks}
            onMarkComplete={handleMarkComplete}
            onAcceptWork={handleAcceptWork}
            duration={duration}
          />
        );
      case "subtasks":
        return (
          <SubtasksContent 
            subtasks={subtasks}
            taskState={taskState}
            colors={colors}
            expandedSubtasks={expandedSubtasks}
            setExpandedSubtasks={setExpandedSubtasks}
            onMarkComplete={handleMarkComplete}
            isLoading={isLoadingTaskDetails || isLoadingSubtasks}
          />
        );
      case "attachments":
        return (
          <AttachmentsContent 
            attachments={attachments}
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
            uploadingAttachment={uploadingAttachment}
            onFileUpload={handleFileUpload}
            colors={colors}
            isLoading={isLoadingAttachments}
          />
        );
      case "history":
        return (
          <HistoryContent 
            history={taskHistory}
            colors={colors}
            isLoading={isLoadingHistory}
          />
        );
      case "submissions":
        return renderSubmissionsContent();
      default:
        return null;
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
        onClick={() => setShowTaskDetailsModal(false)}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div
          className="rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}
        >
          {selectedTaskDetails && (
            <ModalHeader
              task={selectedTaskDetails}
              taskState={taskState}
              getStatusColor={getStatusColor}
              colors={colors}
              onClose={() => setShowTaskDetailsModal(false)}
            />
          )}

          {loading.taskDetails || isLoadingTaskDetails ? (
            <div className="p-12 flex flex-col items-center justify-center">
              <RefreshCw className="animate-spin mb-4" size={48} style={{ color: colors.primary }} />
              <p style={{ color: colors.textPrimary }}>Loading task details...</p>
            </div>
          ) : errors.taskDetails ? (
            <div className="p-12 text-center">
              <AlertCircle className="mb-4 mx-auto" size={48} style={{ color: colors.danger }} />
              <p className="mb-4 font-medium" style={{ color: colors.danger }}>{errors.taskDetails}</p>
              <button
                onClick={() => setShowTaskDetailsModal(false)}
                className="px-4 py-2 rounded-lg font-medium"
                style={{ backgroundColor: colors.primary, color: "white" }}
              >
                Close
              </button>
            </div>
          ) : selectedTaskDetails ? (
            <>
              {renderTabs()}
              <div className="overflow-y-auto flex-1">
                {renderMainContent()}
              </div>
            </>
          ) : null}
        </div>
      </motion.div>
    </>
  );
};

// ============ CONTENT COMPONENTS ============

const OverviewContent: React.FC<{
  task: TaskDetails;
  taskState: TaskState;
  colors: Record<string, string>;
  subtasks: Subtask[];
  expectedOutcomes: string[];
  isLoadingSubtasks: boolean;
  onMarkComplete: () => void;
  onAcceptWork: () => void;
  duration: number;
}> = ({ task, taskState, colors, subtasks, expectedOutcomes, isLoadingSubtasks, onMarkComplete, onAcceptWork, duration }) => {
  const renderCSF = () => {
    if (!task.csf) return null;
    if (typeof task.csf === 'string') return task.csf;
    if (typeof task.csf === 'object' && task.csf !== null) {
      return (task.csf as { name?: string }).name || 'Linked CSF';
    }
    return 'Linked CSF';
  };

  const renderAssignee = () => {
    if (!task.assignee) return 'Unassigned';
    if (typeof task.assignee === 'string') return task.assignee;
    if (typeof task.assignee === 'object' && task.assignee !== null) {
      return (task.assignee as { name?: string }).name || 'Unassigned';
    }
    return 'Unassigned';
  };

  const getAssigneeInitials = () => {
    const assignee = renderAssignee();
    return assignee !== 'Unassigned' 
      ? assignee.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
      : 'NA';
  };

  return (
    <div className="p-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="lg:col-span-2">
          <div
            className="rounded-xl p-4 mb-4"
            style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <FileText size={16} style={{ color: colors.primary }} />
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                Description
              </h4>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
              {task.description || 'No description provided'}
            </p>
          </div>

          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Flag size={16} style={{ color: colors.primary }} />
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                Expected Outcomes
              </h4>
            </div>
            
            {isLoadingSubtasks ? (
              <div className="flex justify-center py-4">
                <RefreshCw className="animate-spin" size={20} style={{ color: colors.primary }} />
              </div>
            ) : expectedOutcomes.length > 0 ? (
              <div className="space-y-2">
                {expectedOutcomes.map((outcome, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div
                      className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                      style={{ backgroundColor: colors.primary }}
                    />
                    <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
                      {outcome}
                    </p>
                  </div>
                ))}
              </div>
            ) : subtasks.length > 0 ? (
              <>
                <p className="text-sm mb-2" style={{ color: colors.textSecondary }}>
                  {subtasks.length} outcome{subtasks.length !== 1 ? 's' : ''} defined as subtasks:
                </p>
                <div className="space-y-2">
                  {subtasks.slice(0, 5).map((subtask) => (
                    <div key={subtask.id} className="flex items-start gap-2">
                      <div
                        className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                          subtask.status === 'completed' ? 'bg-green-500' : 
                          subtask.status === 'in-progress' ? 'bg-yellow-500' : 'bg-gray-400'
                        }`}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                          {subtask.title}
                        </p>
                        <p className="text-xs" style={{ color: colors.textTertiary }}>
                          Status: {subtask.status.replace('-', ' ')} • Assignee: {subtask.assignee}
                        </p>
                      </div>
                    </div>
                  ))}
                  {subtasks.length > 5 && (
                    <p className="text-xs mt-1" style={{ color: colors.primary }}>
                      +{subtasks.length - 5} more outcomes in Subtasks tab
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: colors.textTertiary }}>
                {task.expectedOutcome || 'No expected outcomes specified'}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Calendar size={16} style={{ color: colors.primary }} />
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                Timeline
              </h4>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-xs" style={{ color: colors.textTertiary }}>Start Date:</span>
                <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                  {task.startDate ? new Date(task.startDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  }) : "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs" style={{ color: colors.textTertiary }}>End Date:</span>
                <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                  {task.deadline ? new Date(task.deadline).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  }) : "N/A"}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t" style={{ borderColor: colors.divider }}>
                <span className="text-xs font-medium" style={{ color: colors.textTertiary }}>Total Duration:</span>
                <span className="text-xs font-semibold" style={{ color: colors.primary }}>
                  {duration} {duration === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>
          </div>

          {task.csf && (
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Target size={16} style={{ color: colors.primary }} />
                <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                  Linked CSF
                </h4>
              </div>
              <p className="text-sm font-medium" style={{ color: colors.textSecondary }}>
                {renderCSF()}
              </p>
            </div>
          )}

          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <User size={16} style={{ color: colors.primary }} />
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                Task Assignee
              </h4>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{ background: colors.gradientPrimary }}
              >
                {getAssigneeInitials()}
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                  {renderAssignee()}
                </p>
                <p className="text-xs" style={{ color: colors.textTertiary }}>
                  {task.assigneeRole || 'Team Member'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {taskState === "IN_PROGRESS" && !isLoadingSubtasks && subtasks.length > 0 && (
        <div className="mt-6">
          <button
            onClick={onMarkComplete}
            className="w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.success, color: "white" }}
          >
            <Check size={16} />
            Mark Task as Complete
          </button>
          <p className="text-xs text-center mt-2" style={{ color: colors.textTertiary }}>
            This will move the task to "Under Review" for leader approval
          </p>
        </div>
      )}

      {taskState === "UNDER_REVIEW" && (
        <div className="mt-6">
          <button
            onClick={onAcceptWork}
            className="w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.success, color: "white" }}
          >
            <ThumbsUp size={16} />
            Accept & Close Task
          </button>
        </div>
      )}
    </div>
  );
};

const SubtasksContent: React.FC<{
  subtasks: Subtask[];
  taskState: TaskState;
  colors: Record<string, string>;
  expandedSubtasks: Record<string, boolean>;
  setExpandedSubtasks: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onMarkComplete: () => void;
  isLoading: boolean;
}> = ({ subtasks, taskState, colors, expandedSubtasks, setExpandedSubtasks, onMarkComplete, isLoading }) => (
  <div className="p-4">
    <div
      className="rounded-xl p-5"
      style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
    >
      <div className="flex items-center gap-2 mb-4">
        <ListChecks size={18} style={{ color: colors.primary }} />
        <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
          Task Outcomes / Subtasks
        </h4>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <RefreshCw className="animate-spin" size={24} style={{ color: colors.primary }} />
        </div>
      ) : subtasks.length > 0 ? (
        <div className="space-y-3">
          {subtasks.map((subtask) => (
            <div
              key={subtask.id}
              className="rounded-lg p-3"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      subtask.status === "completed"
                        ? "bg-green-500"
                        : subtask.status === "in-progress"
                          ? "bg-yellow-500"
                          : subtask.status === "blocked"
                            ? "bg-red-500"
                            : "bg-gray-300"
                    }`}
                  />
                  <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                    {subtask.title}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <User size={12} style={{ color: colors.textTertiary }} />
                  <span className="text-xs" style={{ color: colors.textTertiary }}>
                    {subtask.assignee}
                  </span>
                </div>
              </div>
              <p className="text-xs mb-2" style={{ color: colors.textSecondary }}>
                {subtask.description || 'No description'}
              </p>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Clock size={10} style={{ color: colors.textTertiary }} />
                    <span style={{ color: colors.textTertiary }}>Est: {subtask.estimatedHours}h</span>
                  </div>
                  {subtask.actualHours && (
                    <div className="flex items-center gap-1">
                      <Clock size={10} style={{ color: colors.textTertiary }} />
                      <span style={{ color: subtask.actualHours > subtask.estimatedHours ? colors.danger : colors.textTertiary }}>
                        Actual: {subtask.actualHours}h
                      </span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setExpandedSubtasks(prev => ({ ...prev, [subtask.id]: !prev[subtask.id] }))}
                  className="p-1"
                >
                  {expandedSubtasks[subtask.id] ? (
                    <ChevronUp size={12} style={{ color: colors.textTertiary }} />
                  ) : (
                    <ChevronDown size={12} style={{ color: colors.textTertiary }} />
                  )}
                </button>
              </div>

              {expandedSubtasks[subtask.id] && (
                <div className="mt-3 pt-3 border-t" style={{ borderColor: colors.divider }}>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span style={{ color: colors.textTertiary }}>Status:</span>
                      <span className="ml-2 font-medium capitalize" style={{ color: colors.textPrimary }}>
                        {subtask.status.replace('-', ' ')}
                      </span>
                    </div>
                    <div>
                      <span style={{ color: colors.textTertiary }}>Timeline:</span>
                      <span className="ml-2 font-medium" style={{ color: colors.textPrimary }}>
                        {new Date(subtask.startDate).toLocaleDateString()} - {new Date(subtask.deadline).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span style={{ color: colors.textTertiary }}>Estimated Hours:</span>
                      <span className="ml-2 font-medium" style={{ color: colors.textPrimary }}>
                        {subtask.estimatedHours}h
                      </span>
                    </div>
                    {subtask.actualHours && (
                      <div>
                        <span style={{ color: colors.textTertiary }}>Actual Hours:</span>
                        <span className="ml-2 font-medium" style={{ 
                          color: subtask.actualHours > subtask.estimatedHours ? colors.danger : colors.success 
                        }}>
                          {subtask.actualHours}h
                        </span>
                      </div>
                    )}
                    {subtask.notes && (
                      <div className="col-span-2">
                        <span style={{ color: colors.textTertiary }}>Notes:</span>
                        <p className="mt-1" style={{ color: colors.textSecondary }}>{subtask.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6">
          <ListChecks size={32} className="mx-auto mb-2 opacity-30" style={{ color: colors.textTertiary }} />
          <p style={{ color: colors.textTertiary }} className="text-sm">No outcomes defined for this task</p>
        </div>
      )}

      {taskState === "IN_PROGRESS" && !isLoading && subtasks.length > 0 && (
        <div className="mt-4 pt-4 border-t" style={{ borderColor: colors.divider }}>
          <button
            onClick={onMarkComplete}
            className="w-full py-2.5 rounded-lg font-medium flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.success, color: "white" }}
          >
            <Check size={16} />
            Mark Task as Complete
          </button>
          <p className="text-xs text-center mt-2" style={{ color: colors.textTertiary }}>
            This will move the task to "Under Review" for leader approval
          </p>
        </div>
      )}
    </div>
  </div>
);

const AttachmentsContent: React.FC<{
  attachments: Attachment[];
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  uploadingAttachment: boolean;
  onFileUpload: () => void;
  colors: Record<string, string>;
  isLoading: boolean;
}> = ({ attachments, selectedFile, setSelectedFile, uploadingAttachment, onFileUpload, colors, isLoading }) => (
  <div className="p-4">
    <div className="flex items-center justify-between mb-4">
      <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
        Task Attachments
      </h4>
      <div className="flex gap-2">
        <input
          type="file"
          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          className="hidden"
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer"
          style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
        >
          <Upload size={12} />
          Select File
        </label>
        <button
          onClick={onFileUpload}
          disabled={!selectedFile || uploadingAttachment}
          className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 disabled:opacity-50"
          style={{ backgroundColor: colors.primary, color: "white" }}
        >
          {uploadingAttachment ? (
            <RefreshCw className="animate-spin" size={12} />
          ) : (
            <Send size={12} />
          )}
          Upload
        </button>
      </div>
    </div>

    {selectedFile && (
      <div className="mb-4 p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
        <p className="text-xs font-medium mb-1" style={{ color: colors.textPrimary }}>Selected file:</p>
        <p className="text-sm" style={{ color: colors.textSecondary }}>{selectedFile.name}</p>
      </div>
    )}

    {isLoading ? (
      <div className="flex justify-center py-8">
        <RefreshCw className="animate-spin" size={24} style={{ color: colors.primary }} />
      </div>
    ) : (
      <div className="space-y-2">
        {attachments.length > 0 ? (
          attachments.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between p-3 rounded-lg"
              style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded" style={{ backgroundColor: colors.highlight, color: colors.primary }}>
                  <FileText size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>{file.name}</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs" style={{ color: colors.textTertiary }}>
                      Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
                    </p>
                    {file.size && (
                      <p className="text-xs" style={{ color: colors.textTertiary }}>
                        {formatFileSize(file.size)}
                      </p>
                    )}
                    <p className="text-xs" style={{ color: colors.textTertiary }}>
                      by {file.uploadedBy}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                <a
                  href={file.url}
                  download
                  className="p-1.5 rounded transition-colors hover:bg-gray-100"
                  style={{ color: colors.primary }}
                >
                  <DownloadIcon size={16} />
                </a>
                <button
                  onClick={() => window.open(file.url, "_blank")}
                  className="p-1.5 rounded transition-colors hover:bg-gray-100"
                  style={{ color: colors.primary }}
                >
                  <Eye size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Paperclip size={32} className="mx-auto mb-2 opacity-30" style={{ color: colors.textTertiary }} />
            <p style={{ color: colors.textTertiary }} className="text-sm">No attachments yet</p>
          </div>
        )}
      </div>
    )}
  </div>
);

const HistoryContent: React.FC<{
  history: HistoryItem[];
  colors: Record<string, string>;
  isLoading: boolean;
}> = ({ history, colors, isLoading }) => (
  <div className="p-4">
    {isLoading ? (
      <div className="flex justify-center py-8">
        <RefreshCw className="animate-spin" size={24} style={{ color: colors.primary }} />
      </div>
    ) : (
      <div className="space-y-3">
        {history.length > 0 ? (
          history.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-lg"
              style={{ backgroundColor: colors.cardBg, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                  {item.action}
                </span>
                <span className="text-xs" style={{ color: colors.textTertiary }}>
                  {new Date(item.timestamp).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <p className="text-xs mb-1" style={{ color: colors.textTertiary }}>
                By: {item.user}
              </p>
              {item.details && (
                <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                  {item.details}
                </p>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <History size={32} className="mx-auto mb-2 opacity-30" style={{ color: colors.textTertiary }} />
            <p style={{ color: colors.textTertiary }} className="text-sm">No history available</p>
          </div>
        )}
      </div>
    )}
  </div>
);

export default TaskDetailsModal;