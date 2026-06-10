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
  ResponsiveContainer, ComposedChart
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
  cream: '#FFFFFF',                  // White card background
  espresso: '#4F3C2A',               // Primary dark text color
  weatheredSaddle: '#7C5E42',        // Secondary text color
  desertSaddle: '#E25822',             // Primary theme color (bright terracotta orange/rust instead of muddy dark red)
  beige: 'rgba(226, 88, 34, 0.08)',  // Light primary background
  sage: '#5E9C76',                   // Bright success green
  terracotta: '#E05615',             // Vibrant terracotta accent
  olive: '#5E9C76',                  // Success green
  parchment: '#FAF9F6',                // Bright, clean warm ivory background
  error: '#C88278',                  // Error red
  warning: '#CCA055',                // Warning amber
  success: '#5E9C76',                // Success green
  info: '#8A9EBC',                   // Info blue
  gradientPrimary: 'linear-gradient(135deg, #E25822 0%, #FF7F32 100%)', // Bright main gradient
  gradientSecondary: 'linear-gradient(135deg, #B83C0C 0%, #E25822 100%)' // Bright secondary gradient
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
    { name: 'Completed', value: colors.sage, color: colors.sage },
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

const ChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div 
        className="bg-white/95 backdrop-blur-md p-3.5 rounded-xl border border-gray-300 shadow-xl transition-all duration-150 text-left"
      >
        <p className="text-[10px] font-bold text-gray-400 mb-1.5 uppercase tracking-wider">{label}</p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-3 justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color || entry.stroke }} />
                {entry.name}
              </span>
              <span className="text-xs font-extrabold text-gray-950">
                {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const MetricCard: React.FC<{ title: string; value: number; unit?: string; icon: React.ReactNode; trend?: number; target?: number }> =
  ({ title, value, unit = '%', icon, trend, target }) => (
    <motion.div
      whileHover={{ y: -4, scale: 1.01, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 10px -6px rgba(0, 0, 0, 0.04)' }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className="rounded-2xl p-5 bg-white border border-gray-250 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{title}</span>
        <div className="p-2 rounded-xl bg-[rgba(226,88,34,0.08)] text-[#E25822]">
          {icon}
        </div>
      </div>
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-extrabold text-gray-950 tracking-tight">
            {typeof value === 'number' ? value.toFixed(value % 1 === 0 ? 0 : 1) : value}
          </span>
          {unit && <span className="text-sm font-semibold text-gray-400">{unit}</span>}
        </div>
        
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 text-[10px]">
          {target !== undefined ? (
            <span className="text-gray-400 font-medium">Target: <strong className="text-gray-600">{target}{unit}</strong></span>
          ) : (
            <span className="text-gray-400 font-medium">Baseline Metric</span>
          )}
          
          {trend !== undefined && (
            <span className={`flex items-center gap-0.5 font-bold ${trend >= 0 ? 'text-green-600' : 'text-red-650'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );

const PerformanceGauge: React.FC<{ value: number; title: string }> = ({ value, title }) => {
  const getColor = () => {
    if (value >= 80) return colors.sage;
    if (value >= 65) return colors.desertSaddle;
    return colors.terracotta;
  };
  
  const ratingText = () => {
    if (value >= 85) return 'Outstanding';
    if (value >= 75) return 'High Performer';
    if (value >= 65) return 'Solid Performer';
    return 'Needs Support';
  };

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <div className="relative w-36 h-36 flex items-center justify-center">
        {/* Glow effect */}
        <div 
          className="absolute inset-0 rounded-full blur-xl opacity-10"
          style={{ backgroundColor: getColor() }}
        />
        
        {/* SVG Circle */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 144 144">
          {/* Background circle */}
          <circle
            cx="72"
            cy="72"
            r="52"
            className="stroke-gray-200"
            strokeWidth="9"
            fill="transparent"
          />
          {/* Active circle */}
          <circle
            cx="72"
            cy="72"
            r="52"
            stroke={getColor()}
            strokeWidth="9"
            strokeDasharray="326.72"
            strokeDashoffset={326.72 - (326.72 * value) / 100}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        
        {/* Text centered inside */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold tracking-tight text-gray-950">
            {value.toFixed(0)}
          </span>
          <span className="text-[9px] uppercase font-bold tracking-wider mt-0.5" style={{ color: colors.weatheredSaddle }}>
            Rating Score
          </span>
        </div>
      </div>
      
      <div className="mt-4 text-center">
        <div className="text-sm font-extrabold tracking-tight" style={{ color: getColor() }}>
          {ratingText()}
        </div>
        <div className="text-[11px] font-semibold mt-1" style={{ color: colors.weatheredSaddle }}>
          {title}
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN COMPONENT (Route-based) ====================
const MemberPerformanceDashboard: React.FC = () => {
  const { projectId, memberId } = useParams<{ projectId: string; memberId: string }>();
  const navigate = useNavigate();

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
        <div className="rounded-2xl p-8 max-w-md w-full text-center shadow-lg border border-gray-300" style={{ backgroundColor: colors.cream }}>
          <AlertCircle size={48} className="mx-auto mb-4" style={{ color: colors.error }} />
          <p className="font-semibold text-lg mb-2" style={{ color: colors.espresso }}>Error Occurred</p>
          <p className="text-sm mb-6 text-gray-500">{error || 'Failed to load performance data'}</p>
          <button
            onClick={handleGoBack}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-md hover:shadow-lg"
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
    <div className="px-3 pt-3 pb-4 min-h-screen" style={{ backgroundColor: colors.parchment }}>
      
      {/* Back Button & Breadcrumbs Bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handleGoBack}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 hover:bg-[rgba(226,88,34,0.08)] bg-white border border-[rgba(226,88,34,0.25)] shadow-sm hover:shadow"
          style={{ color: colors.desertSaddle }}
        >
          <ArrowLeft size={16} />
          <span>Back to Team</span>
        </button>
        
        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-gray-400">
          <span>Workspace</span>
          <span>/</span>
          <span>Projects</span>
          <span>/</span>
          <span style={{ color: colors.weatheredSaddle }}>Performance Analysis</span>
        </div>
      </div>

      {/* Premium Profile Header Card */}
      <div className="bg-white rounded-3xl border border-gray-300 p-8 mb-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 text-left">
        <div className="flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-extrabold text-3xl shadow flex-shrink-0"
            style={{ backgroundColor: performanceData.avatarColor || '#CD853F', backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(0,0,0,0.2) 100%)' }}
          >
            {performanceData.memberName.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-gray-955">{performanceData.memberName}</h1>
            <div className="text-sm font-semibold mt-2 text-gray-500 flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-3 py-1 rounded-full bg-[rgba(226,88,34,0.08)] text-[#E25822] font-bold text-[10px] uppercase tracking-wider border border-[rgba(226,88,34,0.15)]">{performanceData.role}</span>
              <span className="text-gray-300">•</span>
              <span>{performanceData.department}</span>
              <span className="text-gray-300">•</span>
              <span className="flex items-center gap-1 text-[11px]"><CalendarDays size={12} /> Active Member</span>
            </div>
          </div>
        </div>
        
        {/* Quick Header Mini-Stats */}
        <div className="flex gap-6 border-t md:border-t-0 border-gray-200 pt-4 md:pt-0 w-full md:w-auto justify-around">
          <div className="text-center px-4">
            <span className="block text-2xl font-black text-gray-955">{performanceData.workload.completed}</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Completed Tasks</span>
          </div>
          <div className="w-[1px] bg-gray-250 self-stretch" />
          <div className="text-center px-4">
            <span className="block text-2xl font-black text-gray-955">{performanceData.workload.totalAssigned}</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Workload</span>
          </div>
          <div className="w-[1px] bg-gray-250 self-stretch" />
          <div className="text-center px-4">
            <span className="block text-2xl font-black" style={{ color: colors.sage }}>{performanceData.accountability.reliabilityScore.toFixed(0)}%</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Reliability</span>
          </div>
        </div>
      </div>

      {/* Executive Summary & KPI Section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 text-left">
        
        {/* Column 1: Performance Gauge Card */}
        <div className="bg-white rounded-3xl border border-gray-300 p-8 flex flex-col justify-between items-center shadow-sm">
          <div className="w-full text-left mb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Index Summary</h3>
          </div>
          
          <PerformanceGauge
            value={performanceData.executiveSummary.overallScore}
            title="Overall Performance Index"
          />
          
          <div className="mt-6 w-full pt-6 border-t border-gray-200 text-center">
            <span
              className="inline-block px-5 py-2 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-sm"
              style={{
                backgroundColor: `${getRiskColor(performanceData.executiveSummary.riskLevel)}10`,
                color: getRiskColor(performanceData.executiveSummary.riskLevel),
                border: `1px solid ${getRiskColor(performanceData.executiveSummary.riskLevel)}20`
              }}
            >
              {performanceData.executiveSummary.riskLevel} Risk Profile
            </span>
          </div>
        </div>

        {/* Column 2: KPI Grid (2x2) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {performanceData.executiveSummary.kpiSummary.map((kpi, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 border border-gray-300 transition-all duration-300 hover:border-[rgba(226,88,34,0.25)] flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{kpi.label}</div>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-black text-gray-955">{kpi.value.toFixed(0)}</span>
                  <span className="text-[10px] text-gray-400 font-bold">/ {kpi.target}</span>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between items-center text-[9px] text-gray-400 font-bold mb-1.5">
                  <span>Performance</span>
                  <span className="flex items-center gap-0.5">
                    {kpi.trend === 'up' && <TrendingUp size={10} className="text-green-600" />}
                    {kpi.trend === 'down' && <TrendingUp size={10} className="text-red-600 transform rotate-180" />}
                    {kpi.trend.toUpperCase()}
                  </span>
                </div>
                <div className="w-full rounded-full h-2 overflow-hidden bg-gray-200 border border-gray-300/30">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, (kpi.value / kpi.target) * 100)}%`,
                      backgroundColor: kpi.value >= kpi.target ? colors.sage : colors.desertSaddle
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Column 3: AI Recommendation & Strengths/Improvements */}
        <div className="bg-white rounded-3xl border border-gray-300 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 rounded-lg bg-[rgba(226,88,34,0.08)] text-[#E25822]">
                <TrendingUp size={16} />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Executive Insight</h3>
            </div>
            
            <div className="p-4 rounded-2xl bg-[rgba(226,88,34,0.04)] border border-[rgba(226,88,34,0.15)] mb-4">
              <p className="text-xs font-semibold text-[#4F3C2A] leading-relaxed">
                {performanceData.executiveSummary.recommendation}
              </p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50">
              <div className="text-[10px] font-bold text-green-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CheckCircle size={12} className="text-green-600" /> Key Strengths
              </div>
              <ul className="text-xs space-y-1.5 text-gray-650">
                {performanceData.executiveSummary.strengths.slice(0, 2).map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50">
              <div className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <AlertCircle size={12} className="text-amber-600" /> Development Areas
              </div>
              <ul className="text-xs space-y-1.5 text-gray-650">
                {performanceData.executiveSummary.improvements.slice(0, 2).map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Selection Switcher */}
      <div className="flex mb-6">
        <div
          className="flex items-center gap-1 p-1.5 rounded-2xl"
          style={{
            backgroundColor: "#F5F0E9",
            border: `1px solid rgba(226, 88, 34, 0.2)`
          }}
        >
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="relative px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all duration-200 whitespace-nowrap"
                style={{
                  backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                  color: isActive ? colors.desertSaddle : colors.weatheredSaddle,
                  boxShadow: isActive ? '0 2px 8px rgba(226, 88, 34, 0.08)' : 'none',
                  border: isActive ? `1px solid rgba(226, 88, 34, 0.25)` : '1px solid transparent'
                }}
              >
                <div style={{ color: isActive ? colors.desertSaddle : colors.weatheredSaddle }}>
                  {tab.icon}
                </div>
                <span>{tab.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Tab Detail Analysis Panel */}
      <div className="bg-white rounded-3xl border border-gray-250 p-8 shadow-sm">
        
        {/* Accountability Content */}
        {activeTab === 'accountability' && (
          <div className="space-y-6 text-left">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard
                title="Completion Rate"
                value={performanceData.accountability.completionRate}
                icon={<CheckCircle size={16} />}
                target={85}
              />
              <MetricCard
                title="On-Time Delivery"
                value={performanceData.accountability.onTimeDeliveryRate}
                icon={<Clock size={16} />}
                target={90}
              />
              <MetricCard
                title="Reliability Score"
                value={performanceData.accountability.reliabilityScore}
                icon={<Activity size={16} />}
                target={85}
              />
              
              <div className="rounded-2xl p-5 bg-gray-50/50 border border-gray-200 flex flex-col justify-between">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Metrics Summary</div>
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-gray-400">Missed Deadlines</span>
                    <span className="font-extrabold" style={{ color: colors.terracotta }}>{performanceData.accountability.missedDeadlines}</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-gray-400">Carried Forward</span>
                    <span className="font-extrabold" style={{ color: colors.desertSaddle }}>{performanceData.accountability.carriedForwardWork}</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-gray-400">Reneged Commitments</span>
                    <span className="font-extrabold" style={{ color: colors.terracotta }}>{performanceData.accountability.renegedCommitments}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-6 bg-gray-50/30 border border-gray-200">
              <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-6">Performance Trends</h4>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={performanceData.accountability.trendData}>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(0, 0, 0, 0.08)" />
                  <XAxis dataKey="month" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                  <YAxis domain={[60, 100]} stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold', paddingTop: 10 }} />
                  <Line type="monotone" dataKey="completionRate" stroke={colors.sage} name="Completion Rate" strokeWidth={3} activeDot={{ r: 6, strokeWidth: 2, stroke: '#FFF' }} />
                  <Line type="monotone" dataKey="onTimeDelivery" stroke={colors.desertSaddle} name="On-Time Delivery" strokeWidth={3} activeDot={{ r: 6, strokeWidth: 2, stroke: '#FFF' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Workload Content */}
        {activeTab === 'workload' && (
          <div className="space-y-6 text-left">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <MetricCard
                title="Tasks Assigned"
                value={performanceData.workload.totalAssigned}
                unit=""
                icon={<Briefcase size={16} />}
              />
              <MetricCard
                title="In Progress"
                value={performanceData.workload.inProgress}
                unit=""
                icon={<Clock size={16} />}
              />
              <MetricCard
                title="Completed"
                value={performanceData.workload.completed}
                unit=""
                icon={<CheckCircle size={16} />}
              />
              <MetricCard
                title="Blocked"
                value={performanceData.workload.blocked}
                unit=""
                icon={<AlertCircle size={16} />}
              />
              <MetricCard
                title="CSF Contribution"
                value={performanceData.workload.csfsContribution}
                icon={<Target size={16} />}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl p-6 bg-gray-50/30 border border-gray-200">
                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-4">Work Distribution</h4>
                <div className="relative flex items-center justify-center h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={performanceData.workload.distributionByType}
                        cx="50%"
                        cy="50%"
                        innerRadius="65%"
                        outerRadius="85%"
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {performanceData.workload.distributionByType.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || chartColors[index % chartColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </RePieChart>
                  </ResponsiveContainer>
                  <div className="absolute text-center">
                    <span className="text-3xl font-extrabold text-gray-950 tracking-tight">
                      {performanceData.workload.totalAssigned}
                    </span>
                    <span className="block text-[9px] uppercase font-bold text-gray-400 tracking-wider mt-0.5">
                      Total Tasks
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl p-6 bg-gray-50/30 border border-gray-200 flex flex-col justify-between">
                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-6">Tasks by Priority</h4>
                <div className="space-y-4">
                  {[
                    { label: 'High Priority', value: performanceData.workload.tasksByPriority.high, color: colors.terracotta },
                    { label: 'Medium Priority', value: performanceData.workload.tasksByPriority.medium, color: colors.desertSaddle },
                    { label: 'Low Priority', value: performanceData.workload.tasksByPriority.low, color: colors.sage }
                  ].map((priority, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-gray-250 shadow-xs">
                      <div className="flex justify-between items-center text-xs font-bold mb-2">
                        <span className="flex items-center gap-1.5" style={{ color: priority.color }}>
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: priority.color }} />
                          {priority.label}
                        </span>
                        <span className="text-gray-950 font-extrabold">{priority.value} <span className="text-gray-400 font-normal">tasks</span></span>
                      </div>
                      <div className="w-full rounded-full h-2 bg-gray-105 border border-gray-200 overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${performanceData.workload.totalAssigned > 0 ? (priority.value / performanceData.workload.totalAssigned) * 100 : 0}%`, backgroundColor: priority.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

          {/* Quality Content */}
          {activeTab === 'quality' && (
            <div className="space-y-6 text-left">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <MetricCard
                  title="Quality Score"
                  value={performanceData.quality.qualityScore}
                  icon={<Target size={16} />}
                  target={80}
                />
                <MetricCard
                  title="First-Time Acceptance"
                  value={performanceData.quality.firstTimeAcceptance}
                  icon={<CheckCircle size={16} />}
                  target={85}
                />
                <MetricCard
                  title="Rework Rate"
                  value={performanceData.quality.reworkRate}
                  icon={<Repeat size={16} />}
                  target={15}
                />
                
                <div className="rounded-2xl p-5 bg-gray-50/50 border border-gray-200 flex flex-col justify-center items-center">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 text-center">Impact on Goals</div>
                  <div className="text-3xl font-black" style={{ color: performanceData.quality.impactScore > 50 ? colors.sage : colors.terracotta }}>
                    {performanceData.quality.impactScore > 0 ? '+' : ''}{performanceData.quality.impactScore.toFixed(0)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl p-6 bg-gray-50/30 border border-gray-200">
                  <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-6">Quality Trends</h4>
                  <ResponsiveContainer width="100%" height={260}>
                    <ComposedChart data={performanceData.quality.trendData}>
                      <defs>
                        <linearGradient id="qualityGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={colors.sage} stopOpacity={0.2}/>
                          <stop offset="95%" stopColor={colors.sage} stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" stroke="rgba(0, 0, 0, 0.08)" />
                      <XAxis dataKey="month" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                      <YAxis yAxisId="left" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                      <YAxis yAxisId="right" orientation="right" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold', paddingTop: 10 }} />
                      <Area yAxisId="left" type="monotone" dataKey="qualityScore" fill="url(#qualityGrad)" stroke={colors.sage} strokeWidth={2.5} name="Quality Score" />
                      <Line yAxisId="right" type="monotone" dataKey="reworkRate" stroke={colors.terracotta} name="Rework Rate %" strokeWidth={3} activeDot={{ r: 6, strokeWidth: 2, stroke: '#FFF' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                <div className="rounded-2xl p-6 bg-gray-50/30 border border-gray-200 flex flex-col justify-between">
                  <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-6">Rework Breakdown</h4>
                  <div className="space-y-4">
                    {[
                      { label: 'Minor Reworks', value: performanceData.quality.reworkBreakdown.minor, color: colors.sage },
                      { label: 'Moderate Reworks', value: performanceData.quality.reworkBreakdown.moderate, color: colors.desertSaddle },
                      { label: 'Major Reworks', value: performanceData.quality.reworkBreakdown.major, color: colors.terracotta }
                    ].map((rework, idx) => {
                      const total = performanceData.quality.reworkBreakdown.minor + performanceData.quality.reworkBreakdown.moderate + performanceData.quality.reworkBreakdown.major;
                      const pct = total > 0 ? (rework.value / total) * 100 : 0;
                      return (
                        <div key={idx} className="bg-white p-4 rounded-xl border border-gray-250 shadow-xs">
                          <div className="flex justify-between items-center text-xs font-bold mb-2">
                            <span className="flex items-center gap-1.5" style={{ color: rework.color }}>
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: rework.color }} />
                              {rework.label}
                            </span>
                            <span className="text-gray-955 font-extrabold">{rework.value} <span className="text-gray-400 font-normal">({pct.toFixed(0)}%)</span></span>
                          </div>
                          <div className="w-full rounded-full h-2 bg-gray-105 border border-gray-200 overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: rework.color }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="mt-5 p-4 rounded-2xl bg-[rgba(226,88,34,0.04)] border border-[rgba(226,88,34,0.25)] flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Average Rework Cycles</span>
                    <span className="text-2xl font-black text-[#E25822]">{performanceData.quality.avgReworkCycles.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Collaboration Content */}
          {activeTab === 'collaboration' && (
            <div className="space-y-6 text-left">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <MetricCard
                  title="Collaboration Score"
                  value={performanceData.collaboration.collaborationScore}
                  icon={<Users size={16} />}
                  target={75}
                />
                <div className="rounded-2xl p-5 bg-gray-50/50 border border-gray-200 flex flex-col justify-center items-center">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Standups</div>
                  <div className="text-2xl font-black text-gray-950">{performanceData.collaboration.standupParticipation.toFixed(0)}%</div>
                </div>
                <div className="rounded-2xl p-5 bg-gray-50/50 border border-gray-200 flex flex-col justify-center items-center">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Peer Reviews</div>
                  <div className="text-2xl font-black text-gray-950">{performanceData.collaboration.peerReviews}</div>
                </div>
                <div className="rounded-2xl p-5 bg-gray-50/50 border border-gray-200 flex flex-col justify-center items-center">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Whiteboards</div>
                  <div className="text-2xl font-black text-gray-950">{performanceData.collaboration.whiteboardSessions}</div>
                </div>
              </div>

              <div className="rounded-2xl p-6 bg-gray-50/30 border border-gray-200">
                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-6">Collaboration Trends</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={performanceData.collaboration.trendData}>
                    <CartesianGrid strokeDasharray="4 4" stroke="rgba(0, 0, 0, 0.08)" />
                    <XAxis dataKey="month" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                    <YAxis yAxisId="left" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                    <YAxis yAxisId="right" orientation="right" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold', paddingTop: 10 }} />
                    <Line yAxisId="left" type="monotone" dataKey="participation" stroke={colors.desertSaddle} strokeWidth={3} name="Participation %" activeDot={{ r: 6, strokeWidth: 2, stroke: '#FFF' }} />
                    <Line yAxisId="right" type="monotone" dataKey="contributions" stroke={colors.sage} strokeWidth={3} name="Contributions" activeDot={{ r: 6, strokeWidth: 2, stroke: '#FFF' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Communication Content */}
          {activeTab === 'communication' && (
            <div className="space-y-6 text-left">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <MetricCard
                  title="Communication Score"
                  value={performanceData.communication.communicationScore}
                  icon={<MessageCircle size={16} />}
                  target={80}
                />
                <MetricCard
                  title="Update Frequency"
                  value={performanceData.communication.updateFrequency}
                  unit="/week"
                  icon={<CalendarDays size={16} />}
                />
                <div className="rounded-2xl p-5 bg-gray-50/50 border border-gray-200 flex flex-col justify-center items-center">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Response Time</div>
                  <div className="text-2xl font-black text-gray-950">{performanceData.communication.responseTime.toFixed(1)}h</div>
                </div>
                <div className="rounded-2xl p-5 bg-gray-50/50 border border-gray-200 flex flex-col justify-center items-center">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Clarity Score</div>
                  <div className="text-2xl font-black text-gray-950">{performanceData.communication.clarityScore.toFixed(0)}%</div>
                </div>
              </div>

              <div className="rounded-2xl p-6 bg-gray-50/30 border border-gray-200">
                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-6">Communication Trends</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={performanceData.communication.trendData}>
                    <defs>
                      <linearGradient id="commGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={colors.desertSaddle} stopOpacity={0.2}/>
                        <stop offset="95%" stopColor={colors.desertSaddle} stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="rgba(0, 0, 0, 0.08)" />
                    <XAxis dataKey="month" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                    <YAxis yAxisId="left" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                    <YAxis yAxisId="right" orientation="right" stroke="#7C5E42" style={{ fontSize: 10, fontWeight: 'bold' }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold', paddingTop: 10 }} />
                    <Area yAxisId="left" type="monotone" dataKey="updates" fill="url(#commGrad)" stroke={colors.desertSaddle} strokeWidth={2.5} name="Updates/Week" />
                    <Line yAxisId="right" type="monotone" dataKey="issuesFlagged" stroke={colors.terracotta} name="Issues Flagged" strokeWidth={3} activeDot={{ r: 6, strokeWidth: 2, stroke: '#FFF' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

      </div>
    </div>
  );
};

export default MemberPerformanceDashboard;