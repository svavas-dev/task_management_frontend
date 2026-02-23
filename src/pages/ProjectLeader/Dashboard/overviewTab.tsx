export const getProjectCSFs = async (projectId: string) => {
  try {
    const res = await pisClient.get(`/charter/project/${projectId}/csfs`);
    return res.data.data || [];
  } catch (error) {
    console.error("Failed to fetch CSFs:", error);
    return [];
  }
};

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  Target,
  TrendingUp,
  Users,
  AlertCircle,
  CheckCircle,
  FileText,
  PieChart,
  BarChart3,
  Activity,
  Shield,
  GitBranch,
  ChevronRight,
  MoreVertical
} from 'lucide-react';
import { useEffect, useState } from "react";
import { getUpcomingMilestones } from "@/services/tms.service";
import { getProjectInfoCard } from '@/services/pis.service';
import { useParams } from "react-router-dom";
import { getProjectActivity } from '@/services/tms.service';
import { getProjectCSFs } from '@/services/pis.service';

interface OverviewTabProps {
  projectName: string;
}

// 🔥 Step 1 — Clean action grammar map (scalable)
const actionMap: Record<string, string> = {
  TASK_CREATED: "created",
  TASK_EDITED: "edited",
  TASK_COMPLETED: "completed",
  TASK_DELETED: "deleted",
  APPROVE_WORK: "approved work on",
  TASK_REJECTED: "rejected",
  REJECT_TASK: "rejected",
  NEGOTIATION_REQUESTED: "requested negotiation on",
  NEGOTIATE: "negotiated",
  SUBTASK_SUBMITTED: "submitted",
};

// ✅ Step 2 — Clean message builder
const buildActivityMessage = (activity: any) => {
  const verb = actionMap[activity.actionType] || "updated";
  const entity = activity.entityType?.toLowerCase() || "task";
  const title = activity.entityTitle ? `"${activity.entityTitle}"` : "";

  // ✅ Step 6 — Optional: Show changed fields if available
  if (activity.changedFields?.length) {
    return (
      <>
        <span className="font-semibold">
          {activity.performedBy}
        </span>{" "}
        updated{" "}
        <span className="font-medium" style={{ color: 'rgb(67, 97, 73)' }}>
          {activity.changedFields.join(", ")}
        </span>{" "}
        in {entity} {title}
      </>
    );
  }

  return (
    <>
      <span className="font-semibold">
        {activity.performedBy}
      </span>{" "}
      {verb} {entity} {title}
    </>
  );
};

const OverviewTab: React.FC<OverviewTabProps> = ({ }) => {
  const { projectId } = useParams();
  const [upcomingMilestones, setUpcomingMilestones] = useState<any[]>([]);
  const [loadingMilestones, setLoadingMilestones] = useState(false);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  
  // New state for project info
  const [projectInfo, setProjectInfo] = useState<any>(null);
  const [loadingProjectInfo, setLoadingProjectInfo] = useState(false);

  // New state for CSFs
  const [csfs, setCsfs] = useState<any[]>([]);
  const [loadingCsfs, setLoadingCsfs] = useState(false);

  const colors = {
    primary: "rgb(67, 97, 73)",
    secondary: "rgb(125, 110, 89)",
    tertiary: "rgb(181, 170, 149)",
    background: "rgb(242, 237, 228)",
    
    success: "rgb(76, 125, 80)",
    warning: "rgb(178, 134, 86)",
    danger: "rgb(183, 84, 87)",
    
    textPrimary: "rgb(51, 51, 51)",
    textSecondary: "rgb(102, 102, 102)",
    textTertiary: "rgb(153, 153, 153)",
    
    surface: "rgb(255, 255, 255)",
    border: "rgba(125, 110, 89, 0.12)",
    divider: "rgba(125, 110, 89, 0.06)",
    shadow: "rgba(0, 0, 0, 0.05)",
    highlight: "rgba(242, 237, 228, 0.6)",
  };

  // Color dots by action type
  const actionColors: Record<string, string> = {
    TASK_CREATED: colors.success,
    TASK_EDITED: colors.warning,
    TASK_COMPLETED: colors.primary,
    TASK_DELETED: colors.danger,
    APPROVE_WORK: colors.success,
    TASK_REJECTED: colors.danger,
    REJECT_TASK: colors.danger,
    NEGOTIATION_REQUESTED: colors.warning,
    NEGOTIATE: colors.warning,
    SUBTASK_SUBMITTED: colors.primary,
  };

  // Fetch project CSFs
  useEffect(() => {
    const fetchProjectCSFs = async () => {
      if (!projectId) return;

      try {
        setLoadingCsfs(true);
        const data = await getProjectCSFs(projectId);
        
        if (data && data.length > 0) {
          // Transform API data to match the expected format
          const transformedCsfs = data.map((csf: any, index: number) => ({
            name: csf.name || csf.title || `CSF ${index + 1}`,
            value: csf.weight || csf.progress || csf.value || 75,
            color: index === 0 ? colors.primary : 
                   index === 1 ? colors.secondary :
                   index === 2 ? colors.warning :
                   index === 3 ? 'rgb(105, 88, 67)' : colors.danger
          }));
          setCsfs(transformedCsfs);
        } else {
          // Fallback to default CSFs if no data
          setCsfs([
            { name: 'Quality', value: 85, color: colors.primary },
            { name: 'Budget', value: 65, color: colors.secondary },
            { name: 'Timeline', value: 72, color: colors.warning },
            { name: 'Scope', value: 90, color: 'rgb(105, 88, 67)' },
            { name: 'Team Sat.', value: 78, color: colors.danger }
          ]);
        }
      } catch (err) {
        console.error("Failed to fetch CSFs:", err);
        // Fallback to default CSFs on error
        setCsfs([
          { name: 'Quality', value: 85, color: colors.primary },
          { name: 'Budget', value: 65, color: colors.secondary },
          { name: 'Timeline', value: 72, color: colors.warning },
          { name: 'Scope', value: 90, color: 'rgb(105, 88, 67)' },
          { name: 'Team Sat.', value: 78, color: colors.danger }
        ]);
      } finally {
        setLoadingCsfs(false);
      }
    };

    fetchProjectCSFs();
  }, [projectId, colors.primary, colors.secondary, colors.warning, colors.danger]);

  // Fetch project info
  useEffect(() => {
    const fetchProjectInfo = async () => {
      if (!projectId) return;

      try {
        setLoadingProjectInfo(true);
        const data = await getProjectInfoCard(projectId);
        
        if (data) {
          setProjectInfo(data);
        }
      } catch (err) {
        console.error("Failed to fetch project info:", err);
      } finally {
        setLoadingProjectInfo(false);
      }
    };

    fetchProjectInfo();
  }, [projectId]);

  useEffect(() => {
    const fetchRecentActivity = async () => {
      if (!projectId) return;

      try {
        setLoadingActivity(true);
        const res = await getProjectActivity(projectId, 5);

        if (res.data.success) {
          setRecentActivities(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch activity:", err);
      } finally {
        setLoadingActivity(false);
      }
    };

    fetchRecentActivity();
  }, [projectId]);

  useEffect(() => {
    const fetchMilestones = async () => {
      try {
        setLoadingMilestones(true);
        const res = await getUpcomingMilestones();

        if (res.data.success) {
          setUpcomingMilestones(res.data.data);
        }
      } catch (error) {
        console.error("Failed to load milestones:", error);
      } finally {
        setLoadingMilestones(false);
      }
    };

    fetchMilestones();
  }, []);

  const risks = [
    { type: 'Resource', level: 'Medium', description: 'Key developer on leave' },
    { type: 'Technical', level: 'Low', description: 'Integration delay' },
    { type: 'Scope', level: 'High', description: 'Additional features requested' }
  ];

  // Format project info items for display
  const getProjectInfoItems = () => {
    if (loadingProjectInfo) {
      return [
        { icon: <Calendar size={14} />, label: 'Start', value: 'Loading...', color: colors.primary },
        { icon: <Calendar size={14} />, label: 'End', value: 'Loading...', color: colors.danger },
        { icon: <Clock size={14} />, label: 'Duration', value: 'Loading...', color: colors.warning },
        { icon: <DollarSign size={14} />, label: 'Budget', value: 'Loading...', color: colors.secondary },
        { icon: <GitBranch size={14} />, label: 'CSFs', value: 'Loading...', color: 'rgb(105, 88, 67)' },
        { icon: <Users size={14} />, label: 'Team', value: 'Loading...', color: colors.success }
      ];
    }

    if (!projectInfo) {
      return [
        { icon: <Calendar size={14} />, label: 'Start', value: 'N/A', color: colors.primary },
        { icon: <Calendar size={14} />, label: 'End', value: 'N/A', color: colors.danger },
        { icon: <Clock size={14} />, label: 'Duration', value: 'N/A', color: colors.warning },
        { icon: <DollarSign size={14} />, label: 'Budget', value: 'N/A', color: colors.secondary },
        { icon: <GitBranch size={14} />, label: 'CSFs', value: 'N/A', color: 'rgb(105, 88, 67)' },
        { icon: <Users size={14} />, label: 'Team', value: 'N/A', color: colors.success }
      ];
    }

    return [
      { 
        icon: <Calendar size={14} />, 
        label: 'Start', 
        value: projectInfo.start ? new Date(projectInfo.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A', 
        color: colors.primary 
      },
      { 
        icon: <Calendar size={14} />, 
        label: 'End', 
        value: projectInfo.end ? new Date(projectInfo.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A', 
        color: colors.danger 
      },
      { 
        icon: <Clock size={14} />, 
        label: 'Duration', 
        value: projectInfo.duration || 'N/A', 
        color: colors.warning 
      },
      { 
        icon: <DollarSign size={14} />, 
        label: 'Budget', 
        value: projectInfo.budget ? `$${projectInfo.budget}` : 'N/A', 
        color: colors.secondary 
      },
      { 
        icon: <GitBranch size={14} />, 
        label: 'CSFs', 
        value: projectInfo.csfs?.toString() || csfs.length.toString() || '0', 
        color: 'rgb(105, 88, 67)' 
      },
      { 
        icon: <Users size={14} />, 
        label: 'Team', 
        value: projectInfo.team?.toString() || '0', 
        color: colors.success 
      }
    ];
  };

  return (
    <div className="min-h-screen p-4" style={{ backgroundColor: colors.background }}>
      {/* Main Dashboard Grid - More Compact */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Project Info Card - Now with dynamic data */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-xl p-4"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 1px 3px ${colors.shadow}`
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
                <Target size={16} style={{ color: colors.primary }} />
                Project Info
              </h3>
              <button className="text-xs" style={{ color: colors.textTertiary }}>
                <MoreVertical size={14} />
              </button>
            </div>
            <div className="space-y-3">
              {getProjectInfoItems().map((item, index) => (
                <div key={index} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <div style={{ color: item.color }}>{item.icon}</div>
                    <span className="text-xs" style={{ color: colors.textSecondary }}>{item.label}</span>
                  </div>
                  <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>{item.value}</span>
                </div>
              ))}
            </div>

            {/* Show CSF progress if available */}
            {projectInfo?.csfProgress && (
              <div className="mt-4 pt-3 border-t" style={{ borderColor: colors.border }}>
                <p className="text-xs mb-2" style={{ color: colors.textSecondary }}>CSF Progress</p>
                <div className="space-y-2">
                  {Object.entries(projectInfo.csfProgress).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-xs w-16" style={{ color: colors.textSecondary }}>{key}</span>
                      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${value}%` }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: colors.primary }}
                        />
                      </div>
                      <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>{value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Quick Stats Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl p-4"
            style={{ 
              background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
              boxShadow: `0 1px 3px ${colors.shadow}`
            }}
          >
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-1.5 text-white">
              <TrendingUp size={16} />
              Quick Stats
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Velocity', value: projectInfo?.velocity || '42', sub: 'pts/wk' },
                { label: 'Bugs', value: projectInfo?.bugs || '18', sub: 'open' },
                { label: 'Meetings', value: projectInfo?.meetings || '7', sub: 'this wk' },
                { label: 'Docs', value: projectInfo?.docs || '24', sub: 'updated' }
              ].map((stat, index) => (
                <div 
                  key={index} 
                  className="rounded-lg p-2.5"
                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
                >
                  <p className="text-xs text-white/90">{stat.label}</p>
                  <p className="text-lg font-bold mt-0.5 text-white">{stat.value}</p>
                  <p className="text-[10px] text-white/75 mt-0.5">{stat.sub}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Middle Column - Progress */}
        <div className="lg:col-span-2">
          {/* Progress Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl p-4 mb-4"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 1px 3px ${colors.shadow}`
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
                <BarChart3 size={16} style={{ color: colors.primary }} />
                Project Progress
              </h3>
              <div className="text-right">
                <p className="text-xs" style={{ color: colors.textSecondary }}>Overall</p>
                <p className="text-lg font-bold" style={{ color: colors.textPrimary }}>
                  {projectInfo?.overallProgress || 68}%
                </p>
              </div>
            </div>
            
            {/* Compact Progress Bar */}
            <div className="relative h-4 rounded-full overflow-hidden mb-4" style={{ backgroundColor: colors.divider }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${projectInfo?.overallProgress || 68}%` }}
                className="absolute h-full rounded-full"
                style={{ 
                  background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`
                }}
              />
            </div>

            {/* Phase Progress - Compact */}
            <div className="grid grid-cols-5 gap-2">
              {[
                { phase: 'Planning', progress: projectInfo?.phaseProgress?.planning || 100, color: colors.success },
                { phase: 'Design', progress: projectInfo?.phaseProgress?.design || 85, color: colors.primary },
                { phase: 'Dev', progress: projectInfo?.phaseProgress?.development || 68, color: colors.warning },
                { phase: 'Testing', progress: projectInfo?.phaseProgress?.testing || 42, color: colors.danger },
                { phase: 'Deploy', progress: projectInfo?.phaseProgress?.deployment || 15, color: colors.tertiary }
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="text-xs mb-1" style={{ color: colors.textSecondary }}>{item.phase}</div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.progress}%` }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                  <div className="text-xs font-semibold mt-1" style={{ color: colors.textPrimary }}>{item.progress}%</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* CSF Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-xl p-4"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 1px 3px ${colors.shadow}`
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
                  <PieChart size={16} style={{ color: colors.primary }} />
                  Success Factors
                </h3>
                <ChevronRight size={14} style={{ color: colors.textTertiary }} />
              </div>
              
              {loadingCsfs ? (
                <p className="text-xs" style={{ color: colors.textSecondary }}>Loading CSFs...</p>
              ) : (
                <div className="flex items-center">
                  {/* Mini Donut Chart */}
                  <div className="relative w-20 h-20 mr-4">
                    {csfs.map((csf, index) => {
                      const total = csfs.reduce((sum, c) => sum + c.value, 0);
                      const percentage = (csf.value / total) * 100;
                      const angle = (index / csfs.length) * 360;
                      
                      return (
                        <div
                          key={index}
                          className="absolute inset-0 rounded-full"
                          style={{
                            background: `conic-gradient(${csf.color} 0% ${percentage}%, transparent ${percentage}% 100%)`,
                            transform: `rotate(${angle}deg)`,
                          }}
                        />
                      );
                    })}
                    <div className="absolute inset-4 rounded-full" style={{ backgroundColor: colors.background }} />
                  </div>
                  
                  {/* CSF List */}
                  <div className="flex-1">
                    <div className="grid grid-cols-2 gap-2">
                      {csfs.map((csf, index) => (
                        <div key={index} className="flex items-center gap-1.5">
                          <div 
                            className="w-2 h-2 rounded-full" 
                            style={{ backgroundColor: csf.color }}
                          />
                          <span className="text-xs" style={{ color: colors.textSecondary }}>{csf.name}</span>
                          <span className="ml-auto text-xs font-semibold" style={{ color: colors.textPrimary }}>{csf.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Recent Activity Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-xl p-4"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 1px 3px ${colors.shadow}`
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
                  <Activity size={16} style={{ color: colors.primary }} />
                  Recent Activity
                </h3>
                <button className="text-xs" style={{ color: colors.secondary }}>
                  View All
                </button>
              </div>
              
              <div className="space-y-4">
                {loadingActivity ? (
                  <p className="text-xs" style={{ color: colors.textSecondary }}>
                    Loading activity...
                  </p>
                ) : recentActivities.length === 0 ? (
                  <p className="text-xs" style={{ color: colors.textSecondary }}>
                    No recent activity
                  </p>
                ) : (
                  recentActivities.map((activity, index) => (
                    <div key={index} className="flex gap-3 items-start">
                      <div
                        className="w-2 h-2 rounded-full mt-2"
                        style={{
                          backgroundColor:
                            actionColors[activity.actionType] || colors.primary,
                        }}
                      />

                      <div className="flex-1">
                        <p
                          className="text-sm leading-snug"
                          style={{ color: colors.textPrimary }}
                        >
                          {buildActivityMessage(activity)}
                        </p>

                        <p
                          className="text-xs mt-1"
                          style={{ color: colors.textTertiary }}
                        >
                          {activity.timeAgo}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Row - Milestones & Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        {/* Milestones Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 rounded-xl p-4"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
              <Calendar size={16} style={{ color: colors.primary }} />
              Upcoming Milestones
            </h3>
            <ChevronRight size={14} style={{ color: colors.textTertiary }} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {loadingMilestones ? (
              <div className="text-xs" style={{ color: colors.textSecondary }}>
                Loading milestones...
              </div>
            ) : upcomingMilestones.length === 0 ? (
              <div className="text-xs" style={{ color: colors.textSecondary }}>
                No upcoming milestones
              </div>
            ) : (
              upcomingMilestones.map((milestone, index) => {
                const isOnTrack = milestone.status === "on_track";

                return (
                  <div 
                    key={index} 
                    className="p-3 rounded-lg text-center"
                    style={{ 
                      backgroundColor: colors.highlight,
                      border: `1px solid ${colors.border}`
                    }}
                  >
                    <p className="text-xs font-semibold" style={{ color: colors.textPrimary }}>
                      {milestone.title}
                    </p>

                    <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                      {new Date(milestone.dueDate).toLocaleDateString()}
                    </p>

                    <div 
                      className="mt-2 text-[10px] px-2 py-0.5 rounded-full font-medium inline-block"
                      style={{ 
                        backgroundColor: isOnTrack 
                          ? `${colors.success}15` 
                          : `${colors.warning}15`,
                        color: isOnTrack 
                          ? colors.success 
                          : colors.warning
                      }}
                    >
                      {isOnTrack ? "✓ On Track" : "⚠ At Risk"}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>

        {/* Risks Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-xl p-4"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
              <Shield size={16} style={{ color: colors.primary }} />
              Risk Assessment
            </h3>
            <span 
              className="px-2 py-0.5 rounded text-xs font-medium"
              style={{ 
                backgroundColor: `${colors.danger}15`,
                color: colors.danger
              }}
            >
              1 High
            </span>
          </div>
          <div className="space-y-3">
            {risks.map((risk, index) => {
              const riskColors = {
                High: { border: colors.danger, text: colors.danger },
                Medium: { border: colors.warning, text: colors.warning },
                Low: { border: colors.success, text: colors.success }
              };
              const riskColor = riskColors[risk.level as keyof typeof riskColors];
              
              return (
                <div 
                  key={index} 
                  className="p-3 rounded-r-lg"
                  style={{ 
                    backgroundColor: `${riskColor.border}08`,
                    borderLeft: `3px solid ${riskColor.border}`
                  }}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-medium" style={{ color: riskColor.text }}>{risk.type}</span>
                    <span 
                      className="text-[10px] px-2 py-0.5 rounded font-medium"
                      style={{ 
                        backgroundColor: `${riskColor.border}15`,
                        color: riskColor.text
                      }}
                    >
                      {risk.level}
                    </span>
                  </div>
                  <p className="text-xs mt-1.5 truncate" style={{ color: colors.textSecondary }}>{risk.description}</p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Compact Footer Actions */}
      <div className="mt-6 grid grid-cols-4 gap-2">
        {[
          { icon: <FileText size={14} />, label: 'Report' },
          { icon: <Users size={14} />, label: 'Meeting' },
          { icon: <AlertCircle size={14} />, label: 'Review' },
          { icon: <CheckCircle size={14} />, label: 'Approve' }
        ].map((action, index) => (
          <button 
            key={index}
            className="flex flex-col items-center p-2.5 rounded-lg transition-all hover:shadow-sm"
            style={{ 
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div style={{ color: colors.primary }}>{action.icon}</div>
            <span className="text-xs font-medium mt-1" style={{ color: colors.textPrimary }}>{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default OverviewTab;