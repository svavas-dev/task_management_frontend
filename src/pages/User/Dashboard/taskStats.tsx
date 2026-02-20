// @/pages/User/Dashboard/TaskStats.tsx
import React from "react";
import { motion } from "framer-motion";
import {
  Star,
  RefreshCw,
  AlertTriangle,
  Bell,
  Users as UsersIcon,
  Eye,
  CheckCircle,
  Clock,
  Calendar,
  TrendingUp,
  BarChart3,
  AlertCircle,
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

// StatusTabViews Component - Refined & Compact
const StatusTabViews: React.FC<{
  tasks: Task[];
  handleTaskClick: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
}> = ({ tasks = [], handleTaskClick, getPriorityColor }) => {
  const [activeTab, setActiveTab] = React.useState<string>("BLOCKED");

  const statusTabs = [
    {
      status: "BLOCKED",
      title: "Blocked",
      color: colors.danger,
      bgColor: `${colors.danger}08`,
      icon: <AlertCircle className="w-3.5 h-3.5" />,
      description: "Requires immediate attention",
    },
    {
      status: "NEGOTIATION",
      title: "Negotiation",
      color: colors.warning,
      bgColor: `${colors.warning}08`,
      icon: <RefreshCw className="w-3.5 h-3.5" />,
      description: "Under discussion",
    },
    {
      status: "MISSED",
      title: "Missed",
      color: colors.textTertiary,
      bgColor: `${colors.textTertiary}08`,
      icon: <Clock className="w-3.5 h-3.5" />,
      description: "Past deadline",
    },
    {
      status: "FAILED",
      title: "Failed",
      color: colors.danger,
      bgColor: `${colors.danger}08`,
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
      description: "Marked as failed",
    },
  ];

  const activeTabConfig = statusTabs.find((tab) => tab.status === activeTab);
  const activeTabTasks = tasks.filter(
    (task) => task.status === activeTab.toLowerCase(),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl"
      style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 4px 12px ${colors.shadow}`
      }}
    >
      {/* Tabs - Compact */}
      <div className="p-4 pb-0 border-b" style={{ borderColor: colors.divider }}>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {statusTabs.map((tab) => {
            const isActive = activeTab === tab.status;

            return (
              <motion.button
                key={tab.status}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(tab.status)}
                className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap"
                style={{ 
                  backgroundColor: isActive ? tab.bgColor : 'transparent',
                  color: isActive ? tab.color : colors.textSecondary,
                  border: isActive ? `1px solid ${tab.color}20` : 'none'
                }}
              >
                <div className="flex items-center gap-1.5">
                  {tab.icon}
                  <span className="text-xs font-medium">{tab.title}</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Status Header */}
        <div 
          className="flex items-center justify-between mb-4 pb-3"
          style={{ borderBottom: `1px solid ${colors.divider}` }}
        >
          <div className="flex items-center gap-2">
            <div 
              className="p-1.5 rounded-md"
              style={{ 
                backgroundColor: `${activeTabConfig?.color}12`,
                color: activeTabConfig?.color
              }}
            >
              {activeTabConfig?.icon}
            </div>
            <div>
              <h4 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                {activeTabConfig?.title}
              </h4>
              <p className="text-xs" style={{ color: colors.textTertiary }}>
                {activeTabConfig?.description}
              </p>
            </div>
          </div>
        </div>

        {/* Tasks Grid */}
        {activeTabTasks.length === 0 ? (
          <div className="h-40 flex flex-col items-center justify-center text-center">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
              style={{ backgroundColor: `${colors.primary}08` }}
            >
              {activeTabConfig?.icon && 
                React.cloneElement(activeTabConfig.icon, { 
                  className: "w-6 h-6",
                  style: { color: colors.textTertiary }
                })}
            </div>
            <p className="text-sm font-medium" style={{ color: colors.textSecondary }}>
              No {activeTabConfig?.title.toLowerCase()} tasks
            </p>
            <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
              Tasks will appear here when they reach this status
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeTabTasks.map((task) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                onClick={handleTaskClick}
                getPriorityColor={getPriorityColor}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Compact Task Card Component
const TaskCard: React.FC<{
  task: Task;
  onClick: (id: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
}> = ({ task, onClick }) => {
  const priorityColors = {
    high: { bg: `${colors.danger}12`, text: colors.danger, border: colors.danger },
    medium: { bg: `${colors.warning}12`, text: colors.warning, border: colors.warning },
    low: { bg: `${colors.success}12`, text: colors.success, border: colors.success },
  };

  const priority = task.priority?.toLowerCase() as keyof typeof priorityColors || 'medium';
  const priorityColor = priorityColors[priority];

  return (
    <motion.button
      whileHover={{ y: -2, boxShadow: `0 8px 16px ${colors.shadowStrong}` }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(task.id)}
      className="w-full rounded-lg p-3 text-left transition-all group"
      style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="text-sm font-semibold line-clamp-1 flex-1" style={{ color: colors.textPrimary }}>
          {task.title}
        </h4>
        <div 
          className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ml-2"
          style={{ 
            backgroundColor: priorityColor.bg,
            color: priorityColor.text,
            border: `1px solid ${priorityColor.border}30`
          }}
        >
          {task.priority}
        </div>
      </div>

      {task.description && (
        <p className="text-xs mb-3 line-clamp-2" style={{ color: colors.textSecondary }}>
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div 
            className="w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-bold"
            style={{ 
              background: colors.gradientPrimary,
              color: 'white'
            }}
          >
            {(task.assignee || "U").split(" ").map(n => n[0]).join("").slice(0, 2)}
          </div>
          <span className="text-xs" style={{ color: colors.textSecondary }}>
            {task.assignee?.split(" ")[0] || "Unassigned"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Calendar className="w-3 h-3" style={{ color: colors.textTertiary }} />
          <span className="text-[10px]" style={{ color: colors.textSecondary }}>
            {task.deadline
              ? new Date(task.deadline).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "No date"}
          </span>
        </div>
      </div>

      {task.csfId && (
        <div className="mt-2 pt-2" style={{ borderTop: `1px solid ${colors.divider}` }}>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3" style={{ color: colors.warning }} />
            <span className="text-[10px] font-medium" style={{ color: colors.textSecondary }}>
              CSF Linked
            </span>
          </div>
        </div>
      )}
    </motion.button>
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
        return `${colors.danger}15 text-[${colors.danger}]`;
      case "medium":
        return `${colors.warning}15 text-[${colors.warning}]`;
      case "low":
        return `${colors.success}15 text-[${colors.success}]`;
      default:
        return `${colors.textTertiary}15 text-[${colors.textTertiary}]`;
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
            getPriorityColor={(priority) => {
              const color = getPriorityColor(priority);
              return color;
            }}
            getStatusIcon={getStatusIcon}
          />
        </div>
      </motion.div>

      {/* Status Tab Views - Clean, No Counters */}
      <StatusTabViews
        tasks={tasks}
        handleTaskClick={handleTaskClick}
        getPriorityColor={getPriorityColor}
      />
    </div>
  );
};

export default TaskStats;