import React from "react";
import { History, RefreshCw } from "lucide-react";
import { HistoryItem } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";

interface HistoryContentProps {
  history: HistoryItem[];
  colors: Record<string, string>;
  isLoading: boolean;
}

// Helper function to normalize status text for display
const normalizeStatusText = (text: string): string => {
  // Convert from backend format (UNDER_REVIEW, IN_PROGRESS, etc.) to user-friendly format
  const statusMap: Record<string, string> = {
    'ASSIGNED': 'Assigned',
    'TO_DO': 'To Do',
    'TODO': 'To Do',
    'IN_PROGRESS': 'In Progress',
    'INPROGRESS': 'In Progress',
    'UNDER_REVIEW': 'Under Review',
    'UNDERREVIEW': 'Under Review',
    'COMPLETED': 'Completed',
    'PENDING': 'Pending',
    'APPROVED': 'Approved',
    'REJECTED': 'Rejected',
    'NOT_STARTED': 'Not Started',
    'NOTSTARTED': 'Not Started',
    'BLOCKED': 'Blocked',
  };

  // Check if the text contains a status pattern and replace it
  let normalized = text;
  
  Object.entries(statusMap).forEach(([backend, friendly]) => {
    const regex = new RegExp(backend, 'gi');
    normalized = normalized.replace(regex, friendly);
  });
  
  // Also format progress percentage if present
  normalized = normalized.replace(/Progress: (\d+)%/gi, (_, percent) => `Progress: ${percent}%`);
  
  return normalized;
};

const HistoryContent: React.FC<HistoryContentProps> = ({
  history,
  colors,
  isLoading,
}) => (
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
                  {normalizeStatusText(item.action)}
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
                  {normalizeStatusText(item.details)}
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

export default HistoryContent;