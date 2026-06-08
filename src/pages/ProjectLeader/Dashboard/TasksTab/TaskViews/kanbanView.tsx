import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Tag, 
  User, 
  Clock,
  Target,
  PlayCircle,
  Eye,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Calendar,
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

  // Subtle state-appropriate colors that don't overpower the earthy theme
  const statusColors = {
    assigned: "#D4A373",        // Muted taupe - waiting/neutral
    accepted: "#D4A373",        // Warm brown - acknowledged
    "in-progress": "#D4A373",   // Soft amber - active/energetic but earthy
    "under-review": "#B5835A",  // Terracotta - careful/attention
    negotiation: "#B5835A"      // Terracotta - matching review/attention
  };

  const statusConfig = {
    "assigned": { 
      title: "Assigned", 
      subtitle: "Ready to start",
      color: statusColors.assigned,
      bgColor: `${statusColors.assigned}12`,
      icon: <Target size={16} />,
      iconColor: statusColors.assigned,
      urgency: "normal" as const
    },
    "accepted": { 
      title: "Accepted", 
      subtitle: "Acknowledged",
      color: statusColors.accepted,
      bgColor: `${statusColors.accepted}12`,
      icon: <CheckCircle size={16} />,
      iconColor: statusColors.accepted,
      urgency: "normal" as const
    },
    "in-progress": { 
      title: "In Progress", 
      subtitle: "Active development",
      color: statusColors["in-progress"],
      bgColor: `${statusColors["in-progress"]}12`,
      icon: <PlayCircle size={16} />,
      iconColor: statusColors["in-progress"],
      urgency: "medium" as const
    },
    "under-review": { 
      title: "Review", 
      subtitle: "Quality assessment",
      color: statusColors["under-review"],
      bgColor: `${statusColors["under-review"]}12`,
      icon: <Eye size={16} />,
      iconColor: statusColors["under-review"],
      urgency: "high" as const
    },
    "negotiation": { 
      title: "Negotiation", 
      subtitle: "Scope/Deadline negotiation",
      color: statusColors.negotiation,
      bgColor: `${statusColors.negotiation}12`,
      icon: <RefreshCw size={16} />,
      iconColor: statusColors.negotiation,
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
          bgColor: `${priorityColors.high}18`,
          textColor: priorityColors.high,
          borderColor: priorityColors.high
        };
      case "medium":
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${priorityColors.medium}18`,
          textColor: priorityColors.medium,
          borderColor: priorityColors.medium
        };
      case "low":
        return {
          icon: <CheckCircle size={10} />,
          bgColor: `${priorityColors.low}18`,
          textColor: priorityColors.low,
          borderColor: priorityColors.low
        };
      default:
        return {
          icon: <AlertCircle size={10} />,
          bgColor: `${colors.textTertiary}12`,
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
    const config = statusConfig[task.status as keyof typeof statusConfig];
    const priorityConfig = getPriorityConfig(task.priority);
    const overdue = isOverdue(task);
    const duration = getDurationInDays(task);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ 
          y: -2,
          boxShadow: `0 8px 20px ${colors.shadowStrong || 'rgba(0, 0, 0, 0.12)'}`,
          borderColor: overdue ? (colors.danger || '#C88278') : config.color,
          backgroundColor: colors.surface,
        }}
        onClick={() => handleTaskClick(task.id)}
        className="rounded-lg cursor-pointer transition-all duration-200 group flex-shrink-0"
        style={{ 
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          borderLeft: `4px solid ${overdue ? (colors.danger || '#C88278') : config.color}`,
          boxShadow: `0 2px 6px ${colors.shadow || 'rgba(0, 0, 0, 0.04)'}`,
        }}
      >
        <div className="p-3">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-1.5">
              <div 
                className="flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold"
                style={{ 
                  backgroundColor: priorityConfig.bgColor,
                  color: priorityConfig.textColor,
                  border: `1px solid ${priorityConfig.borderColor}30`
                }}
              >
                {priorityConfig.icon}
                <span className="uppercase">{task.priority}</span>
              </div>
              
              {overdue && (
                <div 
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-semibold"
                  style={{ 
                    backgroundColor: `${colors.danger || '#C88278'}12`,
                    color: colors.danger || '#C88278',
                    border: `1px solid ${colors.danger || '#C88278'}20`
                  }}
                >
                  <AlertTriangle size={9} />
                  <span>Overdue</span>
                </div>
              )}
            </div>
            
            <div 
              className="p-1 rounded"
              style={{ 
                backgroundColor: config.bgColor,
                color: config.color
              }}
            >
              {config.icon}
            </div>
          </div>

          <h3 
            className="font-semibold text-sm mb-1.5 line-clamp-2 leading-tight"
            style={{ color: colors.textPrimary }}
          >
            {task.title}
          </h3>

          {task.description && (
            <p 
              className="text-xs mb-2 line-clamp-1 leading-relaxed"
              style={{ color: colors.textSecondary }}
            >
              {task.description}
            </p>
          )}

          <div className="pt-2" style={{ borderTop: `1px solid ${colors.divider}` }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div 
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ 
                    backgroundColor: `${colors.primary}12`,
                    color: colors.primary,
                    fontSize: '10px'
                  }}
                >
                  {task.assignee ? (
                    <span className="font-semibold">
                      {task.assignee.split(" ").map(n => n[0]).join("")}
                    </span>
                  ) : (
                    <User size={10} />
                  )}
                </div>
                <span 
                  className="text-xs truncate max-w-[70px]"
                  style={{ color: colors.textPrimary }}
                >
                  {task.assignee?.split(" ")[0] || "Unassigned"}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Clock size={11} style={{ color: colors.textTertiary }} />
                <span 
                  className="text-xs font-medium whitespace-nowrap"
                  style={{ 
                    color: overdue ? (colors.danger || '#C88278') : colors.textPrimary 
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

            <div className="flex items-center justify-between mt-2">
              {task.csfId && (
                <div 
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs"
                  style={{ 
                    backgroundColor: `${colors.primary}10`,
                    color: colors.primary
                  }}
                >
                  <Tag size={9} />
                  <span className="font-medium">CSF</span>
                </div>
              )}
              
              <div className="flex items-center gap-1">
                <Calendar size={11} style={{ color: colors.textTertiary }} />
                <span 
                  className="text-xs"
                  style={{ color: colors.textTertiary }}
                >
                  {duration}d
                </span>
              </div>
              
              <ChevronRight 
                size={12} 
                className="transition-colors opacity-0 group-hover:opacity-100"
                style={{ color: colors.textTertiary }}
              />
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const EmptyColumn = ({ status }: { status: string }) => {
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

  const KanbanColumn = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    const columnTasks = filteredTasks.filter(t => t.status === status);
    const isExpanded = expandedColumns[status];
    const isScrollable = hasScrollableColumns[status];
    
    const setColumnRef = (el: HTMLDivElement | null) => {
      columnRefs.current[status] = el;
    };
    
    return (
      <div className="flex flex-col h-full" ref={setColumnRef}>
        <motion.div
          whileHover={{ scale: 1.01, y: -1 }}
          onClick={() => setExpandedColumns(prev => ({ ...prev, [status]: !prev[status] }))}
          className="rounded-lg p-3 mb-3 cursor-pointer transition-all flex-shrink-0"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 2px 6px ${colors.shadow || 'rgba(0, 0, 0, 0.04)'}`,
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div 
                className="p-1.5 rounded"
                style={{ 
                  backgroundColor: config?.bgColor || `${colors.primary}12`,
                  color: config?.color || colors.primary
                }}
              >
                {config?.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 
                    className="font-bold text-sm"
                    style={{ color: config?.color || colors.textPrimary }}
                  >
                    {config?.title || status}
                  </h3>
                  <div 
                    className="px-2 py-0.5 rounded text-xs font-semibold"
                    style={{ 
                      backgroundColor: config?.bgColor || `${colors.primary}12`,
                      color: config?.color || colors.primary
                    }}
                  >
                    {columnTasks.length}
                  </div>
                </div>
                <p 
                  className="text-xs mt-0.5"
                  style={{ color: colors.textTertiary }}
                >
                  {config?.subtitle}
                </p>
              </div>
            </div>
            <div 
              className="p-1 rounded-full transition-colors"
              style={{ 
                color: colors.textTertiary,
                backgroundColor: isExpanded ? `${config?.color}10` : 'transparent'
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
                    <TaskCard key={task.id} task={task} />
                  ))
                ) : (
                  <EmptyColumn status={status} />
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
        <div className="grid grid-cols-5 gap-4 flex-1">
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