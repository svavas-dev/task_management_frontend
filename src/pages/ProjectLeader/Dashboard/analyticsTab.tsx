import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  RefreshCw,
  Download,
  Shield,
  Loader2,
  Activity,
  Users,
  FileText,
  AlertCircle,
  BarChart3,
  Thermometer,
  Network,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  getTaskStateDistribution,
  getWorkflowFunnel,
  getExecutionEfficiency,
  getBlockerTypeDistribution,
  getAverageBlockResolutionTime,
  getCriticalBlockingTasks,
  getMissingRequirementAnalytics,
  getAverageAcceptanceTime,
  getAverageStartDelay,
  getReworkRate,
  getNegotiationFrequency,
  getProjectRiskHeatmap,
  getDependencyDepths,
  getCascadeRisk,
  getProjectTimelineVariance,
  getTotalBlockedTime,
  getOutcomeGranularity,
  getWorkloadDistribution,
  getInactiveMembers,
  getLastMinuteSubmissions,
  getAllProjectTasks,
} from "@/services/tms.service";

// ============================================
// TYPES
// ============================================

interface AnalyticsData {
  taskStateDistribution: any[];
  workflowFunnel: any;
  executionEfficiency: any;
  blockerDistribution: any[];
  avgBlockResolution: any;
  criticalBlockingTasks: any[];
  missingRequirements: any;
  avgAcceptanceTime: any;
  avgStartDelay: any;
  reworkRate: any;
  negotiationFrequency: any[];
  riskHeatmap: any;
  dependencyDepths: any[];
  cascadeRisk: any[];
  timelineVariance: any[];
  totalBlockedTime: any;
  outcomeGranularity: any[];
  workloadDistribution: any;
  inactiveMembers: any[];
  lastMinuteSubmissions: any[];
}

// ============================================
// COLOR THEME - #993300 based
// ============================================

const themeColors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",
  primaryBg: "rgba(153, 51, 0, 0.1)",
  secondary: "#6366F1",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",
  purple: "#8B5CF6",
  background: "#F9FAFB",
  surface: "#FFFFFF",
  border: "#E5E7EB",
  divider: "#F3F4F6",
  cardBg: "#FFFFFF",
  textPrimary: "#111827",
  textSecondary: "#4B5563",
  textTertiary: "#6B7280",
  gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)",
  gradientSuccess: "linear-gradient(135deg, #10B981, #34D399)",
  gradientWarning: "linear-gradient(135deg, #F59E0B, #FBBF24)",
  gradientDanger: "linear-gradient(135deg, #EF4444, #F87171)",
};

// Single color gradient for heatmaps - darker = higher value, lighter = lower value
const getHeatmapIntensity = (value: number, maxValue: number = 100) => {
  const intensity = Math.min(value / maxValue, 1);
  const r = 153 + (255 - 153) * (1 - intensity);
  const g = 51 + (212 - 51) * (1 - intensity);
  const b = 0 + (196 - 0) * (1 - intensity);
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
};

// Get color at specific intensity position (0-100)
const getColorAtIntensity = (intensity: number) => {
  const clampedIntensity = Math.min(Math.max(intensity, 0), 100) / 100;
  const r = 153 + (255 - 153) * (1 - clampedIntensity);
  const g = 51 + (212 - 51) * (1 - clampedIntensity);
  const b = 0 + (196 - 0) * (1 - clampedIntensity);
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
};

// For CSF Risk Heatmap - darker = higher risk
const getCSFRiskColor = (risk: number) => {
  if (risk === 0) return "#F3F4F6";
  return getHeatmapIntensity(risk, 100);
};

// For Cascade Risk Heatmap - darker = higher risk score
const getCascadeRiskColor = (riskScore: number) => {
  if (riskScore === 0) return "#F3F4F6";
  return getHeatmapIntensity(riskScore, 100);
};

// Chart color palette for pie charts
const chartColors = [
  "#993300",
  "#CC4400",
  "#E55A1A",
  "#F97316",
  "#FB923C",
  "#10B981",
  "#34D399",
  "#3B82F6",
  "#60A5FA",
  "#8B5CF6",
  "#A78BFA",
  "#F59E0B",
  "#FBBF24",
  "#EF4444",
  "#F87171",
];

// Task status colors mapping
const taskStatusColors: Record<string, string> = {
  assigned: "#993300",
  accepted: "#CC4400",
  "in-progress": "#F59E0B",
  submitted: "#8B5CF6",
  "under-review": "#6366F1",
  completed: "#10B981",
  blocked: "#EF4444",
  negotiation: "#F59E0B",
  missed: "#DC2626",
  rejected: "#DC2626",
};

// Custom Tooltip for heatmap boxes
const HeatmapTooltip = ({ item }: { item: any; type: string }) => {
  const riskLevel = item.riskScore !== undefined ? item.riskScore : item.risk;
  let riskText = "";
  if (riskLevel === 0) riskText = "No Data";
  else if (riskLevel < 20) riskText = "Very Low Risk";
  else if (riskLevel < 40) riskText = "Low Risk";
  else if (riskLevel < 60) riskText = "Medium Risk";
  else if (riskLevel < 80) riskText = "High Risk";
  else riskText = "Critical Risk";

  return (
    <div
      className="rounded-lg p-2 shadow-lg text-xs"
      style={{
        backgroundColor: themeColors.surface,
        border: `1px solid ${themeColors.border}`,
      }}
    >
      <p
        className="font-semibold text-xs"
        style={{ color: themeColors.textPrimary }}
      >
        {item.name}
      </p>
      <p className="mt-1" style={{ color: themeColors.textSecondary }}>
        Risk Score:{" "}
        <span
          className="font-bold"
          style={{ color: getCSFRiskColor(riskLevel) }}
        >
          {riskLevel}%
        </span>
      </p>
      <p
        className="text-xs mt-0.5"
        style={{
          color: riskLevel > 50 ? themeColors.danger : themeColors.warning,
        }}
      >
        {riskText}
      </p>
      {item.affected !== undefined && (
        <p
          className="text-xs mt-0.5"
          style={{ color: themeColors.textSecondary }}
        >
          Affected Tasks: {item.affected}
        </p>
      )}
    </div>
  );
};

// Custom Tooltip for pie charts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-lg p-2 shadow-lg text-xs"
        style={{
          backgroundColor: themeColors.surface,
          border: `1px solid ${themeColors.border}`,
        }}
      >
        <p
          className="font-semibold text-xs"
          style={{ color: themeColors.textPrimary }}
        >
          {label}
        </p>
        {payload.map((p: any, idx: number) => (
          <p key={idx} className="mt-0.5" style={{ color: p.color }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Gradient Marker Component
const GradientMarker = ({
  value,
  onPositionChange,
  label,
}: {
  value: number;
  onPositionChange: (position: number) => void;
  label: string;
}) => {
  const markerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const updatePosition = useCallback(
    (clientX: number) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        let position = ((clientX - rect.left) / rect.width) * 100;
        position = Math.min(Math.max(position, 0), 100);
        onPositionChange(position);
      }
    },
    [onPositionChange],
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isDragging) {
        updatePosition(e.clientX);
      }
    },
    [isDragging, updatePosition],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  }, [handleMouseMove]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    updatePosition(e.clientX);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const leftPosition = `${value}%`;

  return (
    <div className="relative w-full" ref={containerRef}>
      <div
        className="h-3 rounded-full cursor-pointer relative overflow-hidden"
        style={{ background: "linear-gradient(90deg, #FFD4C4, #993300)" }}
        onClick={(e) => updatePosition(e.clientX)}
      >
        <div
          ref={markerRef}
          className="absolute top-1/2 -translate-y-1/2 w-4 h-5 bg-white rounded-sm shadow-md cursor-grab active:cursor-grabbing"
          style={{
            left: leftPosition,
            transform: `translateX(-50%) translateY(-50%)`,
          }}
          onMouseDown={handleMouseDown}
        >
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
            style={{ backgroundColor: getColorAtIntensity(value) }}
          ></div>
        </div>
      </div>
      <div className="flex justify-between text-[10px] mt-1">
        <span style={{ color: themeColors.textTertiary }}>0%</span>
        <span
          className="font-medium"
          style={{ color: getColorAtIntensity(value) }}
        >
          {label}: {Math.round(value)}%
        </span>
        <span style={{ color: themeColors.textTertiary }}>100%</span>
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

const AnalyticsTab: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<"week" | "month" | "quarter">(
    "month",
  );
  const [outcomePage, setOutcomePage] = useState(1);
  const [outcomeItemsPerPage] = useState(6);

  // Pagination for heatmaps
  const [csfRiskPage, setCsfRiskPage] = useState(1);
  const [cascadeRiskPage, setCascadeRiskPage] = useState(1);
  const itemsPerHeatmapPage = 12;

  // Marker positions
  const [csfMarkerPosition, setCsfMarkerPosition] = useState(0);
  const [cascadeMarkerPosition, setCascadeMarkerPosition] = useState(0);

  const [data, setData] = useState<AnalyticsData>({
    taskStateDistribution: [],
    workflowFunnel: {},
    executionEfficiency: {},
    blockerDistribution: [],
    avgBlockResolution: {},
    criticalBlockingTasks: [],
    missingRequirements: {},
    avgAcceptanceTime: {},
    avgStartDelay: {},
    reworkRate: {},
    negotiationFrequency: [],
    riskHeatmap: {},
    dependencyDepths: [],
    cascadeRisk: [],
    timelineVariance: [],
    totalBlockedTime: {},
    outcomeGranularity: [],
    workloadDistribution: {},
    inactiveMembers: [],
    lastMinuteSubmissions: [],
  });

  // State for real task status distribution from API
  const [taskStatusData, setTaskStatusData] = useState<any[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const safeExtract = (response: any, defaultValue: any = []) => {
    try {
      if (!response) return defaultValue;
      if (response.data?.data !== undefined) return response.data.data;
      if (response.data !== undefined) return response.data;
      return response;
    } catch (err) {
      console.error("Error extracting data:", err);
      return defaultValue;
    }
  };

  // Fetch real task status distribution
  const fetchTaskStatusDistribution = useCallback(async () => {
    if (!projectId) return;

    try {
      setLoadingTasks(true);
      const response = await getAllProjectTasks(projectId);

      let apiTasks: any[] = [];

      if (response?.data && typeof response.data === "object") {
        const responseData = response.data as Record<string, unknown>;

        if (Array.isArray(responseData.data)) {
          apiTasks = responseData.data;
        } else if (Array.isArray(responseData.tasks)) {
          apiTasks = responseData.tasks;
        } else if (Array.isArray(responseData.items)) {
          apiTasks = responseData.items;
        } else if (Array.isArray(response.data)) {
          apiTasks = response.data;
        }
      }

      if (Array.isArray(apiTasks) && apiTasks.length > 0) {
        const statusCounts: Record<string, number> = {};

        apiTasks.forEach((task: any) => {
          let rawStatus =
            task.status?.toLowerCase().replace(/_/g, "-") || "assigned";

          let normalizedStatus = rawStatus;
          if (rawStatus === "not-started") normalizedStatus = "assigned";
          if (rawStatus === "in-progress") normalizedStatus = "in-progress";
          if (rawStatus === "under-review") normalizedStatus = "under-review";

          statusCounts[normalizedStatus] =
            (statusCounts[normalizedStatus] || 0) + 1;
        });

        const transformedData = Object.entries(statusCounts).map(
          ([status, count]) => ({
            name: status
              .replace(/-/g, " ")
              .replace(/\b\w/g, (l) => l.toUpperCase()),
            value: count,
            color: taskStatusColors[status] || themeColors.primary,
          }),
        );

        setTaskStatusData(transformedData);
      } else {
        setTaskStatusData([]);
      }
    } catch (err) {
      console.error("Failed to fetch tasks for status:", err);
      setTaskStatusData([]);
    } finally {
      setLoadingTasks(false);
    }
  }, [projectId]);

  const fetchAllAnalytics = useCallback(async () => {
    if (!projectId) {
      setError("Project ID not found in URL");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const results = await Promise.allSettled([
        getTaskStateDistribution(projectId),
        getWorkflowFunnel(projectId),
        getExecutionEfficiency(projectId),
        getBlockerTypeDistribution(projectId),
        getAverageBlockResolutionTime(projectId),
        getCriticalBlockingTasks(projectId),
        getMissingRequirementAnalytics(projectId),
        getAverageAcceptanceTime(projectId),
        getAverageStartDelay(projectId),
        getReworkRate(projectId),
        getNegotiationFrequency(projectId),
        getProjectRiskHeatmap(projectId),
        getDependencyDepths(projectId),
        getCascadeRisk(projectId),
        getProjectTimelineVariance(projectId),
        getTotalBlockedTime(projectId),
        getOutcomeGranularity(projectId),
        getWorkloadDistribution(projectId),
        getInactiveMembers(projectId),
        getLastMinuteSubmissions(projectId),
      ]);

      const [
        stateDist,
        workflowFunnel,
        execEfficiency,
        blockerDist,
        avgBlockTime,
        criticalBlocks,
        missingReqs,
        avgAcceptTime,
        avgStartDelay,
        rework,
        negotiations,
        riskHeat,
        depDepths,
        cascade,
        timelineVar,
        blockedTime,
        outcomeGran,
        workload,
        inactive,
        lastMinute,
      ] = results.map((result) =>
        result.status === "fulfilled" ? safeExtract(result.value, {}) : {},
      );

      setData({
        taskStateDistribution: Array.isArray(stateDist) ? stateDist : [],
        workflowFunnel: workflowFunnel || {},
        executionEfficiency: execEfficiency || {},
        blockerDistribution: Array.isArray(blockerDist) ? blockerDist : [],
        avgBlockResolution: avgBlockTime || {},
        criticalBlockingTasks: Array.isArray(criticalBlocks)
          ? criticalBlocks
          : [],
        missingRequirements: missingReqs || {},
        avgAcceptanceTime: avgAcceptTime || {},
        avgStartDelay: avgStartDelay || {},
        reworkRate: rework || {},
        negotiationFrequency: Array.isArray(negotiations) ? negotiations : [],
        riskHeatmap: riskHeat || {},
        dependencyDepths: Array.isArray(depDepths) ? depDepths : [],
        cascadeRisk: Array.isArray(cascade) ? cascade : [],
        timelineVariance: Array.isArray(timelineVar) ? timelineVar : [],
        totalBlockedTime: blockedTime || {},
        outcomeGranularity: Array.isArray(outcomeGran) ? outcomeGran : [],
        workloadDistribution: workload || {},
        inactiveMembers: Array.isArray(inactive) ? inactive : [],
        lastMinuteSubmissions: Array.isArray(lastMinute) ? lastMinute : [],
      });
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      setError("Failed to load analytics data. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchAllAnalytics();
      fetchTaskStatusDistribution();
    } else {
      setLoading(false);
      setError("Project ID not found");
    }
  }, [projectId, fetchAllAnalytics, fetchTaskStatusDistribution]);

  const formatHours = (hours: number) => {
    if (!hours && hours !== 0) return "0 hrs";
    if (hours < 24) return `${Math.round(hours)} hrs`;
    return `${(hours / 24).toFixed(1)}d`;
  };

  const prepareBlockerData = () => {
    const labels: Record<string, string> = {
      DEPENDENCY_TASK: "Dependency",
      REQUIREMENTS_MISSING: "Requirements",
      EXTERNAL_DEPENDENCY: "External",
      OTHER: "Other",
    };
    return data.blockerDistribution.map((item: any) => ({
      name: labels[item.blockerType] || item.blockerType,
      value: item.count || 0,
    }));
  };

  // Prepare CSF Risk Heatmap data - dynamic number of boxes
  const prepareAllRiskHeatmapData = () => {
    return Object.entries(data.riskHeatmap).map(([id, csf]: [string, any]) => ({
      id: id.slice(0, 8),
      name: `CSF ${id.slice(0, 6)}`,
      risk: csf?.averageRisk || 0,
    }));
  };

  // Prepare Cascade Risk data - dynamic number of boxes
  const prepareAllCascadeRiskData = () => {
    return (data.cascadeRisk || []).map((risk: any, idx: number) => ({
      id: risk.taskId?.slice(0, 8) || `Task${idx + 1}`,
      name: risk.taskId?.slice(0, 8) || `Task ${idx + 1}`,
      affected: risk.affectedTasks || 0,
      riskScore: risk.cascadeRisk || 0,
    }));
  };

  // Handle click on CSF Risk box
  const handleCsfBoxClick = (risk: number) => {
    setCsfMarkerPosition(risk);
  };

  // Handle click on Cascade Risk box
  const handleCascadeBoxClick = (riskScore: number) => {
    setCascadeMarkerPosition(riskScore);
  };

  // Paginated data for CSF Risk Heatmap
  const totalCsfRiskPages = Math.ceil(
    prepareAllRiskHeatmapData().length / itemsPerHeatmapPage,
  );
  const paginatedCsfRiskData = prepareAllRiskHeatmapData().slice(
    (csfRiskPage - 1) * itemsPerHeatmapPage,
    csfRiskPage * itemsPerHeatmapPage,
  );

  // Paginated data for Cascade Risk Heatmap
  const totalCascadeRiskPages = Math.ceil(
    prepareAllCascadeRiskData().length / itemsPerHeatmapPage,
  );
  const paginatedCascadeRiskData = prepareAllCascadeRiskData().slice(
    (cascadeRiskPage - 1) * itemsPerHeatmapPage,
    cascadeRiskPage * itemsPerHeatmapPage,
  );

  const prepareTimelineData = () => {
    return (data.timelineVariance || []).slice(0, 12).map((item: any) => ({
      name: item.title?.slice(0, 15) || "Unknown",
      variance: item.variance?.varianceDays || 0,
    }));
  };

  // Prepare Outcome Granularity data with pagination
  const prepareOutcomeGranularityData = () => {
    return (data.outcomeGranularity || []).map((item: any) => ({
      title: item.title?.slice(0, 40) || "Unknown",
      outcomeCount: item.outcomeCount || 0,
      category: item.category || "NORMAL",
    }));
  };

  // Pagination for Outcome Granularity
  const totalOutcomePages = Math.ceil(
    prepareOutcomeGranularityData().length / outcomeItemsPerPage,
  );
  const paginatedOutcomes = prepareOutcomeGranularityData().slice(
    (outcomePage - 1) * outcomeItemsPerPage,
    outcomePage * outcomeItemsPerPage,
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2
            className="w-10 h-10 animate-spin mx-auto mb-3"
            style={{ color: themeColors.primary }}
          />
          <p style={{ color: themeColors.textSecondary }}>
            Loading analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle
            className="w-10 h-10 mx-auto mb-3"
            style={{ color: themeColors.danger }}
          />
          <p style={{ color: themeColors.textSecondary }}>{error}</p>
          <button
            onClick={fetchAllAnalytics}
            className="mt-4 px-4 py-2 rounded-lg text-sm flex items-center gap-2 mx-auto"
            style={{ background: themeColors.gradientPrimary, color: "white" }}
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-4"
        style={{
          backgroundColor: themeColors.surface,
          border: `1px solid ${themeColors.border}`,
        }}
      >
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2
              className="text-lg font-bold"
              style={{ color: themeColors.textPrimary }}
            >
              Analytics Dashboard
            </h2>
            <p className="text-xs" style={{ color: themeColors.textSecondary }}>
              Project performance metrics
            </p>
          </div>
          <div className="flex gap-2">
            {(["week", "month", "quarter"] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
                style={{
                  backgroundColor:
                    timeRange === range ? themeColors.primary : "transparent",
                  color:
                    timeRange === range ? "white" : themeColors.textSecondary,
                  border: `1px solid ${timeRange === range ? themeColors.primary : themeColors.border}`,
                }}
              >
                {range}
              </button>
            ))}
            <button
              className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"
              style={{
                backgroundColor: themeColors.primaryBg,
                color: themeColors.primary,
                border: `1px solid ${themeColors.border}`,
              }}
            >
              <Download size={12} /> Export
            </button>
          </div>
        </div>
      </motion.div>

      {/* KPI Cards - Row 1 - 5 cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          {
            label: "Execution Efficiency",
            value: `${data.executionEfficiency?.efficiency || 0}%`,
            color: themeColors.success,
          },
          {
            label: "Rework Rate",
            value: `${((data.reworkRate?.reworkRate || 0) * 100).toFixed(1)}%`,
            color: themeColors.danger,
          },
          {
            label: "Avg Acceptance Speed",
            value: formatHours(
              data.avgAcceptanceTime?.averageAcceptanceHours || 0,
            ),
            color: themeColors.primary,
          },
          {
            label: "Avg Start Delay",
            value: formatHours(data.avgStartDelay?.averageStartDelayHours || 0),
            color: themeColors.warning,
          },
          {
            label: "Time Lost to Blockers",
            value: formatHours(data.totalBlockedTime?.lostHours || 0),
            color: themeColors.info,
          },
        ].map((metric, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="rounded-xl p-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <p className="text-lg font-bold" style={{ color: metric.color }}>
              {metric.value}
            </p>
            <p
              className="text-xs mt-0.5"
              style={{ color: themeColors.textSecondary }}
            >
              {metric.label}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Row 2: Task State Pie Chart + Blocker Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Task State Pie Chart */}
        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: themeColors.surface,
            border: `1px solid ${themeColors.border}`,
          }}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <Activity size={14} style={{ color: themeColors.primary }} />
            <h3
              className="text-sm font-semibold"
              style={{ color: themeColors.textPrimary }}
            >
              Task Status Distribution
            </h3>
          </div>

          {loadingTasks ? (
            <div className="text-center py-6">
              <Loader2
                className="w-6 h-6 animate-spin mx-auto"
                style={{ color: themeColors.primary }}
              />
              <p
                className="text-xs mt-2"
                style={{ color: themeColors.textTertiary }}
              >
                Loading tasks...
              </p>
            </div>
          ) : taskStatusData.length === 0 ? (
            <div className="text-center py-6">
              <Activity size={32} style={{ color: themeColors.textTertiary }} />
              <p
                className="text-xs mt-2"
                style={{ color: themeColors.textTertiary }}
              >
                No tasks available
              </p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    dataKey="value"
                    label={({ percent }) =>
                      percent ? `${(percent * 100).toFixed(0)}%` : "0%"
                    }
                    fontSize={10}
                  >
                    {taskStatusData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={
                          entry.color || chartColors[idx % chartColors.length]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-2 gap-1 mt-2">
                {taskStatusData.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor:
                          item.color || chartColors[idx % chartColors.length],
                      }}
                    />
                    <span
                      className="text-xs truncate"
                      style={{ color: themeColors.textSecondary }}
                    >
                      {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Blocker Distribution Pie Chart */}
        {prepareBlockerData().length > 0 && (
          <div
            className="rounded-xl p-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <Shield size={14} style={{ color: themeColors.primary }} />
              <h3
                className="text-sm font-semibold"
                style={{ color: themeColors.textPrimary }}
              >
                Blocker Distribution
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={prepareBlockerData()}
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  dataKey="value"
                  label={({ percent }) =>
                    percent ? `${(percent * 100).toFixed(0)}%` : "0%"
                  }
                  fontSize={10}
                >
                  {prepareBlockerData().map((_, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={chartColors[idx % chartColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <p
              className="text-center text-xs mt-1"
              style={{ color: themeColors.textTertiary }}
            >
              Avg Resolution:{" "}
              {formatHours(data.avgBlockResolution?.averageHours || 0)}
            </p>
          </div>
        )}
      </div>

      {/* Row 3: Both Heatmaps Side by Side with Pagination and Markers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* CSF Risk Heatmap */}
        {prepareAllRiskHeatmapData().length > 0 && (
          <div
            className="rounded-xl p-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-3">
              <Thermometer size={14} style={{ color: themeColors.primary }} />
              <h3
                className="text-sm font-semibold"
                style={{ color: themeColors.textPrimary }}
              >
                CSF Risk Heatmap
              </h3>
            </div>

            {/* Gradient Bar with Moving Marker */}
            <div className="mb-4">
              <GradientMarker
                value={csfMarkerPosition}
                onPositionChange={setCsfMarkerPosition}
                label="Risk Level"
              />
            </div>

            {/* Dynamic Grid */}
            <div className="grid grid-cols-3 gap-2">
              {paginatedCsfRiskData.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg p-2 text-center transition-all hover:scale-105 cursor-pointer"
                  style={{
                    backgroundColor: getCSFRiskColor(item.risk),
                    border: `1px solid ${item.risk > 0 ? themeColors.primary : themeColors.border}`,
                  }}
                  onClick={() => handleCsfBoxClick(item.risk)}
                  title={`Risk: ${item.risk}% - Click to set marker`}
                >
                  <div className="relative group">
                    <p
                      className="text-xs font-medium truncate"
                      style={{
                        color:
                          item.risk > 50 ? "white" : themeColors.textPrimary,
                        textShadow:
                          item.risk > 50 ? "0 1px 1px rgba(0,0,0,0.2)" : "none",
                      }}
                    >
                      {item.name}
                    </p>
                    <p
                      className="text-sm font-bold"
                      style={{
                        color:
                          item.risk > 50 ? "white" : themeColors.primaryDark,
                      }}
                    >
                      {item.risk}%
                    </p>
                    {/* Hover Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                      <HeatmapTooltip item={item} type="csf" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalCsfRiskPages > 1 && (
              <div
                className="flex justify-center items-center gap-2 mt-4 pt-3 border-t"
                style={{ borderColor: themeColors.divider }}
              >
                <button
                  onClick={() => setCsfRiskPage((p) => Math.max(1, p - 1))}
                  disabled={csfRiskPage === 1}
                  className="px-3 py-1 rounded-lg text-xs transition-all disabled:opacity-40"
                  style={{
                    backgroundColor: themeColors.primaryBg,
                    color: themeColors.primary,
                    border: `1px solid ${themeColors.border}`,
                  }}
                >
                  Previous
                </button>
                <span
                  className="text-xs"
                  style={{ color: themeColors.textSecondary }}
                >
                  Page {csfRiskPage} of {totalCsfRiskPages}
                </span>
                <button
                  onClick={() =>
                    setCsfRiskPage((p) => Math.min(totalCsfRiskPages, p + 1))
                  }
                  disabled={csfRiskPage === totalCsfRiskPages}
                  className="px-3 py-1 rounded-lg text-xs transition-all disabled:opacity-40"
                  style={{
                    backgroundColor: themeColors.primaryBg,
                    color: themeColors.primary,
                    border: `1px solid ${themeColors.border}`,
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}

        {/* Cascade Risk Heatmap */}
        {prepareAllCascadeRiskData().length > 0 && (
          <div
            className="rounded-xl p-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-3">
              <Network size={14} style={{ color: themeColors.primary }} />
              <h3
                className="text-sm font-semibold"
                style={{ color: themeColors.textPrimary }}
              >
                Cascade Risk Heatmap
              </h3>
            </div>

            {/* Gradient Bar with Moving Marker */}
            <div className="mb-4">
              <GradientMarker
                value={cascadeMarkerPosition}
                onPositionChange={setCascadeMarkerPosition}
                label="Risk Level"
              />
            </div>

            {/* Dynamic Grid */}
            <div className="grid grid-cols-4 gap-2">
              {paginatedCascadeRiskData.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg p-2 text-center transition-all hover:scale-105 cursor-pointer"
                  style={{
                    backgroundColor: getCascadeRiskColor(item.riskScore),
                    border: `1px solid ${item.riskScore > 0 ? themeColors.primary : themeColors.border}`,
                  }}
                  onClick={() => handleCascadeBoxClick(item.riskScore)}
                  title={`Risk Score: ${item.riskScore}% - Click to set marker`}
                >
                  <div className="relative group">
                    <p
                      className="text-xs font-medium truncate"
                      style={{
                        color:
                          item.riskScore > 50
                            ? "white"
                            : themeColors.textPrimary,
                        textShadow:
                          item.riskScore > 50
                            ? "0 1px 1px rgba(0,0,0,0.2)"
                            : "none",
                      }}
                    >
                      {item.name}
                    </p>
                    <p
                      className="text-xs"
                      style={{
                        color:
                          item.riskScore > 50
                            ? "white"
                            : themeColors.textSecondary,
                      }}
                    >
                      Affects: {item.affected}
                    </p>
                    <p
                      className="text-xs font-bold"
                      style={{
                        color:
                          item.riskScore > 50
                            ? "white"
                            : themeColors.primaryDark,
                      }}
                    >
                      {item.riskScore}%
                    </p>
                    {/* Hover Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                      <HeatmapTooltip item={item} type="cascade" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalCascadeRiskPages > 1 && (
              <div
                className="flex justify-center items-center gap-2 mt-4 pt-3 border-t"
                style={{ borderColor: themeColors.divider }}
              >
                <button
                  onClick={() => setCascadeRiskPage((p) => Math.max(1, p - 1))}
                  disabled={cascadeRiskPage === 1}
                  className="px-3 py-1 rounded-lg text-xs transition-all disabled:opacity-40"
                  style={{
                    backgroundColor: themeColors.primaryBg,
                    color: themeColors.primary,
                    border: `1px solid ${themeColors.border}`,
                  }}
                >
                  Previous
                </button>
                <span
                  className="text-xs"
                  style={{ color: themeColors.textSecondary }}
                >
                  Page {cascadeRiskPage} of {totalCascadeRiskPages}
                </span>
                <button
                  onClick={() =>
                    setCascadeRiskPage((p) =>
                      Math.min(totalCascadeRiskPages, p + 1),
                    )
                  }
                  disabled={cascadeRiskPage === totalCascadeRiskPages}
                  className="px-3 py-1 rounded-lg text-xs transition-all disabled:opacity-40"
                  style={{
                    backgroundColor: themeColors.primaryBg,
                    color: themeColors.primary,
                    border: `1px solid ${themeColors.border}`,
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Row 4: Timeline Section - Schedule Variance */}
      <div className="grid grid-cols-1 gap-3">
        {prepareTimelineData().length > 0 && (
          <div
            className="rounded-xl p-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <BarChart3 size={14} style={{ color: themeColors.primary }} />
              <h3
                className="text-sm font-semibold"
                style={{ color: themeColors.textPrimary }}
              >
                Schedule Variance
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <ComposedChart data={prepareTimelineData()}>
                <CartesianGrid
                  strokeDasharray="2 2"
                  stroke={themeColors.divider}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 9, fill: themeColors.textSecondary }}
                  angle={-35}
                  textAnchor="end"
                  height={50}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: themeColors.textSecondary }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="variance"
                  fill={`${themeColors.primary}20`}
                  stroke={themeColors.primary}
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="variance"
                  stroke={themeColors.primary}
                  strokeWidth={2}
                  dot={{ fill: themeColors.primary, r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Row 5: Outcome Granularity with Pagination */}
      {prepareOutcomeGranularityData().length > 0 && (
        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: themeColors.surface,
            border: `1px solid ${themeColors.border}`,
          }}
        >
          <div className="flex items-center gap-1.5 mb-3">
            <FileText size={14} style={{ color: themeColors.primary }} />
            <h3
              className="text-sm font-semibold"
              style={{ color: themeColors.textPrimary }}
            >
              Outcome Granularity Analysis
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {paginatedOutcomes.map((item, idx) => {
              const categoryColors: Record<
                string,
                { bg: string; text: string; label: string }
              > = {
                TOO_VAGUE: {
                  bg: `${themeColors.danger}15`,
                  text: themeColors.danger,
                  label: "Too Vague",
                },
                NORMAL: {
                  bg: `${themeColors.success}15`,
                  text: themeColors.success,
                  label: "Normal",
                },
                OVER_FRAGMENTED: {
                  bg: `${themeColors.warning}15`,
                  text: themeColors.warning,
                  label: "Over Fragmented",
                },
              };
              const config = categoryColors[item.category] || {
                bg: `${themeColors.info}15`,
                text: themeColors.info,
                label: item.category?.replace("_", " ") || "Unknown",
              };

              return (
                <div
                  key={idx}
                  className="p-3 rounded-lg"
                  style={{
                    backgroundColor: themeColors.cardBg,
                    border: `1px solid ${themeColors.border}`,
                  }}
                >
                  <p
                    className="text-sm font-medium mb-2 line-clamp-2"
                    style={{ color: themeColors.textPrimary }}
                  >
                    {item.title}
                  </p>
                  <div className="flex justify-between items-center">
                    <span
                      className="text-xs"
                      style={{ color: themeColors.textSecondary }}
                    >
                      {item.outcomeCount} outcomes
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: config.bg, color: config.text }}
                    >
                      {config.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalOutcomePages > 1 && (
            <div
              className="flex justify-center items-center gap-2 mt-4 pt-3 border-t"
              style={{ borderColor: themeColors.divider }}
            >
              <button
                onClick={() => setOutcomePage((p) => Math.max(1, p - 1))}
                disabled={outcomePage === 1}
                className="px-3 py-1 rounded-lg text-xs transition-all disabled:opacity-40"
                style={{
                  backgroundColor: themeColors.primaryBg,
                  color: themeColors.primary,
                  border: `1px solid ${themeColors.border}`,
                }}
              >
                Previous
              </button>
              <span
                className="text-xs"
                style={{ color: themeColors.textSecondary }}
              >
                Page {outcomePage} of {totalOutcomePages}
              </span>
              <button
                onClick={() =>
                  setOutcomePage((p) => Math.min(totalOutcomePages, p + 1))
                }
                disabled={outcomePage === totalOutcomePages}
                className="px-3 py-1 rounded-lg text-xs transition-all disabled:opacity-40"
                style={{
                  backgroundColor: themeColors.primaryBg,
                  color: themeColors.primary,
                  border: `1px solid ${themeColors.border}`,
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Row 6: Top Negotiators + Missing Requirements + Critical Blocking Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Top Negotiators */}
        {data.negotiationFrequency.length > 0 && (
          <div
            className="rounded-xl p-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <Users size={14} style={{ color: themeColors.primary }} />
              <h3
                className="text-sm font-semibold"
                style={{ color: themeColors.textPrimary }}
              >
                Top Negotiators
              </h3>
            </div>
            <div className="space-y-1.5">
              {data.negotiationFrequency
                .slice(0, 8)
                .map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center py-1.5 px-2 rounded-lg"
                    style={{ backgroundColor: `${themeColors.warning}05` }}
                  >
                    <span
                      className="text-xs truncate max-w-[100px]"
                      style={{ color: themeColors.textSecondary }}
                    >
                      User {item.userId?.slice(0, 8)}
                    </span>
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${themeColors.warning}15`,
                        color: themeColors.warning,
                      }}
                    >
                      {item.negotiations} negotiations
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Missing Requirements */}
        {Object.keys(data.missingRequirements).length > 0 && (
          <div
            className="rounded-xl p-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <AlertCircle size={14} style={{ color: themeColors.primary }} />
              <h3
                className="text-sm font-semibold"
                style={{ color: themeColors.textPrimary }}
              >
                Missing Requirements
              </h3>
            </div>
            <div className="space-y-1.5">
              {Object.entries(data.missingRequirements)
                .slice(0, 8)
                .map(([req, count]: [string, any], idx: number) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center py-1.5 px-2 rounded-lg"
                    style={{ backgroundColor: `${themeColors.danger}05` }}
                  >
                    <span
                      className="text-xs truncate max-w-[120px]"
                      style={{ color: themeColors.textSecondary }}
                    >
                      {req}
                    </span>
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${themeColors.danger}15`,
                        color: themeColors.danger,
                      }}
                    >
                      {count} tasks
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Critical Blocking Tasks */}
        {data.criticalBlockingTasks.length > 0 && (
          <div
            className="rounded-xl p-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <AlertTriangle size={14} style={{ color: themeColors.primary }} />
              <h3
                className="text-sm font-semibold"
                style={{ color: themeColors.textPrimary }}
              >
                Critical Blocking Tasks
              </h3>
            </div>
            <div className="space-y-1.5">
              {data.criticalBlockingTasks
                .slice(0, 8)
                .map((task: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center py-1.5 px-2 rounded-lg"
                    style={{ backgroundColor: `${themeColors.danger}05` }}
                  >
                    <span
                      className="text-xs truncate max-w-[100px]"
                      style={{ color: themeColors.textSecondary }}
                    >
                      Task {task.blockedByTaskId?.slice(0, 8) || "Unknown"}
                    </span>
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${themeColors.danger}15`,
                        color: themeColors.danger,
                      }}
                    >
                      Blocks {task.blockedCount} tasks
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsTab;
