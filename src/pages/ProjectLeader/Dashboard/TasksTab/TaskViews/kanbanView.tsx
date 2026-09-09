import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Clock,
  Target,
  PlayCircle,
  Eye,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  RefreshCw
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

const TaskCard: React.FC<{
  task: Task;
  colors: any;
  statusConfig: any;
  getPriorityConfig: any;
  isOverdue: any;
  handleTaskClick: any;
}> = ({ task, colors, statusConfig, getPriorityConfig, isOverdue, handleTaskClick }) => {
  const config = statusConfig[task.status as keyof typeof statusConfig];
  const priorityConfig = getPriorityConfig(task.priority);
  const overdue = isOverdue(task);
  const cardColor = config.color;
  const cardBgColor = config.bgColor;
  const cardHoverBgColor = config.hoverBg;

  const textColor = config.textColor;
  const subtextColor = config.subtextColor;
  const dividerColor = "rgba(255, 255, 255, 0.35)";
  const badgeBg = "rgba(255, 255, 255, 0.65)";
  const badgeText = "#2C1810";

  const finalPriorityStyle = {
    bg: priorityConfig.bgColor,
    text: priorityConfig.textColor,
    border: `${priorityConfig.borderColor}30`
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{
        y: -2,
        boxShadow: `0 8px 20px ${colors.shadowStrong || 'rgba(0, 0, 0, 0.12)'}`,
        borderColor: `${cardColor}E0`,
        backgroundColor: cardHoverBgColor,
      }}
      onClick={() => handleTaskClick(task.id)}
      className="rounded-lg cursor-pointer transition-all duration-200 group flex-shrink-0"
      style={{
        backgroundColor: cardBgColor,
        border: `1px solid ${cardColor}30`,
        borderLeft: `4px solid ${cardColor}`,
        boxShadow: `0 2px 6px ${colors.shadow || 'rgba(0, 0, 0, 0.04)'}`,
        height: '110px',
        overflow: 'hidden',
      }}
    >
      <div className="p-3 flex flex-col h-full">
        {/* Row 1: Priority + Overdue */}
        <div className="flex items-center gap-1.5 mb-2">
          <div
            className="flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold"
            style={{
              backgroundColor: finalPriorityStyle.bg,
              color: finalPriorityStyle.text,
              border: `1px solid ${finalPriorityStyle.border}`
            }}
          >
            {priorityConfig.icon}
            <span className="uppercase">{task.priority}</span>
          </div>

          {overdue && (
            <motion.div
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider shadow-sm"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                color: colors.danger || '#EF4444',
                border: `1px solid ${colors.danger || '#EF4444'}40`
              }}
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-600"></span>
              </span>
              <AlertCircle size={10} className="text-red-500" />
              <span>Overdue</span>
            </motion.div>
          )}
        </div>

        {/* Row 2: Title */}
        <h3
          className="font-semibold text-sm line-clamp-1 leading-tight"
          style={{ color: textColor }}
        >
          {task.title}
        </h3>

        {/* Row 3: Assignee + Deadline */}
        <div className="flex items-center justify-between mt-auto pt-2" style={{ borderTop: `1px solid ${dividerColor}` }}>
          <div className="flex items-center gap-1.5">
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                backgroundColor: badgeBg,
                color: badgeText,
                fontSize: '9px'
              }}
            >
              {task.assignee ? (
                <span className="font-semibold">
                  {task.assignee.split(" ").map((n: string) => n[0]).join("")}
                </span>
              ) : (
                <User size={9} style={{ color: badgeText }} />
              )}
            </div>
            <span
              className="text-xs truncate max-w-[80px] font-medium"
              style={{ color: textColor }}
            >
              {task.assignee?.split(" ")[0] || "Unassigned"}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Clock size={10} style={{ color: subtextColor }} />
            <span
              className="text-xs font-medium whitespace-nowrap"
              style={{
                color: overdue ? (colors.danger || '#C88278') : subtextColor
              }}
            >
              {task.deadline
                ? new Date(task.deadline).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
                : "-"}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const EmptyColumn: React.FC<{
  status: string;
  statusConfig: any;
  colors: any;
}> = ({ status, statusConfig, colors }) => {
  const config = statusConfig[status as keyof typeof statusConfig];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-32 rounded-lg flex flex-col items-center justify-center p-4 flex-shrink-0"
      style={{
        backgroundColor: `${colors.surface}CC`,
        backdropFilter: 'blur(4px)',
        border: `1.5px dashed ${config?.color || colors.border}`,
        boxShadow: `0 2px 6px ${colors.shadow || 'rgba(0, 0, 0, 0.04)'}`,
      }}
    >
      <div
        className="mb-1.5 opacity-40"
        style={{ color: config?.color || colors.textTertiary }}
      >
        {config?.icon}
      </div>
      <p
        className="text-xs font-medium text-center"
        style={{ color: colors.textSecondary }}
      >
        No tasks
      </p>
      <p
        className="text-[10px] text-center mt-0.5"
        style={{ color: colors.textTertiary }}
      >
        {config?.subtitle}
      </p>
    </motion.div>
  );
};

const KanbanView: React.FC<KanbanViewProps> = ({
  tasks = [],
  handleTaskClick,
  colors,
}) => {
  const [expandedColumns, setExpandedColumns] = useState<Record<string, boolean>>({
    "assigned": true,
    "accepted": true,
    "in-progress": true,
    "under-review": true,
    "negotiation": true
  });

  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [hasScrollableColumns, setHasScrollableColumns] = useState<Record<string, boolean>>({});

  const soothingBackground = `linear-gradient(135deg, ${colors.background || '#F5F0E9'} 0%, ${colors.tertiary || '#C6AF99'}40 50%, ${colors.background || '#F5F0E9'} 100%)`;

  // Dynamic status colors based on color config
  const statusColors = {
    assigned: colors.statusAssigned || "#E3C565",
    accepted: colors.accepted || "#FA9D5A",
    "in-progress": colors.warning || "#BDB76B",
    "under-review": colors.statusUnderReview || "#D99B82",
    negotiation: colors.statusInProgress || "#8FA4B3"
  };

  const statusConfig = {
    "assigned": { 
      title: "Assigned", 
      subtitle: "Ready to start",
      color: statusColors.assigned,
      bgColor: `${statusColors.assigned}55`,
      hoverBg: `${statusColors.assigned}72`,
      headerBg: `${statusColors.assigned}78`,
      textColor: "#2C1810",
      subtextColor: "#5E4B42",
      iconColor: "#2C1810",
      icon: <Target size={16} />,
      urgency: "normal" as const
    },
    "accepted": { 
      title: "Accepted", 
      subtitle: "Acknowledged",
      color: statusColors.accepted,
      bgColor: `${statusColors.accepted}55`,
      hoverBg: `${statusColors.accepted}72`,
      headerBg: `${statusColors.accepted}78`,
      textColor: "#2C1810",
      subtextColor: "#5E4B42",
      iconColor: "#2C1810",
      icon: <CheckCircle size={16} />,
      urgency: "normal" as const
    },
    "in-progress": { 
      title: "In Progress", 
      subtitle: "Active development",
      color: statusColors["in-progress"],
      bgColor: `${statusColors["in-progress"]}55`,
      hoverBg: `${statusColors["in-progress"]}72`,
      headerBg: `${statusColors["in-progress"]}78`,
      textColor: "#2C1810",
      subtextColor: "#5E4B42",
      iconColor: "#2C1810",
      icon: <PlayCircle size={16} />,
      urgency: "medium" as const
    },
    "under-review": { 
      title: "Review", 
      subtitle: "Quality assessment",
      color: statusColors["under-review"],
      bgColor: `${statusColors["under-review"]}55`,
      hoverBg: `${statusColors["under-review"]}72`,
      headerBg: `${statusColors["under-review"]}78`,
      textColor: "#2C1810",
      subtextColor: "#5E4B42",
      iconColor: "#2C1810",
      icon: <Eye size={16} />,
      urgency: "high" as const
    },
    "negotiation": { 
      title: "Negotiation", 
      subtitle: "Scope/Deadline negotiation",
      color: statusColors.negotiation,
      bgColor: `${statusColors.negotiation}55`,
      hoverBg: `${statusColors.negotiation}72`,
      headerBg: `${statusColors.negotiation}78`,
      textColor: "#2C1810",
      subtextColor: "#5E4B42",
      iconColor: "#2C1810",
      icon: <RefreshCw size={16} />,
      urgency: "medium" as const
    },
  };

  useEffect(() => {
    const checkColumnHeights = () => {
      const newHasScrollableColumns: Record<string, boolean> = {};

      Object.keys(statusConfig).forEach((status) => {
        const columnElement = columnRefs.current[status];
        if (columnElement) {
          const columnTasks = filteredTasks.filter(t => t.status === status);
          newHasScrollableColumns[status] = columnTasks.length > 4;
        }
      });

      setHasScrollableColumns(newHasScrollableColumns);
    };

    checkColumnHeights();
    const timeout = setTimeout(checkColumnHeights, 100);
    return () => clearTimeout(timeout);
  }, [tasks, expandedColumns]);

  const getPriorityConfig = (priority: Task["priority"]) => {
    const priorityColors = {
      high: colors.priorityHigh || "#C88278",
      medium: colors.priorityMedium || "#CCA055",
      low: colors.priorityLow || "#879D73"
    };

    switch (priority) {
      case "high":
        return {
          icon: <AlertTriangle size={10} />,
          bgColor: "rgba(255, 255, 255, 0.92)",
          textColor: priorityColors.high,
          borderColor: priorityColors.high
        };
      case "medium":
        return {
          icon: <AlertCircle size={10} />,
          bgColor: "rgba(255, 255, 255, 0.92)",
          textColor: priorityColors.medium,
          borderColor: priorityColors.medium
        };
      case "low":
        return {
          icon: <CheckCircle size={10} />,
          bgColor: "rgba(255, 255, 255, 0.92)",
          textColor: priorityColors.low,
          borderColor: priorityColors.low
        };
      default:
        return {
          icon: <AlertCircle size={10} />,
          bgColor: "rgba(255, 255, 255, 0.92)",
          textColor: colors.textTertiary || "#5A5046",
          borderColor: colors.textTertiary || "#5A5046"
        };
    }
  };

  const isOverdue = (task: Task) => {
    if (!task.deadline || task.status === "completed") return false;
    const deadline = new Date(task.deadline);
    const today = new Date();
    return deadline < today;
  };

  const filteredTasks = tasks.filter(task =>
    ["assigned", "accepted", "in-progress", "under-review", "negotiation"].includes(task.status)
  );



  const KanbanColumn = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    const columnTasks = filteredTasks.filter(t => t.status === status);
    const isExpanded = expandedColumns[status];
    const isScrollable = hasScrollableColumns[status];

    const setColumnRef = (el: HTMLDivElement | null) => {
      columnRefs.current[status] = el;
    };

    return (
      <div className="flex flex-col h-full min-w-[280px] sm:min-w-[300px] md:min-w-0 snap-start flex-1" ref={setColumnRef}>
        <motion.div
          whileHover={{ scale: 1.01, y: -1 }}
          onClick={() => setExpandedColumns(prev => ({ ...prev, [status]: !prev[status] }))}
          className="rounded-lg p-3 mb-3 cursor-pointer transition-all flex-shrink-0"
          style={{
            backgroundColor: config?.headerBg || config?.bgColor,
            border: `1px solid ${config?.color}40`,
            boxShadow: `0 2px 6px ${colors.shadow || 'rgba(0, 0, 0, 0.04)'}`,
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="p-1.5 rounded"
                style={{
                  backgroundColor: config?.textColor === '#FFFFFF' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.06)',
                  color: config?.textColor
                }}
              >
                {config?.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3
                    className="font-bold text-sm"
                    style={{ color: config?.textColor }}
                  >
                    {config?.title || status}
                  </h3>
                  <div
                    className="px-2 py-0.5 rounded text-xs font-semibold"
                    style={{
                      backgroundColor: config?.textColor === '#FFFFFF' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.06)',
                      color: config?.textColor
                    }}
                  >
                    {columnTasks.length}
                  </div>
                </div>
                <p
                  className="text-xs mt-0.5 font-medium"
                  style={{ color: config?.subtextColor }}
                >
                  {config?.subtitle}
                </p>
              </div>
            </div>
            <div
              className="p-1 rounded-full transition-colors"
              style={{
                color: config?.textColor,
                backgroundColor: isExpanded ? (config?.textColor === '#FFFFFF' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.06)') : 'transparent'
              }}
            >
              {isExpanded ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <div
                className={`space-y-2.5 ${isScrollable ? 'overflow-y-auto pr-1' : ''}`}
                style={{
                  maxHeight: isScrollable ? 'calc(4 * 210px)' : 'none',
                  scrollbarWidth: 'thin',
                  scrollbarColor: `${colors.warmBrown}80 ${colors.cream}`
                }}
              >
                {columnTasks.length > 0 ? (
                  columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      colors={colors}
                      statusConfig={statusConfig}
                      getPriorityConfig={getPriorityConfig}
                      isOverdue={isOverdue}
                      handleTaskClick={handleTaskClick}
                    />
                  ))
                ) : (
                  <EmptyColumn
                    status={status}
                    statusConfig={statusConfig}
                    colors={colors}
                  />
                )}
              </div>

              {isScrollable && columnTasks.length > 4 && (
                <div className="relative mt-2 text-center">
                  <div
                    className="absolute left-0 right-0 h-8 pointer-events-none"
                    style={{
                      background: `linear-gradient(to top, ${colors.surface}CC, transparent)`,
                      bottom: '100%'
                    }}
                  />
                  <p
                    className="text-[10px] font-medium"
                    style={{ color: config?.color || colors.textTertiary }}
                  >
                    ↓ Scroll for more ({columnTasks.length - 4} more)
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div
      className="w-full flex flex-col"
      style={{
        background: soothingBackground,
        position: 'relative',
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${colors.warmBrown}8 1px, transparent 1px)`,
          backgroundSize: '30px 30px',
          opacity: 0.3,
        }}
      />

      <div className="w-full relative z-10 flex flex-col flex-1">
        <div className="flex md:grid md:grid-cols-5 gap-3 sm:gap-4 flex-1 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin">
          {Object.keys(statusConfig).map((status) => (
            <KanbanColumn key={status} status={status} />
          ))}
        </div>
      </div>

      <style>{`
        ::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        
        ::-webkit-scrollbar-track {
          background: ${colors.cream || '#E6D6CB'};
          border-radius: 2px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: ${colors.warmBrown || '#7D6E89'}80;
          border-radius: 2px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: ${colors.warmBrown || '#7D6E89'};
        }
        
        .overflow-y-auto::-webkit-scrollbar {
          width: 3px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-track {
          background: ${colors.cream || '#E6D6CB'}40;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: ${colors.warmBrown || '#7D6E89'}60;
        }
      `}</style>
    </div>
  );
};

export default KanbanView;