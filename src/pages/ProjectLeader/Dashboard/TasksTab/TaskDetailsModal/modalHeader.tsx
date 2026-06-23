import React from "react";
import { FileText, X, History } from "lucide-react";
import { TaskDetails } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import { TaskState } from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskDetailsModal/types.ts";

interface ModalHeaderProps {
  task: TaskDetails;
  taskState: TaskState;
  getStatusColor: (status: string) => string;
  colors: Record<string, string>;
  onClose: () => void;
  onViewHistory: () => void;
}

const ModalHeader: React.FC<ModalHeaderProps> = ({
  task,
  taskState,
  getStatusColor,
  colors,
  onClose,
  onViewHistory,
}) => {
  const formatStatus = (statusStr: string) => {
    if (!statusStr) return "";
    return statusStr
      .toLowerCase()
      .split(/[_-]/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: colors.divider }}>
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10`, color: colors.primary }}>
          <FileText size={20} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
              {task.title}
            </h3>
            <span className="text-xs px-2 py-1 rounded font-medium" style={{
              backgroundColor: getStatusColor(task.status || "not-started") + "15",
              color: getStatusColor(task.status || "not-started"),
            }}>
              {formatStatus(taskState)}
            </span>
          </div>
          <p className="text-sm" style={{ color: colors.textTertiary }}>
            {task.projectName || "Project"}
          </p>
        </div>
      </div>
    <div className="flex items-center gap-2">
      <button
        onClick={onViewHistory}
        className="p-2 rounded-lg transition-colors hover:bg-gray-100 flex items-center gap-2"
        style={{ color: colors.primary }}
        title="View Task History"
      >
        <History size={18} />
        <span className="text-sm font-medium">View Task History</span>
      </button>
      <button onClick={onClose} className="p-2 rounded-lg transition-colors hover:bg-gray-100" style={{ color: colors.textTertiary }}>
        <X size={20} />
      </button>
    </div>
  </div>
  );
};

export default ModalHeader;