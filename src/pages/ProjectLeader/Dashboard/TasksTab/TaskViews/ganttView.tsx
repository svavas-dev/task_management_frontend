import React from "react";
import { motion } from "framer-motion";
import { GanttTask } from "@/pages/ProjectLeader/Dashboard/TasksTab/types";

interface GanttViewProps {
  ganttTasks: GanttTask[];
}

const GanttView: React.FC<GanttViewProps> = ({ ganttTasks }) => {
  // Using EXACT same colors from KanbanView
  const colors = {
    deepGreen: "rgb(45, 83, 48)",
    warmBrown: "rgb(125, 110, 89)",
    lightBeige: "rgb(181, 170, 149)",
    cream: "rgb(230, 214, 203)",
    
    surface: "rgb(255, 255, 255)",
    border: "rgba(125, 110, 89, 0.15)",
    shadow: "rgba(0, 0, 0, 0.04)",
  };

  const statusColors = {
    "Planning": "rgb(45, 83, 48)",      // Deep green
    "Design": "rgb(125, 110, 89)",      // Warm brown
    "Development": "rgb(156, 116, 66)", // Amber-brown
    "Testing": "rgb(102, 85, 68)",      // Dark brown
    "Deployment": "rgb(181, 170, 149)", // Light beige
  };

  return (
    <div className="min-h-screen p-4 md:p-6" style={{ backgroundColor: colors.cream }}>
      <div className="max-w-[2000px] mx-auto">
        <div 
          className="rounded-xl p-6"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          {/* Timeline Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 
                className="font-semibold"
                style={{ color: colors.deepGreen }}
              >
                Project Timeline
              </h3>
              <div 
                className="text-sm"
                style={{ color: colors.warmBrown }}
              >
                Jan 2024 - Jun 2024
              </div>
            </div>
            
            {/* Month Indicators */}
            <div className="flex mb-6">
              {["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((month, idx) => (
                <div
                  key={idx}
                  className="flex-1 text-center"
                  style={{ color: colors.warmBrown }}
                >
                  <div className="font-medium">{month}</div>
                  <div className="text-xs opacity-75">2024</div>
                </div>
              ))}
            </div>

            {/* Timeline Grid */}
            <div className="relative" style={{ height: `${ganttTasks.length * 60 + 40}px` }}>
              {/* Grid Background */}
              <div className="absolute inset-0 grid grid-cols-24 gap-px">
                {Array.from({ length: 180 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full"
                    style={{ 
                      borderRight: i % 7 === 0 
                        ? `1px solid ${colors.border}`
                        : `1px solid ${colors.border.replace('0.15', '0.05')}`
                    }}
                  />
                ))}
              </div>

              {/* Current Date Indicator */}
              <div 
                className="absolute top-0 bottom-0 w-px z-10"
                style={{ 
                  left: "40%", // Approx current date
                  backgroundColor: colors.deepGreen
                }}
              >
                <div 
                  className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-2 py-1 rounded text-xs font-medium"
                  style={{ 
                    backgroundColor: colors.deepGreen,
                    color: colors.surface
                  }}
                >
                  Today
                </div>
              </div>

              {/* Task Bars */}
              {ganttTasks.map((task, index) => {
                const startDay = Math.floor(
                  (task.start.getTime() - new Date("2024-01-01").getTime()) /
                    (1000 * 60 * 60 * 24)
                );
                const duration = Math.floor(
                  (task.end.getTime() - task.start.getTime()) /
                    (1000 * 60 * 60 * 24)
                );

                const taskColor = statusColors[task.title as keyof typeof statusColors] || colors.deepGreen;

                return (
                  <motion.div
                    key={task.id}
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ 
                      width: `${(duration * 100) / 180}%`,
                      opacity: 1 
                    }}
                    transition={{ delay: index * 0.1, duration: 0.8 }}
                    className="absolute h-10 rounded shadow-sm group"
                    style={{
                      left: `${(startDay * 100) / 180}%`,
                      top: `${index * 60 + 20}px`,
                    }}
                  >
                    {/* Task Background */}
                    <div 
                      className="absolute inset-0 rounded"
                      style={{ 
                        backgroundColor: `${taskColor}20`,
                        border: `1px solid ${taskColor}40`
                      }}
                    />
                    
                    {/* Progress Fill */}
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${task.progress}%` }}
                      transition={{ delay: index * 0.1 + 0.5, duration: 1 }}
                      className="absolute h-full rounded"
                      style={{ 
                        backgroundColor: taskColor,
                        opacity: 0.9
                      }}
                    />

                    {/* Task Info */}
                    <div className="absolute inset-0 flex items-center justify-between px-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: taskColor }}
                        />
                        <span 
                          className="text-sm font-medium truncate"
                          style={{ color: colors.deepGreen }}
                        >
                          {task.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span 
                          className="text-xs font-semibold"
                          style={{ color: colors.deepGreen }}
                        >
                          {task.progress}%
                        </span>
                        <div 
                          className="text-xs px-2 py-1 rounded"
                          style={{ 
                            backgroundColor: `${taskColor}20`,
                            color: taskColor
                          }}
                        >
                          {formatDateRange(task.start, task.end)}
                        </div>
                      </div>
                    </div>

                    {/* Tooltip on hover */}
                    <div 
                      className="absolute left-1/2 transform -translate-x-1/2 -top-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20"
                    >
                      <div 
                        className="px-3 py-2 rounded shadow-lg whitespace-nowrap"
                        style={{ 
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.deepGreen
                        }}
                      >
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs" style={{ color: colors.warmBrown }}>
                          {task.progress}% complete • {duration} days
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Task Labels */}
              <div className="absolute left-0 top-0 bottom-0 w-32">
                {ganttTasks.map((task, index) => (
                  <div 
                    key={task.id}
                    className="absolute flex items-center h-10"
                    style={{ top: `${index * 60 + 20}px` }}
                  >
                    <span 
                      className="text-sm font-medium truncate"
                      style={{ color: colors.deepGreen }}
                    >
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div 
            className="mt-8 pt-6 border-t"
            style={{ borderColor: colors.border }}
          >
            <h4 
              className="text-sm font-medium mb-3"
              style={{ color: colors.deepGreen }}
            >
              Phase Legend
            </h4>
            <div className="flex flex-wrap gap-4">
              {Object.entries(statusColors).map(([phase, color]) => (
                <div key={phase} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: color }}
                  />
                  <span 
                    className="text-sm"
                    style={{ color: colors.warmBrown }}
                  >
                    {phase}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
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

// Helper function
const formatDateRange = (start: Date, end: Date): string => {
  const format = (date: Date) => 
    date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${format(start)} - ${format(end)}`;
};

export default GanttView;