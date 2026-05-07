import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  Download,
  Clock,
  Shield,
  Users,
  GitBranch,
  Calendar,
  Activity,
  Zap,
  Loader2
} from 'lucide-react';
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
  getLastMinuteSubmissions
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
// COLOR THEME
// ============================================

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
  success: "rgb(76, 125, 80)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(183, 84, 87)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.12)",
  divider: "rgba(139, 105, 73, 0.06)",
  shadow: "rgba(0, 0, 0, 0.05)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
};

// MAIN COMPONENT

const AnalyticsTab: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('month');
  const [activeSection, setActiveSection] = useState('overview');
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
    lastMinuteSubmissions: []
  });

  // ============================================
  // HELPER FUNCTION TO SAFELY EXTRACT DATA
  // ============================================

  const safeExtract = (response: any, defaultValue: any = []) => {
    try {
      if (!response) return defaultValue;
      if (response.data?.data !== undefined) return response.data.data;
      if (response.data !== undefined) return response.data;
      return response;
    } catch (err) {
      console.error('Error extracting data:', err);
      return defaultValue;
    }
  };

  // ============================================
  // DATA FETCHING
  // ============================================

  const fetchAllAnalytics = useCallback(async () => {
    if (!projectId) {
      console.error('No projectId found in URL params');
      setError('Project ID not found in URL');
      setLoading(false);
      return;
    }

    console.log('Fetching analytics for project:', projectId);
    setLoading(true);
    setError(null);

    try {
      // Fetch all data in parallel with error handling for each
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
        getLastMinuteSubmissions(projectId)
      ]);

      // Extract data from settled promises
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
        lastMinute
      ] = results.map(result => {
        if (result.status === 'fulfilled') {
          return safeExtract(result.value, {});
        }
        console.error('Failed API call:', result.reason);
        return {};
      });

      setData({
        taskStateDistribution: Array.isArray(stateDist) ? stateDist : [],
        workflowFunnel: workflowFunnel || {},
        executionEfficiency: execEfficiency || {},
        blockerDistribution: Array.isArray(blockerDist) ? blockerDist : [],
        avgBlockResolution: avgBlockTime || {},
        criticalBlockingTasks: Array.isArray(criticalBlocks) ? criticalBlocks : [],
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
        lastMinuteSubmissions: Array.isArray(lastMinute) ? lastMinute : []
      });

      console.log('Analytics data loaded successfully');
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      setError('Failed to load analytics data. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchAllAnalytics();
    } else {
      setLoading(false);
      setError('Project ID not found in URL. Please navigate from a valid project.');
    }
  }, [projectId, fetchAllAnalytics]);

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const getRiskLevel = (score: number) => {
    if (score >= 70) return { label: 'Critical', color: colors.danger };
    if (score >= 40) return { label: 'High', color: colors.warning };
    if (score >= 20) return { label: 'Medium', color: colors.info };
    return { label: 'Low', color: colors.success };
  };

  const formatHours = (hours: number) => {
    if (!hours && hours !== 0) return '0 hours';
    if (hours < 24) return `${Math.round(hours)} hours`;
    return `${(hours / 24).toFixed(1)} days`;
  };

  // ============================================
  // RENDER COMPONENTS
  // ============================================

  const renderLoadingState = () => (
    <div className="flex items-center justify-center h-96">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: colors.primary }} />
        <p style={{ color: colors.textSecondary }}>Loading analytics data...</p>
      </div>
    </div>
  );

  const renderErrorState = () => (
    <div className="flex items-center justify-center h-96">
      <div className="text-center">
        <AlertTriangle className="w-12 h-12 mx-auto mb-4" style={{ color: colors.danger }} />
        <p className="text-lg font-medium mb-2" style={{ color: colors.textPrimary }}>Failed to Load Data</p>
        <p style={{ color: colors.textSecondary }}>{error}</p>
        <button
          onClick={() => fetchAllAnalytics()}
          className="mt-4 px-4 py-2 rounded-lg flex items-center gap-2 mx-auto"
          style={{ backgroundColor: colors.primary, color: 'white' }}
        >
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    </div>
  );

  const renderHeader = () => (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl shadow-lg p-6 mb-6"
      style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>Project Analytics</h2>
          <p style={{ color: colors.textSecondary }}>Comprehensive insights and performance metrics</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            {(['week', 'month', 'quarter'] as const).map((range) => (
              <motion.button
                key={range}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setTimeRange(range)}
                className="px-4 py-2 rounded-xl font-medium capitalize transition-all"
                style={{
                  backgroundColor: timeRange === range ? colors.primary : 'transparent',
                  color: timeRange === range ? 'white' : colors.textSecondary,
                  border: `1px solid ${timeRange === range ? colors.primary : colors.border}`
                }}
              >
                {range}
              </motion.button>
            ))}
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
            style={{ backgroundColor: colors.highlight, color: colors.textPrimary, border: `1px solid ${colors.border}` }}
          >
            <Download size={18} />
            Export
          </motion.button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b" style={{ borderBottomColor: colors.divider }}>
        {[
          { id: 'overview', label: 'Overview', icon: <Activity size={16} /> },
          { id: 'workflow', label: 'Workflow Health', icon: <GitBranch size={16} /> },
          { id: 'blockers', label: 'Blockers', icon: <Shield size={16} /> },
          { id: 'performance', label: 'Team Performance', icon: <Users size={16} /> },
          { id: 'risks', label: 'Risks', icon: <AlertTriangle size={16} /> },
          { id: 'timeline', label: 'Timeline', icon: <Calendar size={16} /> }
        ].map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-t-lg font-medium transition-all"
            style={{
              backgroundColor: activeSection === section.id ? colors.highlight : 'transparent',
              color: activeSection === section.id ? colors.primary : colors.textSecondary,
              borderBottom: activeSection === section.id ? `2px solid ${colors.primary}` : 'none'
            }}
          >
            {section.icon}
            {section.label}
          </button>
        ))}
      </div>
    </motion.div>
  );

  const renderOverview = () => {
    const efficiency = data.executionEfficiency;
    const blockedTime = data.totalBlockedTime;
    const rework = data.reworkRate;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: 'Execution Efficiency',
            value: `${efficiency?.efficiency || 0}%`,
            target: 'Target: 85%',
            icon: <Zap size={24} />,
            color: colors.success
          },
          {
            label: 'Time Lost to Blockers',
            value: formatHours(blockedTime?.lostHours || 0),
            target: `${blockedTime?.lostDays || 0} days total`,
            icon: <Clock size={24} />,
            color: colors.warning
          },
          {
            label: 'Rework Rate',
            value: `${((rework?.reworkRate || 0) * 100).toFixed(1)}%`,
            target: `${rework?.totalRejected || 0} rejections`,
            icon: <RefreshCw size={24} />,
            color: colors.danger
          },
          {
            label: 'Avg Acceptance Speed',
            value: formatHours(data.avgAcceptanceTime?.averageAcceptanceHours || 0),
            target: `${data.avgAcceptanceTime?.samples || 0} samples`,
            icon: <TrendingUp size={24} />,
            color: colors.info
          }
        ].map((metric, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="rounded-2xl p-6"
            style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-xl" style={{ backgroundColor: `${metric.color}15` }}>
                <div style={{ color: metric.color }}>{metric.icon}</div>
              </div>
            </div>
            <p className="text-2xl font-bold mb-1" style={{ color: colors.textPrimary }}>{metric.value}</p>
            <p className="text-sm mb-2" style={{ color: colors.textSecondary }}>{metric.label}</p>
            <p className="text-xs" style={{ color: colors.textTertiary }}>{metric.target}</p>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderWorkflowHealth = () => {
    const stateDist = data.taskStateDistribution;
    const funnel = data.workflowFunnel;
    const statusOrder = ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'SUBMITTED', 'UNDER_REVIEW', 'COMPLETED'];
    const maxCount = Math.max(...Object.values(funnel).filter(v => typeof v === 'number') as number[], 1);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* State Distribution */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Task State Distribution</h3>
          <div className="space-y-3">
            {stateDist.length > 0 ? stateDist.map((item: any, idx: number) => {
              const total = stateDist.reduce((sum: number, s: any) => sum + (s.count || 0), 0);
              const percentage = total > 0 ? ((item.count || 0) / total) * 100 : 0;
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: colors.textSecondary }}>{item.status}</span>
                    <span style={{ color: colors.textPrimary }}>{item.count || 0} ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: colors.primary }}
                    />
                  </div>
                </div>
              );
            }) : (
              <p style={{ color: colors.textTertiary }}>No task data available</p>
            )}
          </div>
        </div>

        {/* Workflow Funnel */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Workflow Funnel</h3>
          <div className="space-y-4">
            {statusOrder.map((status, idx) => {
              const count = funnel[status] || 0;
              const percentage = (count / maxCount) * 100;
              return (
                <div key={status}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: colors.textSecondary }}>{status.replace('_', ' ')}</span>
                    <span style={{ color: colors.textPrimary }}>{count}</span>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.6, delay: idx * 0.1 }}
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: idx === statusOrder.length - 1 ? colors.success : colors.primary,
                        width: `${percentage}%`
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team Performance Metrics */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Team Performance</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: colors.textSecondary }}>Avg Acceptance Time</span>
                <span style={{ color: colors.textPrimary }}>{formatHours(data.avgAcceptanceTime?.averageAcceptanceHours || 0)}</span>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: colors.textSecondary }}>Avg Start Delay</span>
                <span style={{ color: colors.textPrimary }}>{formatHours(data.avgStartDelay?.averageStartDelayHours || 0)}</span>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: colors.textSecondary }}>Rework Rate</span>
                <span style={{ color: colors.textPrimary }}>{((data.reworkRate?.reworkRate || 0) * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Negotiation Frequency */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Top Negotiators</h3>
          <div className="space-y-3">
            {data.negotiationFrequency.length > 0 ? data.negotiationFrequency.slice(0, 5).map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center">
                <span className="text-sm" style={{ color: colors.textSecondary }}>User {item.userId?.slice(0, 8) || 'Unknown'}</span>
                <span className="text-sm font-medium" style={{ color: colors.warning }}>{item.negotiations || 0} negotiations</span>
              </div>
            )) : (
              <p className="text-sm" style={{ color: colors.textTertiary }}>No negotiation data available</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderBlockers = () => {
    const blockerDist = data.blockerDistribution;
    const criticalTasks = data.criticalBlockingTasks;
    const missingReqs = data.missingRequirements;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Blocker Distribution */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Blocker Type Distribution</h3>
          <div className="space-y-3">
            {blockerDist.length > 0 ? blockerDist.map((item: any, idx: number) => {
              const total = blockerDist.reduce((sum: number, b: any) => sum + (b.count || 0), 0);
              const percentage = total > 0 ? ((item.count || 0) / total) * 100 : 0;
              const labels: Record<string, string> = {
                'DEPENDENCY_TASK': 'Dependency',
                'REQUIREMENTS_MISSING': 'Requirements',
                'EXTERNAL_DEPENDENCY': 'External',
                'OTHER': 'Other'
              };
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: colors.textSecondary }}>{labels[item.blockerType] || item.blockerType}</span>
                    <span style={{ color: colors.textPrimary }}>{percentage.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: colors.danger }}
                    />
                  </div>
                </div>
              );
            }) : (
              <p style={{ color: colors.textTertiary }}>No blocker data available</p>
            )}
          </div>
          <div className="mt-4 pt-4 border-t" style={{ borderTopColor: colors.divider }}>
            <div className="flex justify-between text-sm">
              <span style={{ color: colors.textSecondary }}>Avg Resolution Time</span>
              <span style={{ color: colors.textPrimary }}>{formatHours(data.avgBlockResolution?.averageHours || 0)}</span>
            </div>
          </div>
        </div>

        {/* Critical Blocking Tasks */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Critical Blocking Tasks</h3>
          <div className="space-y-3">
            {criticalTasks.length > 0 ? criticalTasks.slice(0, 5).map((task: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center">
                <span className="text-sm" style={{ color: colors.textSecondary }}>Task {task.blockedByTaskId?.slice(0, 8) || 'Unknown'}</span>
                <span className="text-sm font-medium" style={{ color: colors.danger }}>Blocks {task.blockedCount || 0} tasks</span>
              </div>
            )) : (
              <p className="text-sm" style={{ color: colors.textTertiary }}>No critical blocking tasks</p>
            )}
          </div>
        </div>

        {/* Missing Requirements */}
        <div className="lg:col-span-2 rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Most Common Missing Requirements</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(missingReqs).length > 0 ? Object.entries(missingReqs).slice(0, 6).map(([req, count]: [string, any], idx: number) => (
              <div key={idx} className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                <span className="text-sm" style={{ color: colors.textSecondary }}>{req}</span>
                <span className="text-sm font-medium px-2 py-1 rounded" style={{ backgroundColor: `${colors.warning}20`, color: colors.warning }}>
                  {count} tasks
                </span>
              </div>
            )) : (
              <p className="text-sm col-span-2" style={{ color: colors.textTertiary }}>No missing requirements data available</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderRisks = () => {
    const heatmap = data.riskHeatmap;
    const cascadeRisks = data.cascadeRisk;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Heatmap */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>CSF Risk Heatmap</h3>
          <div className="space-y-3">
            {Object.entries(heatmap).length > 0 ? Object.entries(heatmap).slice(0, 6).map(([csfId, csf]: [string, any], idx: number) => {
              const riskLevel = getRiskLevel(csf?.averageRisk || 0);
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: colors.textSecondary }}>CSF {csfId?.slice(0, 8)}</span>
                    <span style={{ color: riskLevel.color }}>{riskLevel.label} ({csf?.averageRisk || 0})</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(csf?.averageRisk || 0, 100)}%` }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: riskLevel.color }}
                    />
                  </div>
                </div>
              );
            }) : (
              <p style={{ color: colors.textTertiary }}>No risk data available</p>
            )}
          </div>
        </div>

        {/* Cascade Risk */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Cascade Failure Risk</h3>
          <div className="space-y-3">
            {cascadeRisks.length > 0 ? cascadeRisks.slice(0, 5).map((risk: any, idx: number) => {
              const riskLevel = getRiskLevel(risk.cascadeRisk || 0);
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: colors.textSecondary }}>Task {risk.taskId?.slice(0, 8)}</span>
                    <span style={{ color: riskLevel.color }}>{risk.affectedTasks || 0} tasks affected</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${risk.cascadeRisk || 0}%` }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: riskLevel.color }}
                    />
                  </div>
                </div>
              );
            }) : (
              <p style={{ color: colors.textTertiary }}>No cascade risk data available</p>
            )}
          </div>
        </div>

        {/* Dependency Depths */}
        <div className="lg:col-span-2 rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Dependency Chain Depths</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: `1px solid ${colors.divider}` }}>
                  <th className="text-left py-2 px-3" style={{ color: colors.textSecondary }}>Task</th>
                  <th className="text-left py-2 px-3" style={{ color: colors.textSecondary }}>Dependency Depth</th>
                  <th className="text-left py-2 px-3" style={{ color: colors.textSecondary }}>Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {data.dependencyDepths.length > 0 ? data.dependencyDepths.slice(0, 10).map((dep: any, idx: number) => {
                  const depth = dep.dependencyDepth || 0;
                  const riskColor = depth > 3 ? colors.danger : depth > 1 ? colors.warning : colors.success;
                  return (
                    <tr key={idx} style={{ borderBottom: `1px solid ${colors.divider}` }}>
                      <td className="py-2 px-3" style={{ color: colors.textPrimary }}>{dep.title?.slice(0, 30) || 'Unknown'}</td>
                      <td className="py-2 px-3">
                        <span className="px-2 py-1 rounded text-xs" style={{ backgroundColor: `${riskColor}20`, color: riskColor }}>
                          Level {depth}
                        </span>
                      </td>
                      <td className="py-2 px-3" style={{ color: depth > 3 ? colors.danger : colors.textSecondary }}>
                        {depth > 3 ? 'High Risk' : depth > 1 ? 'Moderate' : 'Low Risk'}
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={3} className="py-4 text-center" style={{ color: colors.textTertiary }}>No dependency data available</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderTimeline = () => {
    const variance = data.timelineVariance;
    const blockedTime = data.totalBlockedTime;
    const granularity = data.outcomeGranularity;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Schedule Variance */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Schedule Variance</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {variance.length > 0 ? variance.slice(0, 10).map((item: any, idx: number) => {
              const varianceDays = item.variance?.varianceDays || 0;
              const isDelayed = varianceDays > 0;
              return (
                <div key={idx} className="p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium" style={{ color: colors.textPrimary }}>{item.title?.slice(0, 30) || 'Unknown'}</span>
                    <span className={`text-sm ${isDelayed ? 'text-red-500' : 'text-green-500'}`}>
                      {isDelayed ? `+${varianceDays.toFixed(1)}d` : `${varianceDays.toFixed(1)}d`}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs" style={{ color: colors.textTertiary }}>
                    <span>Planned: {item.variance?.plannedDays || 0}d</span>
                    <span>Actual: {item.variance?.actualDays || 0}d</span>
                  </div>
                </div>
              );
            }) : (
              <p style={{ color: colors.textTertiary }}>No variance data available</p>
            )}
          </div>
        </div>

        {/* Time Lost to Blockers */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Time Lost to Blockers</h3>
          <div className="text-center p-6">
            <div className="text-4xl font-bold mb-2" style={{ color: colors.warning }}>
              {formatHours(blockedTime?.lostHours || 0)}
            </div>
            <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>total time lost</p>
            <div className="text-sm" style={{ color: colors.textTertiary }}>
              Equivalent to {Math.ceil((blockedTime?.lostDays || 0) / 5)} working weeks
            </div>
          </div>
        </div>

        {/* Outcome Granularity */}
        <div className="lg:col-span-2 rounded-2xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.textPrimary }}>Outcome Granularity Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {granularity.length > 0 ? granularity.slice(0, 6).map((item: any, idx: number) => {
              const categoryColors: Record<string, string> = {
                'TOO_VAGUE': colors.danger,
                'NORMAL': colors.success,
                'OVER_FRAGMENTED': colors.warning
              };
              return (
                <div key={idx} className="p-4 rounded-xl" style={{ backgroundColor: colors.highlight }}>
                  <p className="font-medium mb-2" style={{ color: colors.textPrimary }}>{item.title?.slice(0, 40) || 'Unknown'}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm" style={{ color: colors.textSecondary }}>{item.outcomeCount || 0} outcomes</span>
                    <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: `${categoryColors[item.category] || colors.info}20`, color: categoryColors[item.category] || colors.info }}>
                      {item.category?.replace('_', ' ') || 'Unknown'}
                    </span>
                  </div>
                </div>
              );
            }) : (
              <p className="col-span-3 text-center" style={{ color: colors.textTertiary }}>No granularity data available</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) return renderLoadingState();
  if (error) return renderErrorState();

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: colors.background }}>
      <div className="max-w-[1600px] mx-auto">
        {renderHeader()}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeSection === 'overview' && renderOverview()}
            {activeSection === 'workflow' && renderWorkflowHealth()}
            {activeSection === 'blockers' && renderBlockers()}
            {activeSection === 'performance' && renderWorkflowHealth()}
            {activeSection === 'risks' && renderRisks()}
            {activeSection === 'timeline' && renderTimeline()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AnalyticsTab;