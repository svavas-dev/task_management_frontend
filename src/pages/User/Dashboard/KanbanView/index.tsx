// @/pages/User/Dashboard/kanbanView.tsx
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Target, PlayCircle, Eye, Award,
  TrendingUp, TrendingDown, BarChart3,
  CheckCircle
} from "lucide-react";
import { TaskCard } from "@/pages/User/Dashboard/KanbanView/taskCard";
import { EmptyColumn } from "@/pages/User/Dashboard/KanbanView/emptyColumn";
import { Task } from "@/pages/User/Dashboard/types";
import { KanbanViewProps, StatusConfig } from "@/pages/User/Dashboard/KanbanView/types";



const KanbanView: React.FC<KanbanViewProps> = ({
  tasks = [],
  handleTaskClick,
}) => {
  const [expandedColumns, setExpandedColumns] = useState<Record<string, boolean>>({
    "assigned": true,
    "accepted": true,
    "in-progress": true,
    "under-review": true,
    "completed": true
  });

  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [hasScrollableColumns, setHasScrollableColumns] = useState<Record<string, boolean>>({});

  // YOUR ORIGINAL ELEGANT COLOR PALETTE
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
    statusAssigned: "rgb(181, 153, 127)",
    statusAccepted: "rgb(156, 141, 124)",
    statusInProgress: "rgb(206, 158, 106)",
    statusUnderReview: "rgb(156, 141, 124)",
    statusCompleted: "rgb(135, 157, 115)",
    priorityHigh: "rgb(200, 130, 120)",
    priorityMedium: "rgb(204, 160, 85)",
    priorityLow: "rgb(135, 157, 115)",
    border: "rgba(139, 105, 73, 0.15)",
    divider: "rgba(139, 105, 73, 0.08)",
    shadow: "rgba(0, 0, 0, 0.03)",
    shadowStrong: "rgba(0, 0, 0, 0.08)",
    highlight: "rgba(245, 240, 233, 0.6)",
    danger: "rgb(200, 130, 120)",
    success: "rgb(135, 157, 115)",
    warning: "rgb(204, 160, 85)",
    warmBrown: "rgb(181, 153, 127)",
    deepGreen: "rgb(135, 157, 115)",
    cream: "rgb(245, 240, 233)",
    lightBeige: "rgb(251, 247, 242)",
    gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
    gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
    gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.8), rgba(245, 240, 233, 0.6))",
  };

  const soothingBackground = `linear-gradient(135deg, ${colors.cream} 0%, ${colors.lightBeige}15 50%, ${colors.cream} 100%)`;

  // Status configuration - FIX: Add index signature
  const statusConfig: Record<string, StatusConfig> = {
    "assigned": { 
      title: "Assigned", 
      subtitle: "Ready to start",
      color: colors.statusAssigned,
      bgColor: `${colors.statusAssigned}15`,
      icon: <Target size={16} />,
      iconColor: colors.statusAssigned,
    },
    "accepted": { 
      title: "Accepted", 
      subtitle: "Acknowledged",
      color: colors.statusAccepted,
      bgColor: `${colors.statusAccepted}15`,
      icon: <CheckCircle size={16} />,
      iconColor: colors.statusAccepted,
    },
    "in-progress": { 
      title: "In Progress", 
      subtitle: "Active development",
      color: colors.statusInProgress,
      bgColor: `${colors.statusInProgress}15`,
      icon: <PlayCircle size={16} />,
      iconColor: colors.statusInProgress,
    },
    "under-review": { 
      title: "Under Review", 
      subtitle: "Quality assessment",
      color: colors.statusUnderReview,
      bgColor: `${colors.statusUnderReview}15`,
      icon: <Eye size={16} />,
      iconColor: colors.statusUnderReview,
    },
    "completed": { 
      title: "Completed", 
      subtitle: "Finished & delivered",
      color: colors.statusCompleted,
      bgColor: `${colors.statusCompleted}15`,
      icon: <Award size={16} />,
      iconColor: colors.statusCompleted,
    },
  };

  // Check column heights
  useEffect(() => {
    const checkColumnHeights = () => {
      const newHasScrollableColumns: Record<string, boolean> = {};
      Object.keys(statusConfig).forEach((status) => {
        const columnTasks = filteredTasks.filter(t => t.status === status);
        newHasScrollableColumns[status] = columnTasks.length > 4;
      });
      setHasScrollableColumns(newHasScrollableColumns);
    };

    checkColumnHeights();
    const timeout = setTimeout(checkColumnHeights, 100);
    return () => clearTimeout(timeout);
  }, [tasks, expandedColumns]);

  const isOverdue = (task: Task) => {
    if (!task.deadline || task.status === "completed") return false;
    return new Date(task.deadline) < new Date();
  };

  const filteredTasks = tasks.filter(task => 
    ["assigned", "accepted", "in-progress", "under-review", "completed"].includes(task.status)
  );

  const KanbanColumn = ({ status }: { status: string }) => {
    const config = statusConfig[status];
    const columnTasks = filteredTasks.filter(t => t.status === status);
    const isExpanded = expandedColumns[status];
    const isScrollable = hasScrollableColumns[status];
    
    return (
      <div className="flex flex-col h-full" ref={(el) => { columnRefs.current[status] = el; }}>
        {/* Column Header */}
        <motion.div
          whileHover={{ scale: 1.02, y: -2 }}
          onClick={() => setExpandedColumns(prev => ({ ...prev, [status]: !prev[status] }))}
          className="rounded-lg p-3 mb-3 cursor-pointer transition-all flex-shrink-0"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 4px 8px ${colors.shadow}`,
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div 
                className="p-1.5 rounded"
                style={{ 
                  backgroundColor: config?.bgColor || `${colors.primary}15`,
                  color: config?.color || colors.primary
                }}
              >
                {config?.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm" style={{ color: colors.textPrimary }}>
                    {config?.title || status}
                  </h3>
                  <div 
                    className="px-2 py-0.5 rounded text-xs font-semibold"
                    style={{ 
                      backgroundColor: config?.bgColor || `${colors.primary}15`,
                      color: config?.color || colors.primary
                    }}
                  >
                    {columnTasks.length}
                  </div>
                </div>
                <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                  {config?.subtitle}
                </p>
              </div>
            </div>
            <div 
              className="p-1 rounded-full transition-colors"
              style={{ 
                color: colors.textTertiary,
                backgroundColor: isExpanded ? `${colors.primary}10` : 'transparent'
              }}
            >
              {isExpanded ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            </div>
          </div>
        </motion.div>

        {/* Task List */}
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
                }}
              >
                {columnTasks.length > 0 ? (
                  columnTasks.map((task) => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      colors={colors}
                      statusConfig={statusConfig}
                      onClick={handleTaskClick}
                    />
                  ))
                ) : (
                  <EmptyColumn status={status} statusConfig={statusConfig} colors={colors} />
                )}
              </div>
              
              {isScrollable && columnTasks.length > 4 && (
                <p className="text-[10px] font-medium text-center mt-2" style={{ color: colors.textTertiary }}>
                  ↓ Scroll for more ({columnTasks.length - 4} more)
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div 
      className="min-h-screen p-4 md:p-6 flex flex-col"
      style={{ background: soothingBackground, position: 'relative' }}
    >
      {/* Subtle pattern overlay */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${colors.warmBrown}10 1px, transparent 1px)`,
          backgroundSize: '30px 30px',
          opacity: 0.3,
        }}
      />
      
      <div className="max-w-[2000px] mx-auto relative z-10 flex flex-col flex-1">
        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 flex-1">
          {Object.keys(statusConfig).map((status) => (
            <KanbanColumn key={status} status={status} />
          ))}
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 flex-shrink-0"
        >
          <div 
            className="rounded-xl p-4"
            style={{ 
              backgroundColor: `${colors.surface}E6`,
              backdropFilter: 'blur(8px)',
              border: `1px solid ${colors.border}`,
              boxShadow: `0 8px 20px ${colors.shadowStrong}`,
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div 
                  className="p-1.5 rounded-lg"
                  style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
                >
                  <BarChart3 size={18} />
                </div>
                <div>
                  <h3 className="font-semibold text-sm" style={{ color: colors.textPrimary }}>
                    Task Overview
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: colors.textSecondary }}>
                    {filteredTasks.length} active tasks • {filteredTasks.filter(isOverdue).length} overdue
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-lg font-bold" style={{ color: colors.statusCompleted }}>
                    {filteredTasks.length > 0 
                      ? Math.round((filteredTasks.filter(t => t.status === "completed").length / filteredTasks.length) * 100)
                      : 0}%
                  </div>
                  <p className="text-xs font-medium mt-0.5" style={{ color: colors.textSecondary }}>
                    Completed
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold" style={{ color: colors.statusInProgress }}>
                    {filteredTasks.filter(t => t.status === "in-progress").length}
                  </div>
                  <p className="text-xs font-medium mt-0.5" style={{ color: colors.textSecondary }}>
                    In Progress
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold" style={{ color: colors.statusUnderReview }}>
                    {filteredTasks.filter(t => t.status === "under-review").length}
                  </div>
                  <p className="text-xs font-medium mt-0.5" style={{ color: colors.textSecondary }}>
                    Under Review
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scrollbar styles */}
      <style>{`
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: ${colors.cream}; border-radius: 2px; }
        ::-webkit-scrollbar-thumb { background: ${colors.warmBrown}80; border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: ${colors.warmBrown}; }
        .overflow-y-auto::-webkit-scrollbar { width: 3px; }
        .overflow-y-auto::-webkit-scrollbar-track { background: ${colors.cream}40; }
        .overflow-y-auto::-webkit-scrollbar-thumb { background: ${colors.warmBrown}60; }
      `}</style>
    </div>
  );
};

export default KanbanView;