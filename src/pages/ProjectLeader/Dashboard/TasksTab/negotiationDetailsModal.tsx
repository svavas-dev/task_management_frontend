import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom";
import { motion } from "framer-motion";
import { X, Calendar, AlertCircle, Edit2, Loader2, FileText } from "lucide-react";
import { useParams } from "react-router-dom";
import { Task } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { getTaskNegotiations, getTaskComments } from "@/services/tms.service";
import { getallprojectmembers } from "@/services/pis.service";

interface NegotiationDetailsModalProps {
  task: Task;
  negotiation?: {
    id: string;
    actionType: string;
    performedBy: string;
    metadata?: {
      reason?: string;
      proposedDeadline?: string;
    };
    createdAt: string;
  };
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
    statusInProgress?: string;
    [key: string]: any;
  };
  projectId?: string;
  projectMembers?: any[];
}

interface NegotiationDetail {
  id: string;
  actionType: string;
  performedBy?: string;
  proposedBy?: string;
  createdBy?: string;
  reason?: string;
  details?: string;
  proposedDeadline?: string;
  suggestedDeadline?: string;
  blockReason?: string;
  blockDetails?: string;
  deadline?: string;
  notes?: string;
  description?: string;
  message?: string;
  comment?: string;
  attachments?: any[];
  payload?: {
    reason?: string;
    details?: string;
    proposedDeadline?: string;
    suggestedDeadline?: string;
    blockReason?: string;
    blockDetails?: string;
    deadline?: string;
    performedBy?: string;
    proposedBy?: string;
    createdBy?: string;
    createdAt?: string;
    proposedAt?: string;
    timestamp?: string;
    notes?: string;
    description?: string;
    message?: string;
    comment?: string;
    attachments?: any[];
  };
  metadata?: {
    reason?: string;
    details?: string;
    proposedDeadline?: string;
    suggestedDeadline?: string;
    blockReason?: string;
    blockDetails?: string;
    deadline?: string;
    performedBy?: string;
    proposedBy?: string;
    createdBy?: string;
    createdAt?: string;
    proposedAt?: string;
    timestamp?: string;
    notes?: string;
    description?: string;
    message?: string;
    comment?: string;
    attachments?: any[];
  };
  createdAt?: string;
  proposedAt?: string;
  timestamp?: string;
}

const parseNegotiationReasonAndDetails = (rawReason?: string, rawDetails?: string) => {
  if (!rawReason) {
    return { 
      reason: "No summary provided", 
      details: rawDetails || "" 
    };
  }

  const detailedExplanationMarker = "Detailed Explanation:";
  const idx = rawReason.indexOf(detailedExplanationMarker);

  if (idx !== -1) {
    const reason = rawReason.substring(0, idx).replace(/\\n/g, '\n').trim();
    const details = rawReason.substring(idx + detailedExplanationMarker.length).trim();
    return { 
      reason: reason || "No summary provided", 
      details: details || rawDetails || "" 
    };
  }

  return { 
    reason: rawReason || "No summary provided", 
    details: rawDetails || "" 
  };
};

const NegotiationDetailsModal: React.FC<NegotiationDetailsModalProps> = ({
  task,
  onClose,
  onEdit,
  colors,
  projectId: propProjectId,
  projectMembers = []
}) => {
  const negotiationColor = colors.statusInProgress || "#8FA4B3";
  const params = useParams<{ projectId: string }>();
  const projectId = propProjectId || params.projectId;
  const [localProjectMembers, setLocalProjectMembers] = useState<any[]>([]);
  const [negotiation, setNegotiation] = useState<NegotiationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [parsedNegData, setParsedNegData] = useState<{
    reason?: string;
    details?: string;
    proposedDeadline?: string;
  } | null>(null);
  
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
        console.error("Failed to fetch project members in NegotiationDetailsModal:", err);
      }
    };
    fetchMembers();
  }, [projectId]);

  // Helper to resolve User ID / UUID to full name
  const resolveMemberName = useCallback((userVal?: any) => {
    if (!userVal) return "Unknown User";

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
    const fetchNegotiationDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch negotiations and comments in parallel
        const [response, commentsResponse] = await Promise.all([
          getTaskNegotiations(task.id).catch(() => null),
          getTaskComments(task.id).catch(() => null)
        ]);

        // 1. Parse comments to find negotiation request details
        if (commentsResponse && commentsResponse.data) {
          const commentsList = Array.isArray(commentsResponse.data) 
            ? commentsResponse.data 
            : Array.isArray(commentsResponse.data.data) 
              ? commentsResponse.data.data 
              : [];

          const negComment = [...commentsList].reverse().find((c: any) => 
            c && typeof c.message === "string" && (c.message.includes("NEGOTIATION REQUEST") || c.message.includes("🤝"))
          );

          if (negComment) {
            const msg = negComment.message;
            let parsedReason = "";
            let parsedDetails = "";
            let parsedDeadline = "";

            const reasonIdx = msg.indexOf("Reason:");
            const detailedExpIdx = msg.indexOf("Detailed Explanation:");
            const codeIdx = msg.indexOf("Code:");
            const proposedDeadlineIdx = msg.indexOf("Proposed Deadline:");

            // 1. Extract Reason (Negotiation Summary)
            if (reasonIdx !== -1) {
              const endIdx = detailedExpIdx !== -1 ? detailedExpIdx : (codeIdx !== -1 ? codeIdx : (proposedDeadlineIdx !== -1 ? proposedDeadlineIdx : msg.length));
              parsedReason = msg.substring(reasonIdx + 7, endIdx).trim();
            }

            // 2. Extract Detailed Explanation
            if (detailedExpIdx !== -1) {
              const endIdx = codeIdx !== -1 ? codeIdx : (proposedDeadlineIdx !== -1 ? proposedDeadlineIdx : msg.length);
              parsedDetails = msg.substring(detailedExpIdx + 21, endIdx).trim();
            }

            // 3. Extract Code (bounds only, code not used in UI)

            // 4. Extract Proposed Deadline
            if (proposedDeadlineIdx !== -1) {
              parsedDeadline = msg.substring(proposedDeadlineIdx + 18).trim();
            }

            if (parsedDeadline === "Not Provided") {
              parsedDeadline = "";
            }

            setParsedNegData({
              reason: parsedReason,
              details: parsedDetails,
              proposedDeadline: parsedDeadline
            });
          }
        }

        // 2. Parse negotiations array
        let negotiations: any[] = [];
        if (response) {
          if (Array.isArray(response)) {
            negotiations = response;
          } else if (response.data) {
            if (Array.isArray(response.data)) {
              negotiations = response.data;
            } else if (response.data.data) {
              if (Array.isArray(response.data.data)) {
                negotiations = response.data.data;
              } else if (Array.isArray(response.data.data.negotiations)) {
                negotiations = response.data.data.negotiations;
              } else if (typeof response.data.data === 'object' && response.data.data !== null) {
                negotiations = [response.data.data];
              }
            } else if (response.data.negotiations && Array.isArray(response.data.negotiations)) {
              negotiations = response.data.negotiations;
            } else if (typeof response.data === 'object' && response.data !== null) {
              if (response.data.reason || response.data.blockReason || response.data.details || response.data.proposedDeadline || response.data.suggestedDeadline) {
                negotiations = [response.data];
              }
            }
          }
        }

        if (negotiations.length > 0) {
          setNegotiation(negotiations[0]);
        } else {
          // Fallback to task details if negotiations array is empty
          const fallbackNeg: NegotiationDetail = {
            id: task.id,
            actionType: "PENDING",
            performedBy: task.assigneeIds?.[0] || "Unknown User",
            reason: (task as any).blockReason || (task as any).blockers || (task as any).reason || (task as any).negotiationReason || (task as any).negotiation?.reason || (task as any).negotiation?.blockReason || "No reason provided",
            details: (task as any).blockDetails || (task as any).details || (task as any).negotiationDetails || (task as any).negotiation?.details || (task as any).negotiation?.blockDetails || "",
            proposedDeadline: (task as any).suggestedDeadline || (task as any).proposedDeadline || (task as any).negotiation?.proposedDeadline || (task as any).negotiation?.suggestedDeadline || task.deadline,
            createdAt: task.createdAt,
          };
          setNegotiation(fallbackNeg);
        }
      } catch (err) {
        console.error("Failed to fetch negotiation details:", err);
        // Fallback to task details if fetch fails
        const fallbackNeg: NegotiationDetail = {
          id: task.id,
          actionType: "PENDING",
          performedBy: task.assigneeIds?.[0] || "Unknown User",
          reason: (task as any).blockReason || (task as any).blockers || (task as any).reason || (task as any).negotiationReason || (task as any).negotiation?.reason || (task as any).negotiation?.blockReason || "No reason provided",
          details: (task as any).blockDetails || (task as any).details || (task as any).negotiationDetails || (task as any).negotiation?.details || (task as any).negotiation?.blockDetails || "",
          proposedDeadline: (task as any).suggestedDeadline || (task as any).proposedDeadline || (task as any).negotiation?.proposedDeadline || (task as any).negotiation?.suggestedDeadline || task.deadline,
          createdAt: task.createdAt,
        };
        setNegotiation(fallbackNeg);
      } finally {
        setLoading(false);
      }
    };

    fetchNegotiationDetails();
  }, [task.id]);

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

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

  const getActionTypeColor = (actionType: string) => {
    switch(actionType?.toLowerCase()) {
      case 'approved':
      case 'approve':
        return colors.deepGreen;
      case 'rejected':
      case 'reject':
        return colors.danger;
      case 'pending':
        return negotiationColor;
      default:
        return negotiationColor;
    }
  };

  const formatActionType = (actionType: string) => {
    if (!actionType) return 'Pending';
    return actionType.charAt(0).toUpperCase() + actionType.slice(1).toLowerCase();
  };

  const rawNegotiationReason = parsedNegData?.reason || (negotiation
    ? (negotiation.reason || 
       negotiation.payload?.reason || 
       negotiation.metadata?.reason || 
       task.negotiationReason ||
       (task as any).negotiation?.reason ||
       "")
    : (task.negotiationReason ||
       (task as any).negotiation?.reason ||
       ""));

  const rawNegotiationDetails = parsedNegData?.details || (negotiation
    ? (negotiation.details || 
       negotiation.payload?.details || 
       negotiation.metadata?.details || 
       task.negotiationDetails ||
       (task as any).negotiation?.details ||
       "")
    : (task.negotiationDetails ||
       (task as any).negotiation?.details ||
       ""));

  const { reason: negotiationReason, details: negotiationDetails } = 
    parseNegotiationReasonAndDetails(rawNegotiationReason, rawNegotiationDetails);

  const proposedDeadline = parsedNegData?.proposedDeadline || (negotiation
    ? (negotiation.proposedDeadline || 
       negotiation.suggestedDeadline ||
       negotiation.payload?.proposedDeadline || 
       task.proposedDeadline ||
       (task as any).negotiation?.proposedDeadline ||
       null)
    : (task.proposedDeadline || 
       (task as any).negotiation?.proposedDeadline ||
       null));

  const performedBy = negotiation
    ? (negotiation.performedBy ||
       negotiation.proposedBy ||
       negotiation.createdBy ||
       negotiation.payload?.performedBy ||
       negotiation.payload?.proposedBy ||
       negotiation.payload?.createdBy ||
       task.assignee ||
       "Unknown User")
    : (task.assignee || "Unknown User");

  const createdAt = negotiation
    ? (negotiation.createdAt ||
       negotiation.proposedAt ||
       negotiation.timestamp ||
       negotiation.payload?.createdAt ||
       negotiation.payload?.proposedAt ||
       negotiation.payload?.timestamp ||
       task.createdAt ||
       "")
    : (task.createdAt || "");

  const attachments = negotiation
    ? (negotiation.attachments || 
       negotiation.payload?.attachments || 
       negotiation.metadata?.attachments || 
       (task as any).attachments || 
       [])
    : ((task as any).attachments || []);

  const resolvedAttachments = (attachments || []).map((att: any, idx: number) => {
    const name = att.name || att.fileName || `Attachment-${idx + 1}`;
    const url = att.url || att.fileUrl || "";
    return { name, url };
  }).filter((att: any) => att.url);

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
                    backgroundColor: `${negotiationColor}15`,
                    color: negotiationColor
                  }}
                >
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                    Negotiation Details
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
                <p style={{ color: colors.textSecondary }}>Loading negotiation details...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <AlertCircle size={32} className="mx-auto mb-3" style={{ color: colors.danger }} />
                <p style={{ color: colors.textSecondary }}>{error}</p>
              </div>
            ) : negotiation ? (
              <div className="space-y-6">
                {/* Action Type Badge */}
                {negotiation.actionType && (
                  <div className="flex justify-end">
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{ 
                        backgroundColor: `${getActionTypeColor(negotiation.actionType)}20`,
                        color: getActionTypeColor(negotiation.actionType)
                      }}
                    >
                      {formatActionType(negotiation.actionType)}
                    </span>
                  </div>
                )}

                  {/* Reason for Negotiation */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                      Negotiation Summary
                    </label>
                    <div 
                      className="p-4 rounded-lg"
                      style={{ 
                        backgroundColor: colors.cardBg,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <p className="text-sm leading-relaxed" style={{ color: colors.textPrimary }}>
                        {negotiationReason}
                      </p>
                    </div>
                  </div>

                  {/* Detailed Explanation */}
                  {negotiationDetails && (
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
                          {negotiationDetails}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Suggested Deadline */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                      Suggested Deadline
                    </label>
                    <div 
                      className="flex items-center gap-3 p-4 rounded-lg"
                      style={{ 
                        backgroundColor: colors.cardBg,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <Calendar size={18} style={{ color: negotiationColor }} />
                      <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                        {proposedDeadline
                          ? formatDate(proposedDeadline)
                          : "No suggested deadline proposed"}
                      </span>
                    </div>
                  </div>

                  {/* Supporting Documents */}
                  {resolvedAttachments.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                        Supporting Documents
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {resolvedAttachments.map((file: any, fIdx: number) => (
                          <a
                            key={fIdx}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3 rounded-lg border text-xs bg-white hover:bg-gray-50 transition-colors shadow-sm pointer-events-auto"
                            style={{ borderColor: colors.border }}
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <FileText size={14} style={{ color: colors.primary }} />
                              <span className="truncate font-medium text-gray-700 text-xs" style={{ color: colors.primary }}>
                                {file.name}
                              </span>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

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
                         Submitted by {resolveMemberName(performedBy)}
                       </span>
                     </div>
                     <div className="text-xs" style={{ color: colors.textTertiary }}>
                       {formatDateTime(createdAt)}
                     </div>
                   </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <p style={{ color: colors.textSecondary }}>No negotiation details available</p>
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

export default NegotiationDetailsModal;