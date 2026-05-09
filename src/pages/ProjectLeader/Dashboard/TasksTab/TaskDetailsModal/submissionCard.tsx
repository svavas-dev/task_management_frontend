// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/submissionCard.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Clock,
  FileText,
  Eye,
  Download as DownloadIcon,
  ChevronDown,
  ChevronUp,
  X,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { Submission, Subtask } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";
import { formatFileSize } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/helpers";

interface SubmissionCardProps {
  submission: Submission;
  colors: Record<string, string>;
  subtasks: Subtask[];
  onApprove?: () => void;
  onReject?: (subtaskId: string, reason: string) => void;
}

const SubmissionCard: React.FC<SubmissionCardProps> = ({
  submission,
  colors,
  subtasks,
  onReject,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedSubtaskId, setSelectedSubtaskId] = useState<string>("");
  const [reworkReason, setReworkReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);

  const handleOpenRejectModal = (subtaskId: string) => {
    setSelectedSubtaskId(subtaskId);
    setShowRejectModal(true);
    setReworkReason("");
  };

  const handleConfirmReject = async () => {
    if (!selectedSubtaskId) {
      toast.error("Please select a subtask");
      return;
    }

    if (!reworkReason.trim()) {
      toast.error("Please provide a reason for rework");
      return;
    }

    setIsRejecting(true);
    try {
      if (onReject) {
        await onReject(selectedSubtaskId, reworkReason);
      }
      setShowRejectModal(false);
      setSelectedSubtaskId("");
      setReworkReason("");
    } catch (error) {
      console.error("Error rejecting work:", error);
      toast.error("Failed to submit rework request");
    } finally {
      setIsRejecting(false);
    }
  };

  const handleCloseModal = () => {
    setShowRejectModal(false);
    setSelectedSubtaskId("");
    setReworkReason("");
  };

  // Group subtasks by those needing rework
  const subtasksNeedingRework = subtasks.filter(st => st.needsRework);
  const otherSubtasks = subtasks.filter(st => !st.needsRework);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-lg p-4 mb-4"
        style={{
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h5 className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                Submission v{submission.versionNumber}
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

        {/* Work Description - Always visible */}
        <div className="mb-3 p-3 rounded-lg" style={{ backgroundColor: `${colors.primary}08` }}>
          <p className="text-xs mb-1" style={{ color: colors.textTertiary }}>Work Description:</p>
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            {submission.description}
          </p>
        </div>

        {/* Subtasks Section */}
        <div className="mt-3">
          <p className="text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
            Related Subtasks:
          </p>
          
          {/* Subtasks Needing Rework - Highlighted */}
          {subtasksNeedingRework.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-semibold mb-2" style={{ color: colors.danger }}>
                ⚠️ Rework Required
              </p>
              {subtasksNeedingRework.map(subtask => (
                <div
                  key={subtask.id}
                  className="rounded-lg p-3 mb-2"
                  style={{
                    backgroundColor: `${colors.danger}08`,
                    border: `1px solid ${colors.danger}`,
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h6 className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                          {subtask.title}
                        </h6>
                        <span className="px-1.5 py-0.5 rounded text-xs font-medium" style={{
                          backgroundColor: `${colors.danger}20`,
                          color: colors.danger,
                        }}>
                          Rework Required
                        </span>
                      </div>
                      <p className="text-xs" style={{ color: colors.textSecondary }}>
                        Assignee: {subtask.assignee}
                      </p>
                      {subtask.reworkReason && (
                        <div className="mt-2 p-2 rounded" style={{ backgroundColor: `${colors.danger}10` }}>
                          <p className="text-xs font-medium mb-1" style={{ color: colors.danger }}>
                            Rework Reason:
                          </p>
                          <p className="text-xs" style={{ color: colors.textSecondary }}>
                            {subtask.reworkReason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Other Subtasks */}
          {otherSubtasks.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                Other Subtasks:
              </p>
              {otherSubtasks.map(subtask => (
                <div
                  key={subtask.id}
                  className="rounded-lg p-3 mb-2"
                  style={{
                    backgroundColor: `${colors.primary}05`,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h6 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                        {subtask.title}
                      </h6>
                      <p className="text-xs" style={{ color: colors.textSecondary }}>
                        Assignee: {subtask.assignee} • Status: {subtask.status}
                      </p>
                    </div>
                    {submission.status === 'pending' && onReject && (
                      <button
                        onClick={() => handleOpenRejectModal(subtask.id)}
                        className="px-2 py-1 rounded text-xs font-medium transition-colors hover:opacity-80"
                        style={{
                          backgroundColor: `${colors.danger}15`,
                          color: colors.danger,
                          border: `1px solid ${colors.danger}30`,
                        }}
                      >
                        Request Rework
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 space-y-4"
          >
            {/* Comments Section */}
            {submission.comments && submission.comments.length > 0 && (
              <div>
                <p className="text-xs mb-2" style={{ color: colors.textTertiary }}>Comments:</p>
                <div className="space-y-2">
                  {submission.comments.map((comment, idx) => (
                    <div 
                      key={comment.id || idx}
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: colors.highlight }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                          {comment.userName}
                        </span>
                        <span className="text-xs" style={{ color: colors.textTertiary }}>
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs" style={{ color: colors.textSecondary }}>
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Attachments */}
            {submission.files.length > 0 && (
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
          </motion.div>
        )}
      </motion.div>

      {/* Reject Modal */}
      <AnimatePresence>
        {showRejectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10001] flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: colors.divider }}>
                <div className="flex items-center gap-2">
                  <AlertCircle size={20} style={{ color: colors.danger }} />
                  <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                    Request Rework
                  </h3>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="p-1 rounded-lg transition-colors hover:bg-gray-100"
                  style={{ color: colors.textTertiary }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5">
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                    Reason for Rework <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={reworkReason}
                    onChange={(e) => setReworkReason(e.target.value)}
                    placeholder="Please provide specific feedback on what needs to be improved..."
                    rows={4}
                    className="w-full p-3 rounded-lg text-sm resize-none focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: colors.background,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                    }}
                    autoFocus
                  />
                  <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                    Be specific about what changes are needed
                  </p>
                </div>

                <div className="p-3 rounded-lg mb-4" style={{ backgroundColor: `${colors.warning}10` }}>
                  <p className="text-xs" style={{ color: colors.textSecondary }}>
                    <span className="font-semibold">Note:</span> Requesting rework will:
                    <br />• Mark this subtask for revision
                    <br />• Set the parent task back to "In Progress"
                    <br />• Notify the assignee of required changes
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex gap-3 p-5 border-t" style={{ borderColor: colors.divider }}>
                <button
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textSecondary,
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmReject}
                  disabled={isRejecting || !reworkReason.trim()}
                  className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-50"
                  style={{
                    backgroundColor: colors.danger,
                    cursor: (isRejecting || !reworkReason.trim()) ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isRejecting ? "Requesting..." : "Request Rework"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SubmissionCard;