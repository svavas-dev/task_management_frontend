// @/pages/ProjectLeader/Dashboard/TeamTab/joinRequestsSection.tsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  TrendingUp,
  CheckCircle,
  Clock,
  Users,
  MessageCircle,
  BarChart3,
  Activity,
  Download,
  CalendarDays,
  Target,
  Repeat,
  Briefcase,
  ArrowLeft,
} from "lucide-react";
import {
  LineChart,
  Line,
  PieChart as RePieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  ComposedChart,
} from "recharts";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import {
  TeamMember,
  MemberPerformanceData,
  MemberPerformanceDashboardProps,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import { generateRecommendation, getInitials } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";
import { getProjectTeamMembers } from "@/services/pis.service";

// Metric Card Component
const MetricCard: React.FC<{
  title: string;
  value: number;
  unit?: string;
  icon: React.ReactNode;
  trend?: number;
}> = ({ title, value, unit = "%", icon, trend }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="rounded-xl p-4 transition-all shadow-sm hover:shadow-md"
    style={{
      backgroundColor: colors.cream,
      border: `1px solid ${colors.weatheredSaddle}30`,
    }}
  >
    <div className="flex items-center justify-between mb-3">
      <div
        className="text-sm font-medium"
        style={{ color: colors.weatheredSaddle }}
      >
        {title}
      </div>
      <div
        className="p-2 rounded-lg"
        style={{ backgroundColor: `${colors.desertSaddle}15` }}
      >
        {icon}
      </div>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-2xl font-bold" style={{ color: colors.espresso }}>
        {value.toFixed(1)}
      </span>
      <span className="text-sm" style={{ color: colors.weatheredSaddle }}>
        {unit}
      </span>
      {trend !== undefined && (
        <span
          className={`text-xs ml-2 ${trend >= 0 ? "text-green-600" : "text-red-600"}`}
        >
          {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div className="text-xs mt-2" style={{ color: colors.weatheredSaddle }}>
      Target: {unit === "%" ? "85%" : "N/A"}
    </div>
  </motion.div>
);

// Performance Gauge Component
const PerformanceGauge: React.FC<{ value: number; title: string }> = ({
  value,
  title,
}) => {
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
      <div
        className="text-sm font-medium mt-1"
        style={{ color: colors.weatheredSaddle }}
      >
        {title}
      </div>
      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>
        {value.toFixed(0)}
      </div>
    </div>
  );
};

// Mock data generator (kept for demo, can be replaced with real API)
const generateMockPerformanceData = (
  member: TeamMember,
): MemberPerformanceData => {
  const baseCompletion = 75 + Math.random() * 20;
  const baseQuality = 70 + Math.random() * 25;
  const baseCollaboration = 60 + Math.random() * 30;
  const baseCommunication = 65 + Math.random() * 25;

  return {
    memberId: member.id,
    memberName: member.name,
    role: member.roleDisplay || member.role,
    department: member.department,
    avatarColor: member.avatarColor,
    joinDate: member.joinDate || new Date().toISOString(),

    accountability: {
      completionRate: Math.min(98, baseCompletion),
      onTimeDeliveryRate: Math.min(95, baseCompletion - 5 + Math.random() * 10),
      missedDeadlines: Math.floor(Math.random() * 5),
      carriedForwardWork: Math.floor(Math.random() * 3),
      renegedCommitments: Math.floor(Math.random() * 2),
      reliabilityScore: Math.min(98, baseCompletion + Math.random() * 5),
      trendData: [
        { month: "Jan", completionRate: 82, onTimeDelivery: 78 },
        { month: "Feb", completionRate: 85, onTimeDelivery: 80 },
        { month: "Mar", completionRate: 88, onTimeDelivery: 84 },
        { month: "Apr", completionRate: 87, onTimeDelivery: 85 },
        { month: "May", completionRate: 90, onTimeDelivery: 88 },
        {
          month: "Jun",
          completionRate: baseCompletion,
          onTimeDelivery: Math.min(95, baseCompletion - 3),
        },
      ],
    },

    workload: {
      totalAssigned: 12 + Math.floor(Math.random() * 15),
      inProgress: 3 + Math.floor(Math.random() * 5),
      completed: 8 + Math.floor(Math.random() * 10),
      blocked: Math.floor(Math.random() * 2),
      rejected: Math.floor(Math.random() * 3),
      csfsContribution: 65 + Math.random() * 30,
      tasksByPriority: {
        high: 3 + Math.floor(Math.random() * 5),
        medium: 5 + Math.floor(Math.random() * 7),
        low: 2 + Math.floor(Math.random() * 4),
      },
      workloadTrend: [
        { month: "Jan", assigned: 8, completed: 6 },
        { month: "Feb", assigned: 10, completed: 8 },
        { month: "Mar", assigned: 12, completed: 10 },
        { month: "Apr", assigned: 14, completed: 11 },
        { month: "May", assigned: 13, completed: 12 },
        { month: "Jun", assigned: 15, completed: 13 },
      ],
      distributionByType: [
        { name: "Development", value: 45, color: colors.desertSaddle },
        { name: "Bug Fixes", value: 25, color: colors.weatheredSaddle },
        { name: "Code Review", value: 15, color: colors.sage },
        { name: "Documentation", value: 10, color: colors.terracotta },
        { name: "Meetings", value: 5, color: "#9CA3AF" },
      ],
    },

    quality: {
      submissionRate: 92 + Math.random() * 6,
      reworkRate: 10 + Math.random() * 15,
      avgReworkCycles: 1 + Math.random() * 2,
      firstTimeAcceptance: 75 + Math.random() * 20,
      bugEscapeRate: 5 + Math.random() * 10,
      qualityScore: baseQuality,
      impactScore: -20 + Math.random() * 100,
      reworkBreakdown: {
        minor: Math.floor(Math.random() * 8),
        moderate: Math.floor(Math.random() * 5),
        major: Math.floor(Math.random() * 3),
      },
      trendData: [
        { month: "Jan", reworkRate: 18, qualityScore: 68 },
        { month: "Feb", reworkRate: 16, qualityScore: 72 },
        { month: "Mar", reworkRate: 14, qualityScore: 75 },
        { month: "Apr", reworkRate: 12, qualityScore: 78 },
        { month: "May", reworkRate: 11, qualityScore: 80 },
        {
          month: "Jun",
          reworkRate: baseQuality > 80 ? 8 : 15,
          qualityScore: baseQuality,
        },
      ],
    },

    collaboration: {
      whiteboardSessions: 8 + Math.floor(Math.random() * 15),
      chatMessages: 120 + Math.floor(Math.random() * 200),
      standupParticipation: 70 + Math.random() * 30,
      meetingsAttended: 12 + Math.floor(Math.random() * 10),
      knowledgeSharing: 3 + Math.floor(Math.random() * 8),
      peerReviews: 5 + Math.floor(Math.random() * 10),
      collaborationScore: baseCollaboration,
      trendData: [
        { month: "Jan", participation: 65, contributions: 8 },
        { month: "Feb", participation: 68, contributions: 10 },
        { month: "Mar", participation: 72, contributions: 12 },
        { month: "Apr", participation: 75, contributions: 14 },
        { month: "May", participation: 78, contributions: 15 },
        { month: "Jun", participation: baseCollaboration, contributions: 16 },
      ],
    },

    communication: {
      updateFrequency: 3 + Math.random() * 5,
      issueFlaggingRate: 0.5 + Math.random() * 1.5,
      negotiationsRaised: Math.floor(Math.random() * 8),
      responseTime: 2 + Math.random() * 8,
      clarityScore: 70 + Math.random() * 25,
      proactiveAlerts: Math.floor(Math.random() * 12),
      communicationScore: baseCommunication,
      trendData: [
        { month: "Jan", updates: 2.5, issuesFlagged: 3 },
        { month: "Feb", updates: 2.8, issuesFlagged: 4 },
        { month: "Mar", updates: 3.2, issuesFlagged: 5 },
        { month: "Apr", updates: 3.5, issuesFlagged: 6 },
        { month: "May", updates: 3.8, issuesFlagged: 7 },
        { month: "Jun", updates: 4.2, issuesFlagged: 8 },
      ],
    },

    executiveSummary: {
      overallScore:
        (baseCompletion + baseQuality + baseCollaboration + baseCommunication) /
        4,
      strengths: [
        baseCompletion > 85
          ? "High task completion rate"
          : "Consistent task delivery",
        baseQuality > 80
          ? "Excellent quality output"
          : "Good quality standards",
        baseCollaboration > 75
          ? "Strong team collaboration"
          : "Active team participant",
      ],
      improvements: [
        baseCompletion < 80
          ? "Improve deadline adherence"
          : "Maintain delivery consistency",
        baseQuality < 75
          ? "Reduce rework frequency"
          : "Enhance first-time acceptance",
        baseCommunication < 70
          ? "Increase proactive communication"
          : "Continue regular updates",
      ],
      riskLevel:
        baseCompletion < 70 || baseQuality < 65
          ? "High"
          : baseCompletion < 80
            ? "Medium"
            : "Low",
      recommendation: generateRecommendation(
        baseCompletion,
        baseQuality,
        baseCollaboration,
        baseCommunication,
      ),
      kpiSummary: [
        {
          label: "Reliability Score",
          value: Math.min(98, baseCompletion + 5),
          target: 85,
          trend: "up" as const,
        },
        {
          label: "Quality Score",
          value: baseQuality,
          target: 80,
          trend: baseQuality > 75 ? ("up" as const) : ("down" as const),
        },
        {
          label: "Collaboration",
          value: baseCollaboration,
          target: 75,
          trend: baseCollaboration > 70 ? ("up" as const) : ("stable" as const),
        },
        {
          label: "Communication",
          value: baseCommunication,
          target: 80,
          trend: baseCommunication > 75 ? ("up" as const) : ("down" as const),
        },
      ],
    },
  };
};

// Extended props for page mode
interface ExtendedMemberPerformanceDashboardProps extends MemberPerformanceDashboardProps {
  memberId?: string;
  projectId?: string;
}

export const MemberPerformanceDashboard: React.FC<
  ExtendedMemberPerformanceDashboardProps
> = ({ member, onClose, isPage = false, memberId, projectId: propProjectId }) => {
  const navigate = useNavigate();
  const [performanceData, setPerformanceData] =
    useState<MemberPerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("accountability");
  const [memberData, setMemberData] = useState<TeamMember | null>(member || null);

  // Fetch member data if only ID is provided (page mode)
  useEffect(() => {
    const fetchMemberData = async () => {
      if (memberData || !memberId || !propProjectId) return;
      
      try {
        const response = await getProjectTeamMembers(propProjectId);
        let apiMembers: any[] = [];
        
        if (response?.data?.data && Array.isArray(response.data.data)) {
          apiMembers = response.data.data;
        } else if (response?.data && Array.isArray(response.data)) {
          apiMembers = response.data;
        } else if (Array.isArray(response)) {
          apiMembers = response;
        }
        
        const foundMember = apiMembers.find((m: any) => m.id === memberId || m.userId === memberId);
        
        if (foundMember) {
          const roles: any[] = ['frontend', 'backend', 'fullstack', 'ux', 'qa', 'devops', 'senior', 'product', 'design', 'engineering'];
          const randomWorkload = Math.floor(Math.random() * 10) + 5;
          let workloadStatus: any = 'manageable';
          if (randomWorkload >= 14) workloadStatus = 'at-limit';
          if (randomWorkload >= 16) workloadStatus = 'overloaded';
          if (randomWorkload <= 8) workloadStatus = 'available';
          
          const memberName = foundMember.name || 
            (foundMember.Firstname && foundMember.lastname ? `${foundMember.Firstname} ${foundMember.lastname}`.trim() : 
            foundMember.fullName || 'Team Member');
          
          const rawRole = foundMember.role || roles[Math.floor(Math.random() * roles.length)];
          
          setMemberData({
            id: foundMember.userId || foundMember.id,
            name: memberName,
            email: foundMember.email || '',
            role: rawRole,
            roleDisplay: rawRole?.toUpperCase() || 'TEAM_MEMBER',
            workload: {
              current: randomWorkload,
              capacity: 15,
              percentage: Math.round((randomWorkload / 15) * 100),
              status: workloadStatus,
            },
            skills: foundMember.skills || ['React', 'TypeScript'],
            avatarColor: '#8b5cf6',
            department: foundMember.department || 'Engineering',
            availability: 90,
            currentTasks: randomWorkload,
            completedTasks: 24,
            performance: 85,
            status: 'active',
          });
        }
      } catch (error) {
        console.error('Failed to fetch member data:', error);
      }
    };
    
    fetchMemberData();
  }, [memberId, propProjectId, memberData]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 800));
      if (memberData) {
        const data = generateMockPerformanceData(memberData);
        setPerformanceData(data);
      }
      setLoading(false);
    };
    fetchData();
  }, [memberData]);

  const tabs = [
    {
      id: "accountability",
      label: "Accountability",
      icon: <CheckCircle size={16} />,
    },
    { id: "workload", label: "Workload", icon: <BarChart3 size={16} /> },
    { id: "quality", label: "Quality", icon: <Target size={16} /> },
    { id: "collaboration", label: "Collaboration", icon: <Users size={16} /> },
    {
      id: "communication",
      label: "Communication",
      icon: <MessageCircle size={16} />,
    },
  ];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "Low":
        return colors.sage;
      case "Medium":
        return colors.desertSaddle;
      case "High":
        return colors.terracotta;
      default:
        return colors.weatheredSaddle;
    }
  };

  const COLORS = [
    colors.desertSaddle,
    colors.weatheredSaddle,
    colors.sage,
    colors.terracotta,
    "#9CA3AF",
  ];

  const handleBack = () => {
    navigate(-1);
  };

  if (loading || !performanceData || !memberData) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: colors.background }}
      >
        <div
          className="rounded-2xl p-8 max-w-md w-full text-center"
          style={{ backgroundColor: colors.cream }}
        >
          <div
            className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2"
            style={{ borderColor: colors.desertSaddle }}
          ></div>
          <p className="mt-4 font-medium" style={{ color: colors.espresso }}>
            Loading performance data...
          </p>
        </div>
      </div>
    );
  }

  const content = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl shadow-2xl w-full"
      style={{ backgroundColor: colors.parchment }}
    >
      {/* Header */}
      <div
        className="sticky top-0 z-10 border-b px-6 py-5"
        style={{
          backgroundColor: colors.cream,
          borderColor: `${colors.weatheredSaddle}20`,
        }}
      >
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            {isPage && (
              <button
                onClick={handleBack}
                className="p-2 rounded-lg transition-colors hover:bg-black/5"
              >
                <ArrowLeft size={20} style={{ color: colors.weatheredSaddle }} />
              </button>
            )}
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
              style={{ backgroundColor: memberData.avatarColor }}
            >
              {getInitials(performanceData.memberName)}
            </div>
            <div>
              <h2
                className="text-xl font-bold"
                style={{ color: colors.espresso }}
              >
                {performanceData.memberName}
              </h2>
              <p
                className="text-sm mt-1"
                style={{ color: colors.weatheredSaddle }}
              >
                {performanceData.role} • {performanceData.department}
              </p>
            </div>
          </div>
          {!isPage && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg transition-colors hover:bg-black/5"
            >
              <X size={20} style={{ color: colors.weatheredSaddle }} />
            </button>
          )}
        </div>
      </div>

      {/* Executive Summary */}
      <div
        className="p-6 border-b"
        style={{
          borderColor: `${colors.weatheredSaddle}20`,
          backgroundColor: `${colors.desertSaddle}05`,
        }}
      >
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp size={18} style={{ color: colors.desertSaddle }} />
          <h3 className="font-bold" style={{ color: colors.espresso }}>
            Executive Summary
          </h3>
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
                  color: getRiskColor(
                    performanceData.executiveSummary.riskLevel,
                  ),
                }}
              >
                {performanceData.executiveSummary.riskLevel} Risk Level
              </span>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {performanceData.executiveSummary.kpiSummary.map((kpi, idx) => (
                <div
                  key={idx}
                  className="rounded-lg p-3"
                  style={{
                    backgroundColor: colors.cream,
                    border: `1px solid ${colors.weatheredSaddle}20`,
                  }}
                >
                  <div
                    className="text-xs font-medium"
                    style={{ color: colors.weatheredSaddle }}
                  >
                    {kpi.label}
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span
                      className="text-lg font-bold"
                      style={{ color: colors.espresso }}
                    >
                      {kpi.value.toFixed(0)}
                    </span>
                    <span
                      className="text-xs"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      / {kpi.target}
                    </span>
                    {kpi.trend === "up" && (
                      <TrendingUp size={12} className="text-green-600" />
                    )}
                  </div>
                  <div
                    className="w-full rounded-full h-1.5 mt-2 overflow-hidden"
                    style={{ backgroundColor: `${colors.weatheredSaddle}20` }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(kpi.value / kpi.target) * 100}%`,
                        backgroundColor: colors.desertSaddle,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div
              className="rounded-lg p-4"
              style={{
                backgroundColor: colors.cream,
                border: `1px solid ${colors.weatheredSaddle}20`,
              }}
            >
              <p
                className="text-sm leading-relaxed"
                style={{ color: colors.espresso }}
              >
                {performanceData.executiveSummary.recommendation}
              </p>
              <div className="flex flex-wrap gap-4 mt-3">
                <div className="flex-1 min-w-[180px]">
                  <div
                    className="text-xs font-bold mb-1.5"
                    style={{ color: colors.sage }}
                  >
                    ✓ Strengths
                  </div>
                  <ul
                    className="text-xs space-y-1"
                    style={{ color: colors.weatheredSaddle }}
                  >
                    {performanceData.executiveSummary.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex-1 min-w-[180px]">
                  <div
                    className="text-xs font-bold mb-1.5"
                    style={{ color: colors.terracotta }}
                  >
                    ⚠ Areas for Improvement
                  </div>
                  <ul
                    className="text-xs space-y-1"
                    style={{ color: colors.weatheredSaddle }}
                  >
                    {performanceData.executiveSummary.improvements.map(
                      (s, i) => (
                        <li key={i}>• {s}</li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="border-b px-6"
        style={{ borderColor: `${colors.weatheredSaddle}20` }}
      >
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all relative whitespace-nowrap`}
              style={{
                color:
                  activeTab === tab.id
                    ? colors.desertSaddle
                    : colors.weatheredSaddle,
              }}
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

      {/* Tab Content - Accountability */}
      <div className="p-6">
        {activeTab === "accountability" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard
                title="Completion Rate"
                value={performanceData.accountability.completionRate}
                icon={
                  <CheckCircle
                    size={16}
                    style={{ color: colors.desertSaddle }}
                  />
                }
              />
              <MetricCard
                title="On-Time Delivery"
                value={performanceData.accountability.onTimeDeliveryRate}
                icon={
                  <Clock size={16} style={{ color: colors.desertSaddle }} />
                }
              />
              <MetricCard
                title="Reliability Score"
                value={performanceData.accountability.reliabilityScore}
                icon={
                  <Activity size={16} style={{ color: colors.desertSaddle }} />
                }
              />
              <div
                className="rounded-xl p-4"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}30`,
                }}
              >
                <div
                  className="text-sm font-medium mb-3"
                  style={{ color: colors.weatheredSaddle }}
                >
                  Issues Tracker
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span style={{ color: colors.weatheredSaddle }}>
                      Missed Deadlines
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: colors.terracotta }}
                    >
                      {performanceData.accountability.missedDeadlines}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: colors.weatheredSaddle }}>
                      Carried Forward
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: colors.desertSaddle }}
                    >
                      {performanceData.accountability.carriedForwardWork}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: colors.weatheredSaddle }}>
                      Reneged Commitments
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: colors.terracotta }}
                    >
                      {performanceData.accountability.renegedCommitments}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="rounded-xl p-5"
              style={{
                backgroundColor: colors.cream,
                border: `1px solid ${colors.weatheredSaddle}20`,
              }}
            >
              <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>
                Performance Trends
              </h4>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={performanceData.accountability.trendData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={`${colors.weatheredSaddle}20`}
                  />
                  <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                  <YAxis domain={[60, 100]} stroke={colors.weatheredSaddle} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: colors.cream,
                      border: `1px solid ${colors.weatheredSaddle}30`,
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="completionRate"
                    stroke={colors.sage}
                    name="Completion Rate"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="onTimeDelivery"
                    stroke={colors.desertSaddle}
                    name="On-Time Delivery"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor: `${colors.sage}10`,
                border: `1px solid ${colors.sage}30`,
              }}
            >
              <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>
                Answer: Is the member accountable/reliable?
              </h4>
              <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                {performanceData.accountability.reliabilityScore > 85
                  ? "✓ This member demonstrates high accountability with exceptional completion and on-time delivery rates. They are highly reliable and can be trusted with critical tasks."
                  : performanceData.accountability.reliabilityScore > 70
                    ? "⚠ This member is generally reliable but has occasional delays. Focus on improving deadline management and reducing carried-forward work."
                    : "✗ This member shows reliability concerns with frequent missed deadlines and carried-forward work. Immediate intervention and performance improvement plan recommended."}
              </p>
            </div>
          </div>
        )}

        {/* Workload Tab */}
        {activeTab === "workload" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <MetricCard
                title="Tasks Assigned"
                value={performanceData.workload.totalAssigned}
                unit=""
                icon={
                  <Briefcase size={16} style={{ color: colors.desertSaddle }} />
                }
              />
              <MetricCard
                title="In Progress"
                value={performanceData.workload.inProgress}
                unit=""
                icon={
                  <Clock size={16} style={{ color: colors.desertSaddle }} />
                }
              />
              <MetricCard
                title="Completed"
                value={performanceData.workload.completed}
                unit=""
                icon={
                  <CheckCircle
                    size={16}
                    style={{ color: colors.desertSaddle }}
                  />
                }
              />
              <MetricCard
                title="CSF Contribution"
                value={performanceData.workload.csfsContribution}
                icon={
                  <Target size={16} style={{ color: colors.desertSaddle }} />
                }
              />
              <div
                className="rounded-xl p-4 text-center"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}30`,
                }}
              >
                <div
                  className="text-sm font-medium mb-2"
                  style={{ color: colors.weatheredSaddle }}
                >
                  Blocked/Rejected
                </div>
                <div className="flex justify-around">
                  <div>
                    <div
                      className="text-2xl font-bold"
                      style={{ color: colors.terracotta }}
                    >
                      {performanceData.workload.blocked}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Blocked
                    </div>
                  </div>
                  <div>
                    <div
                      className="text-2xl font-bold"
                      style={{ color: colors.desertSaddle }}
                    >
                      {performanceData.workload.rejected}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Rejected
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div
                className="rounded-xl p-5"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}20`,
                }}
              >
                <h4
                  className="font-bold mb-4"
                  style={{ color: colors.espresso }}
                >
                  Work Distribution
                </h4>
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
                      label={({ name, percent }) =>
                        `${name} ${((percent || 0) * 100).toFixed(0)}%`
                      }
                    >
                      {performanceData.workload.distributionByType.map(
                        (_entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ),
                      )}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: colors.cream,
                        border: `1px solid ${colors.weatheredSaddle}30`,
                      }}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </div>

              <div
                className="rounded-xl p-5"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}20`,
                }}
              >
                <h4
                  className="font-bold mb-4"
                  style={{ color: colors.espresso }}
                >
                  Tasks by Priority
                </h4>
                <div className="space-y-4">
                  {[
                    {
                      label: "High Priority",
                      value: performanceData.workload.tasksByPriority.high,
                      color: colors.terracotta,
                    },
                    {
                      label: "Medium Priority",
                      value: performanceData.workload.tasksByPriority.medium,
                      color: colors.desertSaddle,
                    },
                    {
                      label: "Low Priority",
                      value: performanceData.workload.tasksByPriority.low,
                      color: colors.sage,
                    },
                  ].map((priority, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span
                          className="font-medium"
                          style={{ color: priority.color }}
                        >
                          {priority.label}
                        </span>
                        <span style={{ color: colors.espresso }}>
                          {priority.value}
                        </span>
                      </div>
                      <div
                        className="w-full rounded-full h-2 overflow-hidden"
                        style={{
                          backgroundColor: `${colors.weatheredSaddle}20`,
                        }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${(priority.value / performanceData.workload.totalAssigned) * 100}%`,
                            backgroundColor: priority.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor: `${colors.desertSaddle}10`,
                border: `1px solid ${colors.desertSaddle}30`,
              }}
            >
              <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>
                Answer: What is their workload and contribution?
              </h4>
              <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                {performanceData.workload.csfsContribution > 80
                  ? "✓ This member makes excellent contributions to CSFs with a healthy workload balance. They are effectively managing their tasks with minimal blockers."
                  : performanceData.workload.csfsContribution > 65
                    ? "⚠ This member contributes adequately to CSFs but has room for improvement in handling high-priority tasks. Consider workload rebalancing."
                    : "✗ This member's contribution to CSFs is below expectations. Task distribution needs review, and high-priority tasks should be reassigned."}
              </p>
            </div>
          </div>
        )}

        {/* Quality Tab */}
        {activeTab === "quality" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard
                title="Quality Score"
                value={performanceData.quality.qualityScore}
                icon={
                  <Target size={16} style={{ color: colors.desertSaddle }} />
                }
              />
              <MetricCard
                title="First-Time Acceptance"
                value={performanceData.quality.firstTimeAcceptance}
                icon={
                  <CheckCircle
                    size={16}
                    style={{ color: colors.desertSaddle }}
                  />
                }
              />
              <MetricCard
                title="Rework Rate"
                value={performanceData.quality.reworkRate}
                icon={
                  <Repeat size={16} style={{ color: colors.desertSaddle }} />
                }
              />
              <div
                className="rounded-xl p-4 text-center"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}30`,
                }}
              >
                <div
                  className="text-sm font-medium mb-2"
                  style={{ color: colors.weatheredSaddle }}
                >
                  Impact on Goals
                </div>
                <div
                  className="text-2xl font-bold"
                  style={{
                    color:
                      performanceData.quality.impactScore > 50
                        ? colors.sage
                        : colors.terracotta,
                  }}
                >
                  {performanceData.quality.impactScore > 0 ? "+" : ""}
                  {performanceData.quality.impactScore.toFixed(0)}
                </div>
                <div
                  className="text-xs mt-1"
                  style={{ color: colors.weatheredSaddle }}
                >
                  project goals impact
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div
                className="rounded-xl p-5"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}20`,
                }}
              >
                <h4
                  className="font-bold mb-4"
                  style={{ color: colors.espresso }}
                >
                  Quality Trends
                </h4>
                <ResponsiveContainer width="100%" height={260}>
                  <ComposedChart data={performanceData.quality.trendData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={`${colors.weatheredSaddle}20`}
                    />
                    <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                    <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke={colors.terracotta}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: colors.cream,
                        border: `1px solid ${colors.weatheredSaddle}30`,
                      }}
                    />
                    <Legend />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="qualityScore"
                      fill={`${colors.sage}20`}
                      stroke={colors.sage}
                      name="Quality Score"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="reworkRate"
                      stroke={colors.terracotta}
                      name="Rework Rate %"
                      strokeWidth={2}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div
                className="rounded-xl p-5"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}20`,
                }}
              >
                <h4
                  className="font-bold mb-4"
                  style={{ color: colors.espresso }}
                >
                  Rework Breakdown
                </h4>
                <div className="space-y-4">
                  {[
                    {
                      label: "Minor Reworks",
                      value: performanceData.quality.reworkBreakdown.minor,
                      color: colors.sage,
                    },
                    {
                      label: "Moderate Reworks",
                      value: performanceData.quality.reworkBreakdown.moderate,
                      color: colors.desertSaddle,
                    },
                    {
                      label: "Major Reworks",
                      value: performanceData.quality.reworkBreakdown.major,
                      color: colors.terracotta,
                    },
                  ].map((rework, idx) => {
                    const total =
                      performanceData.quality.reworkBreakdown.minor +
                      performanceData.quality.reworkBreakdown.moderate +
                      performanceData.quality.reworkBreakdown.major;
                    return (
                      <div key={idx}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span style={{ color: rework.color }}>
                            {rework.label}
                          </span>
                          <span style={{ color: colors.espresso }}>
                            {rework.value}
                          </span>
                        </div>
                        <div
                          className="w-full rounded-full h-2 overflow-hidden"
                          style={{
                            backgroundColor: `${colors.weatheredSaddle}20`,
                          }}
                        >
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${(rework.value / total) * 100}%`,
                              backgroundColor: rework.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div
                  className="mt-5 p-3 rounded-lg text-center"
                  style={{ backgroundColor: `${colors.weatheredSaddle}10` }}
                >
                  <div
                    className="text-sm font-medium mb-1"
                    style={{ color: colors.weatheredSaddle }}
                  >
                    Average Rework Cycles
                  </div>
                  <div
                    className="text-2xl font-bold"
                    style={{ color: colors.espresso }}
                  >
                    {performanceData.quality.avgReworkCycles.toFixed(1)}
                  </div>
                  <div
                    className="text-xs mt-1"
                    style={{ color: colors.weatheredSaddle }}
                  >
                    per task
                  </div>
                </div>
              </div>
            </div>

            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor: `${colors.sage}10`,
                border: `1px solid ${colors.sage}30`,
              }}
            >
              <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>
                Answer: What is the quality of their output?
              </h4>
              <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                {performanceData.quality.qualityScore > 80 &&
                performanceData.quality.reworkRate < 10
                  ? "✓ This member delivers exceptional quality with minimal rework. Their work consistently meets standards and positively impacts project goals."
                  : performanceData.quality.qualityScore > 65
                    ? "⚠ Quality is satisfactory but rework frequency needs attention. Implement additional review processes and provide targeted feedback to reduce rework cycles."
                    : "✗ Quality concerns exist with high rework rates and low first-time acceptance. Immediate quality improvement plan required with closer supervision and training."}
              </p>
            </div>
          </div>
        )}

        {/* Collaboration Tab */}
        {activeTab === "collaboration" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard
                title="Collaboration Score"
                value={performanceData.collaboration.collaborationScore}
                icon={
                  <Users size={16} style={{ color: colors.desertSaddle }} />
                }
              />
              <div
                className="rounded-xl p-4 text-center"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}30`,
                }}
              >
                <div
                  className="text-sm font-medium mb-2"
                  style={{ color: colors.weatheredSaddle }}
                >
                  Whiteboard Sessions
                </div>
                <div
                  className="text-2xl font-bold"
                  style={{ color: colors.espresso }}
                >
                  {performanceData.collaboration.whiteboardSessions}
                </div>
              </div>
              <div
                className="rounded-xl p-4 text-center"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}30`,
                }}
              >
                <div
                  className="text-sm font-medium mb-2"
                  style={{ color: colors.weatheredSaddle }}
                >
                  Standup Participation
                </div>
                <div
                  className="text-2xl font-bold"
                  style={{ color: colors.espresso }}
                >
                  {performanceData.collaboration.standupParticipation.toFixed(
                    0,
                  )}
                  %
                </div>
              </div>
              <div
                className="rounded-xl p-4 text-center"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}30`,
                }}
              >
                <div
                  className="text-sm font-medium mb-2"
                  style={{ color: colors.weatheredSaddle }}
                >
                  Peer Reviews
                </div>
                <div
                  className="text-2xl font-bold"
                  style={{ color: colors.espresso }}
                >
                  {performanceData.collaboration.peerReviews}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div
                className="rounded-xl p-5"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}20`,
                }}
              >
                <h4
                  className="font-bold mb-4"
                  style={{ color: colors.espresso }}
                >
                  Collaboration Trends
                </h4>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={performanceData.collaboration.trendData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={`${colors.weatheredSaddle}20`}
                    />
                    <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                    <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke={colors.sage}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: colors.cream,
                        border: `1px solid ${colors.weatheredSaddle}30`,
                      }}
                    />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="participation"
                      stroke={colors.desertSaddle}
                      name="Participation %"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="contributions"
                      stroke={colors.sage}
                      name="Contributions"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div
                className="rounded-xl p-5"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}20`,
                }}
              >
                <h4
                  className="font-bold mb-4"
                  style={{ color: colors.espresso }}
                >
                  Key Metrics
                </h4>
                <div className="space-y-3">
                  <div
                    className="flex justify-between items-center p-2 rounded"
                    style={{ backgroundColor: `${colors.weatheredSaddle}05` }}
                  >
                    <span
                      className="text-sm"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Chat Messages
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: colors.espresso }}
                    >
                      {performanceData.collaboration.chatMessages}
                    </span>
                  </div>
                  <div
                    className="flex justify-between items-center p-2 rounded"
                    style={{ backgroundColor: `${colors.weatheredSaddle}05` }}
                  >
                    <span
                      className="text-sm"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Meetings Attended
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: colors.espresso }}
                    >
                      {performanceData.collaboration.meetingsAttended}
                    </span>
                  </div>
                  <div
                    className="flex justify-between items-center p-2 rounded"
                    style={{ backgroundColor: `${colors.weatheredSaddle}05` }}
                  >
                    <span
                      className="text-sm"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Knowledge Sharing
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: colors.espresso }}
                    >
                      {performanceData.collaboration.knowledgeSharing}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor: `${colors.sage}10`,
                border: `1px solid ${colors.sage}30`,
              }}
            >
              <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>
                Answer: How well do they collaborate with the team?
              </h4>
              <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                {performanceData.collaboration.collaborationScore > 75
                  ? "✓ This member is an excellent team player with strong collaboration habits. They actively participate in team activities and contribute to knowledge sharing."
                  : performanceData.collaboration.collaborationScore > 60
                    ? "⚠ Collaboration is adequate but can be improved. Encourage more active participation in standups and peer review processes."
                    : "✗ This member shows low collaboration engagement. Schedule regular 1:1s to understand barriers and implement team-building activities."}
              </p>
            </div>
          </div>
        )}

        {/* Communication Tab */}
        {activeTab === "communication" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard
                title="Communication Score"
                value={performanceData.communication.communicationScore}
                icon={
                  <MessageCircle
                    size={16}
                    style={{ color: colors.desertSaddle }}
                  />
                }
              />
              <MetricCard
                title="Update Frequency"
                value={performanceData.communication.updateFrequency}
                unit="/week"
                icon={
                  <CalendarDays
                    size={16}
                    style={{ color: colors.desertSaddle }}
                  />
                }
              />
              <div
                className="rounded-xl p-4 text-center"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}30`,
                }}
              >
                <div
                  className="text-sm font-medium mb-2"
                  style={{ color: colors.weatheredSaddle }}
                >
                  Response Time
                </div>
                <div
                  className="text-2xl font-bold"
                  style={{ color: colors.espresso }}
                >
                  {performanceData.communication.responseTime.toFixed(1)}h
                </div>
              </div>
              <div
                className="rounded-xl p-4 text-center"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}30`,
                }}
              >
                <div
                  className="text-sm font-medium mb-2"
                  style={{ color: colors.weatheredSaddle }}
                >
                  Clarity Score
                </div>
                <div
                  className="text-2xl font-bold"
                  style={{ color: colors.espresso }}
                >
                  {performanceData.communication.clarityScore.toFixed(0)}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div
                className="rounded-xl p-5"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}20`,
                }}
              >
                <h4
                  className="font-bold mb-4"
                  style={{ color: colors.espresso }}
                >
                  Communication Trends
                </h4>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={performanceData.communication.trendData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={`${colors.weatheredSaddle}20`}
                    />
                    <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                    <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke={colors.terracotta}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: colors.cream,
                        border: `1px solid ${colors.weatheredSaddle}30`,
                      }}
                    />
                    <Legend />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="updates"
                      fill={`${colors.desertSaddle}20`}
                      stroke={colors.desertSaddle}
                      name="Updates/Week"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="issuesFlagged"
                      stroke={colors.terracotta}
                      name="Issues Flagged"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div
                className="rounded-xl p-5"
                style={{
                  backgroundColor: colors.cream,
                  border: `1px solid ${colors.weatheredSaddle}20`,
                }}
              >
                <h4
                  className="font-bold mb-4"
                  style={{ color: colors.espresso }}
                >
                  Proactive Communication
                </h4>
                <div className="space-y-3">
                  <div
                    className="flex justify-between items-center p-2 rounded"
                    style={{ backgroundColor: `${colors.weatheredSaddle}05` }}
                  >
                    <span
                      className="text-sm"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Issues Flagged
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: colors.terracotta }}
                    >
                      {performanceData.communication.issueFlaggingRate.toFixed(
                        1,
                      )}{" "}
                      per task
                    </span>
                  </div>
                  <div
                    className="flex justify-between items-center p-2 rounded"
                    style={{ backgroundColor: `${colors.weatheredSaddle}05` }}
                  >
                    <span
                      className="text-sm"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Negotiations Raised
                    </span>
                    <span
                      className="font-bold"
                      style={{ color: colors.espresso }}
                    >
                      {performanceData.communication.negotiationsRaised}
                    </span>
                  </div>
                  <div
                    className="flex justify-between items-center p-2 rounded"
                    style={{ backgroundColor: `${colors.weatheredSaddle}05` }}
                  >
                    <span
                      className="text-sm"
                      style={{ color: colors.weatheredSaddle }}
                    >
                      Proactive Alerts
                    </span>
                    <span className="font-bold" style={{ color: colors.sage }}>
                      {performanceData.communication.proactiveAlerts}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="rounded-xl p-4"
              style={{
                backgroundColor: `${colors.desertSaddle}10`,
                border: `1px solid ${colors.desertSaddle}30`,
              }}
            >
              <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>
                Answer: How effective is their communication?
              </h4>
              <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                {performanceData.communication.communicationScore > 75
                  ? "✓ This member demonstrates excellent communication skills with regular updates and proactive issue flagging. They effectively negotiate and collaborate with stakeholders."
                  : performanceData.communication.communicationScore > 60
                    ? "⚠ Communication is adequate but needs improvement in proactive flagging and update frequency. Encourage more regular status updates."
                    : "✗ Communication gaps exist with infrequent updates and poor issue flagging. Implement communication guidelines and daily check-ins to improve visibility."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className="sticky bottom-0 border-t px-6 py-4 flex justify-end gap-3"
        style={{
          backgroundColor: colors.cream,
          borderColor: `${colors.weatheredSaddle}20`,
        }}
      >
        {!isPage && (
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md"
            style={{
              backgroundColor: colors.beige,
              color: colors.weatheredSaddle,
            }}
          >
            Close
          </button>
        )}
        <button
          className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md flex items-center gap-2 text-white"
          style={{ background: colors.gradientPrimary }}
        >
          <Download size={16} />
          Export Report
        </button>
      </div>
    </motion.div>
  );

  if (isPage) {
    return (
      <div
        className="min-h-screen py-8 px-4"
        style={{ backgroundColor: colors.background }}
      >
        <div className="max-w-6xl mx-auto">{content}</div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 overflow-y-auto"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        onClick={(e) => e.target === e.currentTarget && onClose?.()}
      >
        <div className="min-h-screen py-8 px-4 flex items-center justify-center">
          {content}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default MemberPerformanceDashboard;