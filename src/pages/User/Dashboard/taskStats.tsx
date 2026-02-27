// @/pages/User/Dashboard/TaskStats.tsx
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Star,
  RefreshCw,
  Bell,
  Users as UsersIcon,
  Eye,
  CheckCircle,
  Clock,
  TrendingUp,
  BarChart3,
  XCircle,
  Edit2,
  Play,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import KanbanView from "@/pages/User/Dashboard/kanbanView";
import { TaskStatsProps, Task } from "@/pages/User/Dashboard/types";

// Your elegant cream/beige color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
  gradientSuccess: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientWarning: "linear-gradient(135deg, rgb(204, 160, 85), rgb(206, 158, 106))",
  gradientDanger: "linear-gradient(135deg, rgb(200, 130, 120), rgb(181, 153, 127))",
};

// StatusTabViews Component - Matching the exact structure from the first component
const StatusTabViews: React.FC<{
  tasks: Task[];
  onTaskClick: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
}> = ({ tasks = [], onTaskClick, getPriorityColor }) => {
  const [activeTab, setActiveTab] = useState<string>("NEGOTIATION");
  const [currentPage, setCurrentPage] = useState(1);
  const [containerHeight, setContainerHeight] = useState<number | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 10;

  const statusColors = {
    NEGOTIATION: {
      bg: `rgba(204, 160, 85, 0.08)`,
      border: `rgba(204, 160, 85, 0.15)`,
      icon: "rgb(204, 160, 85)",
      text: "rgb(204, 160, 85)",
      buttonHover: "rgba(204, 160, 85, 0.12)",
      lightBg: `rgba(204, 160, 85, 0.04)`,
    },
    BLOCKED: {
      bg: `rgba(200, 130, 120, 0.08)`,
      border: `rgba(200, 130, 120, 0.15)`,
      icon: "rgb(200, 130, 120)",
      text: "rgb(200, 130, 120)",
      buttonHover: "rgba(200, 130, 120, 0.12)",
      lightBg: `rgba(200, 130, 120, 0.04)`,
    },
    MISSED: {
      bg: `rgba(124, 94, 66, 0.08)`,
      border: `rgba(124, 94, 66, 0.15)`,
      icon: "rgb(124, 94, 66)",
      text: "rgb(124, 94, 66)",
      buttonHover: "rgba(124, 94, 66, 0.12)",
      lightBg: `rgba(124, 94, 66, 0.04)`,
    },
  };

  const statusTabs = [
    {
      status: "NEGOTIATION",
      title: "Negotiation",
      icon: <RefreshCw size={16} />,
      description: "Tasks under discussion",
    },
    {
      status: "BLOCKED",
      title: "Denied Tasks",
      icon: <XCircle size={16} />,
      description: "Tasks that have been blocked/denied",
    },
    {
      status: "MISSED",
      title: "Missed Deadlines",
      icon: <Clock size={16} />,
      description: "Tasks past deadline",
    },
  ];

  const activeTabConfig = statusTabs.find((tab) => tab.status === activeTab);
  const activeTabTasks = tasks.filter(
    (task) => task.status === activeTab.toLowerCase()
  );
  const activeColor = statusColors[activeTab as keyof typeof statusColors];

  // Pagination logic
  const totalPages = Math.ceil(activeTabTasks.length / itemsPerPage);
  const paginatedTasks = activeTabTasks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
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

  const handleTaskRowClick = (task: Task): void => {
    onTaskClick(task.id);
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
              onClick={() => handleTaskRowClick(task)}
              style={{ borderBottom: `1px solid ${colors.divider}` }}
            >
              <td className="py-3 px-4" style={{ color: colors.textPrimary }}>
                {task.title}
              </td>
              <td className="py-3 px-4">
                <span
                  className={`px-2 py-1 text-xs rounded ${getPriorityColor(task.priority)}`}
                >
                  {task.priority?.toUpperCase() || "MEDIUM"}
                </span>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs"
                    style={{
                      backgroundColor: `${colors.primary}15`,
                      color: colors.primary,
                    }}
                  >
                    {task.assignee
                      ? task.assignee
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)
                      : "U"}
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
                    onClick={(e) => {
                      e.stopPropagation();
                      onTaskClick(task.id);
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
                    <Edit2 size={12} />
                    Edit
                  </button>
                ) : activeTab === "MISSED" ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTaskClick(task.id);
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
                    <Play size={12} />
                    Restart
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTaskClick(task.id);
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl p-4 transition-all duration-300"
      style={{
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 4px 12px ${colors.shadowStrong}`,
        height: containerHeight ? `${containerHeight + 140}px` : "auto",
      }}
    >
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
        {statusTabs.map((tab) => {
          const tabTasks = tasks.filter(
            (task) => task.status === tab.status.toLowerCase()
          );
          const isActive = activeTab === tab.status;
          const tabColor = statusColors[tab.status as keyof typeof statusColors];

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
                      : `${colors.secondary}40`,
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

      {/* Active Tab Content */}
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
    </motion.div>
  );
};

// Main TaskStats Component - NO COUNTERS
const TaskStats: React.FC<TaskStatsProps> = ({ tasks = [] }) => {
  const getStatusIcon = (status: Task["status"]) => {
    switch (status) {
      case "assigned":
        return <UsersIcon className="w-3.5 h-3.5" style={{ color: colors.primary }} />;
      case "accepted":
        return <CheckCircle className="w-3.5 h-3.5" style={{ color: colors.success }} />;
      case "in-progress":
        return <RefreshCw className="w-3.5 h-3.5" style={{ color: colors.warning }} />;
      case "under-review":
        return <Eye className="w-3.5 h-3.5" style={{ color: colors.accentWarm }} />;
      case "completed":
        return <Star className="w-3.5 h-3.5" style={{ color: colors.success }} />;
      default:
        return <UsersIcon className="w-3.5 h-3.5" style={{ color: colors.textTertiary }} />;
    }
  };

  const getPriorityColor = (priority: Task["priority"]) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const handleTaskClick = async (taskId: string) => {
    console.log("Task clicked:", taskId);
  };

  return (
    <div className="space-y-5">
      {/* Kanban Board - Clean, No Counters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl overflow-hidden"
        style={{ 
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: `0 4px 12px ${colors.shadow}`
        }}
      >
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: colors.divider }}>
          <div className="flex items-center gap-2">
            <div 
              className="p-1.5 rounded-lg"
              style={{ 
                background: colors.gradientPrimary,
                color: 'white'
              }}
            >
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold" style={{ color: colors.textPrimary }}>
                Task Board
              </h3>
              <p className="text-xs" style={{ color: colors.textTertiary }}>
                Track and manage your tasks
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div 
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs"
              style={{ 
                backgroundColor: `${colors.primary}08`,
                color: colors.primary
              }}
            >
              <TrendingUp className="w-3 h-3" />
              <span>Updated now</span>
            </div>
            <Bell className="w-4 h-4" style={{ color: colors.textTertiary }} />
          </div>
        </div>

        <div className="p-4">
          <KanbanView
            tasks={tasks}
            handleTaskClick={handleTaskClick}
            getPriorityColor={getPriorityColor}
            getStatusIcon={getStatusIcon}
          />
        </div>
      </motion.div>

      {/* Status Tab Views - With 3 tabs exactly like the first component */}
      <StatusTabViews
        tasks={tasks}
        onTaskClick={handleTaskClick}
        getPriorityColor={getPriorityColor}
      />
    </div>
  );
};

export default TaskStats;