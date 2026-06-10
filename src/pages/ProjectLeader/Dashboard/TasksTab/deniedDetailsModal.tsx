import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom";
import { motion } from "framer-motion";
import { X, XCircle, Edit2, Loader2, AlertCircle } from "lucide-react";
import { useParams } from "react-router-dom";
import { Task } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { getTaskRejections, downloadTaskAttachment } from "@/services/tms.service";
import { getallprojectmembers } from "@/services/pis.service";
import { toast } from "react-hot-toast";

interface DeniedDetailsModalProps {
  task: Task;
  onClose: () => void;
  onEdit: () => void;
  colors: {
    surface: string;
    border: string;
    divider: string;
    cardBg: string;
    primary: string;
    textPrimary: string;
    textSecondary: string;
    textTertiary: string;
    warmBrown: string;
    deepGreen: string;
    highlight: string;
    gradientPrimary: string;
    warning: string;
    danger: string;
    [key: string]: string;
  };
  projectMembers?: any[];
  projectId?: string;
}

interface RejectionDetail {
  id: string;
  reason?: string;
  rejectionReason?: string;
  details?: string;
  rejectionDetails?: string;
  comment?: string;
  payload?: {
    reason?: string;
    rejectionReason?: string;
    details?: string;
    rejectionDetails?: string;
    comment?: string;
    attachments?: any[];
    files?: any[];
  };
  metadata?: {
    reason?: string;
    rejectionReason?: string;
    details?: string;
    rejectionDetails?: string;
    comment?: string;
    attachments?: any[];
    files?: any[];
  };
  attachments?: any[];
  files?: any[];
  performedBy: string;
  createdAt: string;
  actionType?: string;
}

const DeniedDetailsModal: React.FC<DeniedDetailsModalProps> = ({
  task,
  onClose,
  onEdit,
  colors,
  projectMembers = [],
  projectId: propProjectId
}) => {
  const params = useParams<{ projectId: string }>();
  const projectId = propProjectId || params.projectId;
  const [localProjectMembers, setLocalProjectMembers] = useState<any[]>([]);
  const [rejection, setRejection] = useState<RejectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloadingAttachment, setIsDownloadingAttachment] = useState<Record<string, boolean>>({});
  
  // Ref for modal content to prevent closing when clicking inside
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Fetch project members locally as a fallback
  useEffect(() => {
    const fetchMembers = async () => {
      if (!projectId) return;
      try {
        const response = await getallprojectmembers(projectId);
        if (Array.isArray(response)) {
          setLocalProjectMembers(response);
        } else if (response?.data && Array.isArray(response.data)) {
          setLocalProjectMembers(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch project members in DeniedDetailsModal:", err);
      }
    };
    fetchMembers();
  }, [projectId]);

  // Helper to resolve User ID / UUID to full name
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

    // Check project members from props first
    let member = projectMembers?.find((m: any) => {
      const mId = m.userId || m.id || m.user_id || m._id;
      return mId && String(mId).toLowerCase() === queryId.toLowerCase();
    });

    // Fallback to local project members
    if (!member) {
      member = localProjectMembers?.find((m: any) => {
        const mId = m.userId || m.id || m.user_id || m._id;
        return mId && String(mId).toLowerCase() === queryId.toLowerCase();
      });
    }

    if (member) {
      return member.fullName || member.name || member.username || queryId;
    }

    return queryId;
  }, [projectMembers, localProjectMembers]);

  // Handle click outside modal
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (modalContentRef.current && !modalContentRef.current.contains(event.target as Node)) {
      onClose();
    }
  }, [onClose]);

  // Handle escape key press
  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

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

  useEffect(() => {
    const fetchRejectionDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getTaskRejections(task.id);
        
        let rejections: any[] = [];
        if (response) {
          if (Array.isArray(response)) {
            rejections = response;
          } else if (response.data) {
            if (Array.isArray(response.data)) {
              rejections = response.data;
            } else if (response.data.data && Array.isArray(response.data.data)) {
              rejections = response.data.data;
            } else if (response.data.rejections && Array.isArray(response.data.rejections)) {
              rejections = response.data.rejections;
            } else if (typeof response.data === 'object' && response.data !== null) {
              rejections = [response.data];
            }
          }
        }

        if (rejections.length > 0) {
          setRejection(rejections[0]);
        } else {
          setError("No rejection details found for this task");
        }
      } catch (err) {
        console.error("Failed to fetch rejection details:", err);
        setError("Failed to load rejection details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRejectionDetails();
  }, [task.id]);

  const formatDateTime = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const handleDownloadAttachment = async (fileId: string, fileName: string) => {
    if (!fileId) return;
    setIsDownloadingAttachment((prev) => ({ ...prev, [fileId]: true }));
    try {
      const response = await downloadTaskAttachment(task.id, fileId);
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
      console.error("Failed to download file:", error);
      toast.error("Failed to download file");
    } finally {
      setIsDownloadingAttachment((prev) => ({ ...prev, [fileId]: false }));
    }
  };

  const rejectionReason = rejection
    ? (rejection.reason || 
       rejection.rejectionReason || 
       rejection.payload?.reason || 
       rejection.payload?.rejectionReason || 
       rejection.metadata?.reason || 
       rejection.metadata?.rejectionReason || 
       "No reason provided")
    : "No reason provided";

  const rejectionDetails = rejection
    ? (rejection.details || 
       rejection.rejectionDetails || 
       rejection.payload?.details || 
       rejection.payload?.rejectionDetails || 
       rejection.metadata?.details || 
       rejection.metadata?.rejectionDetails || 
       rejection.comment || 
       rejection.metadata?.comment || 
       rejection.payload?.comment || 
       "")
    : "";

  const rejectionAttachments = rejection
    ? (rejection.attachments || 
       rejection.payload?.attachments || 
       rejection.metadata?.attachments || 
       rejection.files || 
       rejection.payload?.files || 
       rejection.metadata?.files || 
       [])
    : [];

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
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-[9999] p-4 pointer-events-none"
      >
        <div 
          ref={modalContentRef}
          className="rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col pointer-events-auto"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 24px 48px rgba(0, 0, 0, 0.12)`
          }}
        >
          {/* Header */}
          <div 
            className="px-6 py-5 border-b"
            style={{ 
              borderColor: colors.divider,
              backgroundColor: colors.cardBg
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="p-2 rounded-lg"
                  style={{ 
                    backgroundColor: `${colors.danger}15`,
                    color: colors.danger
                  }}
                >
                  <XCircle size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                    Denial Details
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                    Task: {task.title}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg transition-colors hover:bg-black/5"
                style={{ color: colors.textSecondary }}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 size={32} className="animate-spin mb-3" style={{ color: colors.primary }} />
                <p style={{ color: colors.textSecondary }}>Loading denial details...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <AlertCircle size={32} className="mx-auto mb-3" style={{ color: colors.danger }} />
                <p style={{ color: colors.textSecondary }}>{error}</p>
              </div>
            ) : rejection ? (
              <div className="space-y-6">
                {/* Rejection Reason */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                    Rejection Reason
                  </label>
                  <div 
                    className="p-4 rounded-lg"
                    style={{ 
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <p className="text-sm leading-relaxed" style={{ color: colors.textPrimary }}>
                      {rejectionReason}
                    </p>
                  </div>
                </div>

                {/* Detailed Explanation */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                    Detailed Explanation
                  </label>
                  <div 
                    className="p-4 rounded-lg"
                    style={{ 
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <p className="text-sm leading-relaxed" style={{ color: colors.textPrimary }}>
                      {rejectionDetails || "No explanation provided"}
                    </p>
                  </div>
                </div>

                {/* Supporting Documents */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                    Supporting Documents
                  </label>
                  {rejectionAttachments.length > 0 ? (
                    <div className="space-y-2">
                      {rejectionAttachments.map((file: any, idx: number) => {
                        const fileId = file.id || file.fileId || file._id;
                        const fileName = file.name || file.fileName || file.filename || `Attachment ${idx + 1}`;
                        return (
                          <div
                            key={fileId || idx}
                            className="flex items-center justify-between p-3 rounded-lg border transition-colors"
                            style={{
                              backgroundColor: colors.cardBg,
                              borderColor: colors.border,
                            }}
                          >
                            <span className="text-sm truncate max-w-[70%]" style={{ color: colors.textPrimary }}>
                              {fileName}
                            </span>
                            <button
                              onClick={() => handleDownloadAttachment(fileId, fileName)}
                              disabled={isDownloadingAttachment[fileId]}
                              className="px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 hover:opacity-85"
                              style={{
                                backgroundColor: colors.highlight,
                                color: colors.textPrimary,
                                border: `1px solid ${colors.border}`
                              }}
                            >
                              {isDownloadingAttachment[fileId] ? "Downloading..." : "Download"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div 
                      className="p-4 rounded-lg text-center"
                      style={{ 
                        backgroundColor: colors.cardBg,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <p className="text-sm" style={{ color: colors.textTertiary }}>
                        No supporting documents uploaded
                      </p>
                    </div>
                  )}
                </div>

                {/* Metadata */}
                <div 
                  className="p-4 rounded-lg"
                  style={{ 
                    backgroundColor: `${colors.highlight}`,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs" style={{ color: colors.textSecondary }}>
                      Rejected by {resolveMemberName(rejection.performedBy)}
                    </span>
                  </div>
                  <div className="text-xs" style={{ color: colors.textTertiary }}>
                    {formatDateTime(rejection.createdAt)}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <p style={{ color: colors.textSecondary }}>No denial details available</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div 
            className="px-6 py-4 border-t"
            style={{ 
              borderColor: colors.divider,
              backgroundColor: colors.cardBg
            }}
          >
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 hover:opacity-80"
                style={{ 
                  backgroundColor: colors.highlight,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`
                }}
              >
                Close
              </button>
              <button
                onClick={onEdit}
                className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 hover:opacity-90"
                style={{ 
                  background: colors.gradientPrimary,
                  color: colors.surface
                }}
              >
                <Edit2 size={16} />
                Edit Task
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );

  // Use portal to render modal at the root level
  return ReactDOM.createPortal(modalContent, document.body);
};

export default DeniedDetailsModal;