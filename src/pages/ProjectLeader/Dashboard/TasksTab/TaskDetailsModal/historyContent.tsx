// @/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/historyContent.tsx
import React from "react";
import { History, RefreshCw } from "lucide-react";
import { HistoryItem } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";

interface HistoryContentProps {
  history: HistoryItem[];
  colors: Record<string, string>;
  isLoading: boolean;
}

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

export default HistoryContent;