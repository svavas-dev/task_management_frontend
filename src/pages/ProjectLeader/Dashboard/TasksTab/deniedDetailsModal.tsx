import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom";
import { motion } from "framer-motion";
import { X, XCircle, Edit2, Loader2, AlertCircle } from "lucide-react";
import { Task } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { getTaskRejections } from "@/services/tms.service";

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
  };
}

interface RejectionDetail {
  id: string;
  reason: string;
  performedBy: string;
  createdAt: string;
  actionType?: string;
}

const DeniedDetailsModal: React.FC<DeniedDetailsModalProps> = ({
  task,
  onClose,
  onEdit,
  colors
}) => {
  const [rejection, setRejection] = useState<RejectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Ref for modal content to prevent closing when clicking inside
  const modalContentRef = useRef<HTMLDivElement>(null);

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
        
        const rejections = response.data?.data;

        if (Array.isArray(rejections) && rejections.length > 0) {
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
                {/* Reason for Denial */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                    Reason for Denial
                  </label>
                  <div 
                    className="p-4 rounded-lg"
                    style={{ 
                      backgroundColor: colors.cardBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <p className="text-sm leading-relaxed" style={{ color: colors.textPrimary }}>
                      {rejection.reason || "No reason provided"}
                    </p>
                  </div>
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
                      Rejected by {rejection.performedBy || 'Unknown'}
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