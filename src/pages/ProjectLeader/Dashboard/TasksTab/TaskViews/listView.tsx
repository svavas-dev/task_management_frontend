import React from "react";
import { motion } from "framer-motion";
import { 
  ExternalLink, 
  MoreVertical,
  User,
  Calendar,
  Clock,
  Tag,
  ChevronRight,
  Target,
  PlayCircle,
  Eye,
  Award,
  BarChart3
} from "lucide-react";
import { Task } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";

interface ListViewProps {
  tasks: Task[];
  handleTaskClick: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
  getStatusColor: (status: Task["status"]) => string;
  colors: any; 
}

const ListView: React.FC<ListViewProps> = ({
  tasks,
  handleTaskClick,
  getPriorityColor,
  getStatusColor,
}) => {
  // Using EXACT same colors from KanbanView
  const colors = {
    // Your exact colors
    deepGreen: "rgb(45, 83, 48)",
    warmBrown: "rgb(125, 110, 89)",
    lightBeige: "rgb(181, 170, 149)",
    cream: "rgb(230, 214, 203)",
    
    // Derived colors for better contrast
    textPrimary: "rgb(45, 83, 48)",
    textSecondary: "rgb(125, 110, 89)",
    textTertiary: "rgb(90, 80, 70)",
    textLight: "rgb(181, 170, 149)",
    
    // Status colors - Same as Kanban
    statusAssigned: "rgb(125, 110, 89)",
    statusAccepted: "rgb(102, 85, 68)",
    statusInProgress: "rgb(156, 116, 66)",
    statusUnderReview: "rgb(102, 85, 68)",
    statusCompleted: "rgb(45, 83, 48)",
    
    // UI elements
    surface: "rgb(255, 255, 255)",
    border: "rgba(125, 110, 89, 0.15)",
    divider: "rgba(125, 110, 89, 0.08)",
    shadow: "rgba(0, 0, 0, 0.04)",
    highlight: "rgba(230, 214, 203, 0.4)",
  };

  const statusIcons: Record<Task["status"], React.ReactElement> = {
    "assigned": <Target size={14} style={{ color: colors.statusAssigned }} />,
    "accepted": <User size={14} style={{ color: colors.statusAccepted }} />,
    "in-progress": <PlayCircle size={14} style={{ color: colors.statusInProgress }} />,
    "under-review": <Eye size={14} style={{ color: colors.statusUnderReview }} />,
    "completed": <Award size={14} style={{ color: colors.statusCompleted }} />
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getStatusIcon = (status: Task["status"]) => {
    return statusIcons[status];
  };


  return (
    <div className="min-h-screen p-4 md:p-6" style={{ backgroundColor: colors.cream }}>
      <div className="max-w-[2000px] mx-auto">
        {/* List Container */}
        <div 
          className="rounded-xl overflow-hidden"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          {/* Table Header */}
          <div style={{ 
            backgroundColor: `${colors.deepGreen}05`,
            borderBottom: `1px solid ${colors.border}`
          }}>
            <div className="grid grid-cols-12 gap-4 p-4">
              <div className="col-span-4">
                <div className="flex items-center gap-2">
                  <Target size={16} style={{ color: colors.deepGreen }} />
                  <span 
                    className="text-sm font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    Task Details
                  </span>
                </div>
              </div>
              <div className="col-span-2">
                <div className="flex items-center gap-2">
                  <User size={16} style={{ color: colors.deepGreen }} />
                  <span 
                    className="text-sm font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    Assignee
                  </span>
                </div>
              </div>
              <div className="col-span-2">
                <span 
                  className="text-sm font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  Status
                </span>
              </div>
              <div className="col-span-2">
                <span 
                  className="text-sm font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  Timeline
                </span>
              </div>
              <div className="col-span-2">
                <span 
                  className="text-sm font-semibold"
                  style={{ color: colors.textPrimary }}
                >
                  Actions
                </span>
              </div>
            </div>
          </div>

          {/* Task List */}
          <div style={{ borderTop: `1px solid ${colors.divider}` }}>
            {tasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group transition-all duration-150 hover:bg-opacity-50"
                style={{ 
                  borderBottom: `1px solid ${colors.divider}`,
                  backgroundColor: index % 2 === 0 ? `${colors.cream}10` : 'transparent'
                }}
              >
                <div className="grid grid-cols-12 gap-4 p-4 items-center">
                  {/* Task Details */}
                  <div className="col-span-4">
                    <div 
                      onClick={() => handleTaskClick(task.id)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div 
                          className={`w-2 h-2 rounded-full mt-2 ${getPriorityColor(task.priority)}`}
                          style={{ marginTop: '8px' }}
                        />
                        <div className="flex-1 min-w-0">
                          <h3 
                            className="font-semibold text-sm mb-1 line-clamp-1"
                            style={{ color: colors.textPrimary }}
                          >
                            {task.title}
                          </h3>
                          {task.description && (
                            <p 
                              className="text-xs line-clamp-2"
                              style={{ color: colors.textSecondary }}
                            >
                              {task.description}
                            </p>
                          )}
                          {task.csfId && (
                            <div 
                              className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded"
                              style={{ 
                                backgroundColor: `${colors.deepGreen}10`,
                                border: `1px solid ${colors.deepGreen}25`
                              }}
                            >
                              <Tag size={10} style={{ color: colors.deepGreen }} />
                              <span 
                                className="text-xs font-medium"
                                style={{ color: colors.deepGreen }}
                              >
                                CSF Linked
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Assignee */}
                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ 
                          backgroundColor: `${colors.deepGreen}15`,
                          color: colors.deepGreen
                        }}
                      >
                        {task.assignee ? (
                          <span className="text-xs font-semibold">
                            {task.assignee.split(" ").map(n => n[0]).join("")}
                          </span>
                        ) : (
                          <User size={12} />
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span 
                          className="text-xs font-medium truncate"
                          style={{ color: colors.textPrimary }}
                        >
                          {task.assignee?.split(" ")[0] || "Unassigned"}
                        </span>
                        <span 
                          className="text-[10px]"
                          style={{ color: colors.textTertiary }}
                        >
                          Assignee
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <div 
                        className="p-1.5 rounded"
                        style={{ 
                          backgroundColor: `${colors.warmBrown}10`,
                          border: `1px solid ${colors.border}`
                        }}
                      >
                        {getStatusIcon(task.status)}
                      </div>
                      <div>
                        <div 
                          className="px-2.5 py-1 rounded text-xs font-medium"
                          style={{ 
                            backgroundColor: `${getStatusColor(task.status)}15`,
                            color: getStatusColor(task.status).replace('bg-', '').split(' ')[0]
                          }}
                        >
                          {task.status.replace("-", " ").toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="col-span-2">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Calendar size={12} style={{ color: colors.textTertiary }} />
                        <span 
                          className="text-xs font-medium"
                          style={{ color: colors.textPrimary }}
                        >
                          {formatDate(task.startDate)} - {formatDate(task.deadline)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={12} style={{ color: colors.textTertiary }} />
                        <span 
                          className="text-xs"
                          style={{ color: colors.textSecondary }}
                        >
                          {task.duration} days
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="col-span-2">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleTaskClick(task.id)}
                        className="p-2 rounded transition-colors hover:bg-opacity-20"
                        style={{ 
                          backgroundColor: `${colors.deepGreen}08`,
                          color: colors.deepGreen
                        }}
                        title="View Details"
                      >
                        <ExternalLink size={16} />
                      </button>
                      <button
                        className="p-2 rounded transition-colors hover:bg-opacity-20"
                        style={{ 
                          backgroundColor: `${colors.deepGreen}08`,
                          color: colors.deepGreen
                        }}
                        title="More Options"
                      >
                        <MoreVertical size={16} />
                      </button>
                      <ChevronRight 
                        size={16} 
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ color: colors.textTertiary }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Empty State */}
            {tasks.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-16 text-center"
              >
                <div 
                  className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                  style={{ 
                    backgroundColor: `${colors.cream}80`
                  }}
                >
                  <Target size={24} style={{ color: colors.deepGreen }} />
                </div>
                <h3 
                  className="font-semibold mb-2"
                  style={{ color: colors.textPrimary }}
                >
                  No Tasks Available
                </h3>
                <p 
                  className="text-sm max-w-md mx-auto"
                  style={{ color: colors.textSecondary }}
                >
                  Create your first task to start tracking project activities and assignments.
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Summary Footer */}
        {tasks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            <div 
              className="rounded-xl p-5"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 1px 3px ${colors.shadow}`
              }}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div 
                    className="p-2 rounded-lg"
                    style={{ 
                      backgroundColor: `${colors.deepGreen}10`,
                      color: colors.deepGreen
                    }}
                  >
                    <BarChart3 size={20} />
                  </div>
                  <div>
                    <h3 
                      className="font-semibold text-sm"
                      style={{ color: colors.textPrimary }}
                    >
                      Task Summary
                    </h3>
                    <p 
                      className="text-xs mt-0.5"
                      style={{ color: colors.textSecondary }}
                    >
                      {tasks.length} total tasks • {
                        tasks.filter(t => t.status === "completed").length
                      } completed • {
                        tasks.filter(t => t.status === "in-progress").length
                      } in progress
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p 
                      className="text-xs font-medium"
                      style={{ color: colors.textSecondary }}
                    >
                      Completed
                    </p>
                    <p 
                      className="text-lg font-semibold"
                      style={{ color: colors.statusCompleted }}
                    >
                      {tasks.length > 0 
                        ? Math.round((tasks.filter(t => t.status === "completed").length / tasks.length) * 100)
                        : 0}%
                    </p>
                  </div>
                  <div 
                    className="w-px h-8"
                    style={{ backgroundColor: colors.divider }}
                  />
                  <div className="text-center">
                    <p 
                      className="text-xs font-medium"
                      style={{ color: colors.textSecondary }}
                    >
                      In Progress
                    </p>
                    <p 
                      className="text-lg font-semibold"
                      style={{ color: colors.statusInProgress }}
                    >
                      {tasks.filter(t => t.status === "in-progress").length}
                    </p>
                  </div>
                  <div 
                    className="w-px h-8"
                    style={{ backgroundColor: colors.divider }}
                  />
                  <div className="text-center">
                    <p 
                      className="text-xs font-medium"
                      style={{ color: colors.textSecondary }}
                    >
                      Total
                    </p>
                    <p 
                      className="text-lg font-semibold"
                      style={{ color: colors.deepGreen }}
                    >
                      {tasks.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Custom Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        :global(body) {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>
    </div>
  );
};

export default ListView;