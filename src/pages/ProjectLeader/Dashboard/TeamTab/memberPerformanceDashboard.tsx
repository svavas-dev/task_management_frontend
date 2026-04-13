import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  CheckCircle,
  Clock,
  Users,
  MessageCircle,
  BarChart3,
  Activity,
  CalendarDays,
  Target,
  Repeat,
  Briefcase,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import {
  LineChart, Line, PieChart as RePieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadialBarChart, RadialBar, ComposedChart
} from 'recharts';
import { motion } from 'framer-motion';
import { getMemberPerformance } from '@/services/tms.service';
import { getProjectTeamMembers } from '@/services/pis.service';

// ==================== LOCAL TYPES ====================

interface MemberPerformanceData {
  memberId: string;
  memberName: string;
  role: string;
  department: string;
  avatarColor: string;
  joinDate: string;
  accountability: {
    completionRate: number;
    onTimeDeliveryRate: number;
    missedDeadlines: number;
    carriedForwardWork: number;
    renegedCommitments: number;
    reliabilityScore: number;
    trendData: Array<{ month: string; completionRate: number; onTimeDelivery: number }>;
  };
  workload: {
    totalAssigned: number;
    inProgress: number;
    completed: number;
    blocked: number;
    rejected: number;
    csfsContribution: number;
    tasksByPriority: { high: number; medium: number; low: number };
    workloadTrend: Array<{ month: string; assigned: number; completed: number }>;
    distributionByType: Array<{ name: string; value: number; color: string }>;
  };
  quality: {
    submissionRate: number;
    reworkRate: number;
    avgReworkCycles: number;
    firstTimeAcceptance: number;
    bugEscapeRate: number;
    qualityScore: number;
    impactScore: number;
    reworkBreakdown: { minor: number; moderate: number; major: number };
    trendData: Array<{ month: string; qualityScore: number; reworkRate: number }>;
  };
  collaboration: {
    whiteboardSessions: number;
    chatMessages: number;
    standupParticipation: number;
    meetingsAttended: number;
    knowledgeSharing: number;
    peerReviews: number;
    collaborationScore: number;
    trendData: Array<{ month: string; participation: number; contributions: number }>;
  };
  communication: {
    updateFrequency: number;
    issueFlaggingRate: number;
    negotiationsRaised: number;
    responseTime: number;
    clarityScore: number;
    proactiveAlerts: number;
    communicationScore: number;
    trendData: Array<{ month: string; updates: number; issuesFlagged: number }>;
  };
  executiveSummary: {
    overallScore: number;
    strengths: string[];
    improvements: string[];
    riskLevel: string;
    recommendation: string;
    kpiSummary: Array<{
      label: string;
      value: number;
      target: number;
      trend: 'up' | 'down' | 'stable';
    }>;
  };
}

// ==================== COLORS ====================
const colors = {
  cream: '#FDF8F0',
  espresso: '#2C1810',
  weatheredSaddle: '#8B6914',
  desertSaddle: '#CD853F',
  beige: '#F5E6D3',
  sage: '#87A96B',
  terracotta: '#E2725B',
  olive: '#556B2F',
  parchment: '#F9F6F0',
  error: '#DC2626',
  warning: '#F59E0B',
  success: '#10B981',
  info: '#3B82F6',
  gradientPrimary: 'linear-gradient(135deg, #CD853F 0%, #8B6914 100%)',
  gradientSecondary: 'linear-gradient(135deg, #2C1810 0%, #8B6914 100%)'
};

// ==================== HELPER FUNCTIONS ====================
const formatMonthKey = (monthKey: string): string => {
  if (!monthKey) return '';
  const [year, month] = monthKey.split('-');
  const date = new Date(parseInt(year), parseInt(month));
  return date.toLocaleString('default', { month: 'short' });
};

const generateCollaborationTrendData = (baseScore: number) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  let participation = Math.max(50, baseScore - 20);
  let contributions = Math.max(5, Math.floor(baseScore / 10) - 3);

  return months.map((month) => {
    participation += (baseScore - participation) / 3;
    contributions += Math.max(0.5, (Math.floor(baseScore / 10) - contributions) / 3);
    return {
      month,
      participation: Math.min(95, participation),
      contributions: Math.min(20, contributions),
    };
  });
};

const generateCommunicationTrendData = (baseScore: number) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  let updates = Math.max(1.5, baseScore / 25);
  let issuesFlagged = Math.max(2, (100 - baseScore) / 15);

  return months.map((month) => {
    updates += (baseScore / 20 - updates) / 3;
    issuesFlagged += ((100 - baseScore) / 12 - issuesFlagged) / 3;
    return {
      month,
      updates: Math.min(5, updates),
      issuesFlagged: Math.min(12, issuesFlagged),
    };
  });
};

const generateStrengths = (completion: number, quality: number, collaboration: number, communication: number): string[] => {
  const strengths: string[] = [];
  if (completion > 85) strengths.push('High task completion rate');
  else if (completion > 70) strengths.push('Consistent task delivery');

  if (quality > 80) strengths.push('Excellent quality output');
  else if (quality > 65) strengths.push('Good quality standards');

  if (collaboration > 75) strengths.push('Strong team collaboration');
  else if (collaboration > 60) strengths.push('Active team participant');

  if (communication > 75) strengths.push('Effective communication');

  while (strengths.length < 3) {
    strengths.push('Shows commitment to goals');
  }

  return strengths.slice(0, 3);
};

const generateImprovements = (completion: number, quality: number, onTime: number, rework: number): string[] => {
  const improvements: string[] = [];
  if (completion < 80) improvements.push('Improve deadline adherence');
  if (quality < 75) improvements.push('Reduce rework frequency');
  if (onTime < 85) improvements.push('Enhance on-time delivery');
  if (rework > 15) improvements.push('Focus on first-time quality');

  while (improvements.length < 3) {
    improvements.push('Continue regular updates and communication');
  }

  return improvements.slice(0, 3);
};

const generateRecommendationFromMetrics = (completion: number, quality: number, onTime: number, rework: number): string => {
  if (completion > 85 && quality > 80 && onTime > 85 && rework < 10) {
    return "Top performer. Consider for lead roles and mentoring opportunities. Maintain current trajectory with focus on knowledge sharing.";
  } else if (completion < 70 || quality < 65) {
    return "Performance improvement plan needed. Focus on deadline management and quality assurance. Schedule weekly check-ins and provide additional training resources.";
  } else if (completion < 80) {
    return "Good quality but needs better time management. Implement agile practices and regular progress tracking to improve delivery consistency.";
  } else if (quality < 75) {
    return "Reliable but quality needs improvement. Invest in code review processes and automated testing to reduce rework cycles.";
  } else {
    return "Solid performer. Continue current practices with emphasis on proactive communication and cross-team collaboration.";
  }
};

// ==================== TRANSFORM API DATA ====================
const transformAPIData = (apiData: any, memberName: string, memberRole: string, memberDept: string, memberAvatar: string): MemberPerformanceData => {
  const { metrics, trends, workload, user } = apiData;

  const {
    qualityScore = 0,
    fta = 0,
    reworkRate = 0,
    completionRate = 0,
    onTimeRate = 0,
    reliabilityScore = 0
  } = metrics || {};

  const {
    totalAssigned = 0,
    completed = 0,
    inProgress = 0,
    blocked = 0,
    underReview = 0,
    assigned = 0
  } = workload || {};

  const collaborationScore = Math.min(100, Math.max(0,
    (completionRate * 0.4 + onTimeRate * 0.3 + reliabilityScore * 0.3)
  ));

  const communicationScore = Math.min(100, Math.max(0,
    (reliabilityScore * 0.5 + completionRate * 0.5)
  ));

  const performanceTrendData = (trends?.performance || []).map((item: any) => ({
    month: formatMonthKey(item.month),
    completionRate: item.completionRate,
    onTimeDelivery: item.onTimeRate
  }));

  const qualityTrendData = (trends?.quality || []).map((item: any) => ({
    month: formatMonthKey(item.month),
    qualityScore: item.qualityScore,
    reworkRate: item.reworkRate
  }));

  const overallScore = (
    (completionRate + onTimeRate + qualityScore + collaborationScore + communicationScore) / 5
  );

  const getRiskLevel = () => {
    if (completionRate < 70 || qualityScore < 65) return 'High';
    if (completionRate < 80 || qualityScore < 75) return 'Medium';
    return 'Low';
  };

  const tasksByPriority = {
    high: Math.floor(totalAssigned * 0.3),
    medium: Math.floor(totalAssigned * 0.5),
    low: Math.floor(totalAssigned * 0.2)
  };

  const distributionByType = [
    { name: 'In Progress', value: inProgress, color: colors.desertSaddle },
    { name: 'Under Review', value: underReview, color: colors.weatheredSaddle },
    { name: 'Completed', value: completed, color: colors.sage },
    { name: 'Blocked', value: blocked, color: colors.terracotta },
    { name: 'Assigned', value: assigned, color: '#9CA3AF' },
  ].filter(item => item.value > 0);

  if (distributionByType.length === 0 && totalAssigned > 0) {
    distributionByType.push({ name: 'Assigned', value: totalAssigned, color: colors.desertSaddle });
  }

  const workloadTrend = (trends?.performance || []).map((item: any, idx: number) => ({
    month: formatMonthKey(item.month),
    assigned: Math.max(5, totalAssigned - (5 - idx) + Math.floor(idx * 1.5)),
    completed: Math.max(3, completed - (4 - idx) + Math.floor(idx * 1.2)),
  }));

  const totalReworks = Math.floor((reworkRate / 100) * totalAssigned);
  const reworkBreakdown = {
    minor: Math.floor(totalReworks * 0.6),
    moderate: Math.floor(totalReworks * 0.3),
    major: Math.floor(totalReworks * 0.1)
  };

  const avgReworkCycles = reworkRate > 0 ? 1 + (reworkRate / 100) : 1;

  return {
    memberId: '',
    memberName: user?.name || memberName,
    role: memberRole,
    department: memberDept,
    avatarColor: memberAvatar,
    joinDate: new Date().toISOString(),

    accountability: {
      completionRate: completionRate,
      onTimeDeliveryRate: onTimeRate,
      missedDeadlines: Math.floor((100 - onTimeRate) / 10),
      carriedForwardWork: Math.floor((100 - completionRate) / 15),
      renegedCommitments: Math.floor((100 - reliabilityScore) / 20),
      reliabilityScore: reliabilityScore,
      trendData: performanceTrendData,
    },

    workload: {
      totalAssigned: totalAssigned,
      inProgress: inProgress,
      completed: completed,
      blocked: blocked,
      rejected: 0,
      csfsContribution: Math.min(100, Math.max(0, qualityScore * 0.7 + completionRate * 0.3)),
      tasksByPriority: tasksByPriority,
      workloadTrend: workloadTrend,
      distributionByType: distributionByType,
    },

    quality: {
      submissionRate: Math.min(100, qualityScore + 10),
      reworkRate: reworkRate,
      avgReworkCycles: avgReworkCycles,
      firstTimeAcceptance: fta,
      bugEscapeRate: Math.max(0, 100 - qualityScore),
      qualityScore: qualityScore,
      impactScore: (qualityScore - 70) * 2,
      reworkBreakdown: reworkBreakdown,
      trendData: qualityTrendData,
    },

    collaboration: {
      whiteboardSessions: Math.floor(collaborationScore / 10),
      chatMessages: Math.floor(collaborationScore * 2),
      standupParticipation: collaborationScore,
      meetingsAttended: Math.floor(collaborationScore / 8),
      knowledgeSharing: Math.floor(collaborationScore / 15),
      peerReviews: Math.floor(collaborationScore / 12),
      collaborationScore: collaborationScore,
      trendData: generateCollaborationTrendData(collaborationScore),
    },

    communication: {
      updateFrequency: 2 + (communicationScore / 25),
      issueFlaggingRate: (100 - reliabilityScore) / 20,
      negotiationsRaised: Math.floor((100 - onTimeRate) / 15),
      responseTime: Math.max(1, 8 - (communicationScore / 15)),
      clarityScore: communicationScore,
      proactiveAlerts: Math.floor(communicationScore / 12),
      communicationScore: communicationScore,
      trendData: generateCommunicationTrendData(communicationScore),
    },

    executiveSummary: {
      overallScore: overallScore,
      strengths: generateStrengths(completionRate, qualityScore, collaborationScore, communicationScore),
      improvements: generateImprovements(completionRate, qualityScore, onTimeRate, reworkRate),
      riskLevel: getRiskLevel(),
      recommendation: generateRecommendationFromMetrics(completionRate, qualityScore, onTimeRate, reworkRate),
      kpiSummary: [
        { label: 'Reliability Score', value: reliabilityScore, target: 85, trend: reliabilityScore > 75 ? 'up' : 'down' },
        { label: 'Quality Score', value: qualityScore, target: 80, trend: qualityScore > 75 ? 'up' : 'down' },
        { label: 'Completion Rate', value: completionRate, target: 85, trend: completionRate > 80 ? 'up' : 'down' },
        { label: 'On-Time Rate', value: onTimeRate, target: 90, trend: onTimeRate > 85 ? 'up' : 'stable' },
      ],
    },
  };
};

// ==================== COMPONENTS ====================
const MetricCard: React.FC<{ title: string; value: number; unit?: string; icon: React.ReactNode; trend?: number; target?: number }> =
  ({ title, value, unit = '%', icon, trend, target }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="rounded-xl p-4 transition-all shadow-sm hover:shadow-md"
      style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-medium" style={{ color: colors.weatheredSaddle }}>{title}</div>
        <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}15` }}>
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold" style={{ color: colors.espresso }}>{value.toFixed(1)}</span>
        <span className="text-sm" style={{ color: colors.weatheredSaddle }}>{unit}</span>
        {trend !== undefined && (
          <span className={`text-xs ml-2 ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      {target && (
        <div className="text-xs mt-2" style={{ color: colors.weatheredSaddle }}>Target: {target}{unit}</div>
      )}
    </motion.div>
  );

const PerformanceGauge: React.FC<{ value: number; title: string }> = ({ value, title }) => {
  const getColor = () => {
    if (value >= 80) return colors.sage;
    if (value >= 65) return colors.desertSaddle;
    return colors.terracotta;
  };

  return (
    <div className="text-center">
      <ResponsiveContainer width="100%" height={140}>
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="60%"
          outerRadius="85%"
          data={[{ value, fill: getColor() }]}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar background={true} dataKey="value" cornerRadius={8} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="text-sm font-medium mt-1" style={{ color: colors.weatheredSaddle }}>{title}</div>
      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{value.toFixed(0)}</div>
    </div>
  );
};

// ==================== MAIN COMPONENT (Route-based) ====================
const MemberPerformanceDashboard: React.FC = () => {
  const { projectId, memberId } = useParams<{ projectId: string; memberId: string }>(); const navigate = useNavigate();

  const [performanceData, setPerformanceData] = useState<MemberPerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('accountability');
  const [memberInfo, setMemberInfo] = useState<{ name: string; role: string; department: string; avatarColor: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!projectId || !memberId) {
        setError('Missing project or user information');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Fetch member info first
        try {
          const membersResponse = await getProjectTeamMembers(projectId);
          let apiMembers: any[] = [];

          if (membersResponse?.data?.data && Array.isArray(membersResponse.data.data)) {
            apiMembers = membersResponse.data.data;
          } else if (membersResponse?.data && Array.isArray(membersResponse.data)) {
            apiMembers = membersResponse.data;
          }

       const member = apiMembers.find(
  (m: any) => (m.userId || m.id) === memberId
);
      let resolvedMemberInfo = {
  name: 'Team Member',
  role: 'Member',
  department: 'General',
  avatarColor: '#CD853F',
};

if (member) {
  resolvedMemberInfo = {
    name: member.name || member.fullName || 'Team Member',
    role: member.role || 'Member',
    department: member.department || 'General',
    avatarColor: '#CD853F',
  };

  setMemberInfo(resolvedMemberInfo);
}
        } catch (err) {
          console.warn('Could not fetch member info:', err);
        }

        // Fetch performance data
        const response = await getMemberPerformance(projectId, memberId);
        const apiResponse = response.data;
        const apiData = apiResponse.data || apiResponse;

        if (apiData) {
          const transformedData = transformAPIData(
            apiData,
            memberInfo?.name || 'Team Member',
            memberInfo?.role || 'Member',
            memberInfo?.department || 'General',
            memberInfo?.avatarColor || '#CD853F'
          );
          setPerformanceData(transformedData);
        } else {
          throw new Error('No data received from API');
        }
      } catch (err: any) {
        console.error('Failed to fetch member performance:', err);
        setError(err.message || 'Failed to load performance data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [projectId, memberId]);

  const tabs = [
    { id: 'accountability', label: 'Accountability', icon: <CheckCircle size={16} /> },
    { id: 'workload', label: 'Workload', icon: <BarChart3 size={16} /> },
    { id: 'quality', label: 'Quality', icon: <Target size={16} /> },
    { id: 'collaboration', label: 'Collaboration', icon: <Users size={16} /> },
    { id: 'communication', label: 'Communication', icon: <MessageCircle size={16} /> },
  ];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return colors.sage;
      case 'Medium': return colors.desertSaddle;
      case 'High': return colors.terracotta;
      default: return colors.weatheredSaddle;
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.parchment }}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: colors.desertSaddle }}></div>
          <p className="mt-4 font-medium" style={{ color: colors.espresso }}>Loading performance data...</p>
        </div>
      </div>
    );
  }

  if (error || !performanceData) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.parchment }}>
        <div className="rounded-2xl p-8 max-w-md w-full text-center" style={{ backgroundColor: colors.cream }}>
          <AlertCircle size={48} className="mx-auto mb-4" style={{ color: colors.error }} />
          <p className="font-medium mb-4" style={{ color: colors.espresso }}>{error || 'Failed to load performance data'}</p>
          <button
            onClick={handleGoBack}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white"
            style={{ background: colors.gradientPrimary }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const chartColors = [colors.desertSaddle, colors.weatheredSaddle, colors.sage, colors.terracotta, '#9CA3AF'];

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.parchment }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={handleGoBack}
          className="flex items-center gap-2 mb-6 px-3 py-2 rounded-lg transition-colors hover:bg-black/5"
          style={{ color: colors.weatheredSaddle }}
        >
          <ArrowLeft size={20} />
          <span>Back to Team</span>
        </button>

        {/* Header */}
        <div className="rounded-2xl shadow-sm mb-6" style={{ backgroundColor: colors.cream }}>
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-md"
                style={{ backgroundColor: performanceData.avatarColor }}
              >
                {performanceData.memberName.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.memberName}</h1>
                <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>
                  {performanceData.role} • {performanceData.department}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="rounded-2xl shadow-sm mb-6 p-6" style={{ backgroundColor: colors.cream }}>
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={18} style={{ color: colors.desertSaddle }} />
            <h3 className="font-bold text-lg" style={{ color: colors.espresso }}>Executive Summary</h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <PerformanceGauge
                value={performanceData.executiveSummary.overallScore}
                title="Overall Performance"
              />
              <div className="mt-3 text-center">
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: `${getRiskColor(performanceData.executiveSummary.riskLevel)}20`,
                    color: getRiskColor(performanceData.executiveSummary.riskLevel)
                  }}
                >
                  {performanceData.executiveSummary.riskLevel} Risk Level
                </span>
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                {performanceData.executiveSummary.kpiSummary.map((kpi, idx) => (
                  <div key={idx} className="rounded-lg p-3" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                    <div className="text-xs font-medium" style={{ color: colors.weatheredSaddle }}>{kpi.label}</div>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-lg font-bold" style={{ color: colors.espresso }}>{kpi.value.toFixed(0)}</span>
                      <span className="text-xs" style={{ color: colors.weatheredSaddle }}>/ {kpi.target}</span>
                      {kpi.trend === 'up' && <TrendingUp size={12} className="text-green-600" />}
                      {kpi.trend === 'down' && <TrendingUp size={12} className="text-red-600 transform rotate-180" />}
                    </div>
                    <div className="w-full rounded-full h-1.5 mt-2 overflow-hidden" style={{ backgroundColor: `${colors.weatheredSaddle}20` }}>
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, (kpi.value / kpi.target) * 100)}%`,
                          backgroundColor: kpi.value >= kpi.target ? colors.sage : colors.desertSaddle
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg p-4" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                <p className="text-sm leading-relaxed" style={{ color: colors.espresso }}>
                  {performanceData.executiveSummary.recommendation}
                </p>
                <div className="flex flex-wrap gap-4 mt-3">
                  <div className="flex-1 min-w-[180px]">
                    <div className="text-xs font-bold mb-1.5" style={{ color: colors.sage }}>✓ Strengths</div>
                    <ul className="text-xs space-y-1" style={{ color: colors.weatheredSaddle }}>
                      {performanceData.executiveSummary.strengths.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex-1 min-w-[180px]">
                    <div className="text-xs font-bold mb-1.5" style={{ color: colors.terracotta }}>⚠ Areas for Improvement</div>
                    <ul className="text-xs space-y-1" style={{ color: colors.weatheredSaddle }}>
                      {performanceData.executiveSummary.improvements.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="rounded-2xl shadow-sm" style={{ backgroundColor: colors.cream }}>
          <div className="border-b px-6" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
            <div className="flex gap-1 overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all relative whitespace-nowrap`}
                  style={{ color: activeTab === tab.id ? colors.desertSaddle : colors.weatheredSaddle }}
                >
                  {tab.icon}
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5"
                      style={{ backgroundColor: colors.desertSaddle }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {/* Accountability Tab */}
            {activeTab === 'accountability' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <MetricCard
                    title="Completion Rate"
                    value={performanceData.accountability.completionRate}
                    icon={<CheckCircle size={16} style={{ color: colors.desertSaddle }} />}
                    target={85}
                  />
                  <MetricCard
                    title="On-Time Delivery"
                    value={performanceData.accountability.onTimeDeliveryRate}
                    icon={<Clock size={16} style={{ color: colors.desertSaddle }} />}
                    target={90}
                  />
                  <MetricCard
                    title="Reliability Score"
                    value={performanceData.accountability.reliabilityScore}
                    icon={<Activity size={16} style={{ color: colors.desertSaddle }} />}
                    target={85}
                  />
                  <div className="rounded-xl p-4" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}30` }}>
                    <div className="text-sm font-medium mb-3" style={{ color: colors.weatheredSaddle }}>Issues Tracker</div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span style={{ color: colors.weatheredSaddle }}>Missed Deadlines</span>
                        <span className="font-bold" style={{ color: colors.terracotta }}>{performanceData.accountability.missedDeadlines}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span style={{ color: colors.weatheredSaddle }}>Carried Forward</span>
                        <span className="font-bold" style={{ color: colors.desertSaddle }}>{performanceData.accountability.carriedForwardWork}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span style={{ color: colors.weatheredSaddle }}>Reneged Commitments</span>
                        <span className="font-bold" style={{ color: colors.terracotta }}>{performanceData.accountability.renegedCommitments}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl p-5" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                  <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Performance Trends</h4>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={performanceData.accountability.trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={`${colors.weatheredSaddle}20`} />
                      <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                      <YAxis domain={[60, 100]} stroke={colors.weatheredSaddle} />
                      <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                      <Legend />
                      <Line type="monotone" dataKey="completionRate" stroke={colors.sage} name="Completion Rate" strokeWidth={2} />
                      <Line type="monotone" dataKey="onTimeDelivery" stroke={colors.desertSaddle} name="On-Time Delivery" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Workload Tab */}
            {activeTab === 'workload' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <MetricCard
                    title="Tasks Assigned"
                    value={performanceData.workload.totalAssigned}
                    unit=""
                    icon={<Briefcase size={16} style={{ color: colors.desertSaddle }} />}
                  />
                  <MetricCard
                    title="In Progress"
                    value={performanceData.workload.inProgress}
                    unit=""
                    icon={<Clock size={16} style={{ color: colors.desertSaddle }} />}
                  />
                  <MetricCard
                    title="Completed"
                    value={performanceData.workload.completed}
                    unit=""
                    icon={<CheckCircle size={16} style={{ color: colors.desertSaddle }} />}
                  />
                  <MetricCard
                    title="Blocked"
                    value={performanceData.workload.blocked}
                    unit=""
                    icon={<AlertCircle size={16} style={{ color: colors.desertSaddle }} />}
                  />
                  <MetricCard
                    title="CSF Contribution"
                    value={performanceData.workload.csfsContribution}
                    icon={<Target size={16} style={{ color: colors.desertSaddle }} />}
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-xl p-5" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                    <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Work Distribution</h4>
                    <ResponsiveContainer width="100%" height={260}>
                      <RePieChart>
                        <Pie
                          data={performanceData.workload.distributionByType}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                        >
                          {performanceData.workload.distributionByType.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="rounded-xl p-5" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                    <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Tasks by Priority</h4>
                    <div className="space-y-4">
                      {[
                        { label: 'High Priority', value: performanceData.workload.tasksByPriority.high, color: colors.terracotta },
                        { label: 'Medium Priority', value: performanceData.workload.tasksByPriority.medium, color: colors.desertSaddle },
                        { label: 'Low Priority', value: performanceData.workload.tasksByPriority.low, color: colors.sage }
                      ].map((priority, idx) => (
                        <div key={idx}>
                          <div className="flex justify-between text-sm mb-1.5">
                            <span className="font-medium" style={{ color: priority.color }}>{priority.label}</span>
                            <span style={{ color: colors.espresso }}>{priority.value}</span>
                          </div>
                          <div className="w-full rounded-full h-2 overflow-hidden" style={{ backgroundColor: `${colors.weatheredSaddle}20` }}>
                            <div className="h-full rounded-full transition-all" style={{ width: `${(priority.value / performanceData.workload.totalAssigned) * 100}%`, backgroundColor: priority.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quality Tab */}
            {activeTab === 'quality' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <MetricCard
                    title="Quality Score"
                    value={performanceData.quality.qualityScore}
                    icon={<Target size={16} style={{ color: colors.desertSaddle }} />}
                    target={80}
                  />
                  <MetricCard
                    title="First-Time Acceptance"
                    value={performanceData.quality.firstTimeAcceptance}
                    icon={<CheckCircle size={16} style={{ color: colors.desertSaddle }} />}
                    target={85}
                  />
                  <MetricCard
                    title="Rework Rate"
                    value={performanceData.quality.reworkRate}
                    icon={<Repeat size={16} style={{ color: colors.desertSaddle }} />}
                    target={15}
                  />
                  <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}30` }}>
                    <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Impact on Goals</div>
                    <div className="text-2xl font-bold" style={{ color: performanceData.quality.impactScore > 50 ? colors.sage : colors.terracotta }}>
                      {performanceData.quality.impactScore > 0 ? '+' : ''}{performanceData.quality.impactScore.toFixed(0)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-xl p-5" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                    <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Quality Trends</h4>
                    <ResponsiveContainer width="100%" height={260}>
                      <ComposedChart data={performanceData.quality.trendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={`${colors.weatheredSaddle}20`} />
                        <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                        <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                        <YAxis yAxisId="right" orientation="right" stroke={colors.terracotta} />
                        <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                        <Legend />
                        <Area yAxisId="left" type="monotone" dataKey="qualityScore" fill={`${colors.sage}20`} stroke={colors.sage} name="Quality Score" />
                        <Line yAxisId="right" type="monotone" dataKey="reworkRate" stroke={colors.terracotta} name="Rework Rate %" strokeWidth={2} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="rounded-xl p-5" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                    <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Rework Breakdown</h4>
                    <div className="space-y-4">
                      {[
                        { label: 'Minor Reworks', value: performanceData.quality.reworkBreakdown.minor, color: colors.sage },
                        { label: 'Moderate Reworks', value: performanceData.quality.reworkBreakdown.moderate, color: colors.desertSaddle },
                        { label: 'Major Reworks', value: performanceData.quality.reworkBreakdown.major, color: colors.terracotta }
                      ].map((rework, idx) => {
                        const total = performanceData.quality.reworkBreakdown.minor + performanceData.quality.reworkBreakdown.moderate + performanceData.quality.reworkBreakdown.major;
                        return (
                          <div key={idx}>
                            <div className="flex justify-between text-sm mb-1.5">
                              <span style={{ color: rework.color }}>{rework.label}</span>
                              <span style={{ color: colors.espresso }}>{rework.value}</span>
                            </div>
                            <div className="w-full rounded-full h-2 overflow-hidden" style={{ backgroundColor: `${colors.weatheredSaddle}20` }}>
                              <div className="h-full rounded-full transition-all" style={{ width: `${total > 0 ? (rework.value / total) * 100 : 0}%`, backgroundColor: rework.color }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-5 p-3 rounded-lg text-center" style={{ backgroundColor: `${colors.weatheredSaddle}10` }}>
                      <div className="text-sm font-medium mb-1" style={{ color: colors.weatheredSaddle }}>Average Rework Cycles</div>
                      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.quality.avgReworkCycles.toFixed(1)}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Collaboration Tab */}
            {activeTab === 'collaboration' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <MetricCard
                    title="Collaboration Score"
                    value={performanceData.collaboration.collaborationScore}
                    icon={<Users size={16} style={{ color: colors.desertSaddle }} />}
                    target={75}
                  />
                  <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}30` }}>
                    <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Standup Participation</div>
                    <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.standupParticipation.toFixed(0)}%</div>
                  </div>
                  <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}30` }}>
                    <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Peer Reviews</div>
                    <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.peerReviews}</div>
                  </div>
                  <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}30` }}>
                    <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Whiteboard Sessions</div>
                    <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.whiteboardSessions}</div>
                  </div>
                </div>

                <div className="rounded-xl p-5" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                  <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Collaboration Trends</h4>
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={performanceData.collaboration.trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={`${colors.weatheredSaddle}20`} />
                      <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                      <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                      <YAxis yAxisId="right" orientation="right" stroke={colors.sage} />
                      <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="participation" stroke={colors.desertSaddle} name="Participation %" strokeWidth={2} />
                      <Line yAxisId="right" type="monotone" dataKey="contributions" stroke={colors.sage} name="Contributions" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Communication Tab */}
            {activeTab === 'communication' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <MetricCard
                    title="Communication Score"
                    value={performanceData.communication.communicationScore}
                    icon={<MessageCircle size={16} style={{ color: colors.desertSaddle }} />}
                    target={80}
                  />
                  <MetricCard
                    title="Update Frequency"
                    value={performanceData.communication.updateFrequency}
                    unit="/week"
                    icon={<CalendarDays size={16} style={{ color: colors.desertSaddle }} />}
                  />
                  <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}30` }}>
                    <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Response Time</div>
                    <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.communication.responseTime.toFixed(1)}h</div>
                  </div>
                  <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}30` }}>
                    <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Clarity Score</div>
                    <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.communication.clarityScore.toFixed(0)}%</div>
                  </div>
                </div>

                <div className="rounded-xl p-5" style={{ backgroundColor: colors.parchment, border: `1px solid ${colors.weatheredSaddle}20` }}>
                  <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Communication Trends</h4>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={performanceData.communication.trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={`${colors.weatheredSaddle}20`} />
                      <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                      <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                      <YAxis yAxisId="right" orientation="right" stroke={colors.terracotta} />
                      <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                      <Legend />
                      <Area yAxisId="left" type="monotone" dataKey="updates" fill={`${colors.desertSaddle}20`} stroke={colors.desertSaddle} name="Updates/Week" />
                      <Line yAxisId="right" type="monotone" dataKey="issuesFlagged" stroke={colors.terracotta} name="Issues Flagged" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberPerformanceDashboard;