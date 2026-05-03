import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import ReactDOM from "react-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  RefreshCw,
  FileUp,
} from "lucide-react";
import { toast } from "react-hot-toast";

// Import APIs
import {
  performTaskAction,
  uploadTaskAttachment,
  getTaskAttachments,
  getTaskVersions,
  getTaskDetail,
  getSubtasks,
  getTaskSubmissions,
} from "@/services/tms.service";

// Import types
import {
  TaskState,
  TabType,
  Subtask,
  Submission,
  Attachment,
  HistoryItem,
  TaskDetailsModalProps,
  ApiResponse,
  TaskDetailResponse,
  SubtaskApiItem,
  AttachmentApiItem,
  HistoryApiItem,
} from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";

// Import constants and helpers
import { TAB_CONFIG } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/constants";
import {
  getTaskId,
  mapBackendStatusToState,
  mapBackendSubtaskStatus,
  calculateDuration,
  parseExpectedOutcomes,
} from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/helpers";

// Import components
import ModalHeader from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/modalHeader";
import SubmissionCard from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/submissionCard";
import OverviewContent from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/overviewContent";
import SubtasksContent from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/subtasksContent";
import AttachmentsContent from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/attachmentsContent";
import HistoryContent from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/historyContent";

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
  const [isLoadingTaskDetails] = useState(false);
  const [expectedOutcomes, setExpectedOutcomes] = useState<string[]>([]);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
  const taskId = useMemo(() => getTaskId(selectedTaskDetails), [selectedTaskDetails]);
  const [isApproving, setIsApproving] = useState(false);
  
  // Ref for modal content to prevent closing when clicking inside
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Get visible tabs based on task state
  const visibleTabs = useMemo(() => {
    return TAB_CONFIG.filter(tab => tab.showForStates.includes(taskState));
  }, [taskState]);

  // Handle click outside modal
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (modalContentRef.current && !modalContentRef.current.contains(event.target as Node)) {
      setShowTaskDetailsModal(false);
    }
  }, [setShowTaskDetailsModal]);

  // Handle escape key press
  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setShowTaskDetailsModal(false);
    }
  }, [setShowTaskDetailsModal]);

  // Add event listeners when modal is open
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);
    
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [handleClickOutside, handleEscapeKey]);

  // Fetch task state from backend using performTaskAction
  const fetchTaskState = useCallback(async () => {
    if (!taskId) return;

    try {
      const response = await performTaskAction(taskId, "get-state", {});
      if (response.data?.state) {
        const backendState = response.data.state;
        console.log("Task state from action:", backendState);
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
        console.log("Task status from details:", taskData.status);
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

  // Fetch subtasks from backend
  const fetchSubtasks = useCallback(async () => {
    if (!taskId || !["TO_DO", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"].includes(taskState)) {
      return;
    }

    setIsLoadingSubtasks(true);

    try {
      const response = await getSubtasks(taskId);
      const subtaskArray = response?.data?.data;

      console.log("Modal extracted subtasks:", subtaskArray);

      if (!Array.isArray(subtaskArray)) {
        setSubtasks([]);
        return;
      }

      const fetchedSubtasks: Subtask[] = subtaskArray.map((item: SubtaskApiItem) => ({
        id: item.id || item._id || '',
        title: item.title || 'Untitled Subtask',
        description: item.description || '',
        status: mapBackendSubtaskStatus(item.status),
        assignee: typeof item.assignee === 'object' && item.assignee?.name
          ? item.assignee.name
          : typeof item.assignee === 'string'
            ? item.assignee
            : 'Unassigned',
        assigneeIds: item.assigneeIds,
        estimatedHours: item.estimatedHours || 0,
        actualHours: item.actualHours,
        startDate: item.startDate || new Date().toISOString(),
        deadline: item.deadline || new Date().toISOString(),
        notes: item.notes,
      }));

      setSubtasks(fetchedSubtasks);
    } catch (error) {
      console.error("Error fetching subtasks:", error);
      toast.error("Failed to load subtasks");
      setSubtasks([]);
    } finally {
      setIsLoadingSubtasks(false);
    }
  }, [taskId, taskState]);

  // Fetch attachments from backend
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

  // Fetch task history from backend
  const fetchHistory = useCallback(async () => {
    if (!taskId || !["IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"].includes(taskState)) {
      return;
    }
    
    setIsLoadingHistory(true);
    try {
      const response = await getTaskVersions(taskId) as ApiResponse<HistoryApiItem[]>;
      const historyData = response.data?.data;
      if (Array.isArray(historyData)) {
        const fetchedHistory: HistoryItem[] = historyData.map((item: any) => {
          let snapshot: any = {};

          if (item.snapshot) {
            if (typeof item.snapshot === "string") {
              try {
                snapshot = JSON.parse(item.snapshot);
              } catch (err) {
                console.error("Invalid snapshot JSON:", item.snapshot);
                snapshot = {};
              }
            } else if (typeof item.snapshot === "object") {
              snapshot = item.snapshot;
            }
          }

          return {
            id: item.id,
            action: `Version ${item.versionNumber}`,
            user: item.changedBy || "System",
            timestamp: item.createdAt,
            details: item.changeReason || `Status: ${snapshot.status}, Progress: ${snapshot.progress}%`,
          };
        });

        setTaskHistory(fetchedHistory);
      }
    } catch (error) {
      console.error("Error fetching task history:", error);
      toast.error("Failed to load history");
    } finally {
      setIsLoadingHistory(false);
    }
  }, [taskId, taskState]);

  // Fetch submissions from backend
  const fetchSubmissions = useCallback(async () => {
    if (!taskId) return;

    setIsLoadingSubmissions(true);

    try {
      const response = await getTaskSubmissions(taskId);
      const data = response?.data?.data || [];

      console.log("📦 Submissions from API:", data);

      if (!Array.isArray(data)) {
        setSubmissions([]);
        return;
      }

      const mapped: Submission[] = data.map((sub: any) => ({
        id: sub.id,
        versionNumber: sub.versionNumber,
        description: sub.description,
        submittedAt: sub.createdAt,
        submittedBy: sub.submittedBy,
        status: sub.status?.toLowerCase() || "pending",
        files: sub.attachments?.map((file: any) => ({
          id: file.id,
          name: file.fileName,
          url: file.fileUrl,
        })) || [],
      }));

      setSubmissions(mapped);
    } catch (error) {
      console.error("❌ Error fetching submissions:", error);
      toast.error("Failed to load submissions");
      setSubmissions([]);
    } finally {
      setIsLoadingSubmissions(false);
    }
  }, [taskId]);

  // Load initial data
  useEffect(() => {
    if (taskId) {
      fetchTaskState();
    }
  }, [taskId, fetchTaskState]);

  // Load task-specific data when taskId and taskState are available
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

  // Handle file upload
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

  // Handle mark task as complete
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

  // Handle accept work
  const handleApproveWork = async () => {
    if (!taskId) return;
    if (isApproving) return;

    console.log("APPROVE CLICKED");

    try {
      setIsApproving(true);

      await performTaskAction(taskId, "APPROVE_WORK", {
        approvedAt: new Date().toISOString(),
        approvedBy: "Project Leader",
      });

      toast.success("Milestone approved successfully");

      setTaskState("COMPLETED");
      onTaskAction(taskId, "update-status", { status: "completed" });

      await fetchSubmissions();
      await fetchHistory();
    } catch (error) {
      console.error("Error approving work:", error);
      toast.error("Failed to approve milestone");
    } finally {
      setIsApproving(false);
    }
  };

  // Render submissions tab content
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
        {taskState === "UNDER_REVIEW" && (
          <div className="mb-4 flex justify-end">
            <button
              onClick={handleApproveWork}
              disabled={isApproving}
              className="px-4 py-2 rounded-lg text-sm font-medium"
              style={{
                backgroundColor: isApproving ? "#ccc" : colors.success,
                color: "white",
                cursor: isApproving ? "not-allowed" : "pointer",
              }}
            >
              {isApproving ? "Approving..." : "Approve Milestone"}
            </button>
          </div>
        )}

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
                onApprove={handleApproveWork}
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
                    onApprove={handleApproveWork}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render tabs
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
            {tab.id === 'submissions' && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full" style={{ 
                backgroundColor: `${colors.warning}15`,
                color: colors.warning 
              }}>
                Soon
              </span>
            )}
          </button>
        ))}
      </div>
    );
  };

  // Render main content based on active tab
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
            onAcceptWork={handleApproveWork}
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

  // Modal content
  const modalContent = (
    <>
      {/* Backdrop - clicks on backdrop close modal */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998]"
        style={{ 
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(4px)'
        }}
      />
      
      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-0 flex items-center justify-center z-[9999] p-4 pointer-events-none"
      >
        <div
          ref={modalContentRef}
          className="rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
          }}
        >
          {/* Header */}
          {selectedTaskDetails && (
            <ModalHeader
              task={selectedTaskDetails}
              taskState={taskState}
              getStatusColor={getStatusColor}
              colors={colors}
              onClose={() => setShowTaskDetailsModal(false)}
            />
          )}

          {/* Loading State */}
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
              {/* Tabs */}
              {renderTabs()}
              
              {/* Content */}
              <div className="overflow-y-auto flex-1">
                {renderMainContent()}
              </div>
            </>
          ) : null}
        </div>
      </motion.div>
    </>
  );

  // Use portal to render modal at the root level
  return ReactDOM.createPortal(modalContent, document.body);
};

export default TaskDetailsModal;