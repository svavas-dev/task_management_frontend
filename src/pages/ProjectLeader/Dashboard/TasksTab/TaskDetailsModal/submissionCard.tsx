// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/submissionCard.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Clock,
  FileText,
  Eye,
  Download as DownloadIcon,
  CornerUpLeft,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { Submission, Subtask } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";
import { formatFileSize } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/helpers";

interface SubmissionCardProps {
  submission: Submission;
  colors: Record<string, string>;
  subtasks: Subtask[];
  onApprove?: () => void;
  onReject?: (reason: string) => void;
}

const SubmissionCard: React.FC<SubmissionCardProps> = ({
  submission,
  colors,
  subtasks,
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
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h5 className="text-sm font-medium" style={{ color: colors.textPrimary }}>
              Subtask Submission v{submission.versionNumber}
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

      {/* Expanded Content */}
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-3 space-y-4"
        >
          {/* Comments Section - Using comments instead of notes */}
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

      {/* Action Buttons - UI Only, Functionality Pending */}
      {submission.status === 'pending' && (
        <div className="mt-4 pt-3 border-t" style={{ borderColor: colors.divider }}>
          {!showReassignForm ? (
            <div className="flex gap-2">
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
                Reassign Subtask
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Subtask Selection */}
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: colors.textPrimary }}>
                  Select Subtask to Reassign <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full p-2 rounded-lg text-sm opacity-75 cursor-not-allowed"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
                  disabled
                >
                  <option value="">Select a subtask...</option>
                  {subtasks
                    .filter(st => st.status !== 'completed')
                    .map(st => (
                      <option key={st.id} value={st.id}>
                        {st.title} (Assignee: {st.assignee})
                      </option>
                    ))}
                </select>
                <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                  ⚠️ Reassign API not implemented yet
                </p>
              </div>

              {/* Reassign Reason */}
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: colors.textPrimary }}>
                  Reason for Reassignment <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Why is this subtask being reassigned?"
                  className="w-full p-2 rounded-lg text-sm opacity-75 cursor-not-allowed"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary,
                  }}
                  disabled
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: colors.textPrimary }}>
                  Additional Description
                </label>
                <textarea
                  placeholder="Provide additional context or specific requirements..."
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

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => toast.error('Reassign API not implemented yet')}
                  className="flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 opacity-50 cursor-not-allowed"
                  style={{
                    backgroundColor: colors.warning,
                    color: 'white',
                  }}
                  disabled
                >
                  <CornerUpLeft size={14} />
                  Confirm Reassign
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

export default SubmissionCard;