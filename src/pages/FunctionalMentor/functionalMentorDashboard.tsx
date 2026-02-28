import React, { useState } from 'react';
import { 
  Award, 
  Eye, 
  MessageSquare, 
  TrendingUp,
  FileText,
  Filter,
  Share2,
  CheckCircle,
  Clock,
  Calendar,
  Activity,
  Bell,
  Users,
  Briefcase,
  CheckSquare,
  AlertTriangle,
  BarChart3,
  PieChart,
  GitBranch,
  History,
  UserCheck,
  Clock3,
  Mail,
  Phone,
  MapPin,
  Globe,
  Edit3,
  MoreVertical,
  Target,
  TrendingDown,
  TrendingUp as TrendingUpIcon,
  Zap,
  Shield,
  HelpCircle,
  XCircle,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  Video,
  Download,
  Plus
} from 'lucide-react';
import { motion } from 'framer-motion';

interface FunctionalMentorDashboardProps {
  projectId: string;
}

const FunctionalMentorDashboard: React.FC<FunctionalMentorDashboardProps> = ({ projectId }) => {
  const [activeMainTab, setActiveMainTab] = useState<'overview' | 'profile' | 'analytics'>('overview');

  // ONLY these colors are used throughout
  const colors = {
    espresso: '#2C1810',      // Deep brown - primary text, headers
    weatheredSaddle: '#8B5A2B', // Medium brown - secondary text, borders
    desertSaddle: '#C66B3D',    // Terracotta - accents, buttons, highlights
    cream: '#FDF6E9',          // Light cream - card backgrounds
    beige: '#FAF3E5'           // Soft beige - page background
  };

  // Mock data for mentor's portfolio
  const mentorProfile = {
    name: "Dr. Sarah Chen",
    industry: "Software Architecture & Cloud Computing",
    yearsOfExperience: 15,
    domainExpertise: ["Cloud Native", "Microservices", "DevOps", "System Design"],
    assignedProjects: 8,
    availability: "Available for consultations",
    email: "sarah.chen@techmentor.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA (Remote)",
    bio: "Former Principal Architect at Google Cloud with expertise in scaling distributed systems. Passionate about mentoring next-gen tech leaders.",
    achievements: [
      "Led 20+ successful enterprise migrations",
      "Published author on System Design",
      "Google Women Techmakers Ambassador"
    ]
  };

  // Portfolio Overview Data
  const portfolioMetrics = {
    totalProjects: 12,
    activeProjects: 8,
    completedProjects: 4,
    atRiskProjects: 3,
    avgTeamProgress: 76,
    upcomingDeadlines: 5,
    avgCompletionTime: "4.2 months",
    successRate: 92
  };

  // Project Health Cards Data
  const projectHealthData = [
    {
      id: '1',
      name: 'E-Commerce Platform Redesign',
      team: 'Team Alpha',
      progress: 65,
      riskLevel: 'Low',
      overdueTasks: 2,
      lastActivity: '2 hours ago',
      csfAchievement: 88,
    },
    {
      id: '2',
      name: 'Mobile Banking App',
      team: 'Team Beta',
      progress: 42,
      riskLevel: 'High',
      overdueTasks: 8,
      lastActivity: '3 days ago',
      csfAchievement: 65,
    },
    {
      id: '3',
      name: 'Healthcare Portal',
      team: 'Team Gamma',
      progress: 78,
      riskLevel: 'Medium',
      overdueTasks: 4,
      lastActivity: '1 day ago',
      csfAchievement: 72,
    },
    {
      id: '4',
      name: 'AI Analytics Dashboard',
      team: 'Team Delta',
      progress: 91,
      riskLevel: 'Low',
      overdueTasks: 1,
      lastActivity: '30 mins ago',
      csfAchievement: 94,
    },
    {
      id: '5',
      name: 'Supply Chain Platform',
      team: 'Team Epsilon',
      progress: 23,
      riskLevel: 'High',
      overdueTasks: 12,
      lastActivity: '5 days ago',
      csfAchievement: 45,
    },
    {
      id: '6',
      name: 'Learning Management System',
      team: 'Team Zeta',
      progress: 54,
      riskLevel: 'Medium',
      overdueTasks: 6,
      lastActivity: '12 hours ago',
      csfAchievement: 68,
    }
  ];

  // Needs Attention Items
  const attentionItems = [
    {
      id: '1',
      type: 'inactive',
      title: 'Supply Chain Platform',
      issue: 'No activity for 5 days',
      severity: 'high',
      icon: Clock,
      action: 'Review Project'
    },
    {
      id: '2',
      type: 'overdue',
      title: 'Mobile Banking App',
      issue: '35% tasks overdue (>20% threshold)',
      severity: 'high',
      icon: AlertTriangle,
      action: 'Check Tasks'
    },
    {
      id: '3',
      type: 'csf',
      title: 'Healthcare Portal',
      issue: 'CSF "Security Compliance" below threshold (45%)',
      severity: 'medium',
      icon: Target,
      action: 'Review CSFs'
    },
    {
      id: '4',
      type: 'risk',
      title: 'Mobile Banking App',
      issue: 'Risk level escalated to High',
      severity: 'high',
      icon: Shield,
      action: 'View Risk Matrix'
    },
    {
      id: '5',
      type: 'budget',
      title: 'E-Commerce Platform',
      issue: 'Budget deviation of 15%',
      severity: 'medium',
      icon: TrendingDown,
      action: 'Review Budget'
    }
  ];

  // Recent Activity Feed
  const recentActivities = [
    {
      id: '1',
      user: 'Nitya',
      action: 'updated Risk Matrix',
      project: 'Mobile Banking App',
      timestamp: '10 mins ago',
      icon: GitBranch,
    },
    {
      id: '2',
      user: 'Team Alpha',
      action: 'completed Milestone 2',
      project: 'E-Commerce Platform',
      timestamp: '45 mins ago',
      icon: CheckCircle2,
    },
    {
      id: '3',
      user: 'Rahul',
      action: 'created Version 3 of Charter',
      project: 'Healthcare Portal',
      timestamp: '2 hours ago',
      icon: FileText,
    },
    {
      id: '4',
      user: 'Priya',
      action: 'modified CSF weight',
      project: 'AI Analytics Dashboard',
      timestamp: '3 hours ago',
      icon: TrendingUpIcon,
    },
    {
      id: '5',
      user: 'Mike',
      action: 'added comment to Risk Matrix',
      project: 'Supply Chain Platform',
      timestamp: '5 hours ago',
      icon: MessageSquare,
    },
    {
      id: '6',
      user: 'System',
      action: 'auto-flagged high risk',
      project: 'Mobile Banking App',
      timestamp: '1 day ago',
      icon: Zap,
    }
  ];

  // Upcoming Reviews and Meetings
  const upcomingEvents = [
    {
      id: '1',
      type: 'review',
      title: 'Sprint Review Meeting',
      project: 'E-Commerce Platform',
      date: 'Today, 3:00 PM',
      attendees: 6,
      action: 'Join',
      priority: 'high'
    },
    {
      id: '2',
      type: 'deadline',
      title: 'Milestone 3 Submission',
      project: 'Mobile Banking App',
      date: 'Tomorrow, 5:00 PM',
      action: 'Review Pending',
      priority: 'high'
    },
    {
      id: '3',
      type: 'approval',
      title: 'Version 2.1 Approval Pending',
      project: 'Healthcare Portal',
      date: 'Due in 2 days',
      action: 'Approve/Reject',
      priority: 'medium'
    },
    {
      id: '4',
      type: 'meeting',
      title: '1:1 with Team Lead',
      project: 'AI Analytics Dashboard',
      date: 'Mar 25, 11:00 AM',
      action: 'Prepare',
      priority: 'low'
    }
  ];

  // Assigned Projects Table Data
  const assignedProjects = [
    {
      id: '1',
      name: 'E-Commerce Platform',
      team: 'Team Alpha',
      phase: 'Development',
      risk: 'Low',
      progress: 65,
      lastUpdated: '2 hours ago',
    },
    {
      id: '2',
      name: 'Mobile Banking App',
      team: 'Team Beta',
      phase: 'Testing',
      risk: 'High',
      progress: 42,
      lastUpdated: '3 days ago',
    },
    {
      id: '3',
      name: 'Healthcare Portal',
      team: 'Team Gamma',
      phase: 'Design',
      risk: 'Medium',
      progress: 78,
      lastUpdated: '1 day ago',
    },
    {
      id: '4',
      name: 'AI Analytics Dashboard',
      team: 'Team Delta',
      phase: 'Deployment',
      risk: 'Low',
      progress: 91,
      lastUpdated: '30 mins ago',
    },
    {
      id: '5',
      name: 'Supply Chain Platform',
      team: 'Team Epsilon',
      phase: 'Planning',
      risk: 'High',
      progress: 23,
      lastUpdated: '5 days ago',
    }
  ];

  // Feedback History
  const feedbackHistory = [
    {
      id: '1',
      project: 'E-Commerce Platform',
      type: 'Charter Review',
      feedback: 'Excellent architectural decisions. Consider adding more detail about scalability requirements.',
      date: '2 days ago',
      status: 'Acknowledged'
    },
    {
      id: '2',
      project: 'Mobile Banking App',
      type: 'Risk Matrix',
      feedback: 'Security risks need more mitigation strategies. Schedule a follow-up.',
      date: '5 days ago',
      status: 'Pending'
    },
    {
      id: '3',
      project: 'Healthcare Portal',
      type: 'Milestone Review',
      feedback: 'Great progress on compliance features. Keep up the good work.',
      date: '1 week ago',
      status: 'Acknowledged'
    },
    {
      id: '4',
      project: 'AI Analytics Dashboard',
      type: 'Version Approval',
      feedback: 'Version 2.0 approved with minor UI adjustments needed.',
      date: '1 week ago',
      status: 'Acknowledged'
    }
  ];

  // Performance Analytics Data
  const performanceMetrics = {
    avgProjectCompletion: "4.2 months",
    avgRiskScore: 6.8,
    successRate: 92,
    csfTrend: [85, 88, 82, 89, 92, 94],
    riskTrend: [7.2, 6.8, 7.5, 6.2, 5.8, 6.8],
    activityData: [
      { day: 'Mon', count: 12 },
      { day: 'Tue', count: 18 },
      { day: 'Wed', count: 15 },
      { day: 'Thu', count: 22 },
      { day: 'Fri', count: 19 },
      { day: 'Sat', count: 8 },
      { day: 'Sun', count: 5 }
    ]
  };

  // Decision Log
  const decisionLog = [
    {
      id: '1',
      decision: 'Approved Version 2.0',
      project: 'E-Commerce Platform',
      date: '2 days ago',
      type: 'approval'
    },
    {
      id: '2',
      decision: 'Rejected Milestone 3 - Insufficient Testing',
      project: 'Mobile Banking App',
      date: '5 days ago',
      type: 'rejection'
    },
    {
      id: '3',
      decision: 'Suggested Risk Level Change: High → Medium',
      project: 'Healthcare Portal',
      date: '1 week ago',
      type: 'suggestion'
    },
    {
      id: '4',
      decision: 'Approved Budget Increase',
      project: 'AI Analytics Dashboard',
      date: '1 week ago',
      type: 'approval'
    }
  ];

  // Helper function to get risk badge color
  const getRiskBadgeStyle = (riskLevel: string) => {
    switch(riskLevel) {
      case 'Low':
        return `background-color: ${colors.cream}; color: ${colors.espresso}; border: 1px solid ${colors.weatheredSaddle}40;`;
      case 'Medium':
        return `background-color: ${colors.beige}; color: ${colors.weatheredSaddle}; border: 1px solid ${colors.weatheredSaddle}60;`;
      case 'High':
        return `background-color: ${colors.cream}; color: ${colors.desertSaddle}; border: 1px solid ${colors.desertSaddle}80;`;
      default:
        return `background-color: ${colors.beige}; color: ${colors.weatheredSaddle}; border: 1px solid ${colors.weatheredSaddle}20;`;
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.beige }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Mentor Welcome */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-xl" style={{ backgroundColor: colors.espresso }}>
                <Award className="w-8 h-8" style={{ color: colors.cream }} />
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight" style={{ color: colors.espresso }}>
                  Welcome back, Dr. Sarah Chen
                </h1>
                <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>
                  Here's what's happening with your projects today
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                className="px-4 py-2 rounded-lg flex items-center space-x-2 transition-all hover:shadow-md"
                style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}
              >
                <Bell className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
                <span className="text-sm font-medium" style={{ color: colors.espresso }}>3 new updates</span>
              </button>
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: colors.desertSaddle }}
              >
                <UserCheck className="w-5 h-5" style={{ color: colors.cream }} />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Navigation Tabs */}
        <div className="border-b mb-6" style={{ borderColor: `${colors.weatheredSaddle}30` }}>
          <div className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: PieChart },
              { id: 'profile', label: 'Profile & Control Center', icon: UserCheck },
              { id: 'analytics', label: 'Smart Analytics', icon: BarChart3 }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveMainTab(tab.id as typeof activeMainTab)}
                  className={`flex items-center space-x-2 py-4 text-sm font-medium border-b-2 transition-colors`}
                  style={{
                    color: activeMainTab === tab.id ? colors.espresso : colors.weatheredSaddle,
                    borderColor: activeMainTab === tab.id ? colors.desertSaddle : 'transparent'
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeMainTab === 'overview' && (
          <div className="space-y-8">
            {/* Portfolio Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Total Projects', value: portfolioMetrics.totalProjects, icon: Briefcase, trend: '+2 this month' },
                { label: 'Active Projects', value: portfolioMetrics.activeProjects, icon: Activity, trend: '68% of total' },
                { label: 'Completed', value: portfolioMetrics.completedProjects, icon: CheckSquare, trend: '33% success rate' },
                { label: 'At-Risk', value: portfolioMetrics.atRiskProjects, icon: AlertTriangle, trend: '25% of active' },
              ].map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="rounded-xl p-6 shadow-sm hover:shadow-md transition-all"
                    style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
                        <Icon className="w-5 h-5" style={{ color: colors.desertSaddle }} />
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: `${colors.weatheredSaddle}15`, color: colors.weatheredSaddle }}>
                        {stat.trend}
                      </span>
                    </div>
                    <h3 className="text-2xl font-semibold" style={{ color: colors.espresso }}>{stat.value}</h3>
                    <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>{stat.label}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* Additional Portfolio Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
                      <TrendingUp className="w-4 h-4" style={{ color: colors.desertSaddle }} />
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: colors.weatheredSaddle }}>Avg Team Progress</p>
                      <p className="text-xl font-semibold" style={{ color: colors.espresso }}>{portfolioMetrics.avgTeamProgress}%</p>
                    </div>
                  </div>
                  <div className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: `${colors.desertSaddle}15`, color: colors.desertSaddle }}>+12%</div>
                </div>
              </div>
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
                      <Calendar className="w-4 h-4" style={{ color: colors.desertSaddle }} />
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: colors.weatheredSaddle }}>Upcoming Deadlines</p>
                      <p className="text-xl font-semibold" style={{ color: colors.espresso }}>{portfolioMetrics.upcomingDeadlines}</p>
                    </div>
                  </div>
                  <p className="text-xs" style={{ color: colors.weatheredSaddle }}>next 7 days</p>
                </div>
              </div>
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
                      <Award className="w-4 h-4" style={{ color: colors.desertSaddle }} />
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: colors.weatheredSaddle }}>Success Rate</p>
                      <p className="text-xl font-semibold" style={{ color: colors.espresso }}>{portfolioMetrics.successRate}%</p>
                    </div>
                  </div>
                  <p className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: `${colors.desertSaddle}15`, color: colors.desertSaddle }}>Above avg</p>
                </div>
              </div>
            </div>

            {/* Project Health Snapshot */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold" style={{ color: colors.espresso }}>Project Health Snapshot</h2>
                <button className="text-sm font-medium hover:underline flex items-center" style={{ color: colors.desertSaddle }}>
                  View All Projects <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projectHealthData.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer"
                    style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold" style={{ color: colors.espresso }}>{project.name}</h3>
                        <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>{project.team}</p>
                      </div>
                      <span 
                        className="px-2 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: project.riskLevel === 'Low' ? `${colors.cream}` :
                                          project.riskLevel === 'Medium' ? `${colors.beige}` :
                                          `${colors.cream}`,
                          color: project.riskLevel === 'Low' ? colors.espresso :
                                 project.riskLevel === 'Medium' ? colors.weatheredSaddle :
                                 colors.desertSaddle,
                          border: `1px solid ${project.riskLevel === 'Low' ? colors.weatheredSaddle :
                                               project.riskLevel === 'Medium' ? colors.weatheredSaddle :
                                               colors.desertSaddle}`
                        }}
                      >
                        {project.riskLevel} Risk
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span style={{ color: colors.weatheredSaddle }}>Progress</span>
                          <span className="font-medium" style={{ color: colors.espresso }}>{project.progress}%</span>
                        </div>
                        <div className="w-full rounded-full h-2" style={{ backgroundColor: `${colors.weatheredSaddle}20` }}>
                          <div 
                            className="h-2 rounded-full transition-all" 
                            style={{ width: `${project.progress}%`, backgroundColor: colors.desertSaddle }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p style={{ color: colors.weatheredSaddle }}>Overdue Tasks</p>
                          <p className="font-medium" style={{ color: project.overdueTasks > 5 ? colors.desertSaddle : colors.espresso }}>
                            {project.overdueTasks}
                          </p>
                        </div>
                        <div>
                          <p style={{ color: colors.weatheredSaddle }}>CSF Achievement</p>
                          <p className="font-medium" style={{ color: colors.espresso }}>{project.csfAchievement}%</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
                        <span className="text-xs" style={{ color: colors.weatheredSaddle }}>
                          Last activity {project.lastActivity}
                        </span>
                        <button className="text-xs font-medium hover:underline" style={{ color: colors.desertSaddle }}>
                          View Details
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Needs Attention Section */}
            <div className="rounded-xl p-6" style={{ backgroundColor: `${colors.desertSaddle}15`, border: `1px solid ${colors.desertSaddle}40` }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5" style={{ color: colors.desertSaddle }} />
                  <h2 className="text-lg font-semibold" style={{ color: colors.espresso }}>Needs Attention</h2>
                </div>
                <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.desertSaddle, color: colors.cream }}>
                  {attentionItems.length} items
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {attentionItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="rounded-lg p-4 border-l-4"
                      style={{ 
                        backgroundColor: colors.cream,
                        borderLeftColor: item.severity === 'high' ? colors.desertSaddle : colors.weatheredSaddle,
                        borderTop: `1px solid ${colors.weatheredSaddle}20`,
                        borderRight: `1px solid ${colors.weatheredSaddle}20`,
                        borderBottom: `1px solid ${colors.weatheredSaddle}20`
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 rounded-lg" style={{ backgroundColor: item.severity === 'high' ? `${colors.desertSaddle}20` : `${colors.weatheredSaddle}20` }}>
                            <Icon className="w-4 h-4" style={{ color: item.severity === 'high' ? colors.desertSaddle : colors.weatheredSaddle }} />
                          </div>
                          <div>
                            <h4 className="font-medium" style={{ color: colors.espresso }}>{item.title}</h4>
                            <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>{item.issue}</p>
                          </div>
                        </div>
                        <button className="text-xs font-medium hover:underline whitespace-nowrap ml-2" style={{ color: colors.desertSaddle }}>
                          {item.action}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity + Upcoming Reviews */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity Feed */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-2">
                    <History className="w-5 h-5" style={{ color: colors.weatheredSaddle }} />
                    <h2 className="text-lg font-semibold" style={{ color: colors.espresso }}>Recent Activity</h2>
                  </div>
                  <button className="text-sm font-medium hover:underline" style={{ color: colors.desertSaddle }}>View All</button>
                </div>
                
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => {
                    const Icon = activity.icon;
                    return (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-start space-x-3 p-3 rounded-lg transition-colors"
                        style={{ backgroundColor: colors.beige }}
                      >
                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
                          <Icon className="w-4 h-4" style={{ color: colors.desertSaddle }} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm" style={{ color: colors.espresso }}>
                            <span className="font-medium">{activity.user}</span> {activity.action}
                          </p>
                          <p className="text-xs mt-1" style={{ color: colors.weatheredSaddle }}>
                            {activity.project} • {activity.timestamp}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Upcoming Reviews & Meetings */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5" style={{ color: colors.weatheredSaddle }} />
                    <h2 className="text-lg font-semibold" style={{ color: colors.espresso }}>Upcoming Reviews</h2>
                  </div>
                  <button className="text-sm font-medium hover:underline" style={{ color: colors.desertSaddle }}>Schedule</button>
                </div>
                
                <div className="space-y-3">
                  {upcomingEvents.map((event) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-lg transition-colors"
                      style={{ 
                        backgroundColor: colors.beige,
                        border: `1px solid ${colors.weatheredSaddle}20`
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 rounded-lg" style={{ 
                            backgroundColor: event.priority === 'high' ? `${colors.desertSaddle}20` : 
                            event.priority === 'medium' ? `${colors.weatheredSaddle}20` : `${colors.cream}`
                          }}>
                            {event.type === 'review' && <Eye className="w-4 h-4" style={{ color: event.priority === 'high' ? colors.desertSaddle : colors.weatheredSaddle }} />}
                            {event.type === 'deadline' && <Clock className="w-4 h-4" style={{ color: event.priority === 'high' ? colors.desertSaddle : colors.weatheredSaddle }} />}
                            {event.type === 'approval' && <CheckCircle className="w-4 h-4" style={{ color: event.priority === 'high' ? colors.desertSaddle : colors.weatheredSaddle }} />}
                            {event.type === 'meeting' && <Users className="w-4 h-4" style={{ color: event.priority === 'high' ? colors.desertSaddle : colors.weatheredSaddle }} />}
                          </div>
                          <div>
                            <h4 className="font-medium" style={{ color: colors.espresso }}>{event.title}</h4>
                            <p className="text-sm" style={{ color: colors.weatheredSaddle }}>{event.project}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Clock3 className="w-3 h-3" style={{ color: colors.weatheredSaddle }} />
                              <span className="text-xs" style={{ color: colors.weatheredSaddle }}>{event.date}</span>
                            </div>
                          </div>
                        </div>
                        <button 
                          className="px-3 py-1 text-xs rounded-lg font-medium hover:shadow-sm transition-all"
                          style={{ 
                            backgroundColor: event.priority === 'high' ? `${colors.desertSaddle}20` : `${colors.weatheredSaddle}20`,
                            color: event.priority === 'high' ? colors.desertSaddle : colors.weatheredSaddle
                          }}
                        >
                          {event.action}
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Quick Actions for Approvals */}
                <div className="mt-6 pt-6 border-t" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium" style={{ color: colors.weatheredSaddle }}>Pending approvals</span>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 text-xs rounded-lg font-medium hover:shadow-sm transition-all" style={{ backgroundColor: `${colors.desertSaddle}20`, color: colors.desertSaddle }}>
                        Approve
                      </button>
                      <button className="px-3 py-1 text-xs rounded-lg font-medium hover:shadow-sm transition-all" style={{ backgroundColor: `${colors.weatheredSaddle}20`, color: colors.weatheredSaddle }}>
                        Changes
                      </button>
                      <button className="px-3 py-1 text-xs rounded-lg font-medium hover:shadow-sm transition-all" style={{ backgroundColor: `${colors.cream}`, color: colors.espresso, border: `1px solid ${colors.weatheredSaddle}30` }}>
                        Feedback
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PROFILE & CONTROL CENTER TAB */}
        {activeMainTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Section */}
            <div className="lg:col-span-1 space-y-6">
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="text-center mb-6">
                  <div className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: colors.desertSaddle }}>
                    <span className="text-3xl font-medium" style={{ color: colors.cream }}>SC</span>
                  </div>
                  <h2 className="text-xl font-semibold" style={{ color: colors.espresso }}>{mentorProfile.name}</h2>
                  <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>{mentorProfile.industry}</p>
                  <div className="flex items-center justify-center mt-2">
                    <div className="px-2 py-1 rounded-full text-xs flex items-center" style={{ backgroundColor: `${colors.desertSaddle}20`, color: colors.desertSaddle }}>
                      <div className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: colors.desertSaddle }}></div>
                      {mentorProfile.availability}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-3 text-sm">
                    <Mail className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
                    <span style={{ color: colors.espresso }}>{mentorProfile.email}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <Phone className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
                    <span style={{ color: colors.espresso }}>{mentorProfile.phone}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <MapPin className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
                    <span style={{ color: colors.espresso }}>{mentorProfile.location}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-sm">
                    <Globe className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
                    <span style={{ color: colors.espresso }}>15+ years experience</span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
                  <h3 className="font-medium mb-3" style={{ color: colors.espresso }}>Domain Expertise</h3>
                  <div className="flex flex-wrap gap-2">
                    {mentorProfile.domainExpertise.map((skill) => (
                      <span key={skill} className="px-3 py-1 text-xs rounded-full" style={{ backgroundColor: `${colors.desertSaddle}20`, color: colors.desertSaddle }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
                  <h3 className="font-medium mb-3" style={{ color: colors.espresso }}>Key Achievements</h3>
                  <ul className="space-y-2">
                    {mentorProfile.achievements.map((achievement, index) => (
                      <li key={index} className="flex items-start space-x-2 text-sm">
                        <Award className="w-4 h-4 mt-0.5" style={{ color: colors.desertSaddle }} />
                        <span style={{ color: colors.weatheredSaddle }}>{achievement}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex space-x-2">
                  <button className="flex-1 px-4 py-2 text-sm rounded-lg hover:shadow-md transition-all" style={{ backgroundColor: colors.desertSaddle, color: colors.cream }}>
                    Edit Profile
                  </button>
                  <button className="px-4 py-2 rounded-lg transition-all" style={{ border: `1px solid ${colors.weatheredSaddle}30`, color: colors.weatheredSaddle }}>
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Feedback Form */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <h3 className="font-medium mb-4" style={{ color: colors.espresso }}>Add Quick Feedback</h3>
                <select className="w-full px-3 py-2 rounded-lg text-sm mb-3" style={{ backgroundColor: colors.beige, border: `1px solid ${colors.weatheredSaddle}30`, color: colors.espresso }}>
                  <option>Select Project</option>
                  <option>E-Commerce Platform</option>
                  <option>Mobile Banking App</option>
                  <option>Healthcare Portal</option>
                </select>
                <select className="w-full px-3 py-2 rounded-lg text-sm mb-3" style={{ backgroundColor: colors.beige, border: `1px solid ${colors.weatheredSaddle}30`, color: colors.espresso }}>
                  <option>Feedback Type</option>
                  <option>Charter Review</option>
                  <option>Version Approval</option>
                  <option>Risk Matrix</option>
                  <option>Milestone Review</option>
                </select>
                <textarea 
                  placeholder="Write your feedback..." 
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg text-sm mb-3"
                  style={{ backgroundColor: colors.beige, border: `1px solid ${colors.weatheredSaddle}30`, color: colors.espresso }}
                ></textarea>
                <button className="w-full px-4 py-2 text-sm rounded-lg hover:shadow-md transition-all" style={{ backgroundColor: colors.desertSaddle, color: colors.cream }}>
                  Submit Feedback
                </button>
              </div>
            </div>

            {/* Right Column - Assigned Projects & Feedback History */}
            <div className="lg:col-span-2 space-y-6">
              {/* Assigned Projects Table */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold" style={{ color: colors.espresso }}>Assigned Projects</h3>
                    <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>8 projects under your mentorship</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="px-3 py-1 rounded-lg text-sm flex items-center" style={{ border: `1px solid ${colors.weatheredSaddle}30`, color: colors.weatheredSaddle }}>
                      <Filter className="w-4 h-4 mr-1" />
                      Filter
                    </button>
                    <button className="px-3 py-1 text-sm rounded-lg" style={{ backgroundColor: colors.desertSaddle, color: colors.cream }}>
                      Export
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${colors.weatheredSaddle}20` }}>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Project</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Team</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Phase</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Risk</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Progress</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Last Updated</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.weatheredSaddle }}>Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
                      {assignedProjects.map((project, index) => (
                        <motion.tr
                          key={project.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="transition-colors"
                          style={{ backgroundColor: 'transparent' }}
                        >
                          <td className="px-4 py-4">
                            <span className="font-medium" style={{ color: colors.espresso }}>{project.name}</span>
                          </td>
                          <td className="px-4 py-4 text-sm" style={{ color: colors.weatheredSaddle }}>{project.team}</td>
                          <td className="px-4 py-4 text-sm" style={{ color: colors.weatheredSaddle }}>{project.phase}</td>
                          <td className="px-4 py-4">
                            <span 
                              className="px-2 py-1 rounded-full text-xs font-medium"
                              style={{
                                backgroundColor: project.risk === 'Low' ? `${colors.cream}` :
                                                project.risk === 'Medium' ? `${colors.beige}` :
                                                `${colors.cream}`,
                                color: project.risk === 'Low' ? colors.espresso :
                                      project.risk === 'Medium' ? colors.weatheredSaddle :
                                      colors.desertSaddle,
                                border: `1px solid ${project.risk === 'Low' ? colors.weatheredSaddle :
                                                    project.risk === 'Medium' ? colors.weatheredSaddle :
                                                    colors.desertSaddle}`
                              }}
                            >
                              {project.risk}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center">
                              <div className="w-16 rounded-full h-2 mr-2" style={{ backgroundColor: `${colors.weatheredSaddle}20` }}>
                                <div className="h-2 rounded-full" style={{ width: `${project.progress}%`, backgroundColor: colors.desertSaddle }}></div>
                              </div>
                              <span className="text-sm" style={{ color: colors.weatheredSaddle }}>{project.progress}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm" style={{ color: colors.weatheredSaddle }}>{project.lastUpdated}</td>
                          <td className="px-4 py-4">
                            <button className="text-sm font-medium hover:underline" style={{ color: colors.desertSaddle }}>
                              View
                            </button>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Feedback History */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold" style={{ color: colors.espresso }}>Feedback History</h3>
                    <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>Your structured feedback across projects</p>
                  </div>
                  <button className="text-sm font-medium hover:underline" style={{ color: colors.desertSaddle }}>View All</button>
                </div>
                
                <div className="space-y-4">
                  {feedbackHistory.map((feedback, index) => (
                    <motion.div
                      key={feedback.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 rounded-lg transition-colors"
                      style={{ 
                        backgroundColor: colors.beige,
                        border: `1px solid ${colors.weatheredSaddle}20`
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium" style={{ color: colors.espresso }}>{feedback.project}</h4>
                            <span className="text-xs" style={{ color: colors.weatheredSaddle }}>• {feedback.type}</span>
                            <span 
                              className="text-xs px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: feedback.status === 'Acknowledged' ? `${colors.desertSaddle}20` : `${colors.weatheredSaddle}20`,
                                color: feedback.status === 'Acknowledged' ? colors.desertSaddle : colors.weatheredSaddle
                              }}
                            >
                              {feedback.status}
                            </span>
                          </div>
                          <p className="text-sm mt-2" style={{ color: colors.weatheredSaddle }}>"{feedback.feedback}"</p>
                          <p className="text-xs mt-2" style={{ color: colors.weatheredSaddle }}>{feedback.date}</p>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          <button className="p-1 rounded hover:bg-white/50" style={{ color: colors.weatheredSaddle }}>
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button className="p-1 rounded hover:bg-white/50" style={{ color: colors.weatheredSaddle }}>
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Decision Log */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: colors.espresso }}>Decision Log</h3>
                <div className="space-y-3">
                  {decisionLog.map((decision, index) => (
                    <div key={decision.id} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
                      <div className="flex items-center space-x-3">
                        <div className="p-1.5 rounded-full" style={{ 
                          backgroundColor: decision.type === 'approval' ? `${colors.desertSaddle}20` :
                                          decision.type === 'rejection' ? `${colors.desertSaddle}20` :
                                          `${colors.weatheredSaddle}20`
                        }}>
                          {decision.type === 'approval' && <CheckCircle2 className="w-3 h-3" style={{ color: colors.desertSaddle }} />}
                          {decision.type === 'rejection' && <XCircle className="w-3 h-3" style={{ color: colors.desertSaddle }} />}
                          {decision.type === 'suggestion' && <HelpCircle className="w-3 h-3" style={{ color: colors.weatheredSaddle }} />}
                        </div>
                        <div>
                          <p className="text-sm font-medium" style={{ color: colors.espresso }}>{decision.decision}</p>
                          <p className="text-xs" style={{ color: colors.weatheredSaddle }}>{decision.project} • {decision.date}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SMART ANALYTICS TAB */}
        {activeMainTab === 'analytics' && (
          <div className="space-y-6">
            {/* Performance Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Avg Project Completion', value: performanceMetrics.avgProjectCompletion, icon: Clock, trend: '+0.3 months' },
                { label: 'Average Risk Score', value: performanceMetrics.avgRiskScore, icon: Shield, trend: '-0.4' },
                { label: 'Success Rate', value: `${performanceMetrics.successRate}%`, icon: Award, trend: '+5%' },
                { label: 'Active Mentorships', value: '12', icon: Users, trend: '+2' },
              ].map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="rounded-xl p-6"
                    style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
                        <Icon className="w-5 h-5" style={{ color: colors.desertSaddle }} />
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: `${colors.weatheredSaddle}15`, color: colors.weatheredSaddle }}>
                        {stat.trend}
                      </span>
                    </div>
                    <h3 className="text-2xl font-semibold" style={{ color: colors.espresso }}>{stat.value}</h3>
                    <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>{stat.label}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* Trend Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* CSF Achievement Trend */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold" style={{ color: colors.espresso }}>CSF Achievement Trend</h3>
                  <select className="text-sm px-2 py-1 rounded-lg" style={{ backgroundColor: colors.beige, border: `1px solid ${colors.weatheredSaddle}30`, color: colors.espresso }}>
                    <option>Last 6 months</option>
                    <option>Last 3 months</option>
                    <option>Last year</option>
                  </select>
                </div>
                <div className="h-64 flex items-end justify-between space-x-2">
                  {performanceMetrics.csfTrend.map((value, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div className="w-full rounded-t-lg relative" style={{ height: `${value}px`, backgroundColor: `${colors.desertSaddle}20` }}>
                        <div className="absolute bottom-0 w-full rounded-t-lg transition-all" style={{ height: `${value}%`, backgroundColor: colors.desertSaddle }}></div>
                      </div>
                      <span className="text-xs mt-2" style={{ color: colors.weatheredSaddle }}>{['Jan','Feb','Mar','Apr','May','Jun'][index]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Evolution Trend */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold" style={{ color: colors.espresso }}>Risk Evolution Over Time</h3>
                  <select className="text-sm px-2 py-1 rounded-lg" style={{ backgroundColor: colors.beige, border: `1px solid ${colors.weatheredSaddle}30`, color: colors.espresso }}>
                    <option>Last 6 months</option>
                    <option>Last 3 months</option>
                    <option>Last year</option>
                  </select>
                </div>
                <div className="h-64 flex items-end justify-between space-x-2">
                  {performanceMetrics.riskTrend.map((value, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div className="w-full rounded-t-lg relative" style={{ height: `${value * 10}px`, backgroundColor: `${colors.desertSaddle}20` }}>
                        <div className="absolute bottom-0 w-full rounded-t-lg" style={{ height: `${value * 10}%`, backgroundColor: colors.desertSaddle }}></div>
                      </div>
                      <span className="text-xs mt-2" style={{ color: colors.weatheredSaddle }}>{['Jan','Feb','Mar','Apr','May','Jun'][index]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Activity Heatmap & AI Risk Flagging */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Activity Heatmap */}
              <div className="lg:col-span-2 rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold" style={{ color: colors.espresso }}>Activity Heatmap</h3>
                  <span className="text-xs" style={{ color: colors.weatheredSaddle }}>Last 7 days</span>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {performanceMetrics.activityData.map((day) => (
                    <div key={day.day} className="text-center">
                      <div className="w-full rounded-lg mb-2 transition-all" style={{ 
                        height: `${day.count * 6}px`, 
                        minHeight: '20px',
                        backgroundColor: `${colors.desertSaddle}20`
                      }}>
                        <div className="rounded-lg h-full" style={{ 
                          backgroundColor: colors.desertSaddle,
                          opacity: day.count / 22
                        }}></div>
                      </div>
                      <span className="text-xs" style={{ color: colors.weatheredSaddle }}>{day.day}</span>
                      <span className="text-xs block" style={{ color: colors.weatheredSaddle }}>{day.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI-Based Risk Flagging */}
              <div className="rounded-xl p-6" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                <div className="flex items-center space-x-2 mb-4">
                  <Zap className="w-5 h-5" style={{ color: colors.desertSaddle }} />
                  <h3 className="text-lg font-semibold" style={{ color: colors.espresso }}>AI Risk Flags</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { project: 'Mobile Banking App', issue: 'Sudden drop in activity (80%↓)', severity: 'high' },
                    { project: 'Supply Chain Platform', issue: 'Repeated deadline extensions (3x)', severity: 'high' },
                    { project: 'Healthcare Portal', issue: 'High priority tasks untouched for 5 days', severity: 'medium' },
                    { project: 'E-Commerce Platform', issue: 'CSF weight imbalance detected', severity: 'low' },
                  ].map((flag, index) => (
                    <div key={index} className="p-3 rounded-lg" style={{ 
                      backgroundColor: flag.severity === 'high' ? `${colors.desertSaddle}15` :
                                      flag.severity === 'medium' ? `${colors.weatheredSaddle}15` :
                                      `${colors.cream}`,
                      border: `1px solid ${flag.severity === 'high' ? colors.desertSaddle :
                                          flag.severity === 'medium' ? colors.weatheredSaddle :
                                          colors.weatheredSaddle}30`
                    }}>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium" style={{ color: colors.espresso }}>{flag.project}</p>
                          <p className="text-xs mt-1" style={{ color: colors.weatheredSaddle }}>{flag.issue}</p>
                        </div>
                        <span className="text-xs px-2 py-1 rounded-full" style={{
                          backgroundColor: flag.severity === 'high' ? `${colors.desertSaddle}20` :
                                         flag.severity === 'medium' ? `${colors.weatheredSaddle}20` :
                                         `${colors.cream}`,
                          color: flag.severity === 'high' ? colors.desertSaddle :
                                flag.severity === 'medium' ? colors.weatheredSaddle :
                                colors.espresso
                        }}>
                          {flag.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-4 px-4 py-2 text-sm rounded-lg font-medium hover:shadow-sm transition-all" style={{ backgroundColor: `${colors.desertSaddle}20`, color: colors.desertSaddle }}>
                  View All Flags
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FunctionalMentorDashboard;