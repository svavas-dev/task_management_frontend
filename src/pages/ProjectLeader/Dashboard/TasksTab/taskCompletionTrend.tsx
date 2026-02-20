// @/pages/ProjectLeader/Dashboard/TasksTab/taskCompletionTrend.tsx

import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronDown } from "lucide-react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import weekOfYear from "dayjs/plugin/weekOfYear";
import { getProjectTaskTrend } from "@/services/tms.service";

// Extend plugins
dayjs.extend(isoWeek);
dayjs.extend(weekOfYear);

// Define proper types for the API response
interface TrendDataItem {
  yearWeek: string;
  count: number;
}

interface Point {
  index: number;
  x: number;
  total: number;
  completed: number;
  label: string;
  fullDate: string;
  tooltipLabel: string;
  totalY: number;
  completedY: number;
}

interface TrendItem {
  period: string;
  total: number;
  completed: number;
  label: string;
  fullDate: string;
  tooltipLabel: string;
}

type TimeRange = "day" | "week" | "month";

interface Props {
  projectId: string;
}

const TaskCompletionTrend: React.FC<Props> = ({ projectId }) => {
  const [data, setData] = useState<TrendItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [visibleSeries, setVisibleSeries] = useState({
    completed: true,
    total: true,
  });
  const [timeRange, setTimeRange] = useState<TimeRange>("week");
  const [showRangeDropdown, setShowRangeDropdown] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Colors for the two series
  const colors = {
    completed: { line: "#22c55e", fill: "rgba(34, 197, 94, 0.2)" }, // Green
    total: { line: "#8B4513", fill: "rgba(139, 69, 19, 0.15)" }, // Brown with transparency
  };

  // Generate data based on selected time range - wrapped in useCallback
  const generateTimeRangeData = useCallback(
    (total: TrendDataItem[], completed: TrendDataItem[]): TrendItem[] => {
      const result: TrendItem[] = [];
      const now = dayjs();

      switch (timeRange) {
        case "day": {
          // Show last 30 days
          for (let i = 29; i >= 0; i--) {
            const day = now.subtract(i, "day");
            const period = day.format("YYYY-MM-DD");

            // For days, we need to aggregate by day (this would come from API ideally)
            // For now, we'll distribute weekly data roughly across days
            const weekNum = day.isoWeek();
            const yearWeek = `${day.isoWeekYear()}${String(weekNum).padStart(2, "0")}`;

            const totalCount =
              total.find((t) => t.yearWeek === yearWeek)?.count || 0;
            const completedCount =
              completed.find((c) => c.yearWeek === yearWeek)?.count || 0;

            // Distribute weekly counts across days (simplified)
            const dayFactor = 1 / 7;

            result.push({
              period,
              total: Math.round(totalCount * dayFactor),
              completed: Math.round(completedCount * dayFactor),
              label: day.format("D"),
              fullDate: day.format("MMM D, YYYY"),
              tooltipLabel: day.format("dddd, MMM D"),
            });
          }
          break;
        }

        case "week": {
          // Show last 12 weeks
          for (let i = 11; i >= 0; i--) {
            const week = now.subtract(i, "week");
            const yearWeek = `${week.isoWeekYear()}${String(week.isoWeek()).padStart(2, "0")}`;
            const weekStart = week.startOf("week");
            const weekEnd = week.endOf("week");

            const totalCount =
              total.find((t) => t.yearWeek === yearWeek)?.count || 0;
            const completedCount =
              completed.find((c) => c.yearWeek === yearWeek)?.count || 0;

            result.push({
              period: yearWeek,
              total: Number(totalCount),
              completed: Number(completedCount),
              label: `W${week.isoWeek()}`,
              fullDate: week.format("MMM D, YYYY"),
              tooltipLabel: `${weekStart.format("MMM D")} - ${weekEnd.format("MMM D, YYYY")}`,
            });
          }
          break;
        }

        case "month": {
          // Show last 12 months
          for (let i = 11; i >= 0; i--) {
            const month = now.subtract(i, "month");
            const monthStart = month.startOf("month");
            const monthEnd = month.endOf("month");

            // Aggregate all weeks in this month
            let totalCount = 0;
            let completedCount = 0;

            // Sum up all weeks that fall within this month
            for (let weekOffset = 0; weekOffset < 5; weekOffset++) {
              const weekInMonth = monthStart.add(weekOffset, "week");
              if (
                weekInMonth.isBefore(monthEnd) ||
                weekInMonth.isSame(monthEnd, "week")
              ) {
                const yearWeek = `${weekInMonth.isoWeekYear()}${String(weekInMonth.isoWeek()).padStart(2, "0")}`;
                totalCount +=
                  total.find((t) => t.yearWeek === yearWeek)?.count || 0;
                completedCount +=
                  completed.find((c) => c.yearWeek === yearWeek)?.count || 0;
              }
            }

            result.push({
              period: month.format("YYYY-MM"),
              total: totalCount,
              completed: completedCount,
              label: month.format("MMM"),
              fullDate: month.format("MMMM YYYY"),
              tooltipLabel: `${monthStart.format("MMM D")} - ${monthEnd.format("MMM D, YYYY")}`,
            });
          }
          break;
        }
      }

      return result;
    },
    [timeRange],
  ); // Add timeRange as dependency

  useEffect(() => {
    if (!projectId) return;

    const fetchTrend = async () => {
      setLoading(true);
      try {
        const res = await getProjectTaskTrend(projectId);
        if (res?.data?.success) {
          const { total, completed } = res.data.data;
          const formatted = generateTimeRangeData(total, completed);
          setData(formatted);
        }
      } catch (err) {
        console.error("Trend fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrend();
  }, [projectId, timeRange, generateTimeRangeData]); // Add missing dependencies

  // Toggle series visibility
  const toggleSeries = (series: "completed" | "total") => {
    setVisibleSeries((prev) => ({
      ...prev,
      [series]: !prev[series],
    }));
  };

  // Calculate chart dimensions (expanded width)
  const width = 1200;
  const height = 400;

  // Memoize padding to prevent unnecessary re-renders
  const padding = useMemo(
    () => ({
      top: 30,
      right: 100,
      bottom: 60,
      left: 70,
    }),
    [],
  );

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Find max value for scaling (consider only visible series)
  const maxValue = useMemo(() => {
    return Math.max(
      ...data.map((d) => {
        let max = 0;
        if (visibleSeries.total) max = Math.max(max, d.total);
        if (visibleSeries.completed) max = Math.max(max, d.completed);
        return max;
      }),
      5,
    );
  }, [data, visibleSeries]);

  // Generate points for the lines
  const points: Point[] = useMemo(() => {
    return data.map((item, index) => {
      const x =
        padding.left + index * (chartWidth / Math.max(data.length - 1, 1));
      const totalY =
        height - padding.bottom - (item.total / maxValue) * chartHeight;
      const completedY =
        height - padding.bottom - (item.completed / maxValue) * chartHeight;

      return {
        index,
        x,
        total: item.total,
        completed: item.completed,
        label: item.label,
        fullDate: item.fullDate,
        tooltipLabel: item.tooltipLabel,
        totalY,
        completedY,
      };
    });
  }, [data, maxValue, chartWidth, chartHeight, height, padding]);

  // Generate smooth SVG paths for lines and areas
  const getSmoothPath = useCallback(
    (dataKey: "total" | "completed"): string => {
      if (points.length < 2 || !visibleSeries[dataKey]) return "";

      const linePoints = points.map((p) => [
        p.x,
        dataKey === "total" ? p.totalY : p.completedY,
      ]);

      // Create smooth curved path using cubic bezier
      let path = `M ${linePoints[0][0]} ${linePoints[0][1]}`;

      for (let i = 0; i < linePoints.length - 1; i++) {
        const p0 = linePoints[i];
        const p1 = linePoints[i + 1];

        // Calculate control points for smooth curve
        const cp1x = p0[0] + (p1[0] - p0[0]) / 3;
        const cp1y = p0[1];
        const cp2x = p1[0] - (p1[0] - p0[0]) / 3;
        const cp2y = p1[1];

        path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1[0]} ${p1[1]}`;
      }

      return path;
    },
    [points, visibleSeries],
  );

  const getAreaPath = useCallback(
    (dataKey: "total" | "completed"): string => {
      if (points.length < 2 || !visibleSeries[dataKey]) return "";

      const linePath = getSmoothPath(dataKey);
      const lastPoint = points[points.length - 1];
      const firstPoint = points[0];

      // Close the path to create fill area
      return `${linePath} L ${lastPoint.x} ${height - padding.bottom} L ${firstPoint.x} ${height - padding.bottom} Z`;
    },
    [points, visibleSeries, getSmoothPath, height, padding],
  );

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!chartRef.current || points.length === 0) return;

    const svgRect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - svgRect.left;

    // Find closest data point
    let closestIndex = 0;
    let minDistance = Infinity;

    points.forEach((point, index) => {
      const distance = Math.abs(mouseX - point.x);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    setHoveredIndex(closestIndex);
    setTooltipPosition({ x: e.clientX, y: e.clientY });
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
  };

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const totalTasks = data.reduce((sum, item) => sum + item.total, 0);
    const completedTasks = data.reduce((sum, item) => sum + item.completed, 0);
    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const averagePerPeriod = Math.round(totalTasks / data.length) || 0;

    return { totalTasks, completedTasks, completionRate, averagePerPeriod };
  }, [data]);

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6">
        <div className="h-96 flex items-center justify-center text-[#8B4513]">
          Loading trend...
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 w-full"
    >
      {/* Header with Time Range Switcher and Index */}
      <div className="flex justify-between items-center mb-6">
        {/* Time Range Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowRangeDropdown(!showRangeDropdown)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
          >
            <Calendar size={18} className="text-[#8B4513]" />
            <span className="text-sm font-medium text-[#2C1810] capitalize">
              {timeRange}
            </span>
            <ChevronDown
              size={16}
              className={`text-gray-500 transition-transform ${showRangeDropdown ? "rotate-180" : ""}`}
            />
          </button>

          <AnimatePresence>
            {showRangeDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-20"
              >
                {(["day", "week", "month"] as TimeRange[]).map((range) => (
                  <button
                    key={range}
                    onClick={() => {
                      setTimeRange(range);
                      setShowRangeDropdown(false);
                    }}
                    className={`block w-full text-left px-4 py-2 text-sm capitalize hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg ${
                      timeRange === range
                        ? "bg-[#8B4513]/10 text-[#8B4513] font-medium"
                        : "text-gray-700"
                    }`}
                  >
                    {range === "day"
                      ? "Daily"
                      : range === "week"
                        ? "Weekly"
                        : "Monthly"}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Index/Summary Statistics */}
        <div className="flex gap-6 bg-[#2C1810]/5 px-6 py-2 rounded-lg">
          <div className="text-center">
            <div className="text-xs text-gray-500">Total Tasks</div>
            <div className="text-lg font-bold text-[#2C1810]">
              {summaryStats.totalTasks}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500">Completed</div>
            <div className="text-lg font-bold text-[#22c55e]">
              {summaryStats.completedTasks}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500">Rate</div>
            <div className="text-lg font-bold text-[#8B4513]">
              {summaryStats.completionRate}%
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500">Avg/{timeRange}</div>
            <div className="text-lg font-bold text-[#2C1810]">
              {summaryStats.averagePerPeriod}
            </div>
          </div>
        </div>
      </div>

      <div className="relative h-96" ref={chartRef}>
        <svg
          ref={svgRef}
          width="100%"
          height="100%"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ overflow: "visible" }}
        >
          {/* Grid lines - horizontal only */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding.top + chartHeight * (1 - ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding.left - 10}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="text-xs fill-gray-500"
                >
                  {Math.round(maxValue * ratio)}
                </text>
              </g>
            );
          })}

          {/* Vertical cursor line when hovering */}
          {hoveredIndex !== null && points[hoveredIndex] && (
            <line
              x1={points[hoveredIndex].x}
              y1={padding.top}
              x2={points[hoveredIndex].x}
              y2={height - padding.bottom}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          )}

          {/* Area fills (semi-transparent) */}
          {points.length >= 2 && (
            <>
              {visibleSeries.total && (
                <path
                  d={getAreaPath("total")}
                  fill={colors.total.fill}
                  stroke="none"
                />
              )}
              {visibleSeries.completed && (
                <path
                  d={getAreaPath("completed")}
                  fill={colors.completed.fill}
                  stroke="none"
                />
              )}

              {/* Total line */}
              {visibleSeries.total && (
                <path
                  d={getSmoothPath("total")}
                  fill="none"
                  stroke={colors.total.line}
                  strokeWidth="2.5"
                />
              )}

              {/* Completed line */}
              {visibleSeries.completed && (
                <path
                  d={getSmoothPath("completed")}
                  fill="none"
                  stroke={colors.completed.line}
                  strokeWidth="2.5"
                />
              )}
            </>
          )}

          {/* Data points markers (only show if series is visible) */}
          {points.map((point, idx) => (
            <g key={idx}>
              {visibleSeries.total && (
                <circle
                  cx={point.x}
                  cy={point.totalY}
                  r="4"
                  fill="white"
                  stroke={colors.total.line}
                  strokeWidth="2"
                />
              )}
              {visibleSeries.completed && (
                <circle
                  cx={point.x}
                  cy={point.completedY}
                  r="4"
                  fill="white"
                  stroke={colors.completed.line}
                  strokeWidth="2"
                />
              )}
            </g>
          ))}

          {/* X-axis labels with hover tooltips */}
          {points.map((point, idx) => (
            <g key={idx}>
              <text
                x={point.x}
                y={height - padding.bottom + 20}
                textAnchor={
                  idx === 0
                    ? "start"
                    : idx === points.length - 1
                      ? "end"
                      : "middle"
                }
                className={`text-xs fill-gray-600 font-medium transition-opacity duration-200 ${
                  hoveredIndex === idx ? "opacity-100 font-bold" : "opacity-70"
                }`}
              >
                {point.label}
              </text>
              {/* Invisible hover area for label tooltip */}
              <title>{point.tooltipLabel}</title>
            </g>
          ))}

          {/* X-axis title */}
          <text
            x={width / 2}
            y={height - 10}
            textAnchor="middle"
            className="text-xs fill-gray-500"
          >
            {timeRange === "day"
              ? "Day of Month"
              : timeRange === "week"
                ? "Week Number"
                : "Month"}
          </text>
        </svg>

        {/* Tooltip - shows active stats at cursor position */}
        {hoveredIndex !== null && points[hoveredIndex] && (
          <div
            className="absolute bg-white shadow-lg rounded-lg p-3 border border-gray-200 pointer-events-none z-10"
            style={{
              left:
                tooltipPosition.x -
                (chartRef.current?.getBoundingClientRect().left || 0),
              top:
                tooltipPosition.y -
                (chartRef.current?.getBoundingClientRect().top || 0) -
                100,
              transform: "translateX(-50%)",
              minWidth: "200px",
            }}
          >
            <div className="text-xs text-gray-500 mb-2 font-medium">
              {points[hoveredIndex].tooltipLabel}
            </div>
            <div className="space-y-2">
              {visibleSeries.completed && (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: colors.completed.line }}
                    ></div>
                    <span className="text-xs text-gray-600">Completed:</span>
                  </div>
                  <span className="text-xs font-semibold">
                    {points[hoveredIndex].completed}
                  </span>
                </div>
              )}
              {visibleSeries.total && (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: colors.total.line }}
                    ></div>
                    <span className="text-xs text-gray-600">Total:</span>
                  </div>
                  <span className="text-xs font-semibold">
                    {points[hoveredIndex].total}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Legend - now working as toggles/switches */}
      <div className="flex justify-center gap-8 mt-6">
        <motion.button
          className={`flex items-center gap-3 transition-all duration-200 ${
            visibleSeries.completed ? "opacity-100" : "opacity-40"
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => toggleSeries("completed")}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                visibleSeries.completed ? "bg-white" : "bg-gray-200"
              }`}
              style={{ borderColor: colors.completed.line }}
            />
            <div
              className="w-8 h-0.5 transition-all duration-200"
              style={{
                backgroundColor: visibleSeries.completed
                  ? colors.completed.line
                  : "#9ca3af",
              }}
            />
          </div>
          <span
            className={`text-sm font-medium transition-all duration-200 ${
              visibleSeries.completed ? "text-[#2C1810]" : "text-gray-400"
            }`}
          >
            Completed Tasks
          </span>
        </motion.button>

        <motion.button
          className={`flex items-center gap-3 transition-all duration-200 ${
            visibleSeries.total ? "opacity-100" : "opacity-40"
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => toggleSeries("total")}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                visibleSeries.total ? "bg-white" : "bg-gray-200"
              }`}
              style={{ borderColor: colors.total.line }}
            />
            <div
              className="w-8 h-0.5 transition-all duration-200"
              style={{
                backgroundColor: visibleSeries.total
                  ? colors.total.line
                  : "#9ca3af",
              }}
            />
          </div>
          <span
            className={`text-sm font-medium transition-all duration-200 ${
              visibleSeries.total ? "text-[#2C1810]" : "text-gray-400"
            }`}
          >
            Total Tasks
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
};

export default TaskCompletionTrend;
