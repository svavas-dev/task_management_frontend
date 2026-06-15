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
  Heart,
  ShieldAlert,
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
  getProjectHealth,
  getProjectRisk,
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

const round = (num: number) =>
  Number(Number(num || 0).toFixed(2));

/* =====================================================
   HEALTH SCORECARD DATA DEFINITION
===================================================== */
const healthTableData = [
  {
    pillar: "Strategic Execution",
    pillarWeight: 40,
    metric: "CSF Completion Rate",
    metricWeight: 25,
    key: "csfCompletion",
    description: "% of CSFs completed successfully"
  },
  {
    pillar: "Strategic Execution",
    pillarWeight: 40,
    metric: "Sub-KRA Completion Rate",
    metricWeight: 15,
    key: "subKraCompletion",
    description: "% of Sub-KRAs completed"
  },
  {
    pillar: "Delivery Performance",
    pillarWeight: 30,
    metric: "Deliverable Completion",
    metricWeight: 10,
    key: "deliverableCompletion",
    description: "% of deliverables completed"
  },
  {
    pillar: "Delivery Performance",
    pillarWeight: 30,
    metric: "Quality Score",
    metricWeight: 10,
    key: "qualityScore",
    description: "Acceptance rate / low rework rate"
  },
  {
    pillar: "Delivery Performance",
    pillarWeight: 30,
    metric: "On-Time Delivery",
    metricWeight: 10,
    key: "onTimeDelivery",
    description: "% of deliverables completed on schedule"
  },
  {
    pillar: "Operational Health",
    pillarWeight: 20,
    metric: "Risk Health",
    metricWeight: 10,
    key: "riskHealth",
    description: "Inverse of project risk level"
  },
  {
    pillar: "Operational Health",
    pillarWeight: 20,
    metric: "Workload Balance",
    metricWeight: 5,
    key: "workloadBalance",
    description: "Fair workload distribution among team members"
  },
  {
    pillar: "Operational Health",
    pillarWeight: 20,
    metric: "Collaboration Score",
    metricWeight: 5,
    key: "collaborationScore",
    description: "Cross-functional participation and engagement"
  },
  {
    pillar: "Governance",
    pillarWeight: 10,
    metric: "Documentation Score",
    metricWeight: 6,
    key: "documentationScore",
    description: "Documentation completeness and clarity"
  },
  {
    pillar: "Governance",
    pillarWeight: 10,
    metric: "Granularity Analysis",
    metricWeight: 4,
    key: "granularityScore",
    description: "Proper task decomposition and planning quality"
  }
];

const getHealthStatusConfig = (status: string, _score: number) => {
  const configs: Record<string, { color: string; bg: string; text: string; desc: string }> = {
    EXCELLENT: {
      color: "#10B981",
      bg: "rgba(16, 185, 129, 0.1)",
      text: "#047857",
      desc: "Project is in exceptional shape. All key indicators are exceeding baseline targets."
    },
    HEALTHY: {
      color: "#10B981",
      bg: "rgba(16, 185, 129, 0.1)",
      text: "#047857",
      desc: "Project health is solid. Execution and delivery are on schedule with minimal risks."
    },
    STABLE: {
      color: "#3B82F6",
      bg: "rgba(59, 130, 246, 0.1)",
      text: "#1D4ED8",
      desc: "Project is stable. Some areas might need routine tuning, but no immediate threat exists."
    },
    ATTENTION_NEEDED: {
      color: "#F59E0B",
      bg: "rgba(245, 158, 11, 0.1)",
      text: "#B45309",
      desc: "Minor slippages detected. Immediate course correction is advised to avoid further degradation."
    },
    AT_RISK: {
      color: "#EF4444",
      bg: "rgba(239, 68, 68, 0.1)",
      text: "#B91C1C",
      desc: "Significant execution issues. Critical metrics are falling below acceptable standards."
    },
    CRITICAL: {
      color: "#EF4444",
      bg: "rgba(239, 68, 68, 0.1)",
      text: "#B91C1C",
      desc: "Severe operational failures. Immediate leadership intervention is required to save the project."
    }
  };
  return configs[status] || {
    color: "#6B7280",
    bg: "rgba(107, 114, 128, 0.1)",
    text: "#374151",
    desc: "Project health status is currently being calculated."
  };
};

/* =====================================================
   RISK SCORECARD DATA DEFINITION
===================================================== */
const riskTableData = [
  {
    pillar: "Strategic Risk",
    pillarWeight: 40,
    metric: "Overdue CSFs",
    metricWeight: 25,
    key: "overdueCSF",
    dimension: "strategic",
    description: "Critical strategic objectives delayed"
  },
  {
    pillar: "Strategic Risk",
    pillarWeight: 40,
    metric: "Sub-KRA Delay",
    metricWeight: 15,
    key: "subKraDelay",
    dimension: "strategic",
    description: "Sub-KRAs behind schedule"
  },
  {
    pillar: "Execution Risk",
    pillarWeight: 30,
    metric: "Schedule Variance",
    metricWeight: 15,
    key: "scheduleVariance",
    dimension: "execution",
    description: "Actual progress vs planned progress"
  },
  {
    pillar: "Execution Risk",
    pillarWeight: 30,
    metric: "Deliverable Delay",
    metricWeight: 10,
    key: "deliverableDelay",
    dimension: "execution",
    description: "Delayed deliverables"
  },
  {
    pillar: "Execution Risk",
    pillarWeight: 30,
    metric: "Quality/Rework Issues",
    metricWeight: 5,
    key: "qualityRework",
    dimension: "execution",
    description: "Rejected deliverables and rework"
  },
  {
    pillar: "Operational Risk",
    pillarWeight: 25,
    metric: "Blocked Dependencies",
    metricWeight: 15,
    key: "blockedDependencies",
    dimension: "operational",
    description: "Critical tasks blocked by dependencies"
  },
  {
    pillar: "Operational Risk",
    pillarWeight: 25,
    metric: "Workload Imbalance",
    metricWeight: 5,
    key: "workloadImbalance",
    dimension: "operational",
    description: "Uneven resource allocation"
  },
  {
    pillar: "Operational Risk",
    pillarWeight: 25,
    metric: "Collaboration Issues",
    metricWeight: 5,
    key: "collaborationIssues",
    dimension: "operational",
    description: "Lack of participation and coordination"
  },
  {
    pillar: "Governance Risk",
    pillarWeight: 5,
    metric: "Documentation & Planning Gaps",
    metricWeight: 5,
    key: "documentationGaps",
    dimension: "governance",
    description: "Missing documentation, poor task breakdown"
  }
];

const getRiskStatusConfig = (score: number) => {
  if (score < 25) {
    return {
      status: "LOW RISK",
      color: "#10B981",
      bg: "rgba(16, 185, 129, 0.1)",
      text: "#047857",
      desc: "Strategic execution is well-buffered, dependencies are clear, and governance gaps are negligible."
    };
  } else if (score < 50) {
    return {
      status: "MEDIUM RISK",
      color: "#3B82F6",
      bg: "rgba(59, 130, 246, 0.1)",
      text: "#1D4ED8",
      desc: "Manageable risks identified. Watch out for delayed deliverables or minor workload imbalances."
    };
  } else if (score < 75) {
    return {
      status: "HIGH RISK",
      color: "#F59E0B",
      bg: "rgba(245, 158, 11, 0.1)",
      text: "#B45309",
      desc: "Substantial delivery and schedule variance detected. Active mitigation plans should be deployed."
    };
  } else {
    return {
      status: "CRITICAL RISK",
      color: "#EF4444",
      bg: "rgba(239, 68, 68, 0.1)",
      text: "#B91C1C",
      desc: "Severe strategic delay, blocked tasks, and extreme workload strain. Immediate intervention required."
    };
  }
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

  // Health and Risk States
  const [subTab, setSubTab] = useState<"performance" | "health" | "risk">("performance");
  const [projectHealth, setProjectHealth] = useState<any>(null);
  const [projectRisk, setProjectRisk] = useState<any>(null);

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
        getProjectHealth(projectId),
        getProjectRisk(projectId),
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
        healthRes,
        riskRes,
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

      setProjectHealth(healthRes);
      setProjectRisk(riskRes);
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

  const renderHealthScorecard = () => {
    if (!projectHealth || !projectHealth.status) {
      return (
        <div className="flex items-center justify-center p-12 bg-white rounded-2xl border" style={{ borderColor: themeColors.border }}>
          <Loader2 className="w-8 h-8 animate-spin text-[#993300]" />
          <span className="ml-2 text-xs text-gray-500">Calculating project health...</span>
        </div>
      );
    }

    const statusConfig = getHealthStatusConfig(projectHealth.status, projectHealth.overallHealth);

    return (
      <div className="space-y-4">
        {/* Overall Health Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className="rounded-2xl p-6 flex flex-col items-center justify-center relative shadow-sm"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: themeColors.textPrimary }}>
              Overall Health
            </h3>
            
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  stroke="#F3F4F6"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  stroke={statusConfig.color}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="339.3"
                  strokeDashoffset={339.3 - (339.3 * (projectHealth.overallHealth || 0)) / 100}
                  style={{
                    strokeLinecap: "round",
                    transition: "stroke-dashoffset 1s ease-out"
                  }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-extrabold" style={{ color: themeColors.textPrimary }}>
                  {projectHealth.overallHealth}
                </span>
                <span className="text-[10px] uppercase font-bold" style={{ color: themeColors.textTertiary }}>
                  Points
                </span>
              </div>
            </div>

            <span
              className="mt-4 px-3 py-1 rounded-full text-[10px] font-bold tracking-wide"
              style={{ backgroundColor: statusConfig.bg, color: statusConfig.text }}
            >
              {projectHealth.status}
            </span>
          </div>

          {/* Pillars Overview */}
          <div
            className="rounded-2xl p-5 md:col-span-2 shadow-sm flex flex-col justify-between"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: themeColors.textPrimary }}>
                Framework Pillars
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: "Strategic Execution", weight: "40%", val: projectHealth.pillars?.strategicExecution, color: "#993300" },
                  { label: "Delivery Performance", weight: "30%", val: projectHealth.pillars?.deliveryPerformance, color: "#CC4400" },
                  { label: "Operational Health", weight: "20%", val: projectHealth.pillars?.operationalHealth, color: "#10B981" },
                  { label: "Governance", weight: "10%", val: projectHealth.pillars?.governance, color: "#3B82F6" },
                ].map((p, idx) => (
                  <div key={idx} className="space-y-1 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-semibold text-gray-700">{p.label} <span className="font-light">({p.weight})</span></span>
                      <span className="font-bold" style={{ color: p.color }}>{p.val || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${p.val || 0}%`, backgroundColor: p.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-[10px] mt-3" style={{ color: themeColors.textTertiary }}>
              * Calculated using the <strong>{projectHealth.metadata?.framework || "PROJECT_HEALTH_V1_NO_BUDGET"}</strong> framework (v{projectHealth.metadata?.version || "1.1"})
            </p>
          </div>
        </div>

        {/* Impact Analysis Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Key Drivers / Positive Contributors */}
          <div
            className="rounded-2xl p-5 shadow-sm space-y-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 border-b pb-2 mb-2" style={{ borderColor: themeColors.divider }}>
              <Heart className="w-4 h-4 text-[#10B981]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                Top Health Drivers
              </h3>
            </div>
            <div className="space-y-2">
              {projectHealth.impacts?.topPositiveContributors?.length > 0 ? (
                projectHealth.impacts.topPositiveContributors.map((c: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-green-50/50 border border-green-100/50">
                    <div>
                      <p className="text-xs font-semibold text-gray-700">{c.label}</p>
                      <p className="text-[10px] text-gray-400">Pillar weight contribution: +{c.contribution} pts</p>
                    </div>
                    <span className="text-xs font-bold text-green-600 px-2 py-0.5 rounded-lg bg-green-100/80">
                      {c.score}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 py-4 text-center">No indicators currently exceed the 85% healthy threshold.</p>
              )}
            </div>
          </div>

          {/* Deficits / Negative Contributors */}
          <div
            className="rounded-2xl p-5 shadow-sm space-y-3"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div className="flex items-center gap-1.5 border-b pb-2 mb-2" style={{ borderColor: themeColors.divider }}>
              <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                Primary Deficits & Gaps
              </h3>
            </div>
            <div className="space-y-2">
              {projectHealth.impacts?.topNegativeContributors?.length > 0 ? (
                projectHealth.impacts.topNegativeContributors.map((c: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-red-50/50 border border-red-100/50">
                    <div>
                      <p className="text-xs font-semibold text-gray-700">{c.label}</p>
                      <p className="text-[10px] text-gray-400">Health impact loss: -{c.impact} pts</p>
                    </div>
                    <span className="text-xs font-bold text-red-600 px-2 py-0.5 rounded-lg bg-red-100/80">
                      {c.score}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 py-4 text-center">No current deficits. All metrics are operating at healthy levels.</p>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Scorecard Table */}
        <div
          className="rounded-2xl p-5 shadow-sm space-y-3 overflow-hidden"
          style={{
            backgroundColor: themeColors.surface,
            border: `1px solid ${themeColors.border}`,
          }}
        >
          <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: themeColors.textPrimary }}>
            Project Health Scorecard Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-gray-100">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="p-3 font-bold text-gray-700 border-r border-gray-200">Pillar</th>
                  <th className="p-3 font-bold text-gray-700 text-center border-r border-gray-200">Weight (%)</th>
                  <th className="p-3 font-bold text-gray-700 border-r border-gray-200">Key Metric</th>
                  <th className="p-3 font-bold text-gray-700 text-center border-r border-gray-200">Metric Weight (%)</th>
                  <th className="p-3 font-bold text-gray-700 text-center border-r border-gray-200">Actual Score</th>
                  <th className="p-3 font-bold text-gray-700 text-center">Calculated Pts</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  let renderedPillars = new Set();
                  return healthTableData.map((item, idx) => {
                    const score = projectHealth.metrics?.[item.key] ?? 100;
                    const contribution = ((score / 100) * item.metricWeight);
                    
                    const isFirstInPillar = !renderedPillars.has(item.pillar);
                    if (isFirstInPillar) renderedPillars.add(item.pillar);
                    
                    const rowSpan = item.pillar === "Strategic Execution" ? 2 
                      : item.pillar === "Delivery Performance" ? 3
                      : item.pillar === "Operational Health" ? 3
                      : 2;

                    return (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                        {isFirstInPillar && (
                          <td className="p-3 font-bold text-gray-850 align-middle border-r border-gray-200 bg-gray-50/20" rowSpan={rowSpan}>
                            {item.pillar}
                          </td>
                        )}
                        {isFirstInPillar && (
                          <td className="p-3 font-bold text-gray-700 text-center align-middle border-r border-gray-200 bg-gray-50/20" rowSpan={rowSpan}>
                            {item.pillarWeight}%
                          </td>
                        )}
                        <td className="p-3 border-r border-gray-100">
                          <div>
                            <span className="font-semibold text-gray-800">{item.metric}</span>
                            <p className="text-[10px] text-gray-400 mt-0.5 font-light">{item.description}</p>
                          </div>
                        </td>
                        <td className="p-3 text-center border-r border-gray-100 text-gray-600 font-medium">
                          {item.metricWeight}%
                        </td>
                        <td className="p-3 text-center border-r border-gray-100">
                          <span className={`font-bold px-2 py-0.5 rounded-full ${
                            score >= 85 ? "text-green-600 bg-green-50" :
                            score >= 70 ? "text-blue-600 bg-blue-50" :
                            score >= 50 ? "text-amber-600 bg-amber-50" :
                            "text-red-600 bg-red-50"
                          }`}>
                            {score}%
                          </span>
                        </td>
                        <td className="p-3 text-center font-bold text-gray-800">
                          {round(contribution)} / {item.metricWeight}
                        </td>
                      </tr>
                    );
                  });
                })()}
                <tr className="bg-[#FAF3E5] font-bold border-t border-gray-350">
                  <td className="p-3 text-gray-800" colSpan={3}>TOTAL HEALTH SCORE</td>
                  <td className="p-3 text-center text-gray-800">100%</td>
                  <td className="p-3 text-center text-gray-800">-</td>
                  <td className="p-3 text-center text-[#993300] text-sm font-extrabold">{projectHealth.overallHealth} / 100</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderRiskScorecard = () => {
    if (!projectRisk) {
      return (
        <div className="flex items-center justify-center p-12 bg-white rounded-2xl border" style={{ borderColor: themeColors.border }}>
          <Loader2 className="w-8 h-8 animate-spin text-[#993300]" />
          <span className="ml-2 text-xs text-gray-500">Calculating project risk...</span>
        </div>
      );
    }

    const riskConfig = getRiskStatusConfig(projectRisk.overallRisk);

    return (
      <div className="space-y-4">
        {/* Overall Risk Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className="rounded-2xl p-6 flex flex-col items-center justify-center relative shadow-sm"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: themeColors.textPrimary }}>
              Overall Risk Score
            </h3>
            
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  stroke="#F3F4F6"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  stroke={riskConfig.color}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="339.3"
                  strokeDashoffset={339.3 - (339.3 * (projectRisk.overallRisk || 0)) / 100}
                  style={{
                    strokeLinecap: "round",
                    transition: "stroke-dashoffset 1s ease-out"
                  }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-extrabold" style={{ color: themeColors.textPrimary }}>
                  {projectRisk.overallRisk}%
                </span>
                <span className="text-[10px] uppercase font-bold" style={{ color: themeColors.textTertiary }}>
                  Risk
                </span>
              </div>
            </div>

            <span
              className="mt-4 px-3 py-1 rounded-full text-[10px] font-bold tracking-wide"
              style={{ backgroundColor: riskConfig.bg, color: riskConfig.text }}
            >
              {riskConfig.status}
            </span>
          </div>

          {/* Risk Dimensions Overview */}
          <div
            className="rounded-2xl p-5 md:col-span-2 shadow-sm flex flex-col justify-between"
            style={{
              backgroundColor: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
            }}
          >
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: themeColors.textPrimary }}>
                Risk Dimensions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: "Strategic Risk", weight: "40%", val: projectRisk.dimensions?.strategic?.score, color: "#EF4444" },
                  { label: "Execution Risk", weight: "30%", val: projectRisk.dimensions?.execution?.score, color: "#F59E0B" },
                  { label: "Operational Risk", weight: "25%", val: projectRisk.dimensions?.operational?.score, color: "#3B82F6" },
                  { label: "Governance Risk", weight: "5%", val: projectRisk.dimensions?.governance?.score, color: "#8B5CF6" },
                ].map((p, idx) => (
                  <div key={idx} className="space-y-1 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-semibold text-gray-700">{p.label} <span className="font-light">({p.weight})</span></span>
                      <span className="font-bold" style={{ color: p.val > 50 ? "#EF4444" : themeColors.textPrimary }}>{p.val || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${p.val || 0}%`, backgroundColor: p.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-2.5 rounded-xl border flex items-start gap-2 bg-amber-50/35 border-amber-100/50 mt-3">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
              <p className="text-[10px] text-gray-600 leading-relaxed">
                <strong>Mitigation Insight:</strong> {riskConfig.desc}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Risk Table */}
        <div
          className="rounded-2xl p-5 shadow-sm space-y-3 overflow-hidden"
          style={{
            backgroundColor: themeColors.surface,
            border: `1px solid ${themeColors.border}`,
          }}
        >
          <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: themeColors.textPrimary }}>
            Project Risk Scorecard Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-gray-100">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="p-3 font-bold text-gray-700 border-r border-gray-200">Pillar</th>
                  <th className="p-3 font-bold text-gray-700 text-center border-r border-gray-200">Weight (%)</th>
                  <th className="p-3 font-bold text-gray-700 border-r border-gray-200">Risk Metric</th>
                  <th className="p-3 font-bold text-gray-700 text-center border-r border-gray-200">Metric Weight (%)</th>
                  <th className="p-3 font-bold text-gray-700 text-center border-r border-gray-200">Risk Level</th>
                  <th className="p-3 font-bold text-gray-700 text-center">Calculated Contribution</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  let renderedPillars = new Set();
                  return riskTableData.map((item, idx) => {
                    // Try to get specific metric risk level, fall back to dimension score
                    const dimensionObj = projectRisk.dimensions?.[item.dimension];
                    const score = dimensionObj?.metrics?.[item.key] ?? dimensionObj?.score ?? 0;
                    const contribution = ((score / 100) * item.metricWeight);
                    
                    const isFirstInPillar = !renderedPillars.has(item.pillar);
                    if (isFirstInPillar) renderedPillars.add(item.pillar);
                    
                    const rowSpan = item.pillar === "Strategic Risk" ? 2 
                      : item.pillar === "Execution Risk" ? 3
                      : item.pillar === "Operational Risk" ? 3
                      : 1;

                    return (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                        {isFirstInPillar && (
                          <td className="p-3 font-bold text-gray-800 align-middle border-r border-gray-200 bg-gray-50/20" rowSpan={rowSpan}>
                            {item.pillar}
                          </td>
                        )}
                        {isFirstInPillar && (
                          <td className="p-3 font-bold text-gray-700 text-center align-middle border-r border-gray-200 bg-gray-50/20" rowSpan={rowSpan}>
                            {item.pillarWeight}%
                          </td>
                        )}
                        <td className="p-3 border-r border-gray-100">
                          <div>
                            <span className="font-semibold text-gray-800">{item.metric}</span>
                            <p className="text-[10px] text-gray-400 mt-0.5 font-light">{item.description}</p>
                          </div>
                        </td>
                        <td className="p-3 text-center border-r border-gray-100 text-gray-600 font-medium">
                          {item.metricWeight}%
                        </td>
                        <td className="p-3 text-center border-r border-gray-100">
                          <span className={`font-bold px-2 py-0.5 rounded-full ${
                            score >= 75 ? "text-red-600 bg-red-50" :
                            score >= 50 ? "text-amber-600 bg-amber-50" :
                            score >= 25 ? "text-blue-600 bg-blue-50" :
                            "text-green-600 bg-green-50"
                          }`}>
                            {score}%
                          </span>
                        </td>
                        <td className="p-3 text-center font-bold text-gray-800">
                          {round(contribution)}% / {item.metricWeight}%
                        </td>
                      </tr>
                    );
                  });
                })()}
                <tr className="bg-[#FAF3E5] font-bold border-t border-gray-300">
                  <td className="p-3 text-gray-800" colSpan={3}>OVERALL PROJECT RISK SCORE</td>
                  <td className="p-3 text-center text-gray-800">100%</td>
                  <td className="p-3 text-center text-gray-800">-</td>
                  <td className="p-3 text-center text-red-700 text-sm font-extrabold">{projectRisk.overallRisk}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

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
              Project performance metrics & scorecards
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

      {/* Sub-tab Selection */}
      <div 
        className="flex gap-1.5 p-1.5 rounded-2xl w-fit"
        style={{
          backgroundColor: "#F5F0E9",
          border: `1px solid rgba(153, 51, 0, 0.15)`,
        }}
      >
        {[
          { id: "performance", label: "Performance Metrics" },
          { id: "health", label: "Health Scorecard" },
          { id: "risk", label: "Risk Scorecard" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id as any)}
            className="px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{
              backgroundColor: subTab === tab.id ? "#FFFFFF" : "transparent",
              color: subTab === tab.id ? "#993300" : "rgb(124, 94, 66)",
              boxShadow: subTab === tab.id ? "0 2px 8px rgba(153, 51, 0, 0.08)" : "none",
              border: subTab === tab.id ? "1px solid rgba(153, 51, 0, 0.15)" : "1px solid transparent",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "performance" && (
        <>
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
    </>
  )}

      {subTab === "health" && renderHealthScorecard()}

      {subTab === "risk" && renderRiskScorecard()}
    </div>
  );
};

export default AnalyticsTab;
