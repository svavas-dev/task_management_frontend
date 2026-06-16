import React, { useState, useEffect, useCallback } from "react";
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
import { getProjectCSFs } from "@/services/pis.service";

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


// Map risk score to likelihood and impact coordinates (5x5 grid)
const mapScoreToCoordinates = (score: number, index: number) => {
  const base = score / 20; // 0 to 5
  const offset = (index % 3) - 1; // -1, 0, 1

  let likelihood = Math.round(base + offset * 0.5);
  let impact = Math.round(base - offset * 0.5);

  likelihood = Math.min(5, Math.max(1, likelihood));
  impact = Math.min(5, Math.max(1, impact));

  return { likelihood, impact };
};

const getCellBgColor = (likelihood: number, impact: number) => {
  const score = likelihood * impact;
  if (score >= 15) return { bg: "#FEE2E2", border: "#FCA5A5", text: "#991B1B" }; // Red (Critical Risk)
  if (score >= 9) return { bg: "#FFEDD5", border: "#FDBA74", text: "#C2410C" }; // Orange (High Risk)
  if (score >= 4) return { bg: "#FEF3C7", border: "#FCD34D", text: "#B45309" }; // Yellow (Medium Risk)
  return { bg: "#D1FAE5", border: "#6EE7B7", text: "#065F46" }; // Green (Low Risk)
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


  // Health and Risk States
  const [subTab, setSubTab] = useState<"performance" | "health" | "risk">("performance");
  const [, setProjectHealth] = useState<any>(null);
  const [, setProjectRisk] = useState<any>(null);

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

  // State for raw tasks
  const [rawTasks, setRawTasks] = useState<any[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [csfs, setCsfs] = useState<any[]>([]);

  // Filter tasks client-side based on timeRange
  const filteredTasks = React.useMemo(() => {
    if (!rawTasks || rawTasks.length === 0) return [];
    const now = new Date();
    return rawTasks.filter((task: any) => {
      const taskDate = task.updatedAt || task.createdAt || task.submittedAt || task.dueDate;
      if (!taskDate) return true;
      const date = new Date(taskDate);
      const diffMs = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (timeRange === "week") return diffDays <= 7;
      if (timeRange === "month") return diffDays <= 30;
      if (timeRange === "quarter") return diffDays <= 90;
      return true;
    });
  }, [rawTasks, timeRange]);

  // Dynamically compute taskStatusData based on filteredTasks
  const taskStatusData = React.useMemo(() => {
    if (filteredTasks.length === 0) return [];
    const statusCounts: Record<string, number> = {};

    filteredTasks.forEach((task: any) => {
      let rawStatus = task.status?.toLowerCase().replace(/_/g, "-") || "assigned";
      let normalizedStatus = rawStatus;
      if (rawStatus === "not-started") normalizedStatus = "assigned";
      if (rawStatus === "in-progress") normalizedStatus = "in-progress";
      if (rawStatus === "under-review") normalizedStatus = "under-review";

      statusCounts[normalizedStatus] = (statusCounts[normalizedStatus] || 0) + 1;
    });

    return Object.entries(statusCounts).map(([status, count]) => ({
      name: status.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
      value: count,
      color: taskStatusColors[status] || themeColors.primary,
    }));
  }, [filteredTasks]);

  // Dynamically compute KPI metrics based on filteredTasks
  const computedMetrics = React.useMemo(() => {
    const totalTasksCount = filteredTasks.length;
    
    const completedTasks = filteredTasks.filter((t: any) => {
      const status = t.status?.toLowerCase() || "";
      return status === "completed" || status === "done";
    });

    const efficiency = totalTasksCount > 0
      ? Math.round((completedTasks.length / totalTasksCount) * 100)
      : 0;

    const reworkTasksCount = filteredTasks.filter((t: any) => (t.reworkCount && t.reworkCount > 0) || t.status?.toLowerCase() === "rejected").length;
    const reworkRate = totalTasksCount > 0
      ? (reworkTasksCount / totalTasksCount)
      : 0;

    // Calculate actual average acceptance hours
    let acceptHoursSum = 0;
    let acceptHoursCount = 0;
    
    completedTasks.forEach((t: any) => {
      const end = t.completedAt ? new Date(t.completedAt) : (t.updatedAt ? new Date(t.updatedAt) : null);
      const start = t.submittedAt ? new Date(t.submittedAt) : (t.acceptedAt ? new Date(t.acceptedAt) : null);
      if (end && start && !isNaN(end.getTime()) && !isNaN(start.getTime())) {
        const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        if (diffHours >= 0) {
          acceptHoursSum += diffHours;
          acceptHoursCount++;
        }
      }
    });
    
    const acceptHours = acceptHoursCount > 0 ? Math.round(acceptHoursSum / acceptHoursCount) : 0;

    // Calculate actual average start delay hours
    let startDelaySum = 0;
    let startDelayCount = 0;
    filteredTasks.forEach((t: any) => {
      const started = t.startedAt ? new Date(t.startedAt) : null;
      const plannedStart = t.startDate ? new Date(t.startDate) : null;
      if (started && plannedStart && !isNaN(started.getTime()) && !isNaN(plannedStart.getTime())) {
        const diffHours = (started.getTime() - plannedStart.getTime()) / (1000 * 60 * 60);
        if (diffHours >= 0) {
          startDelaySum += diffHours;
          startDelayCount++;
        }
      }
    });
    const startDelayHours = startDelayCount > 0 ? Math.round(startDelaySum / startDelayCount) : 0;

    // Calculate actual total hours lost to blockers
    let totalBlockedHours = 0;
    const now = new Date();
    filteredTasks.forEach((t: any) => {
      if (t.status?.toLowerCase() === "blocked" && t.blockedAt) {
        const blockedAt = new Date(t.blockedAt);
        if (!isNaN(blockedAt.getTime())) {
          totalBlockedHours += (now.getTime() - blockedAt.getTime()) / (1000 * 60 * 60);
        }
      }
      if (t.resolvedAt && t.blockedAt) {
        const blockedAt = new Date(t.blockedAt);
        const resolvedAt = new Date(t.resolvedAt);
        if (!isNaN(blockedAt.getTime()) && !isNaN(resolvedAt.getTime())) {
          const diff = (resolvedAt.getTime() - blockedAt.getTime()) / (1000 * 60 * 60);
          if (diff >= 0) {
            totalBlockedHours += diff;
          }
        }
      }
    });
    const lostHours = Math.round(totalBlockedHours);

    return {
      efficiency,
      reworkRate,
      acceptHours,
      startDelayHours,
      lostHours
    };
  }, [filteredTasks]);

  const computedHealth = React.useMemo(() => {
    if (rawTasks.length === 0) {
      return {
        overallHealth: 100,
        status: "EXCELLENT",
        metrics: {
          csfCompletion: 100,
          subKraCompletion: 100,
          deliverableCompletion: 100,
          qualityScore: 100,
          onTimeDelivery: 100,
          riskHealth: 100,
          workloadBalance: 100,
          collaborationScore: 100,
          documentationScore: 100,
          granularityScore: 100,
        },
        pillars: {
          strategicExecution: 100,
          deliveryPerformance: 100,
          operationalHealth: 100,
          governance: 100,
        },
        impacts: {
          topPositiveContributors: [],
          topNegativeContributors: [],
        },
        overallRisk: 0,
        dimensions: {
          strategic: { score: 0, metrics: { overdueCSF: 0, subKraDelay: 0 } },
          execution: { score: 0, metrics: { scheduleVariance: 0, deliverableDelay: 0, qualityRework: 0 } },
          operational: { score: 0, metrics: { blockedDependencies: 0, workloadImbalance: 0, collaborationIssues: 0 } },
          governance: { score: 0, metrics: { documentationGaps: 0 } },
        },
        metadata: {
          framework: "PROJECT_HEALTH_V1_NO_BUDGET",
          version: "1.1",
        }
      };
    }

    const totalTasks = rawTasks.length;
    const completedTasks = rawTasks.filter((t) => {
      const s = t.status?.toLowerCase() || "";
      return s === "completed" || s === "done";
    }).length;
    
    // 1. CSF Completion Rate
    const csfIds = Array.from(new Set(rawTasks.map((t) => t.csfId).filter(Boolean)));
    let csfCompletion = 100;
    if (csfIds.length > 0) {
      let completedCsfs = 0;
      csfIds.forEach((id) => {
        const tasksForCsf = rawTasks.filter((t) => t.csfId === id);
        const allCompleted = tasksForCsf.every((t) => {
          const s = t.status?.toLowerCase() || "";
          return s === "completed" || s === "done";
        });
        if (allCompleted) completedCsfs++;
      });
      csfCompletion = Math.round((completedCsfs / csfIds.length) * 100);
    }

    // 2. Sub-KRA Completion Rate
    const subKraCompletion = Math.round((completedTasks / totalTasks) * 100);

    // 3. Deliverable Completion
    const deliverableCompletion = Math.round((completedTasks / totalTasks) * 100);

    // 4. Quality Score
    const tasksWithRework = rawTasks.filter((t) => (t.reworkCount && t.reworkCount > 0) || t.status?.toLowerCase() === "rejected").length;
    const qualityScore = Math.max(0, Math.round((1 - tasksWithRework / totalTasks) * 100));

    // 5. On-Time Delivery
    const completedOnTime = rawTasks.filter((t) => {
      const s = t.status?.toLowerCase() || "";
      if (s !== "completed" && s !== "done") return false;
      if (!t.completedAt) return true; // Assume on-time if no completedAt but marked complete
      return new Date(t.completedAt) <= new Date(t.deadline || t.dueDate);
    }).length;
    const onTimeDelivery = completedTasks > 0 ? Math.round((completedOnTime / completedTasks) * 100) : 100;

    // 6. Risk Health: We'll calculate overallRisk first, and set riskHealth = 100 - overallRisk
    
    // 7. Workload Balance
    const assigneeCounts: Record<string, number> = {};
    rawTasks.forEach((t) => {
      t.assigneeIds?.forEach((id: string) => {
        assigneeCounts[id] = (assigneeCounts[id] || 0) + 1;
      });
    });
    const counts = Object.values(assigneeCounts);
    let workloadBalance = 100;
    if (counts.length > 1) {
      const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
      const variance = counts.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / counts.length;
      const stdDev = Math.sqrt(variance);
      workloadBalance = Math.max(0, Math.min(100, Math.round(100 - (stdDev / (mean || 1)) * 30)));
    }

    // 8. Collaboration Score
    const collaborativeTasks = rawTasks.filter((t) => (t.assigneeIds?.length || 0) > 1 || t.comments > 0).length;
    const collaborationScore = Math.round((collaborativeTasks / totalTasks) * 100);

    // 9. Documentation Score
    const documentedTasks = rawTasks.filter((t) => t.description && t.description.trim().length > 10).length;
    const documentationScore = Math.round((documentedTasks / totalTasks) * 100);

    // 10. Granularity Score
    const granularTasks = rawTasks.filter((t) => (t.expectedOutcome?.length || 0) > 0).length;
    const granularityScore = Math.round((granularTasks / totalTasks) * 100);

    // Calculate Risk Scorecard dimensions dynamically
    const strategicRisk = Math.round(100 - (csfCompletion * 0.6 + subKraCompletion * 0.4));
    
    const overdueTasks = rawTasks.filter((t) => {
      const s = t.status?.toLowerCase() || "";
      return s !== "completed" && s !== "done" && new Date(t.deadline || t.dueDate) < new Date();
    }).length;
    const delayRatio = overdueTasks / totalTasks;
    const executionRisk = Math.min(100, Math.round((delayRatio * 60) + (100 - qualityScore) * 0.4));
    
    const blockedTasks = rawTasks.filter((t) => t.status?.toLowerCase() === "blocked").length;
    const blockedRatio = blockedTasks / totalTasks;
    const operationalRisk = Math.min(100, Math.round((blockedRatio * 70) + (100 - workloadBalance) * 0.3));
    
    const governanceRisk = Math.round(100 - (documentationScore * 0.6 + granularityScore * 0.4));

    const overallRisk = Math.min(100, Math.round(
      strategicRisk * 0.4 +
      executionRisk * 0.3 +
      operationalRisk * 0.25 +
      governanceRisk * 0.05
    ));

    const riskHealth = 100 - overallRisk;

    const metrics: Record<string, number> = {
      csfCompletion,
      subKraCompletion,
      deliverableCompletion,
      qualityScore,
      onTimeDelivery,
      riskHealth,
      workloadBalance,
      collaborationScore,
      documentationScore,
      granularityScore,
    };

    // Calculate Pillars
    const strategicExecution = Math.round(csfCompletion * 0.625 + subKraCompletion * 0.375);
    const deliveryPerformance = Math.round(deliverableCompletion * 0.33 + qualityScore * 0.33 + onTimeDelivery * 0.34);
    const operationalHealth = Math.round(riskHealth * 0.5 + workloadBalance * 0.25 + collaborationScore * 0.25);
    const governance = Math.round(documentationScore * 0.6 + granularityScore * 0.4);

    const overallHealth = Math.round(
      strategicExecution * 0.4 +
      deliveryPerformance * 0.3 +
      operationalHealth * 0.2 +
      governance * 0.1
    );

    let status = "STABLE";
    if (overallHealth >= 90) status = "EXCELLENT";
    else if (overallHealth >= 75) status = "HEALTHY";
    else if (overallHealth >= 60) status = "STABLE";
    else if (overallHealth >= 45) status = "ATTENTION_NEEDED";
    else if (overallHealth >= 30) status = "AT_RISK";
    else status = "CRITICAL";

    // Calculate Impacts
    const list = Object.entries(metrics).map(([key, score]) => {
      const row = healthTableData.find((r) => r.key === key);
      const weight = row ? row.metricWeight : 10;
      return {
        key,
        label: row ? row.metric : key,
        score,
        contribution: round((score / 100) * weight),
        weight,
      };
    });

    const topPositiveContributors = list
      .filter((item) => item.score >= 75)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const topNegativeContributors = list
      .filter((item) => item.score < 75)
      .map((item) => ({
        ...item,
        impact: round((1 - item.score / 100) * item.weight),
      }))
      .sort((a, b) => b.impact - a.impact)
      .slice(0, 3);

    return {
      overallHealth,
      status,
      metrics,
      pillars: {
        strategicExecution,
        deliveryPerformance,
        operationalHealth,
        governance,
      },
      impacts: {
        topPositiveContributors,
        topNegativeContributors,
      },
      overallRisk,
      dimensions: {
        strategic: { score: strategicRisk, metrics: { overdueCSF: 100 - csfCompletion, subKraDelay: 100 - subKraCompletion } },
        execution: { score: executionRisk, metrics: { scheduleVariance: 100 - onTimeDelivery, deliverableDelay: Math.round(delayRatio * 100), qualityRework: 100 - qualityScore } },
        operational: { score: operationalRisk, metrics: { blockedDependencies: Math.round(blockedRatio * 100), workloadImbalance: 100 - workloadBalance, collaborationIssues: 100 - collaborationScore } },
        governance: { score: governanceRisk, metrics: { documentationGaps: 100 - documentationScore } },
      },
      metadata: {
        framework: "PROJECT_HEALTH_V1_NO_BUDGET",
        version: "1.1",
      }
    };
  }, [rawTasks, csfs]);

  const projectHealth = computedHealth;
  const projectRisk = computedHealth;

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

      setRawTasks(Array.isArray(apiTasks) ? apiTasks : []);
    } catch (err) {
      console.error("Failed to fetch tasks for status:", err);
      setRawTasks([]);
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
        getProjectCSFs(projectId),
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
        csfsRes,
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
      setCsfs(Array.isArray(csfsRes) ? csfsRes : []);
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
    const counts: Record<string, number> = {};
    rawTasks.forEach((task: any) => {
      const status = task.status?.toLowerCase().replace(/_/g, "-") || "";
      if (status === "blocked") {
        const type = task.blockerType || "OTHER";
        counts[type] = (counts[type] || 0) + 1;
      }
    });

    return Object.entries(counts).map(([type, count]) => ({
      name: labels[type] || type,
      value: count,
    }));
  };

  const prepareAllRiskHeatmapData = () => {
    if (csfs.length === 0) return [];
    
    return csfs.map((csf: any) => {
      const id = csf.id || csf._id;
      const name = csf.objective || csf.name || `CSF ${id.slice(0, 6)}`;
      
      const csfTasks = rawTasks.filter((t) => t.csfId === id);
      let riskScore = 10;
      if (csfTasks.length > 0) {
        const blockedTasks = csfTasks.filter((t) => t.status?.toLowerCase() === "blocked").length;
        const highPriorityTasks = csfTasks.filter((t) => t.priority?.toLowerCase() === "high" || t.priority?.toLowerCase() === "critical").length;
        const overdueTasks = csfTasks.filter((t) => {
          return t.status?.toLowerCase() !== "completed" && t.status?.toLowerCase() !== "done" && new Date(t.deadline || t.dueDate) < new Date();
        }).length;
        const rawScore = (blockedTasks * 45 + overdueTasks * 40 + highPriorityTasks * 15) / csfTasks.length;
        riskScore = Math.max(10, Math.min(100, Math.round(rawScore)));
      }
      return {
        id,
        name,
        risk: riskScore,
      };
    });
  };

  const prepareAllCascadeRiskData = () => {
    const relevantTasks = rawTasks.filter((t) => t.level === 0 || t.status === "blocked" || t.priority === "high");
    
    if (relevantTasks.length === 0) return [];

    return relevantTasks.map((task: any) => {
      const id = task.id || task._id;
      const name = task.title || `Task ${id.slice(0, 6)}`;
      
      const isBlocked = task.status?.toLowerCase() === "blocked";
      const isOverdue = task.status?.toLowerCase() !== "completed" && task.status?.toLowerCase() !== "done" && new Date(task.deadline || task.dueDate) < new Date();
      const isHigh = task.priority?.toLowerCase() === "high" || task.priority?.toLowerCase() === "critical";
      
      const score = (isBlocked ? 50 : 0) + (isOverdue ? 30 : 0) + (isHigh ? 20 : 0);
      const affectedTasksCount = rawTasks.filter((t) => t.parentTaskId === id).length;

      return {
        id,
        name,
        affected: affectedTasksCount,
        riskScore: Math.max(10, Math.min(100, score)),
      };
    });
  };

  const prepareTimelineData = () => {
    const now = new Date();
    return rawTasks
      .map((task: any) => {
        const deadline = new Date(task.deadline || task.dueDate);
        const refDate = (task.status === "completed" || task.status === "done") && task.completedAt ? new Date(task.completedAt) : now;
        const diffTime = refDate.getTime() - deadline.getTime();
        const varianceDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        return {
          name: task.title?.slice(0, 15) || "Unnamed",
          variance: Math.max(0, varianceDays),
        };
      })
      .filter((item) => item.variance > 0)
      .slice(0, 12);
  };

  const prepareNegotiators = () => {
    const counts: Record<string, number> = {};
    rawTasks.forEach((task: any) => {
      const s = task.status?.toLowerCase() || "";
      if (s === "negotiation" || (task.negotiationCount && task.negotiationCount > 0)) {
        const name = task.assignee || "Unassigned";
        counts[name] = (counts[name] || 0) + (task.negotiationCount || 1);
      }
    });
    return Object.entries(counts).map(([name, negotiations]) => ({
      userId: name,
      negotiations,
    })).sort((a, b) => b.negotiations - a.negotiations);
  };

  const renderRiskMatrix = (type: "csf" | "cascade") => {
    const dataItems = type === "csf" ? prepareAllRiskHeatmapData() : prepareAllCascadeRiskData();
    const matrixCells = Array(5).fill(null).map(() => Array(5).fill(null).map(() => [] as any[]));

    (dataItems as any[]).forEach((item: any, idx) => {
      const score = type === "csf" ? item.risk : item.riskScore;
      const { likelihood, impact } = mapScoreToCoordinates(score, idx);
      const rIdx = 5 - likelihood;
      const cIdx = impact - 1;
      matrixCells[rIdx][cIdx].push(item);
    });

    return (
      <div className="flex flex-col h-[320px] justify-between">
        <div className="flex flex-1">
          {/* Y Axis Label */}
          <div className="flex items-center justify-center w-6">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider -rotate-90 whitespace-nowrap">
              Likelihood
            </p>
          </div>

          {/* Matrix Grid */}
          <div className="flex-1 flex flex-col border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            {/* 5 Rows */}
            {Array(5).fill(null).map((_, rIdx) => {
              const likelihood = 5 - rIdx;
              const rowLabels = ["Almost Certain", "Likely", "Possible", "Unlikely", "Rare"];
              const rowLabel = rowLabels[rIdx];

              return (
                <div key={rIdx} className="flex flex-1 border-b last:border-b-0 border-gray-200">
                  {/* Row Header */}
                  <div className="w-20 flex-shrink-0 flex items-center justify-end pr-2 bg-gray-100 border-r border-gray-200 text-right">
                    <span className="text-[8px] text-gray-505 font-semibold leading-tight">
                      {likelihood} - {rowLabel}
                    </span>
                  </div>

                  {/* 5 Cells */}
                  <div className="flex-1 grid grid-cols-5 h-full">
                    {Array(5).fill(null).map((_, cIdx) => {
                      const impact = cIdx + 1;
                      const cellColor = getCellBgColor(likelihood, impact);
                      const itemsInCell = matrixCells[rIdx][cIdx];
                      const impactLabels = ["Negligible", "Minor", "Moderate", "Major", "Critical"];
                      const impactLabel = impactLabels[cIdx];

                      return (
                        <div
                          key={cIdx}
                          className="border-r last:border-r-0 border-gray-200 flex flex-col justify-center items-center relative overflow-hidden hover:overflow-visible hover:z-50 transition-all group/cell"
                          style={{
                            backgroundColor: cellColor.bg,
                            borderColor: cellColor.border,
                          }}
                        >
                          {itemsInCell.length > 0 ? (
                            <div className="flex flex-wrap gap-1 justify-center items-center h-full max-h-full overflow-y-auto group-hover/cell:overflow-visible p-1">
                              {itemsInCell.map((item: any, idx) => {
                                const score = type === "csf" ? item.risk : item.riskScore;
                                const displayName = item.name.length > 12 ? `${item.name.slice(0, 9)}...` : item.name;

                                const scoreVal = likelihood * impact;
                                let riskLevel = "";
                                let positionInsight = "";
                                if (scoreVal >= 15) {
                                  riskLevel = "Critical";
                                  positionInsight = "Critical risk location. Requires immediate containment action.";
                                } else if (scoreVal >= 9) {
                                  riskLevel = "High";
                                  positionInsight = "High risk location. Regular status reviews and mitigation needed.";
                                } else if (scoreVal >= 4) {
                                  riskLevel = "Medium";
                                  positionInsight = "Medium risk location. Monitor progress to prevent worsening.";
                                } else {
                                  riskLevel = "Low";
                                  positionInsight = "Low risk location. Acceptable risk level; standard tracking.";
                                }

                                return (
                                  <div
                                    key={idx}
                                    className="text-[9px] font-bold px-1.5 py-0.5 rounded cursor-pointer relative group flex items-center justify-center bg-white shadow-sm hover:scale-110 transition-transform whitespace-nowrap"
                                    style={{
                                      color: cellColor.text,
                                      border: `1px solid ${cellColor.border}`,
                                    }}
                                  >
                                    {displayName}

                                    {/* Hover Tooltip */}
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
                                      <div className="bg-gray-900 text-white text-[10px] rounded-lg p-2 shadow-lg w-44 text-left leading-tight whitespace-normal">
                                        <p className="font-bold text-[10px] border-b border-gray-700 pb-1.5 mb-1">{item.name}</p>
                                        <p className="text-[9px] text-gray-300">
                                          <span className="font-medium">Grid Position:</span> L{likelihood} &times; I{impact} ({rowLabel} &times; {impactLabel})
                                        </p>
                                        <p className="text-[9px] text-gray-300">
                                          <span className="font-medium">Risk Score:</span> {score}% ({riskLevel})
                                        </p>
                                        <p className="text-[8px] text-amber-400 font-light mt-1 pt-1 border-t border-gray-800">
                                          {positionInsight}
                                        </p>
                                        {item.affected !== undefined && (
                                          <p className="text-[8px] text-blue-300 mt-0.5">Affects {item.affected} tasks</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : null}

                          <span className="absolute bottom-0.5 right-1 text-[8px] text-gray-400 opacity-0 group-hover/cell:opacity-100 pointer-events-none font-mono">
                            {likelihood},{impact}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* X Axis Impact Header */}
            <div className="flex h-8 border-t border-gray-200 bg-gray-100 flex-shrink-0">
              <div className="w-20 border-r border-gray-200 flex-shrink-0" />
              <div className="flex-1 grid grid-cols-5">
                {["Negligible", "Minor", "Moderate", "Major", "Critical"].map((label, cIdx) => (
                  <div
                    key={cIdx}
                    className="border-r last:border-r-0 border-gray-200 flex flex-col justify-center items-center text-center p-0.5"
                  >
                    <span className="text-[8px] font-bold text-gray-600 font-mono leading-tight">
                      {cIdx + 1}
                    </span>
                    <span className="text-[8px] text-gray-500 leading-tight truncate w-full">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* X Axis Label */}
        <div className="text-center font-bold text-[10px] text-gray-400 uppercase tracking-wider mt-2">
          Impact
        </div>
      </div>
    );
  };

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
    const healthScoreStr = projectHealth.overallHealth?.toString() || "0";
    const healthFontSize = healthScoreStr.length >= 6 ? "text-xl" : healthScoreStr.length >= 5 ? "text-2xl" : "text-3xl";

    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="space-y-4"
      >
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
                <span className={`font-extrabold ${healthFontSize}`} style={{ color: themeColors.textPrimary }}>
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
                          <span className={`font-bold px-2 py-0.5 rounded-full ${score >= 85 ? "text-green-600 bg-green-50" :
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
      </motion.div>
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
    const riskScoreStr = `${projectRisk.overallRisk || 0}%`;
    const riskFontSize = riskScoreStr.length >= 6 ? "text-xl" : riskScoreStr.length >= 5 ? "text-2xl" : "text-3xl";

    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="space-y-4"
      >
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
                <span className={`font-extrabold ${riskFontSize}`} style={{ color: themeColors.textPrimary }}>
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
                    const dimensionObj = (projectRisk.dimensions as any)?.[item.dimension];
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
                          <span className={`font-bold px-2 py-0.5 rounded-full ${score >= 75 ? "text-red-600 bg-red-50" :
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
      </motion.div>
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
                value: `${computedMetrics.efficiency}%`,
                color: themeColors.success,
              },
              {
                label: "Rework Rate",
                value: `${(computedMetrics.reworkRate * 100).toFixed(1)}%`,
                color: themeColors.danger,
              },
              {
                label: "Avg Acceptance Speed",
                value: formatHours(computedMetrics.acceptHours),
                color: themeColors.primary,
              },
              {
                label: "Avg Start Delay",
                value: formatHours(computedMetrics.startDelayHours),
                color: themeColors.warning,
              },
              {
                label: "Time Lost to Blockers",
                value: formatHours(computedMetrics.lostHours),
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

          {/* Row 3: Stacked Heatmaps (one per row) for more space */}
          <div className="grid grid-cols-1 gap-6">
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
                    CSF Risk Matrix (Likelihood vs Impact)
                  </h3>
                </div>
                {renderRiskMatrix("csf")}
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
                    Cascade Risk Matrix (Likelihood vs Impact)
                  </h3>
                </div>
                {renderRiskMatrix("cascade")}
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

          {/* Row 5: Top Negotiators (Expanded to full width) */}
          {prepareNegotiators().length > 0 && (
            <div
              className="rounded-xl p-3"
              style={{
                backgroundColor: themeColors.surface,
                border: `1px solid ${themeColors.border}`,
              }}
            >
              <div className="flex items-center gap-1.5 mb-3">
                <Users size={14} style={{ color: themeColors.primary }} />
                <h3
                  className="text-sm font-semibold"
                  style={{ color: themeColors.textPrimary }}
                >
                  Top Negotiators
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {prepareNegotiators()
                  .slice(0, 8)
                  .map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center py-2 px-3 rounded-lg border"
                      style={{
                        backgroundColor: `${themeColors.warning}05`,
                        borderColor: `${themeColors.warning}20`,
                      }}
                    >
                      <span
                        className="text-xs truncate max-w-[120px] font-semibold text-gray-700"
                      >
                        User {item.userId?.slice(0, 8)}
                      </span>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-full"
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
        </>
      )}

      {subTab === "health" && renderHealthScorecard()}

      {subTab === "risk" && renderRiskScorecard()}
    </div>
  );
};

export default AnalyticsTab;
