import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  RefreshCw,
  XCircle,
  Edit2,
  Play,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Task,
  CSF,
  ProjectMember,
} from "@/pages/ProjectLeader/Dashboard/TasksTab/types";
import TaskEditModal from "@/pages/ProjectLeader/Dashboard/TasksTab/TaskViews/taskEditModal";
import NegotiationDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/negotiationDetailsModal";
import DeniedDetailsModal from "@/pages/ProjectLeader/Dashboard/TasksTab/deniedDetailsModal";

interface StatusTabViewsProps {
  tasks: Task[];
  handleTaskClick?: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
  onEditTask?: (task: Task) => Promise<void>;
  onRestartTask?: (taskId: string) => Promise<void>;
  projectId: string;
  projectMembers: ProjectMember[];
  csfs: CSF[];
  colors?: Colors; // Make colors optional
}

interface Colors {
  deepGreen: string;
  warmBrown: string;
  lightBeige: string;
  cream: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  surface: string;
  border: string;
  divider: string;
  shadow: string;
  highlight: string;
  cardBg: string;
  primary: string;
  gradientPrimary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  background: string;
  shadowStrong: string;
  success: string;
  warning: string;
  danger: string;
  [key: string]: string;
}

const StatusTabViews: React.FC<StatusTabViewsProps> = ({
  tasks = [],
  getPriorityColor,
  onEditTask,
  onRestartTask,
  projectId,
  projectMembers = [],
  csfs = [],
}) => {
  const [activeTab, setActiveTab] = useState<string>("NEGOTIATION");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showNegotiationModal, setShowNegotiationModal] = useState(false);
  const [showDeniedModal, setShowDeniedModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [containerHeight, setContainerHeight] = useState<number | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  // Pagination state for all tabs
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const baseColors = {
    deepGreen: "rgb(45, 83, 48)",
    warmBrown: "rgb(125, 110, 89)",
    lightBeige: "rgb(181, 170, 149)",
    cream: "rgb(230, 214, 203)",
    textPrimary: "rgb(45, 83, 48)",
    textSecondary: "rgb(125, 110, 89)",
    textTertiary: "rgb(90, 80, 70)",
    surface: "rgb(255, 255, 255)",
    border: "rgba(125, 110, 89, 0.15)",
    divider: "rgba(125, 110, 89, 0.08)",
    shadow: "rgba(0, 0, 0, 0.04)",
    highlight: "rgba(230, 214, 203, 0.4)",
  };

  const colors: Colors = {
    ...baseColors,
    cardBg: baseColors.surface,
    primary: baseColors.warmBrown,
    gradientPrimary: `linear-gradient(135deg, ${baseColors.warmBrown}, ${baseColors.lightBeige})`,
    primaryLight: baseColors.lightBeige,
    primaryDark: baseColors.warmBrown,
    secondary: baseColors.lightBeige,
    background: baseColors.cream,
    shadowStrong: "rgba(0, 0, 0, 0.12)",
    success: "rgb(135, 157, 115)",
    warning: "rgb(204, 160, 85)",
    danger: "rgb(200, 130, 120)",
  };

  const statusColors = {
    NEGOTIATION: {
      bg: `rgba(184, 115, 51, 0.08)`,
      border: `rgba(184, 115, 51, 0.15)`,
      icon: "rgb(184, 115, 51)",
      text: "rgb(184, 115, 51)",
      buttonHover: "rgba(184, 115, 51, 0.12)",
      lightBg: `rgba(184, 115, 51, 0.04)`,
    },
    BLOCKED: {
      bg: `rgba(139, 69, 19, 0.08)`,
      border: `rgba(139, 69, 19, 0.15)`,
      icon: "rgb(139, 69, 19)",
      text: "rgb(139, 69, 19)",
      buttonHover: "rgba(139, 69, 19, 0.12)",
      lightBg: `rgba(139, 69, 19, 0.04)`,
    },
    MISSED: {
      bg: `rgba(125, 110, 89, 0.08)`,
      border: `rgba(125, 110, 89, 0.15)`,
      icon: "rgb(125, 110, 89)",
      text: "rgb(125, 110, 89)",
      buttonHover: "rgba(125, 110, 89, 0.12)",
      lightBg: `rgba(125, 110, 89, 0.04)`,
    },
  };

  // Updated tabs: Negotiation, Denied, Missed (Completed removed)
  const statusTabs = [
    {
      status: "NEGOTIATION",
      title: "Negotiation",
      icon: <RefreshCw size={16} />,
      description: "Tasks under discussion",
      modalType: "negotiation",
    },
    {
      status: "BLOCKED",
      title: "Denied Tasks",
      icon: <XCircle size={16} />,
      description: "Tasks that have been blocked/denied",
      modalType: "denied",
    },
    {
      status: "MISSED",
      title: "Missed Deadlines",
      icon: <Clock size={16} />,
      description: "Tasks past deadline",
      modalType: "edit", // Missed tasks open edit modal directly
    },
  ];

  const activeTabConfig = statusTabs.find((tab) => tab.status === activeTab);
  const activeTabTasks = tasks.filter(
    (task) => task.status === activeTab.toLowerCase(),
  );
  const activeColor = statusColors[activeTab as keyof typeof statusColors];

  // Pagination logic for all tabs
  const totalPages = Math.ceil(activeTabTasks.length / itemsPerPage);
  const paginatedTasks = activeTabTasks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // Update container height based on table content
  useEffect(() => {
    if (tableRef.current) {
      setContainerHeight(tableRef.current.offsetHeight);
    }
  }, [paginatedTasks, activeTab]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleTaskClick = (task: Task): void => {
    if (activeTab === "NEGOTIATION") {
      setSelectedTask(task);
      setShowNegotiationModal(true);
    } else if (activeTab === "BLOCKED") {
      setSelectedTask(task);
      setShowDeniedModal(true);
    } else if (activeTab === "MISSED") {
      // Missed tasks open edit modal directly
      setSelectedTask(task);
      setShowEditModal(true);
    }
  };

  const handleEditTaskClick = (task: Task): void => {
    setSelectedTask(task);
    setShowEditModal(true);
  };

  const handleUpdateTask = async (updatedTask: Task): Promise<void> => {
    if (onEditTask) {
      setIsUpdating(true);
      try {
        await onEditTask(updatedTask);
        setShowEditModal(false);
        setSelectedTask(null);
      } catch (error) {
        console.error("Failed to update task:", error);
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const handleCardClick = (e: React.MouseEvent, task: Task): void => {
    if ((e.target as HTMLElement).closest("button")) {
      return;
    }
    handleTaskClick(task);
  };

  const handleEditClick = (e: React.MouseEvent, task: Task): void => {
    e.stopPropagation();
    handleEditTaskClick(task);
  };

  const handleRestartClick = (e: React.MouseEvent, taskId: string): void => {
    e.stopPropagation();
    if (onRestartTask) {
      onRestartTask(taskId);
    }
  };

  const renderTaskTable = () => (
    <div className="w-full overflow-x-auto" ref={tableRef}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
            <th
              className="py-3 px-4 text-left font-medium"
              style={{ color: colors.textSecondary }}
            >
              Title
            </th>
            <th
              className="py-3 px-4 text-left font-medium"
              style={{ color: colors.textSecondary }}
            >
              Priority
            </th>
            <th
              className="py-3 px-4 text-left font-medium"
              style={{ color: colors.textSecondary }}
            >
              Assignee
            </th>
            <th
              className="py-3 px-4 text-left font-medium"
              style={{ color: colors.textSecondary }}
            >
              Due Date
            </th>
            <th
              className="py-3 px-4 text-left font-medium"
              style={{ color: colors.textSecondary }}
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {paginatedTasks.map((task) => (
            <motion.tr
              key={task.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ backgroundColor: activeColor.lightBg }}
              className="cursor-pointer"
              onClick={(e) => handleCardClick(e, task)}
              style={{ borderBottom: `1px solid ${colors.divider}` }}
            >
              <td className="py-3 px-4" style={{ color: colors.textPrimary }}>
                {task.title}
              </td>
              <td className="py-3 px-4">
                <span
                  className={`px-2 py-1 text-xs rounded ${getPriorityColor(task.priority)}`}
                >
                  {task.priority.toUpperCase()}
                </span>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs"
                    style={{
                      backgroundColor: `${colors.deepGreen}15`,
                      color: colors.deepGreen,
                    }}
                  >
                    {task.assignee
                      ? task.assignee
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                      : "?"}
                  </div>
                  <span style={{ color: colors.textPrimary }}>
                    {task.assignee || "Unassigned"}
                  </span>
                </div>
              </td>
              <td className="py-3 px-4" style={{ color: colors.textPrimary }}>
                {task.deadline
                  ? new Date(task.deadline).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "No date"}
              </td>
              <td className="py-3 px-4">
                {activeTab === "NEGOTIATION" ? (
                  <button
                    onClick={(e) => handleEditClick(e, task)}
                    className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors"
                    style={{
                      backgroundColor: activeColor.bg,
                      color: activeColor.text,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        activeColor.buttonHover)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = activeColor.bg)
                    }
                  >
                    <Edit2 size={12} />
                    Edit
                  </button>
                ) : activeTab === "MISSED" && onRestartTask ? (
                  <button
                    onClick={(e) => handleRestartClick(e, task.id)}
                    className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors"
                    style={{
                      backgroundColor: activeColor.bg,
                      color: activeColor.text,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        activeColor.buttonHover)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = activeColor.bg)
                    }
                  >
                    <Play size={12} />
                    Restart
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTaskClick(task);
                    }}
                    className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors"
                    style={{
                      backgroundColor: activeColor.bg,
                      color: activeColor.text,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        activeColor.buttonHover)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = activeColor.bg)
                    }
                  >
                    View Details
                  </button>
                )}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          className="flex items-center justify-between mt-4 pt-4"
          style={{ borderTop: `1px solid ${colors.divider}` }}
        >
          <div className="text-xs" style={{ color: colors.textSecondary }}>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, activeTabTasks.length)} of{" "}
            {activeTabTasks.length} tasks
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1 rounded transition-colors disabled:opacity-50"
              style={{ color: colors.textSecondary }}
            >
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className="px-3 py-1 rounded text-sm transition-colors"
                style={{
                  backgroundColor:
                    currentPage === page ? activeColor.bg : "transparent",
                  color:
                    currentPage === page
                      ? activeColor.text
                      : colors.textSecondary,
                  border:
                    currentPage === page
                      ? `1px solid ${activeColor.border}`
                      : "none",
                }}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1 rounded transition-colors disabled:opacity-50"
              style={{ color: colors.textSecondary }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="p-4 md:p-1">
        <div className="max-w-[2000px] mx-auto">
          {/* Single white background container with dynamic height */}
          <div
            className="rounded-xl p-4 transition-all duration-300"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 4px 12px ${colors.shadowStrong}`,
              height: containerHeight ? `${containerHeight + 120}px` : "auto",
            }}
          >
            {/* Tab Navigation */}
            <div className="flex flex-wrap gap-2 mb-6">
              {statusTabs.map((tab) => {
                const tabTasks = tasks.filter(
                  (task) => task.status === tab.status.toLowerCase(),
                );
                const isActive = activeTab === tab.status;
                const tabColor =
                  statusColors[tab.status as keyof typeof statusColors];

                return (
                  <button
                    key={tab.status}
                    onClick={() => {
                      setActiveTab(tab.status);
                      setCurrentPage(1);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all"
                    style={{
                      backgroundColor: isActive ? tabColor.bg : "transparent",
                      border: `1px solid ${isActive ? tabColor.border : colors.border}`,
                      color: isActive ? tabColor.text : colors.textSecondary,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <div style={{ color: tabColor.icon }}>{tab.icon}</div>
                      <span>{tab.title}</span>
                    </div>
                    <span
                      className="px-2 py-0.5 text-xs rounded-full font-medium"
                      style={{
                        backgroundColor:
                          tabTasks.length > 0
                            ? `${tabColor.icon}20`
                            : `${colors.lightBeige}40`,
                        color:
                          tabTasks.length > 0
                            ? tabColor.text
                            : colors.textTertiary,
                      }}
                    >
                      {tabTasks.length}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Tab Content - All tabs now use the same table view */}
            <div className="min-h-[200px]">
              {activeTabTasks.length === 0 ? (
                <div
                  className="h-48 flex flex-col items-center justify-center text-center p-4 rounded-lg"
                  style={{
                    backgroundColor: activeColor.lightBg,
                    border: `1px dashed ${activeColor.border}`,
                  }}
                >
                  <div
                    className="mb-3 opacity-60"
                    style={{ color: activeColor.icon }}
                  >
                    {activeTabConfig?.icon &&
                      React.cloneElement(activeTabConfig.icon, { size: 32 })}
                  </div>
                  <p
                    className="font-medium"
                    style={{ color: activeColor.text }}
                  >
                    No tasks in {activeTabConfig?.title.toLowerCase()}
                  </p>
                  <p
                    className="text-sm mt-1"
                    style={{ color: colors.textSecondary }}
                  >
                    Tasks will appear here when they reach this status
                  </p>
                </div>
              ) : (
                renderTaskTable()
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Negotiation Details Modal */}
      {showNegotiationModal && selectedTask && (
        <NegotiationDetailsModal
          task={selectedTask}
          onClose={() => {
            setShowNegotiationModal(false);
            setSelectedTask(null);
          }}
          onEdit={() => {
            setShowNegotiationModal(false);
            setShowEditModal(true);
          }}
          colors={colors}
          negotiation={{
            id: "",
            actionType: "",
            performedBy: "",
            metadata: undefined,
            createdAt: "",
          }}
        />
      )}

      {/* Denied Details Modal */}
      {showDeniedModal && selectedTask && (
        <DeniedDetailsModal
          task={selectedTask}
          onClose={() => {
            setShowDeniedModal(false);
            setSelectedTask(null);
          }}
          onEdit={() => {
            setShowDeniedModal(false);
            setShowEditModal(true);
          }}
          colors={colors}
        />
      )}

      {/* Edit Task Modal */}
      {showEditModal && selectedTask && (
        <TaskEditModal
          projectId={projectId}
          task={selectedTask}
          projectMembers={projectMembers}
          csfs={csfs}
          onClose={() => {
            setShowEditModal(false);
            setSelectedTask(null);
          }}
          onUpdate={handleUpdateTask}
          isUpdating={isUpdating}
          colors={colors}
        />
      )}
    </>
  );
};

export default StatusTabViews;
