// @/pages/ProjectLeader/Dashboard/TasksTab/blockerDetailsModal.tsx

import React, { useRef, useCallback, useEffect, useState } from "react";
import ReactDOM from "react-dom";
import { motion } from "framer-motion";
import {
  X,
  Shield,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
  Calendar,
  Layers,
  Flag,
  Target
} from "lucide-react";

// Updated interface matching backend response
interface BlockerDetailsModalProps {
  task: {
    id: string;
    title: string;
    blockerType: string;
    blockReason: string;
    blockedSince: string | Date;
    priority?: string;
    deadline?: string | Date;
    // Dependency blocker specific
    blockedByTaskId?: string;
    // Requirements blocker specific
    missingRequirements?: string[];
    // External blocker specific
    externalDependencyName?: string;
    externalDependencyEta?: string | Date;
  };
  onClose: () => void;
  onApprove?: () => Promise<void>;
  onReject?: () => void;
  onResolve?: () => Promise<void>;
  isUpdating?: boolean;
  colors?: any;
  // Optional: fetch dependency task title if needed
  getTaskTitle?: (taskId: string) => Promise<string>;
}

const defaultColors = {
  surface: "rgb(255, 255, 255)",
  border: "#E5E7EB",
  divider: "#F3F4F6",
  cardBg: "rgb(251, 247, 242)",
  primary: "rgb(139, 105, 73)",
  textPrimary: "#1F2937",
  textSecondary: "#4B5563",
  textTertiary: "#9CA3AF",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
};

const BlockerDetailsModal: React.FC<BlockerDetailsModalProps> = ({
  task,
  onClose,
  onApprove,
  onReject,
  onResolve,
  isUpdating = false,
  colors: propColors,
  getTaskTitle
}) => {
  const colors = propColors || defaultColors;
  const modalContentRef = useRef<HTMLDivElement>(null);
  const [blockedByTaskTitle, setBlockedByTaskTitle] = useState<string | null>(null);
  const [isLoadingTitle, setIsLoadingTitle] = useState(false);

  // Determine blocker type based on blockerType field
  const isDependency = task.blockerType === "DEPENDENCY_TASK" || task.blockerType === "Dependency Task";
  const isRequirements = task.blockerType === "REQUIREMENTS_MISSING" || task.blockerType === "Requirements Missing";
  const isExternal = task.blockerType === "EXTERNAL_DEPENDENCY" || task.blockerType === "External Dependency";

  // Fetch dependency task title if needed
  useEffect(() => {
    if (isDependency && task.blockedByTaskId && getTaskTitle && !blockedByTaskTitle) {
      setIsLoadingTitle(true);
      getTaskTitle(task.blockedByTaskId)
        .then(title => setBlockedByTaskTitle(title))
        .catch(err => console.error("Failed to fetch task title:", err))
        .finally(() => setIsLoadingTitle(false));
    }
  }, [isDependency, task.blockedByTaskId, getTaskTitle, blockedByTaskTitle]);

  // Click outside and escape key handling
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (modalContentRef.current && !modalContentRef.current.contains(event.target as Node)) {
      if (!isUpdating) onClose();
    }
  }, [onClose, isUpdating]);

  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (!isUpdating) onClose();
    }
  }, [onClose, isUpdating]);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
      document.body.style.overflow = 'unset';
    };
  }, [handleClickOutside, handleEscapeKey]);

  // Format date for display
  const formatDate = (date: string | Date | undefined) => {
    if (!date) return "N/A";
    const d = new Date(date);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString();
  };

  // Modal Content JSX
  const modalContent = (
    <>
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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-[9999] p-4 pointer-events-none"
      >
        <div
          ref={modalContentRef}
          className="rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col pointer-events-auto overflow-hidden"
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
                  className="p-2.5 rounded-xl flex items-center justify-center shadow-sm"
                  style={{
                    backgroundColor: isDependency ? "rgba(59, 130, 246, 0.12)" :
                      isRequirements ? "rgba(245, 158, 11, 0.12)" :
                        isExternal ? "rgba(139, 92, 246, 0.12)" : "rgba(107, 114, 128, 0.12)",
                    color: isDependency ? "#2563EB" :
                      isRequirements ? "#D97706" :
                        isExternal ? "#7C3AED" : "#4B5563"
                  }}
                >
                  <Shield size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-bold" style={{ color: colors.textPrimary }}>
                    Blocker Details
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: isDependency ? "rgba(59, 130, 246, 0.08)" :
                          isRequirements ? "rgba(245, 158, 11, 0.08)" :
                            isExternal ? "rgba(139, 92, 246, 0.08)" : "rgba(107, 114, 128, 0.08)",
                        color: isDependency ? "#2563EB" :
                          isRequirements ? "#D97706" :
                            isExternal ? "#7C3AED" : "#4B5563"
                      }}
                    >
                      {task.blockerType?.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase()) || "Unknown"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                disabled={isUpdating}
                className="p-2 rounded-xl transition-colors hover:bg-black/5 disabled:opacity-50"
                style={{ color: colors.textSecondary }}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Task Information */}
            <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100 flex flex-col gap-2">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Blocked Task</span>
              <h4 className="text-sm font-bold text-gray-800">{task.title}</h4>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-1 pt-2 border-t border-gray-100/60 text-xs">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Calendar size={13} />
                  <span>Blocked Since: <span className="font-semibold text-gray-700">{formatDate(task.blockedSince)}</span></span>
                </div>
              </div>

              {/* Priority & Deadline row */}
              {(task.priority || task.deadline) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-1 pt-2 border-t border-gray-100/60 text-xs">
                  {task.priority && (
                    <div className="flex items-center gap-1.5">
                      <Flag size={13} style={{
                        color: task.priority.toLowerCase() === 'high' ? '#DC2626' :
                          task.priority.toLowerCase() === 'medium' ? '#D97706' : '#16A34A'
                      }} />
                      <span className="text-gray-500">Priority:</span>
                      <span
                        className="font-semibold text-xs px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: task.priority.toLowerCase() === 'high' ? 'rgba(220,38,38,0.08)' :
                            task.priority.toLowerCase() === 'medium' ? 'rgba(217,119,6,0.08)' : 'rgba(22,163,74,0.08)',
                          color: task.priority.toLowerCase() === 'high' ? '#DC2626' :
                            task.priority.toLowerCase() === 'medium' ? '#D97706' : '#16A34A'
                        }}
                      >
                        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1).toLowerCase()}
                      </span>
                    </div>
                  )}
                  {task.deadline && (
                    <div className="flex items-center gap-1.5">
                      <Target size={13} className="text-gray-400" />
                      <span className="text-gray-500">Deadline:</span>
                      <span className="font-semibold text-gray-700">
                        {formatDate(task.deadline)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Block Reason */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Reason for Block</span>
              <div
                className="p-4 rounded-xl border italic text-xs leading-relaxed"
                style={{
                  backgroundColor: "#FAF9F6",
                  borderColor: "#E8E5DF",
                  color: colors.textSecondary
                }}
              >
                "{task.blockReason}"
              </div>
            </div>

            {/* Dependency Blocker Detail Card */}
            {isDependency && task.blockedByTaskId && (
              <div className="space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Dependency Task</span>
                <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/20 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-600 mt-0.5">
                    <Layers size={16} />
                  </div>
                  <div className="flex-1">
                    {isLoadingTitle ? (
                      <div className="h-5 w-32 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <h5 className="text-xs font-bold text-gray-800">
                        {blockedByTaskTitle || `Task ID: ${task.blockedByTaskId}`}
                      </h5>
                    )}
                    <p className="text-[10px] text-gray-400 mt-0.5">ID: {task.blockedByTaskId}</p>
                    <div className="mt-2.5 flex items-center gap-1.5 text-[10px] font-semibold text-blue-700 bg-blue-50/50 w-fit px-2 py-0.5 rounded border border-blue-100/40">
                      <Clock size={11} />
                      <span>Auto-resolves when dependency task finishes</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Requirements Blocker Detail Card */}
            {isRequirements && task.missingRequirements && task.missingRequirements.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Missing Requirements</span>
                <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/10">
                  <ul className="space-y-2">
                    {task.missingRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                        <AlertTriangle size={13} className="text-amber-500 mt-0.5 flex-shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* External Dependency Blocker Detail Card */}
            {isExternal && task.externalDependencyName && (
              <div className="space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">External Vendor Dependency</span>
                <div className="p-4 rounded-xl border border-purple-100 bg-purple-50/10 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-purple-50 text-purple-600 mt-0.5">
                    <ExternalLink size={16} />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-xs font-bold text-gray-800">{task.externalDependencyName}</h5>
                    {task.externalDependencyEta && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-purple-700 font-medium">
                        <Calendar size={13} />
                        <span>Expected ETA: {formatDate(task.externalDependencyEta)}</span>
                      </div>
                    )}
                    <div className="mt-2.5 flex items-center gap-1.5 text-[10px] font-semibold text-purple-700 bg-purple-50/50 w-fit px-2 py-0.5 rounded border border-purple-100/40">
                      <Clock size={11} />
                      <span>Auto-resolves automatically</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="px-6 py-4 border-t flex gap-3"
            style={{
              borderColor: colors.divider,
              backgroundColor: colors.cardBg
            }}
          >
            {onApprove && onReject ? (
              <>
                <button
                  onClick={onReject}
                  disabled={isUpdating}
                  className="flex-1 px-4 py-2.5 text-xs font-bold rounded-xl shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-1.5 disabled:opacity-50"
                  style={{
                    backgroundColor: "#FCE8E6",
                    color: "#C5221F",
                    border: "1px solid rgba(220, 38, 38, 0.3)"
                  }}
                >
                  <XCircle size={14} />
                  Reject Blocker
                </button>
                <button
                  onClick={onApprove}
                  disabled={isUpdating}
                  className="flex-1 px-4 py-2.5 text-xs font-bold rounded-xl shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-1.5 disabled:opacity-50 text-white"
                  style={{
                    backgroundColor: "#137333",
                    backgroundImage: "linear-gradient(135deg, #10B981, #059669)",
                    border: "none"
                  }}
                >
                  <CheckCircle size={14} />
                  Approve Blocker
                </button>
              </>
            ) : onResolve && !isDependency && !isExternal ? (
              <>
                <button
                  onClick={onClose}
                  disabled={isUpdating}
                  className="px-4 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 hover:opacity-80 disabled:opacity-50"
                  style={{
                    backgroundColor: colors.highlight,
                    color: colors.textPrimary,
                    border: `1px solid ${colors.border}`
                  }}
                >
                  Close
                </button>
                {isRequirements ? (
                  <button
                    onClick={onResolve}
                    disabled={isUpdating}
                    className="flex-1 px-4 py-2.5 text-xs font-bold rounded-xl shadow-md transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-1.5 disabled:opacity-50 text-white bg-gradient-to-r from-emerald-500 to-teal-600"
                    style={{ border: "none" }}
                  >
                    <CheckCircle size={14} />
                    Resolve Blocker
                  </button>
                ) : (
                  <>
                    <button
                      onClick={onResolve}
                      disabled={isUpdating}
                      className="flex-1 px-4 py-2.5 text-xs font-bold rounded-xl shadow-md transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-1.5 disabled:opacity-50 text-white bg-gradient-to-r from-emerald-500 to-teal-600"
                      style={{ border: "none" }}
                    >
                      <CheckCircle size={14} />
                      Mark as Resolved
                    </button>
                    <button
                      disabled={true}
                      className="flex-1 px-4 py-2.5 text-xs font-bold rounded-xl opacity-50 cursor-not-allowed text-gray-400 bg-gray-100 border border-gray-200"
                    >
                      End Task
                    </button>
                  </>
                )}
              </>
            ) : (
              <button
                onClick={onClose}
                disabled={isUpdating}
                className="w-full px-4 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 hover:opacity-80 disabled:opacity-50"
                style={{
                  backgroundColor: colors.highlight,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`
                }}
              >
                Close
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );

  return ReactDOM.createPortal(modalContent, document.body);
};

export default BlockerDetailsModal;