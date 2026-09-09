import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useParams } from "react-router-dom";
import {
  AlertCircle,
  RefreshCw,
  FileUp,
  Download as DownloadIcon,
  Clock,
  User,
  FileText,
  Eye,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";

// Import APIs
import {
  performTaskAction,
  getTaskVersions,
  getTaskDetail,
  getSubtasks,
  getTaskSubmissions,
  downloadTaskAttachment,
  downloadSubmission,
} from "@/services/tms.service";
import { getallprojectmembers } from "@/services/pis.service";

// Import types
import {
  TaskState,
  TabType,
  Subtask,
  Submission,
  HistoryItem,
  TaskDetailsModalProps,
  ApiResponse,
  TaskDetailResponse,
  SubtaskApiItem,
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
import OverviewContent from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/overviewContent";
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
  const { projectId } = useParams();
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [taskState, setTaskState] = useState<TaskState>("ASSIGNED");
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [taskHistory, setTaskHistory] = useState<HistoryItem[]>([]);
  const [isLoadingSubtasks, setIsLoadingSubtasks] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingTaskDetails] = useState(false);
  const [expectedOutcomes, setExpectedOutcomes] = useState<string[]>([]);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
  const taskId = useMemo(() => getTaskId(selectedTaskDetails), [selectedTaskDetails]);
  const [isApproving, setIsApproving] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Reject Modal and download states
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [reworkReason, setReworkReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [isDownloadingAttachment, setIsDownloadingAttachment] = useState<Record<string, boolean>>({});
  const [isDownloadingSubmission, setIsDownloadingSubmission] = useState<Record<string, boolean>>({});
  
  // Checklist selection states for Need Rework modal
  const [selectedSubtaskIds, setSelectedSubtaskIds] = useState<Record<string, boolean>>({});
  
  // Ref for modal content to prevent closing when clicking inside
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Fetch project members for resolving names
  useEffect(() => {
    const fetchMembers = async () => {
      if (!projectId) return;
      try {
        const response = await getallprojectmembers(projectId);
        if (Array.isArray(response)) {
          setProjectMembers(response);
        } else if (response?.data && Array.isArray(response.data)) {
          setProjectMembers(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch project members:", err);
      }
    };
    fetchMembers();
  }, [projectId]);

  // Helper to resolve User ID / UUID to full name (robustly handles string, objects, and fallbacks)
  const resolveMemberName = useCallback((userVal?: any) => {
    if (!userVal) return "Unknown User";

    // If it is an object, try to extract the name or ID
    if (typeof userVal === "object") {
      if (userVal.fullName) return userVal.fullName;
      if (userVal.name) return userVal.name;
      if (userVal.username) return userVal.username;
      if (userVal.id) return resolveMemberName(userVal.id);
      if (userVal.userId) return resolveMemberName(userVal.userId);
      if (userVal._id) return resolveMemberName(userVal._id);
      return "Unknown User";
    }

    const queryId = String(userVal).trim();

    // Check project members for match
    const member = projectMembers.find((m: any) => {
      const mId = m.userId || m.id || m.user_id || m._id;
      if (!mId) return false;
      const strId = String(mId).toLowerCase();
      const qId = queryId.toLowerCase();

      // Exact match
      if (strId === qId) return true;

      // If queryId is in "User-xxxx" format, match prefix of mId
      if (qId.startsWith("user-")) {
        const prefix = qId.substring(5);
        if (prefix && strId.startsWith(prefix)) return true;
      }

      return false;
    });

    if (member) {
      return member.fullName || member.name || member.username || queryId;
    }

    return queryId;
  }, [projectMembers]);

  // Helper to resolve subtask assignee or fall back to submitter
  const getSubtaskAssigneeDisplay = useCallback((subtask: Subtask) => {
    let name = "Unassigned";
    if (subtask.assignee && subtask.assignee !== "Unassigned") {
      name = resolveMemberName(subtask.assignee);
    } else if (subtask.assigneeIds) {
      name = resolveMemberName(subtask.assigneeIds);
    }

    // If assignee resolved value matches the UUID or remains "Unassigned", fall back to latest submission submitter
    if (name === "Unassigned" || name === subtask.assigneeIds || name === subtask.assignee) {
      const subtaskSubmissions = submissions.filter(s => s.subtaskId === subtask.id);
      if (subtaskSubmissions.length > 0) {
        const latest = subtaskSubmissions.reduce((latest, current) => {
          return new Date(current.submittedAt) > new Date(latest.submittedAt) ? current : latest;
        }, subtaskSubmissions[0]);
        if (latest.submittedBy) {
          name = resolveMemberName(latest.submittedBy);
        }
      }
    }
    return name;
  }, [resolveMemberName, submissions]);

  // Get visible tabs based on task state
  const visibleTabs = useMemo(() => {
    return TAB_CONFIG.filter(tab => tab.showForStates.includes(taskState));
  }, [taskState]);

  // Handle click outside modal (ignoring clicks when sub-modals are active)
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (showRejectModal || showHistoryModal) return;
    if (modalContentRef.current && !modalContentRef.current.contains(event.target as Node)) {
      setShowTaskDetailsModal(false);
    }
  }, [setShowTaskDetailsModal, showRejectModal, showHistoryModal]);

  // Handle escape key press
  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (showRejectModal) {
        setShowRejectModal(false);
        setSelectedSubtaskIds({});
        setReworkReason("");
      } else if (showHistoryModal) {
        setShowHistoryModal(false);
      } else {
        setShowTaskDetailsModal(false);
      }
    }
  }, [setShowTaskDetailsModal, showRejectModal, showHistoryModal]);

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

  // Fetch task state from backend
  const fetchTaskState = useCallback(async () => {
    if (!taskId) return;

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
      if (selectedTaskDetails?.status) {
        setTaskState(mapBackendStatusToState(selectedTaskDetails.status));
      }
      
      if (selectedTaskDetails?.expectedOutcome) {
        setExpectedOutcomes(parseExpectedOutcomes(selectedTaskDetails.expectedOutcome));
      }
    }
  }, [taskId, selectedTaskDetails?.status, selectedTaskDetails?.expectedOutcome]);

  // Fetch subtasks from backend for overview content display
  const fetchSubtasks = useCallback(async () => {
    if (!taskId) return;
    
    setIsLoadingSubtasks(true);

    try {
      const response = await getSubtasks(taskId);
      const subtaskArray = response?.data?.data;

      if (!Array.isArray(subtaskArray)) {
        setSubtasks([]);
        return;
      }

      // UPDATED: Added needsRework and reworkReason fields
      const fetchedSubtasks: Subtask[] = subtaskArray.map((item: SubtaskApiItem) => ({
        id: item.id || item._id || '',
        title: item.title || 'Untitled Subtask',
        description: item.description || '',
        status: mapBackendSubtaskStatus(item.status),
        needsRework: item.needsRework || false,
        reworkReason: item.reworkReason || "",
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
      toast.error("Failed to load subtasks");
      setSubtasks([]);
    } finally {
      setIsLoadingSubtasks(false);
    }
  }, [taskId]);

  // Fetch attachments from backend - kept for potential future use but not used in UI

  // Fetch task history from backend
  const fetchHistory = useCallback(async () => {
    if (!taskId) return;
    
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
      toast.error("Failed to load history");
    } finally {
      setIsLoadingHistory(false);
    }
  }, [taskId]);

  // Fetch submissions from backend
  const fetchSubmissions = useCallback(async () => {
    if (!taskId) return;

    setIsLoadingSubmissions(true);

    try {
      const response = await getTaskSubmissions(taskId);
      const data = response?.data?.data || [];

      if (!Array.isArray(data)) {
        setSubmissions([]);
        return;
      }

      const mapped: Submission[] = data.map((sub: any) => ({
        id: sub.id,
        subtaskId: sub.taskId || sub.subtaskId,
        versionNumber: sub.versionNumber,
        description: sub.description,
        submittedAt: sub.createdAt,
        submittedBy: sub.submittedBy,
        status: sub.status?.toLowerCase() || "pending",
        files: sub.submissionAttachments?.map((file: any) => ({
          id: file.id,
          name: file.fileName,
          url: file.fileUrl,
        })) || [],
      }));
      setSubmissions(mapped);
    } catch (error) {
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
      fetchSubmissions();
      fetchHistory();
    }
  }, [
    taskId,
    taskState,
    fetchSubtasks,
    fetchSubmissions,
    fetchHistory,
  ]);
  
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
      toast.error("Failed to mark task as complete");
    }
  };

  // Handle accept work
  const handleApproveWork = async () => {
    if (!taskId) return;
    if (isApproving) return;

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
      toast.error("Failed to approve milestone");
    } finally {
      setIsApproving(false);
    }
  };



  // Helper to download an attachment
  const handleDownloadAttachment = async (subtaskId: string, fileId: string, fileName: string) => {
    setIsDownloadingAttachment(prev => ({ ...prev, [fileId]: true }));
    try {
      const response = await downloadTaskAttachment(subtaskId || taskId || "", fileId);
      const blob = response.data;
      const blobUrl = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute("download", fileName || "download");
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      toast.success("Download started");
    } catch (error) {
      toast.error("Failed to download file");
    } finally {
      setIsDownloadingAttachment(prev => ({ ...prev, [fileId]: false }));
    }
  };

  // Helper to download entire submission
  const handleDownloadSubmission = async (submission: Submission) => {
    setIsDownloadingSubmission(prev => ({ ...prev, [submission.id]: true }));
    const subId = submission.subtaskId || taskId || "";
    try {
      const response = await downloadSubmission(subId, submission.id);
      const blob = response.data;
      const fallbackName = submission.files[0]?.name || `submission_${submission.versionNumber}_attachment`;
      
      const blobUrl = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute("download", fallbackName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      toast.success("Download started");
    } catch (error) {
      toast.error("Failed to download submission attachment");
    } finally {
      setIsDownloadingSubmission(prev => ({ ...prev, [submission.id]: false }));
    }
  };

  const handleOpenRejectModal = () => {
    setSelectedSubtaskIds({});
    setShowRejectModal(true);
    setReworkReason("");
  };

  const handleConfirmReject = async () => {
    const targetIds = Object.keys(selectedSubtaskIds).filter(id => selectedSubtaskIds[id]);
    if (targetIds.length === 0) {
      toast.error("Please select at least one subtask for rework");
      return;
    }

    if (!reworkReason.trim()) {
      toast.error("Please provide a reason for rework");
      return;
    }

    setIsRejecting(true);
    try {
      await performTaskAction(taskId || "", "REJECT_WORK", {
        subtaskIds: targetIds,
        reworkReason: reworkReason.trim(),
      });

      toast.success("Rework requests submitted successfully");
      setTaskState("IN_PROGRESS");
      setShowRejectModal(false);
      setSelectedSubtaskIds({});
      setReworkReason("");

      // Refresh data
      await fetchSubtasks();
      await fetchSubmissions();
      await fetchHistory();
    } catch (error) {
      toast.error("Failed to submit rework request");
    } finally {
      setIsRejecting(false);
    }
  };

  const handleCloseModal = () => {
    setShowRejectModal(false);
    setSelectedSubtaskIds({});
    setReworkReason("");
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

    // Find the latest submission details to show once at the top
    const latestSubmission = submissions.reduce((latest, current) => {
      if (!latest) return current;
      return current.versionNumber > latest.versionNumber ? current : latest;
    }, null as Submission | null);

    const latestVersionNumber = latestSubmission?.versionNumber || 1;
    const latestSubmittedBy = latestSubmission?.submittedBy || "Unknown";
    const latestSubmittedAt = latestSubmission?.submittedAt || new Date().toISOString();

    const generalSubmissions = submissions.filter(
      s => !s.subtaskId || !subtasks.some(st => st.id === s.subtaskId)
    );

    return (
      <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto font-sans">
        {/* Unified Top Submission Header Card */}
        <div 
          className="p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
          style={{
            backgroundColor: `${colors.primary}04`,
            borderColor: colors.border,
          }}
        >
          <div>
            <span 
              className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" 
              style={{ backgroundColor: `${colors.primary}12`, color: colors.primary }}
            >
              Submission Review Round
            </span>
            <h4 className="text-base font-bold mt-2" style={{ color: colors.textPrimary }}>
              Subtask Submission v{latestVersionNumber}
            </h4>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-gray-500 font-normal">
              <span className="flex items-center gap-1">
                <User size={12} className="text-gray-400" />
                <span>Submitted By: <strong className="font-semibold text-gray-700">{resolveMemberName(latestSubmittedBy)}</strong></span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock size={12} className="text-gray-400" />
                <span>Submitted: <strong className="text-gray-700">{new Date(latestSubmittedAt).toLocaleString()}</strong></span>
              </span>
            </div>
          </div>

          {taskState === "UNDER_REVIEW" && (
            <div className="flex gap-2.5 flex-wrap self-start md:self-center">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleOpenRejectModal();
                }}
                type="button"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-gray-50 active:scale-98"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textSecondary,
                }}
              >
                Need Rework
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleApproveWork();
                }}
                disabled={isApproving}
                type="button"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg active:scale-98 flex items-center gap-2"
                style={{
                  backgroundColor: isApproving ? "#ccc" : colors.success,
                  cursor: isApproving ? "not-allowed" : "pointer",
                }}
              >
                Approve
              </button>
            </div>
          )}
        </div>

        {/* Subtasks and their inline submissions */}
        <div className="space-y-5">
          {subtasks.map((subtask, index) => {
            const subtaskSubmissions = submissions.filter(s => s.subtaskId === subtask.id);
            
            return (
              <div 
                key={subtask.id}
                className="rounded-xl p-5 border shadow-sm transition-all duration-200 hover:shadow-md"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: subtask.needsRework ? colors.danger : colors.border,
                }}
              >
                {/* Subtask Header */}
                <div className="flex flex-col md:flex-row md:items-start justify-between pb-3 border-b gap-3" style={{ borderColor: colors.divider }}>
                  <div className="flex-1">
                    <h5 className="text-sm font-semibold flex items-start gap-2" style={{ color: colors.textPrimary }}>
                      <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs text-white font-bold flex-shrink-0 mt-0.5" style={{ backgroundColor: colors.primary }}>
                        {index + 1}
                      </span>
                      <span className="pt-0.5">{subtask.title}</span>
                    </h5>
                    
                    {/* Subtask Description */}
                    {subtask.description && (
                      <p className="text-xs mt-2 pl-7 font-normal leading-relaxed text-gray-500">
                        {subtask.description}
                      </p>
                    )}

                    <div className="flex items-center gap-2 mt-2 pl-7 text-xs" style={{ color: colors.textSecondary }}>
                      <span>Assignee: <strong>{getSubtaskAssigneeDisplay(subtask)}</strong></span>
                      {subtask.needsRework && (
                        <>
                          <span>•</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold" style={{
                            backgroundColor: `${colors.danger}15`,
                            color: colors.danger
                          }}>
                            Rework Required
                          </span>
                        </>
                      )}
                    </div>

                    {subtask.reworkReason && (
                      <div className="mt-2.5 ml-7 p-2.5 rounded-lg text-xs bg-red-50 border border-red-100 text-red-700 font-normal">
                        <span className="font-semibold">Feedback / Rework Reason:</span> {subtask.reworkReason}
                      </div>
                    )}

                  </div>
                </div>

                {/* Submissions Section */}
                <div className="mt-4 pl-7 space-y-4">
                  {subtaskSubmissions.length > 0 ? (
                    <div className="space-y-3">
                      {subtaskSubmissions.map(submission => (
                        <div
                          key={submission.id}
                          className="rounded-xl p-4 border bg-gray-50/30"
                          style={{
                            borderColor: colors.border
                          }}
                        >
                          {/* Submission Version Info & Download */}
                          <div className="flex items-center justify-between pb-2 mb-3 border-b border-dashed gap-2" style={{ borderColor: colors.border }}>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-gray-700">
                                Submission Attempt v{submission.versionNumber}
                              </span>
                              <span
                                className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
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
                              <span className="text-gray-300">|</span>
                              <span className="text-gray-500">
                                {new Date(submission.submittedAt).toLocaleDateString()}
                              </span>
                            </div>

                            {/* Download Button */}
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleDownloadSubmission(submission);
                              }}
                              disabled={isDownloadingSubmission[submission.id]}
                              type="button"
                              className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 border shadow-sm bg-white flex items-center gap-1 text-[11px] font-medium"
                              style={{ color: colors.primary, borderColor: colors.border }}
                              title="Download Submission Attachments"
                            >
                              {isDownloadingSubmission[submission.id] ? (
                                <RefreshCw size={12} className="animate-spin" />
                              ) : (
                                <DownloadIcon size={12} />
                              )}
                              <span>Download All</span>
                            </button>
                          </div>

                          {/* Work Description */}
                          <div className="p-3 rounded-lg mb-3 bg-white border border-gray-100" style={{ borderLeft: `3px solid ${colors.primary}` }}>
                            <p className="text-[10px] font-bold uppercase tracking-wider mb-1 text-gray-400">Work Description</p>
                            <p className="text-xs text-gray-700 leading-relaxed font-normal">
                              {submission.description}
                            </p>
                          </div>

                          {/* Attachments */}
                          {submission.files && submission.files.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                Attachments ({submission.files.length})
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {submission.files.map((file, fIdx) => (
                                  <div
                                    key={file.id || fIdx}
                                    className="flex items-center justify-between p-2.5 rounded-lg border text-xs shadow-sm bg-white"
                                    style={{ borderColor: colors.border }}
                                  >
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <FileText size={14} style={{ color: colors.primary }} />
                                      <span className="truncate font-medium text-gray-700 text-xs" title={file.name}>
                                        {file.name}
                                      </span>
                                    </div>
                                    <div className="flex gap-0.5">
                                      <button
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleDownloadAttachment(submission.subtaskId || subtask.id, file.id, file.name);
                                        }}
                                        disabled={isDownloadingAttachment[file.id]}
                                        type="button"
                                        className="p-1 rounded hover:bg-gray-100 transition-colors disabled:opacity-50"
                                        style={{ color: colors.primary }}
                                        title="Download File"
                                      >
                                        {isDownloadingAttachment[file.id] ? (
                                          <RefreshCw className="animate-spin" size={13} />
                                        ) : (
                                          <DownloadIcon size={13} />
                                        )}
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          window.open(file.url, '_blank');
                                        }}
                                        type="button"
                                        className="p-1 rounded hover:bg-gray-100 transition-colors"
                                        style={{ color: colors.primary }}
                                        title="Preview File"
                                      >
                                        <Eye size={13} />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Comments */}
                          {submission.comments && submission.comments.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-dashed" style={{ borderColor: colors.border }}>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Comments</p>
                              <div className="space-y-2">
                                {submission.comments.map((comment, cIdx) => (
                                  <div key={comment.id || cIdx} className="p-2.5 rounded-lg text-xs bg-gray-50 border border-gray-100">
                                    <div className="flex items-center justify-between mb-1 font-semibold text-gray-700">
                                      <span>{comment.userName}</span>
                                      <span className="text-[10px] text-gray-400 font-normal">
                                        {new Date(comment.createdAt).toLocaleDateString()}
                                      </span>
                                    </div>
                                    <p className="text-gray-600 font-normal leading-relaxed">{comment.text}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 text-center rounded-lg border border-dashed text-xs text-gray-400 italic">
                      No submissions have been registered for this subtask yet.
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Fallback for General Submissions (not matched to any subtask) */}
          {generalSubmissions.length > 0 && (
            <div 
              className="rounded-xl p-5 border shadow-sm"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border
              }}
            >
              <h5 className="text-sm font-semibold flex items-center gap-2 pb-3 border-b mb-3" style={{ color: colors.textPrimary, borderColor: colors.divider }}>
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs text-white font-bold bg-gray-500 flex-shrink-0">
                  G
                </span>
                General Task Submissions
              </h5>
              <div className="space-y-3">
                {generalSubmissions.map(submission => (
                  <div
                    key={submission.id}
                    className="rounded-xl p-4 border bg-gray-50"
                    style={{ borderColor: colors.border }}
                  >
                    {/* Submission Details Header */}
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-dashed gap-2" style={{ borderColor: colors.border }}>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-gray-800">
                          Submission Attempt v{submission.versionNumber}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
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
                        <span className="text-gray-300">|</span>
                        <span className="text-gray-500">
                          {new Date(submission.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      {/* Download */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDownloadSubmission(submission);
                        }}
                        disabled={isDownloadingSubmission[submission.id]}
                        type="button"
                        className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 border shadow-sm bg-white flex items-center gap-1 text-[11px] font-medium"
                        style={{ color: colors.primary, borderColor: colors.border }}
                      >
                        {isDownloadingSubmission[submission.id] ? (
                          <RefreshCw size={12} className="animate-spin" />
                        ) : (
                          <DownloadIcon size={12} />
                        )}
                        <span>Download All</span>
                      </button>
                    </div>

                    {/* Description */}
                    <div className="p-3 rounded-lg mb-3" style={{ backgroundColor: `${colors.primary}05` }}>
                      <p className="text-[10px] font-bold uppercase tracking-wider mb-1 text-gray-400">Work Description</p>
                      <p className="text-xs text-gray-700 leading-relaxed font-normal">
                        {submission.description}
                      </p>
                    </div>

                    {/* Attachments */}
                    {submission.files && submission.files.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Attachments ({submission.files.length})
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {submission.files.map((file, fIdx) => (
                            <div
                              key={file.id || fIdx}
                              className="flex items-center justify-between p-2.5 rounded-lg border text-xs bg-white shadow-sm"
                              style={{ borderColor: colors.border }}
                            >
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <FileText size={14} style={{ color: colors.primary }} />
                                <span className="truncate font-medium text-gray-700 text-xs" title={file.name}>
                                  {file.name}
                                </span>
                              </div>
                              <div className="flex gap-0.5">
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleDownloadAttachment(submission.subtaskId || taskId || "", file.id, file.name);
                                  }}
                                  disabled={isDownloadingAttachment[file.id]}
                                  type="button"
                                  className="p-1 rounded hover:bg-gray-100 transition-colors disabled:opacity-50"
                                  style={{ color: colors.primary }}
                                >
                                  {isDownloadingAttachment[file.id] ? (
                                    <RefreshCw className="animate-spin" size={13} />
                                  ) : (
                                    <DownloadIcon size={13} />
                                  )}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    window.open(file.url, '_blank');
                                  }}
                                  type="button"
                                  className="p-1 rounded hover:bg-gray-100 transition-colors"
                                  style={{ color: colors.primary }}
                                >
                                  <Eye size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render tabs
  const renderTabs = () => {
    if (taskState === "ASSIGNED" || visibleTabs.length <= 1) return null;

    return (
      <div className="flex border-b px-2 sm:px-4 overflow-x-auto scrollbar-none flex-nowrap" style={{ borderColor: colors.divider }}>
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 sm:px-4 py-2.5 sm:py-3 text-xs font-medium flex items-center gap-1.5 sm:gap-2 transition-colors shrink-0 ${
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
            resolveMemberName={resolveMemberName}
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
        className="fixed inset-0 flex items-center justify-center z-[9999] p-2 sm:p-4 pointer-events-none"
      >
        <div
          ref={modalContentRef}
          className="rounded-2xl shadow-2xl w-full max-w-5xl max-h-[95dvh] sm:max-h-[90vh] overflow-hidden flex flex-col pointer-events-auto"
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
              onViewHistory={() => setShowHistoryModal(true)}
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

      {/* History Modal */}
      {showHistoryModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowHistoryModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: colors.divider }}>
              <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                Task History - {selectedTaskDetails?.title}
              </h3>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="p-2 rounded-lg transition-colors hover:bg-gray-100"
                style={{ color: colors.textTertiary }}
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-4">
              <HistoryContent 
                history={taskHistory}
                colors={colors}
                isLoading={isLoadingHistory}
              />
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Reject/Rework Modal */}
      <AnimatePresence>
        {showRejectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: colors.divider }}>
                <h3 className="text-lg font-semibold flex items-center gap-2" style={{ color: colors.danger }}>
                  <AlertCircle size={20} />
                  Request Rework
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="p-2 rounded-lg transition-colors hover:bg-gray-100"
                  style={{ color: colors.textTertiary }}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 space-y-4">
                {/* Subtask Checklist Selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-500">
                    Select Subtasks Requiring Rework <span className="text-red-500">*</span>
                  </label>
                  <div 
                    className="space-y-1.5 max-h-48 overflow-y-auto border rounded-xl p-3 bg-gray-50/50"
                    style={{ borderColor: colors.border }}
                  >
                    {subtasks.map((subtask) => {
                      const isChecked = !!selectedSubtaskIds[subtask.id];
                      
                      return (
                        <label 
                          key={subtask.id}
                          className="flex items-start gap-2.5 p-2 rounded-lg cursor-pointer hover:bg-gray-100/70 transition-colors select-none text-xs"
                        >
                          <input 
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              setSelectedSubtaskIds(prev => ({
                                ...prev,
                                [subtask.id]: e.target.checked
                              }));
                            }}
                            className="mt-0.5 h-3.5 w-3.5 rounded text-red-600 focus:ring-red-500 border-gray-300 cursor-pointer"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-800 truncate" title={subtask.title}>
                              {subtask.title}
                            </p>
                            <p className="text-[10px] text-gray-400 font-normal">
                              Assignee: {getSubtaskAssigneeDisplay(subtask)}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-500">
                    Feedback / Rework Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={reworkReason}
                    onChange={(e) => setReworkReason(e.target.value)}
                    placeholder="Describe what needs to be changed or improved..."
                    rows={4}
                    className="w-full p-3 rounded-xl text-sm border focus:outline-none transition-all duration-150 resize-none font-normal"
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    }}
                    maxLength={1000}
                  />
                  <p className="text-[10px] text-right mt-1 text-gray-400">
                    {reworkReason.length}/1000 characters
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-5 border-t justify-end bg-gray-50" style={{ borderColor: colors.divider }}>
                <button
                  onClick={handleCloseModal}
                  type="button"
                  className="px-4 py-2 rounded-xl text-xs font-semibold border transition-all hover:bg-gray-100"
                  style={{ borderColor: colors.border, color: colors.textSecondary }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmReject}
                  disabled={isRejecting || !reworkReason.trim()}
                  type="button"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all shadow-sm flex items-center gap-2"
                  style={{
                    backgroundColor: isRejecting || !reworkReason.trim() ? '#ccc' : colors.danger,
                    cursor: isRejecting || !reworkReason.trim() ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isRejecting ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Request'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  // Use portal to render modal at the root level
  return createPortal(modalContent, document.body);
};

export default TaskDetailsModal;