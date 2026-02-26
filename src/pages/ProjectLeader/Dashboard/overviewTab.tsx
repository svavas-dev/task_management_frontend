import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  Target,
  TrendingUp,
  Users,
  PieChart,
  BarChart3,
  Activity,
  GitBranch,
  ChevronRight,
  MoreVertical
} from 'lucide-react';
import { useEffect, useState } from "react";
import { getUpcomingMilestones } from "@/services/tms.service";
import { getProjectInfoCard } from '@/services/pis.service';
import { useParams } from "react-router-dom";
import { getProjectActivity,  getProjectProgress } from '@/services/tms.service';
import { getProjectCSFs } from '@/services/pis.service';

interface OverviewTabProps {
  projectName: string;
}

// Format currency to INR
const formatINR = (amount: number | string) => {
  if (!amount) return 'N/A';
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(numAmount);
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

  // New state for project progress
  const [projectProgress, setProjectProgress] = useState<any>({
    overallProgress: 0,
    csfBreakdown: []
  });
  const [loadingProgress, setLoadingProgress] = useState(false);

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

  // Fetch project progress
  useEffect(() => {
    const fetchProjectProgress = async () => {
      if (!projectId) return;

      try {
        setLoadingProgress(true);
        const response = await getProjectProgress(projectId);
        
        if (response?.data) {
          console.log("Project Progress Data:", response.data);
          setProjectProgress(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch project progress:", err);
      } finally {
        setLoadingProgress(false);
      }
    };

    fetchProjectProgress();
  }, [projectId]);

  // Fetch project CSFs
  useEffect(() => {
    const fetchProjectCSFs = async () => {
      if (!projectId) return;

      try {
        setLoadingCsfs(true);

        const apiData = await getProjectCSFs(projectId);
        console.log("CSF RAW RESPONSE:", apiData);

        const transformed = apiData.map((csf: any, index: number) => ({
          name: csf.objective,
          value: Number(csf.weight),
          color: [
            colors.primary,
            colors.secondary,
            colors.warning,
            "rgb(105, 88, 67)",
            colors.danger
          ][index % 5]
        }));

        setCsfs(transformed);

      } catch (err) {
        console.error("CSF ERROR:", err);
        setCsfs([]);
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
        value: projectInfo.budget ? formatINR(projectInfo.budget) : 'N/A', 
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
    <div className="min-h-screen p-3 sm:p-0.5">
      {/* Row 1: Project Info, Recent Activity, Upcoming Milestones - Equal columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 mb-3 sm:mb-4">
        {/* Project Info Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-xl p-3 sm:p-4 h-full"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
              <Target size={14} className="sm:w-4 sm:h-4" style={{ color: colors.primary }} />
              Project Info
            </h3>
            <button className="text-xs" style={{ color: colors.textTertiary }}>
              <MoreVertical size={14} />
            </button>
          </div>
          <div className="space-y-2 sm:space-y-3">
            {getProjectInfoItems().map((item, index) => (
              <div key={index} className="flex items-center justify-between py-0.5 sm:py-1">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div style={{ color: item.color }}>{item.icon}</div>
                  <span className="text-xs" style={{ color: colors.textSecondary }}>{item.label}</span>
                </div>
                <span className="text-xs sm:text-sm font-medium" style={{ color: colors.textPrimary }}>{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Activity Card */}
        <motion.div
          initial={{ opacity: 0, x: 0 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl p-3 sm:p-4 h-full"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
              <Activity size={14} className="sm:w-4 sm:h-4" style={{ color: colors.primary }} />
              Recent Activity
            </h3>
            <button className="text-[10px] sm:text-xs" style={{ color: colors.secondary }}>
              View All
            </button>
          </div>
          
          <div className="space-y-2 sm:space-y-3">
            {loadingActivity ? (
              <p className="text-xs" style={{ color: colors.textSecondary }}>
                Loading activity...
              </p>
            ) : recentActivities.length === 0 ? (
              <p className="text-xs" style={{ color: colors.textSecondary }}>
                No recent activity
              </p>
            ) : (
              recentActivities.slice(0, 4).map((activity, index) => (
                <div key={index} className="flex gap-2 sm:gap-3 items-start">
                  <div
                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{
                      backgroundColor:
                        actionColors[activity.actionType] || colors.primary,
                    }}
                  />

                  <div className="flex-1 min-w-0">
                    <p
                      className="text-xs sm:text-sm leading-snug"
                      style={{ color: colors.textPrimary }}
                    >
                      <span className="font-semibold">
                        {activity.performedBy}
                      </span>{" "}
                      {activity.message}
                    </p>

                    <p
                      className="text-[10px] sm:text-xs mt-0.5"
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

        {/* Upcoming Milestones Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl p-3 sm:p-4 h-full"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
              <Calendar size={14} className="sm:w-4 sm:h-4" style={{ color: colors.primary }} />
              Upcoming Milestones
            </h3>
            <ChevronRight size={14} style={{ color: colors.textTertiary }} />
          </div>
          
          <div className="space-y-2 sm:space-y-3">
            {loadingMilestones ? (
              <p className="text-xs" style={{ color: colors.textSecondary }}>
                Loading milestones...
              </p>
            ) : upcomingMilestones.length === 0 ? (
              <p className="text-xs" style={{ color: colors.textSecondary }}>
                No upcoming milestones
              </p>
            ) : (
              upcomingMilestones.slice(0, 3).map((milestone, index) => {
                const isOnTrack = milestone.status === "on_track";

                return (
                  <div 
                    key={index} 
                    className="p-2 sm:p-3 rounded-lg"
                    style={{ 
                      backgroundColor: colors.highlight,
                      border: `1px solid ${colors.border}`
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs sm:text-sm font-semibold truncate" style={{ color: colors.textPrimary }}>
                        {milestone.title}
                      </p>
                      <div 
                        className="ml-2 text-[8px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-medium whitespace-nowrap"
                        style={{ 
                          backgroundColor: isOnTrack 
                            ? `${colors.success}15` 
                            : `${colors.warning}15`,
                          color: isOnTrack 
                            ? colors.success 
                            : colors.warning
                        }}
                      >
                        {isOnTrack ? "On Track" : "At Risk"}
                      </div>
                    </div>
                    <p className="text-[10px] sm:text-xs mt-1" style={{ color: colors.textSecondary }}>
                      {new Date(milestone.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>

      {/* Row 2: Project Progress and Success Factors - 60/40 ratio */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 sm:gap-4 mb-3 sm:mb-4">
        {/* Project Progress - 60% */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="md:col-span-3 rounded-xl p-3 sm:p-4"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
              <BarChart3 size={14} className="sm:w-4 sm:h-4" style={{ color: colors.primary }} />
              Project Progress
            </h3>
            <div className="text-right">
              <p className="text-[10px] sm:text-xs" style={{ color: colors.textSecondary }}>Overall</p>
              <p className="text-base sm:text-lg font-bold" style={{ color: colors.textPrimary }}>
                {loadingProgress ? '...' : (projectProgress?.overallProgress || 0)}%
              </p>
            </div>
          </div>
          
          {/* Compact Progress Bar */}
          <div className="relative h-3 sm:h-4 rounded-full overflow-hidden mb-3 sm:mb-4" style={{ backgroundColor: colors.divider }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${loadingProgress ? 0 : (projectProgress?.overallProgress || 0)}%` }}
              className="absolute h-full rounded-full"
              style={{ 
                background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`
              }}
            />
          </div>

          {/* CSF Breakdown from Progress API */}
          {loadingProgress ? (
            <p className="text-xs text-center py-3 sm:py-4" style={{ color: colors.textSecondary }}>Loading progress data...</p>
          ) : projectProgress?.csfBreakdown && projectProgress.csfBreakdown.length > 0 ? (
            <div className="space-y-2 sm:space-y-3">
              <p className="text-[10px] sm:text-xs font-medium" style={{ color: colors.textSecondary }}>CSF Progress</p>
              {projectProgress.csfBreakdown.map((csf: any, index: number) => (
                <div key={csf.csfId || index} className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] sm:text-xs w-16 sm:w-24 truncate" style={{ color: colors.textSecondary }}>{csf.name}</span>
                  <div className="flex-1 h-1.5 sm:h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${csf.progress || 0}%` }}
                      className="h-full rounded-full"
                      style={{ 
                        backgroundColor: index === 0 ? colors.primary : 
                                        index === 1 ? colors.secondary :
                                        index === 2 ? colors.warning :
                                        index === 3 ? 'rgb(105, 88, 67)' : colors.danger 
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2 min-w-[60px] sm:min-w-[80px] justify-end">
                    <span className="text-[10px] sm:text-xs font-medium" style={{ color: colors.textPrimary }}>{csf.progress || 0}%</span>
                    <span className="text-[8px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded" style={{ 
                      backgroundColor: `${colors.tertiary}20`,
                      color: colors.textSecondary 
                    }}>w:{csf.weight}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-center py-3 sm:py-4" style={{ color: colors.textSecondary }}>No progress data available</p>
          )}
        </motion.div>

        {/* Success Factors - 40% */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="md:col-span-2 rounded-xl p-3 sm:p-4"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 1px 3px ${colors.shadow}`
          }}
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-xs sm:text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.textPrimary }}>
              <PieChart size={14} className="sm:w-4 sm:h-4" style={{ color: colors.primary }} />
              Success Factors
            </h3>
            <ChevronRight size={14} style={{ color: colors.textTertiary }} />
          </div>
          
          {loadingCsfs ? (
            <p className="text-xs" style={{ color: colors.textSecondary }}>Loading CSFs...</p>
          ) : csfs.length === 0 ? (
            <p className="text-xs" style={{ color: colors.textSecondary }}>No CSFs available</p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Fixed Pie Chart */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0">
                <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                  {csfs.map((csf, index) => {
                    const total = csfs.reduce((sum, c) => sum + c.value, 0);
                    const percentage = total > 0 ? (csf.value / total) * 100 : 0;
                    
                    // Calculate cumulative percentage for proper pie segments
                    let cumulativePercentage = 0;
                    for (let i = 0; i < index; i++) {
                      cumulativePercentage += (csfs[i].value / total) * 100;
                    }
                    
                    // Convert percentages to radians for SVG arc
                    const startAngle = (cumulativePercentage / 100) * Math.PI * 2;
                    const endAngle = ((cumulativePercentage + percentage) / 100) * Math.PI * 2;
                    
                    // Calculate SVG arc path
                    const x1 = 50 + 45 * Math.sin(startAngle);
                    const y1 = 50 - 45 * Math.cos(startAngle);
                    const x2 = 50 + 45 * Math.sin(endAngle);
                    const y2 = 50 - 45 * Math.cos(endAngle);
                    
                    const largeArcFlag = percentage > 50 ? 1 : 0;
                    
                    const pathData = [
                      `M 50 50`,
                      `L ${x1} ${y1}`,
                      `A 45 45 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                      `Z`
                    ].join(' ');
                    
                    return (
                      <path
                        key={index}
                        d={pathData}
                        fill={csf.color}
                        stroke={colors.background}
                        strokeWidth="1"
                      />
                    );
                  })}
                  <circle cx="50" cy="50" r="25" fill={colors.background} />
                </svg>
              </div>
              
              {/* CSF List */}
              <div className="flex-1 w-full">
                <div className="grid grid-cols-1 gap-2">
                  {csfs.map((csf, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: csf.color }}
                      />
                      <span className="text-xs truncate" style={{ color: colors.textSecondary }}>{csf.name}</span>
                      <span className="ml-auto text-xs font-semibold" style={{ color: colors.textPrimary }}>{csf.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Row 3: Project Stats - Full Width Horizontal Row at Bottom */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-xl p-3 sm:p-4"
        style={{ 
          background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
          boxShadow: `0 1px 3px ${colors.shadow}`
        }}
      >
        <h3 className="text-xs sm:text-sm font-semibold mb-3 sm:mb-4 flex items-center gap-1.5 text-white">
          <TrendingUp size={14} className="sm:w-4 sm:h-4" />
          Project Stats
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
          {[
            { label: 'Velocity', value: projectInfo?.velocity || '42', sub: 'pts/wk' },
            { label: 'Bugs', value: projectInfo?.bugs || '18', sub: 'open' },
            { label: 'Meetings', value: projectInfo?.meetings || '7', sub: 'this wk' },
            { label: 'Docs', value: projectInfo?.docs || '24', sub: 'updated' }
          ].map((stat, index) => (
            <div 
              key={index} 
              className="rounded-lg p-2 sm:p-3 text-center sm:text-left"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
            >
              <p className="text-[10px] sm:text-xs text-white/90">{stat.label}</p>
              <p className="text-base sm:text-xl font-bold mt-1 text-white">{stat.value}</p>
              <p className="text-[8px] sm:text-[10px] text-white/75 mt-1">{stat.sub}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default OverviewTab;