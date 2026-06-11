import React from "react";
import { motion } from "framer-motion";
import { 
  Tag, 
  User, 
  Clock, 
  Target, 
  PlayCircle, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  Calendar, 
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { Task } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";

interface KanbanViewProps {
  tasks: Task[];
  handleTaskClick: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
  getStatusIcon: (status: Task["status"]) => React.ReactNode;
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
    background?: string;
    cream?: string;
    shadow?: string;
    shadowStrong?: string;
    statusAssigned?: string;
    statusInProgress?: string;
    statusUnderReview?: string;
    statusCompleted?: string;
    priorityHigh?: string;
    priorityMedium?: string;
    priorityLow?: string;
    danger?: string;
    success?: string;
    warning?: string;
    [key: string]: string | undefined;
  };
}

const generateAvatarColor = (name: string) => {
  const colorsList = [
    "#00CC99", // Neon Mint Green
    "#9933FF", // Bright Orchid Purple
    "#2ECC71", // Vibrant Emerald Green
    "#8E44AD", // Plum/Royal Purple
    "#10B981", // Jade/Mint Green
    "#A78BFA", // Soft Lavender/Orchid
    "#059669", // Matte Forest Green
    "#7C3AED", // Matte Royal Violet
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colorsList[Math.abs(hash) % colorsList.length];
};

const KanbanView: React.FC<KanbanViewProps> = ({
  tasks = [],
  handleTaskClick,
  colors,
}) => {
  // Earty/neutral-themed status colors to fit nicely in the overall theme
  const statusColors = {
    assigned: "#707378",        // Slate Gray - Assigned
    accepted: "#CC4400",        // Burnt Orange - Accepted
    "in-progress": "#9933FF",   // Purple - In Progress
    "under-review": "#6366F1",  // Indigo - Review
    negotiation: "#F59E0B"      // Gold/Amber - Negotiation
  };

  const statusConfig = {
    "assigned": { 
      title: "Assigned", 
      subtitle: "Ready to start",
      color: statusColors.assigned,
      bgColor: `${statusColors.assigned}10`,
      icon: <Target size={15} />,
    },
    "accepted": { 
      title: "Accepted", 
      subtitle: "Acknowledged",
      color: statusColors.accepted,
      bgColor: `${statusColors.accepted}10`,
      icon: <CheckCircle size={15} />,
    },
    "in-progress": { 
      title: "In Progress", 
      subtitle: "Active development",
      color: statusColors["in-progress"],
      bgColor: `${statusColors["in-progress"]}10`,
      icon: <PlayCircle size={15} />,
    },
    "under-review": { 
      title: "Review", 
      subtitle: "Quality assessment",
      color: statusColors["under-review"],
      bgColor: `${statusColors["under-review"]}10`,
      icon: <Eye size={15} />,
    },
    "negotiation": { 
      title: "Negotiation", 
      subtitle: "Scope adjustment",
      color: statusColors.negotiation,
      bgColor: `${statusColors.negotiation}10`,
      icon: <RefreshCw size={15} />,
    },
  };

  const getPriorityConfig = (priority: Task["priority"]) => {
    const priorityColors = {
      high: colors.priorityHigh || "#EF4444",
      medium: colors.priorityMedium || "#F59E0B",
      low: colors.priorityLow || "#10B981"
    };

    switch (priority) {
      case "high":
        return {
          icon: <AlertTriangle size={10} />,
          bgColor: `${priorityColors.high}10`,
          textColor: priorityColors.high,
        };
      case "medium":
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${priorityColors.medium}10`,
          textColor: priorityColors.medium,
        };
      case "low":
        return {
          icon: <CheckCircle size={10} />,
          bgColor: `${priorityColors.low}10`,
          textColor: priorityColors.low,
        };
      default:
        return {
          icon: <AlertCircle size={10} />,
          bgColor: "rgba(120, 120, 120, 0.1)",
          textColor: "#6B7280",
        };
    }
  };

  const isOverdue = (task: Task) => {
    if (!task.deadline || task.status === "completed") return false;
    const deadline = new Date(task.deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return deadline < today;
  };

  const getDurationInDays = (task: Task) => {
    if (task.startDate && task.deadline) {
      const start = new Date(task.startDate);
      const end = new Date(task.deadline);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return task.duration || 0;
  };

  const filteredTasks = tasks.filter(task => 
    ["assigned", "accepted", "in-progress", "under-review", "negotiation"].includes(task.status)
  );

  const TaskCard = ({ task }: { task: Task }) => {
    const config = statusConfig[task.status as keyof typeof statusConfig] || statusConfig.assigned;
    const priorityConfig = getPriorityConfig(task.priority);
    const overdue = isOverdue(task);
    const duration = getDurationInDays(task);
    
    const leftBorderColor = overdue ? (colors.danger || "#EF4444") : config.color;

    return (
      <motion.div
        whileHover={{ 
          y: -2,
          boxShadow: "0 6px 12px rgba(0, 0, 0, 0.08)",
          borderColor: "rgba(153, 51, 0, 0.15)"
        }}
        onClick={() => handleTaskClick(task.id)}
        className="bg-white rounded-xl p-3.5 cursor-pointer border border-stone-200/60 transition-all duration-200 flex flex-col gap-2.5 relative group overflow-hidden"
        style={{
          borderLeft: `4px solid ${leftBorderColor}`,
        }}
      >
        {/* Glow overlay on hover */}
        <div className="absolute inset-0 bg-stone-50/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Card Header: Priority & Urgency status */}
        <div className="flex justify-between items-center relative z-10">
          <div className="flex items-center gap-1.5">
            <div 
              className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase border"
              style={{ 
                backgroundColor: priorityConfig.bgColor,
                color: priorityConfig.textColor,
                borderColor: `${priorityConfig.textColor}20`
              }}
            >
              {priorityConfig.icon}
              <span>{task.priority}</span>
            </div>
            
            {overdue && (
              <div 
                className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-red-50 text-red-500 border border-red-100 animate-pulse"
              >
                <AlertTriangle size={9} />
                <span>Overdue</span>
              </div>
            )}
          </div>
          
          <div 
            className="p-1 rounded-md"
            style={{ 
              backgroundColor: `${config.color}12`,
              color: config.color
            }}
          >
            {config.icon}
          </div>
        </div>

        {/* Card Title & Description */}
        <div className="relative z-10">
          <h4 
            className="font-bold text-sm text-stone-800 line-clamp-2 leading-snug group-hover:text-[#993300] transition-colors"
          >
            {task.title}
          </h4>
          {task.description && (
            <p className="text-xs text-stone-400 mt-1 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="h-[1px] bg-stone-100 w-full" />

        {/* Card Footer: Assignee & Date info */}
        <div className="flex items-center justify-between text-xs relative z-10">
          {/* Assignee */}
          <div className="flex items-center gap-1.5 min-w-0">
            <div 
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white uppercase shadow-sm flex-shrink-0"
              style={{ 
                backgroundColor: generateAvatarColor(task.assignee || "Unassigned"),
              }}
            >
              {task.assignee ? (
                task.assignee.split(" ").map(n => n[0]).join("").substring(0, 2)
              ) : (
                <User size={10} />
              )}
            </div>
            <span className="text-stone-600 font-semibold truncate max-w-[85px]">
              {task.assignee || "Unassigned"}
            </span>
          </div>

          {/* Date & Duration */}
          <div className="flex items-center gap-2 flex-shrink-0 text-stone-400">
            {task.deadline && (
              <div className={`flex items-center gap-1 font-medium ${overdue ? 'text-red-500 font-bold' : ''}`}>
                <Clock size={11} />
                <span>
                  {new Date(task.deadline).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            )}
            
            <div className="flex items-center gap-0.5 font-medium">
              <Calendar size={11} />
              <span>{duration}d</span>
            </div>
          </div>
        </div>

        {/* CSF Indicator Badge */}
        {task.csfId && (
          <div 
            className="absolute right-2 top-[38px] flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-[#993300]/5 text-[#993300] text-[9px] font-bold uppercase tracking-wider border border-[#993300]/10"
          >
            <Tag size={8} />
            <span>CSF</span>
          </div>
        )}
      </motion.div>
    );
  };

  const EmptyColumn = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.assigned;
    
    return (
      <div
        className="h-28 rounded-xl flex flex-col items-center justify-center p-4"
        style={{ 
          backgroundColor: "#FFFFFF80",
          border: `1.5px dashed rgba(153, 51, 0, 0.15)`,
        }}
      >
        <div 
          className="mb-1.5 opacity-30 animate-pulse"
          style={{ color: config.color }}
        >
          {config.icon}
        </div>
        <p className="text-xs font-semibold text-stone-400 text-center">
          No tasks
        </p>
        <p className="text-[10px] text-stone-300 text-center mt-0.5">
          {config.subtitle}
        </p>
      </div>
    );
  };

  const KanbanColumn = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.assigned;
    const columnTasks = filteredTasks.filter(t => t.status === status);
    
    return (
      <div 
        className="flex flex-col h-full rounded-2xl p-3 min-w-[220px]"
        style={{ 
          backgroundColor: "rgba(153, 51, 0, 0.02)",
          border: `1px solid rgba(153, 51, 0, 0.06)`,
        }}
      >
        {/* Column Header */}
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-stone-200/40 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div 
              className="p-1.5 rounded-lg flex items-center justify-center"
              style={{ 
                backgroundColor: config.bgColor,
                color: config.color
              }}
            >
              {config.icon}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-sm text-stone-800">
                  {config.title}
                </h3>
                <span 
                  className="px-2 py-0.5 rounded-full text-xs font-bold"
                  style={{ 
                    backgroundColor: config.bgColor,
                    color: config.color
                  }}
                >
                  {columnTasks.length}
                </span>
              </div>
              <p className="text-[10px] text-stone-400 mt-0.5">
                {config.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Column Scrollable Content Area */}
        <div 
          className="flex-1 overflow-y-auto space-y-3 pr-1.5 min-h-[300px] h-[500px]"
          style={{ 
            scrollbarWidth: 'thin',
            scrollbarColor: `${colors.warmBrown || '#b5997f'}40 transparent`
          }}
        >
          {columnTasks.length > 0 ? (
            columnTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))
          ) : (
            <EmptyColumn status={status} />
          )}
        </div>
      </div>
    );
  };

  return (
    <div 
      className="w-full flex flex-col rounded-2xl p-4 mb-6 border"
      style={{ 
        background: colors.surface,
        borderColor: colors.border,
        boxShadow: `0 2px 8px ${colors.shadow || 'rgba(0,0,0,0.04)'}`,
      }}
    >
      <div className="w-full flex flex-col flex-1 overflow-x-auto">
        <div className="flex md:grid md:grid-cols-3 lg:grid-cols-5 gap-4 min-w-[1000px] md:min-w-0 flex-1">
          {Object.keys(statusConfig).map((status) => (
            <KanbanColumn key={status} status={status} />
          ))}
        </div>
      </div>

      <style>{`
        /* custom scrollbar styles for columns */
        ::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(153, 51, 0, 0.15);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(153, 51, 0, 0.3);
        }
      `}</style>
    </div>
  );
};

export default KanbanView;