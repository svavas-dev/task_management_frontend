import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import KanbanView from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/kanbanView";
import StatusTabViews from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/statusTabViews";
import { Task, ProjectMember, CSF } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";

interface TaskViewsProps {
  activeView: "kanban";
  tasks: Task[];
  handleTaskClick: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
  getStatusColor: (status: Task["status"]) => string;
  getStatusIcon: (status: Task["status"]) => React.ReactNode;
  ganttTasks?: any[];
  loading: boolean;
  errors: {
    tasks: string;
  };
  fetchTasks: () => Promise<void>;
  colors: any;
  projectId: string;
  projectMembers: ProjectMember[];
  csfs: CSF[];
  onEditTask?: (task: Task) => Promise<void>;
  onRestartTask?: (taskId: string) => Promise<void>;
}

const TaskViews: React.FC<TaskViewsProps> = ({
  activeView,
  tasks,
  handleTaskClick,
  getPriorityColor,
  getStatusIcon,
  loading,
  errors,
  fetchTasks,
  colors,
  projectId,
  projectMembers,
  csfs,
  onEditTask, 
  onRestartTask, 
}) => {
  // Define which statuses go in Kanban
  const kanbanStatuses = ["assigned", "accepted", "in-progress", "under-review", "completed"];

  // Filter tasks for Kanban view
  const kanbanTasks = tasks.filter(task => kanbanStatuses.includes(task.status));

  const renderView = () => {
    if (loading && tasks.length === 0) {
      return (
        <div className="flex justify-center items-center h-64 bg-white/50 rounded-2xl">
          <div className="text-center">
            <RefreshCw
              className="animate-spin mx-auto mb-4 text-[#8B4513]"
              size={32}
            />
            <p className="text-[#8B4513]">Loading tasks...</p>
            <p className="text-sm text-gray-500 mt-2">
              Fetching data from server...
            </p>
          </div>
        </div>
      );
    }

    if (errors.tasks && tasks.length === 0) {
      return (
        <div className="bg-white/50 rounded-2xl p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
          <h3 className="text-lg font-bold text-red-500 mb-2">
            Failed to Load Tasks
          </h3>
          <p className="text-gray-600 mb-4">{errors.tasks}</p>
          <button
            onClick={fetchTasks}
            className="px-6 py-2 bg-[#8B4513] text-white rounded-lg hover:bg-[#D2691E] transition-colors"
          >
            Retry Loading Tasks
          </button>
        </div>
      );
    }

    // Only Kanban view is available now
    return (
      <>
        <KanbanView
          tasks={kanbanTasks}
          handleTaskClick={handleTaskClick}
          getPriorityColor={getPriorityColor}
          getStatusIcon={getStatusIcon}
          colors={colors}
        />

        {/* StatusTabViews for additional task management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <StatusTabViews
            tasks={tasks}
            getPriorityColor={getPriorityColor}
            onEditTask={onEditTask}
            onRestartTask={onRestartTask}
            projectId={projectId}
            projectMembers={projectMembers}
            csfs={csfs}
          />
        </motion.div>
      </>
    );
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeView}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        {renderView()}
      </motion.div>
    </AnimatePresence>
  );
};

export default TaskViews;