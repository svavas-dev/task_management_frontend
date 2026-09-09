// @/pages/ProjectLeader/Dashboard/TasksTab/taskHeader.tsx
import React from "react";
import { motion } from "framer-motion";
import { RefreshCw, AlertCircle, Plus } from "lucide-react";

interface TaskHeaderProps {
  projectId: string;
  errors: {
    tasks: string;
  };
  activeView: "kanban" | "list" | "gantt";
  setActiveView: (view: "kanban" | "list" | "gantt") => void;
  handleRefresh: () => Promise<void>;
  setShowTaskModal: (show: boolean) => void;
  loading: {
    tasks: boolean;
    members: boolean;
    csfs: boolean;
  };
  projectMembers: Array<{ id: string; name: string; role: string }>;
}

const TaskHeader: React.FC<TaskHeaderProps> = ({
  projectId,
  errors,
  activeView,
  setActiveView,
  handleRefresh,
  setShowTaskModal,
  loading,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-4 sm:p-6"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 sm:mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#2C1810]">
            Task Management
          </h2>
          <p className="text-sm sm:text-base text-[#8B4513]">
            Organize, track, and complete your project tasks
          </p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 break-all">
            Project ID: <code className="bg-gray-100 px-2 py-0.5 sm:py-1 rounded text-xs sm:text-sm">{projectId}</code>
          </p>
          {errors.tasks && (
            <div className="mt-2 text-xs sm:text-sm text-red-500 flex items-center">
              <AlertCircle size={16} className="mr-1 shrink-0" />
              <span>{errors.tasks}</span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full md:w-auto">
          <div className="flex gap-1 sm:gap-2">
            {(["kanban", "list", "gantt"] as const).map((view) => (
              <motion.button
                key={view}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setActiveView(view);
                }}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium capitalize ${
                  activeView === view
                    ? "bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white shadow-sm"
                    : "bg-white/60 text-[#2C1810] hover:bg-white/80"
                }`}
              >
                {view}
              </motion.button>
            ))}
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={loading.tasks}
            className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white/60 text-[#2C1810] rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2 hover:bg-white/80 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={`shrink-0 ${loading.tasks ? "animate-spin" : ""}`}
            />
            <span>{loading.tasks ? "Refreshing..." : "Refresh"}</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShowTaskModal(true);
            }}
            disabled={loading.members || loading.csfs || !projectId}
            className="px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <Plus size={16} className="shrink-0" />
            <span>Create Task</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default TaskHeader;