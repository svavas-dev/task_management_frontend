import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getAllProjectTasks } from "@/services/tms.service";

interface Task {
  id: string;
  title: string;
  description: string;
  expectedOutcome: string;
  status: string;
  priority: string;
  assigneeIds: string[];
  assignees: Array<{ id: string; name: string; role: string }>;
  startDate: string;
  deadline: string;
  csf: { id: string; name: string } | null;
  level: number;
  parentTaskId: string | null;
  createdAt: string;
  updatedAt: string;
  subtasks: Task[];
}

interface TimelineColumn {
  date: Date;
  label: string;
  isWeekStart: boolean;
  isMonthStart: boolean;
  monthLabel: string;
}

const GanttView: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timelineStart, setTimelineStart] = useState<Date>(new Date());
  const [timelineEnd, setTimelineEnd] = useState<Date>(new Date());
  const [timelineColumns, setTimelineColumns] = useState<TimelineColumn[]>([]);
  const [columnWidth] = useState(40); // Width of each day column in pixels
  const containerRef = useRef<HTMLDivElement>(null);

  const colors = {
    deepGreen: "rgb(45, 83, 48)",
    warmBrown: "rgb(125, 110, 89)",
    lightBeige: "rgb(181, 170, 149)",
    cream: "rgb(230, 214, 203)",
    
    surface: "rgb(255, 255, 255)",
    border: "rgba(125, 110, 89, 0.15)",
    shadow: "rgba(0, 0, 0, 0.04)",
  };

  const statusColors: Record<string, string> = {
    "not-started": "rgb(125, 110, 89)",
    "in-progress": "rgb(45, 83, 48)",
    "completed": "rgb(181, 170, 149)",
    "blocked": "rgb(156, 116, 66)",
    "under-review": "rgb(102, 85, 68)",
  };

  useEffect(() => {
    if (projectId) {
      fetchTasks();
    }
  }, [projectId]);

  useEffect(() => {
    if (tasks.length > 0) {
      generateTimelineColumns();
    }
  }, [tasks]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await getAllProjectTasks(projectId!);
      const tasksData = response?.data?.data || [];
      setTasks(tasksData);
      setError(null);
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setError("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  // Flatten nested tasks for Gantt view
  const flattenTasks = (tasks: Task[]): Task[] => {
    let flatList: Task[] = [];
    tasks.forEach(task => {
      flatList.push(task);
      if (task.subtasks && task.subtasks.length > 0) {
        flatList = [...flatList, ...flattenTasks(task.subtasks)];
      }
    });
    return flatList;
  };

  // Generate timeline columns based on task date range
  const generateTimelineColumns = () => {
    const allTasks = flattenTasks(tasks);
    const tasksWithDates = allTasks.filter(task => 
      task.startDate && task.deadline && 
      !isNaN(new Date(task.startDate).getTime()) && 
      !isNaN(new Date(task.deadline).getTime())
    );

    if (tasksWithDates.length === 0) {
      // Default to current month if no tasks
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setTimelineStart(start);
      setTimelineEnd(end);
      
      const columns: TimelineColumn[] = [];
      const current = new Date(start);
      let currentMonth = -1;
      
      while (current <= end) {
        const month = current.getMonth();
        const monthLabel = month !== currentMonth ? 
          current.toLocaleDateString('en-US', { month: 'short' }) : '';
        currentMonth = month;
        
        columns.push({
          date: new Date(current),
          label: current.getDate().toString(),
          isWeekStart: current.getDay() === 1,
          isMonthStart: current.getDate() === 1,
          monthLabel
        });
        current.setDate(current.getDate() + 1);
      }
      
      setTimelineColumns(columns);
      return;
    }

    // Get min start date and max end date
    const startDates = tasksWithDates.map(t => new Date(t.startDate));
    const endDates = tasksWithDates.map(t => new Date(t.deadline));

    const minStart = new Date(Math.min(...startDates.map(d => d.getTime())));
    const maxEnd = new Date(Math.max(...endDates.map(d => d.getTime())));

    // Add 7 days padding on both ends
    const start = new Date(minStart);
    start.setDate(start.getDate() - 7);
    
    const end = new Date(maxEnd);
    end.setDate(end.getDate() + 7);

    setTimelineStart(start);
    setTimelineEnd(end);

    // Generate columns for each day
    const columns: TimelineColumn[] = [];
    const current = new Date(start);
    let currentMonth = -1;
    
    while (current <= end) {
      const month = current.getMonth();
      const monthLabel = month !== currentMonth ? 
        current.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
      currentMonth = month;
      
      columns.push({
        date: new Date(current),
        label: current.getDate().toString(),
        isWeekStart: current.getDay() === 1,
        isMonthStart: current.getDate() === 1,
        monthLabel
      });
      current.setDate(current.getDate() + 1);
    }
    
    setTimelineColumns(columns);
  };

  // Calculate task position in columns
  const getTaskColumnRange = (task: Task) => {
    const startDate = new Date(task.startDate);
    const endDate = new Date(task.deadline);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return null;
    }

    // Find start and end column indices based on dates
    let startCol = -1;
    let endCol = -1;
    
    for (let i = 0; i < timelineColumns.length; i++) {
      const colDate = timelineColumns[i].date;
      
      // Compare dates (ignore time)
      if (startCol === -1 && colDate.toDateString() === startDate.toDateString()) {
        startCol = i;
      }
      
      if (colDate.toDateString() === endDate.toDateString()) {
        endCol = i;
        break;
      }
    }
    
    // If exact dates not found, find nearest
    if (startCol === -1) {
      for (let i = 0; i < timelineColumns.length; i++) {
        if (timelineColumns[i].date >= startDate) {
          startCol = i;
          break;
        }
      }
    }
    
    if (endCol === -1) {
      for (let i = timelineColumns.length - 1; i >= 0; i--) {
        if (timelineColumns[i].date <= endDate) {
          endCol = i;
          break;
        }
      }
    }
    
    // Ensure we have valid indices
    if (startCol === -1) startCol = 0;
    if (endCol === -1) endCol = timelineColumns.length - 1;
    
    return { startCol, endCol, duration: endCol - startCol + 1 };
  };

  // Calculate progress based on dates
  const calculateProgress = (startDate: string, deadline: string): number => {
    const start = new Date(startDate).getTime();
    const end = new Date(deadline).getTime();
    const now = Date.now();

    if (now < start) return 0;
    if (now > end) return 100;

    const total = end - start;
    const elapsed = now - start;
    return Math.round((elapsed / total) * 100);
  };

  const allTasks = flattenTasks(tasks);

  if (!projectId) {
    return (
      <div className="h-full p-4 md:p-6" style={{ backgroundColor: colors.cream }}>
        <div className="h-full">
          <div 
            className="rounded-xl p-6"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`
            }}
          >
            <p style={{ color: colors.warmBrown }}>No project ID provided</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-full p-4 md:p-6" style={{ backgroundColor: colors.cream }}>
        <div className="h-full">
          <div 
            className="rounded-xl p-6 flex items-center justify-center h-full"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`
            }}
          >
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" 
                style={{ borderColor: colors.deepGreen }}
              />
              <p style={{ color: colors.warmBrown }}>Loading timeline...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full p-4 md:p-6" style={{ backgroundColor: colors.cream }}>
        <div className="h-full">
          <div 
            className="rounded-xl p-6"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`
            }}
          >
            <p style={{ color: colors.warmBrown }}>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (allTasks.length === 0) {
    return (
      <div className="h-full p-4 md:p-6" style={{ backgroundColor: colors.cream }}>
        <div className="h-full">
          <div 
            className="rounded-xl p-6 text-center"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`
            }}
          >
            <p style={{ color: colors.warmBrown }}>No tasks found for this project</p>
          </div>
        </div>
      </div>
    );
  }

  const totalWidth = timelineColumns.length * columnWidth;

  return (
    <div className="h-full p-4 md:p-6" style={{ backgroundColor: colors.cream }}>
      <div className="h-full flex flex-col">
        <div 
          className="flex-1 rounded-xl overflow-hidden flex flex-col min-h-0"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          {/* Header Section - Fixed */}
          <div className="flex-shrink-0 border-b" style={{ borderColor: colors.border }}>
            {/* Month Headers */}
            <div className="flex">
              {/* Empty corner for task column */}
              <div 
                className="flex-shrink-0 border-r"
                style={{ 
                  width: '300px',
                  borderColor: colors.border,
                  backgroundColor: colors.cream
                }}
              >
                <div className="h-8"></div>
              </div>
              
              {/* Scrollable Timeline Headers */}
              <div className="flex-1 overflow-x-auto" ref={containerRef}>
                <div style={{ width: `${totalWidth}px` }}>
                  {/* Month Labels */}
                  <div className="flex border-b" style={{ borderColor: colors.border }}>
                    {timelineColumns.map((col, index) => (
                      col.monthLabel ? (
                        <div
                          key={`month-${index}`}
                          className="flex-shrink-0 py-1 px-2 text-sm font-medium"
                          style={{ 
                            width: 'auto',
                            minWidth: `${columnWidth}px`,
                            color: colors.deepGreen,
                            backgroundColor: colors.cream
                          }}
                        >
                          {col.monthLabel}
                        </div>
                      ) : (
                        <div
                          key={`month-${index}`}
                          className="flex-shrink-0"
                          style={{ width: `${columnWidth}px` }}
                        />
                      )
                    ))}
                  </div>
                  
                  {/* Day Numbers */}
                  <div className="flex">
                    {timelineColumns.map((col, index) => (
                      <div
                        key={`day-${index}`}
                        className="flex-shrink-0 py-1 text-center text-xs border-r"
                        style={{ 
                          width: `${columnWidth}px`,
                          color: col.isWeekStart ? colors.deepGreen : colors.warmBrown,
                          fontWeight: col.isWeekStart ? 600 : 400,
                          borderColor: colors.border,
                          backgroundColor: index % 2 === 0 ? colors.surface : colors.cream
                        }}
                      >
                        {col.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Task Rows Section - Scrollable */}
          <div className="flex-1 overflow-hidden min-h-0">
            <div className="h-full flex">
              {/* Fixed Task Column */}
              <div 
                className="flex-shrink-0 border-r overflow-y-auto"
                style={{ 
                  width: '300px',
                  borderColor: colors.border
                }}
              >
                {allTasks.map((task, index) => (
                  <div
                    key={task.id}
                    className="flex items-center p-3 border-b"
                    style={{ 
                      height: '60px',
                      borderColor: colors.border,
                      backgroundColor: index % 2 === 0 ? colors.surface : colors.cream
                    }}
                  >
                    <div className="flex flex-col min-w-0 w-full">
                      <span 
                        className="text-sm font-medium truncate"
                        style={{ 
                          color: colors.deepGreen,
                          marginLeft: task.level > 1 ? `${(task.level - 1) * 20}px` : '0'
                        }}
                      >
                        {task.level > 1 && '↳ '}{task.title}
                      </span>
                      <span className="text-xs truncate" style={{ color: colors.warmBrown }}>
                        {task.assignees.map(a => a.name).join(', ') || 'Unassigned'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Scrollable Timeline Rows */}
              <div className="flex-1 overflow-x-auto overflow-y-auto">
                <div style={{ width: `${totalWidth}px` }}>
                  {allTasks.map((task, taskIndex) => {
                    const range = getTaskColumnRange(task);
                    if (!range) return null;
                    
                    const { startCol, endCol, duration } = range;
                    const progress = calculateProgress(task.startDate, task.deadline);
                    const taskColor = statusColors[task.status] || colors.deepGreen;
                    
                    return (
                      <div
                        key={task.id}
                        className="relative border-b"
                        style={{ 
                          height: '60px',
                          borderColor: colors.border,
                          backgroundColor: taskIndex % 2 === 0 ? colors.surface : colors.cream
                        }}
                      >
                        {/* Day Grid Background */}
                        <div className="absolute inset-0 flex">
                          {timelineColumns.map((_, colIndex) => (
                            <div
                              key={`grid-${colIndex}`}
                              className="flex-shrink-0 h-full border-r"
                              style={{ 
                                width: `${columnWidth}px`,
                                borderColor: colors.border,
                                backgroundColor: colIndex % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.02)'
                              }}
                            />
                          ))}
                        </div>

                        {/* Task Bar */}
                        {startCol >= 0 && endCol >= 0 && (
                          <motion.div
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ 
                              width: `${duration * columnWidth}px`,
                              opacity: 1 
                            }}
                            transition={{ delay: taskIndex * 0.05, duration: 0.5 }}
                            className="absolute top-2 h-12 rounded shadow-sm group cursor-pointer"
                            style={{
                              left: `${startCol * columnWidth}px`,
                              backgroundColor: `${taskColor}20`,
                              border: `1px solid ${taskColor}40`,
                              zIndex: 10
                            }}
                            onClick={() => console.log('Task clicked:', task)}
                          >
                            {/* Progress Fill */}
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ delay: taskIndex * 0.05 + 0.3, duration: 0.5 }}
                              className="absolute h-full rounded"
                              style={{ 
                                backgroundColor: taskColor,
                                opacity: 0.9
                              }}
                            />

                            {/* Task Title (if enough space) */}
                            {duration > 3 && (
                              <div className="absolute inset-0 flex items-center px-2 overflow-hidden">
                                <span 
                                  className="text-xs font-medium truncate"
                                  style={{ color: colors.surface }}
                                >
                                  {task.title}
                                </span>
                              </div>
                            )}

                            {/* Tooltip */}
                            <div 
                              className="absolute left-1/2 transform -translate-x-1/2 -top-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
                              style={{ zIndex: 50 }}
                            >
                              <div 
                                className="px-3 py-2 rounded shadow-lg whitespace-nowrap mb-2"
                                style={{ 
                                  backgroundColor: colors.surface,
                                  border: `1px solid ${colors.border}`,
                                  color: colors.deepGreen,
                                  transform: 'translateY(-100%)'
                                }}
                              >
                                <div className="font-medium">{task.title}</div>
                                <div className="text-xs mt-1" style={{ color: colors.warmBrown }}>
                                  Status: <span style={{ color: taskColor }}>{task.status.replace(/-/g, ' ')}</span>
                                </div>
                                <div className="text-xs" style={{ color: colors.warmBrown }}>
                                  Progress: {progress}%
                                </div>
                                <div className="text-xs" style={{ color: colors.warmBrown }}>
                                  Priority: {task.priority}
                                </div>
                                <div className="text-xs" style={{ color: colors.warmBrown }}>
                                  {new Date(task.startDate).toLocaleDateString()} - {new Date(task.deadline).toLocaleDateString()}
                                </div>
                                {task.assignees.length > 0 && (
                                  <div className="text-xs mt-1" style={{ color: colors.lightBeige }}>
                                    Assigned to: {task.assignees.map(a => a.name).join(', ')}
                                  </div>
                                )}
                                {task.csf && (
                                  <div className="text-xs" style={{ color: colors.lightBeige }}>
                                    CSF: {task.csf.name}
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttView;