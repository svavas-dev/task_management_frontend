// src/pages/FunctionalMentor/Dashboard/overviewTab.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  Activity, 
  CheckSquare, 
  AlertTriangle, 
  ChevronRight,
  Clock,
  Target
} from 'lucide-react';
import { ProjectHealth, AttentionItem } from '@/pages/FunctionalMentor/types';

interface OverviewTabProps {
  colors: any;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ colors }) => {
  // Portfolio Overview Data
  const portfolioMetrics = {
    totalProjects: 12,
    activeProjects: 8,
    completedProjects: 4,
    atRiskProjects: 3,
    avgTeamProgress: 76,
    upcomingDeadlines: 5,
    successRate: 92
  };

  // Project Health Cards Data
  const projectHealthData: ProjectHealth[] = [
    { id: '1', name: 'E-Commerce Platform Redesign', team: 'Team Alpha', progress: 65, riskLevel: 'Low', overdueTasks: 2, lastActivity: '2 hours ago', csfAchievement: 88 },
    { id: '2', name: 'Mobile Banking App', team: 'Team Beta', progress: 42, riskLevel: 'High', overdueTasks: 8, lastActivity: '3 days ago', csfAchievement: 65 },
    { id: '3', name: 'Healthcare Portal', team: 'Team Gamma', progress: 78, riskLevel: 'Medium', overdueTasks: 4, lastActivity: '1 day ago', csfAchievement: 72 },
  ];

  // Needs Attention Items
  const attentionItems: AttentionItem[] = [
    { id: '1', type: 'inactive', title: 'Supply Chain Platform', issue: 'No activity for 5 days', severity: 'high', icon: Clock, action: 'Review Project' },
    { id: '2', type: 'overdue', title: 'Mobile Banking App', issue: '35% tasks overdue (>20% threshold)', severity: 'high', icon: AlertTriangle, action: 'Check Tasks' },
    { id: '3', type: 'csf', title: 'Healthcare Portal', issue: 'CSF "Security Compliance" below threshold (45%)', severity: 'medium', icon: Target, action: 'Review CSFs' },
  ];

  return (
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
              className="rounded-xl p-6 shadow-sm hover:shadow-md transition-all group cursor-pointer"
              style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg transition-transform group-hover:scale-110" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
                  <Icon className="w-5 h-5" style={{ color: colors.desertSaddle }} />
                </div>
                <span className="text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wider" style={{ backgroundColor: `${colors.weatheredSaddle}15`, color: colors.weatheredSaddle }}>
                  {stat.trend}
                </span>
              </div>
              <h3 className="text-2xl font-bold" style={{ color: colors.espresso }}>{stat.value}</h3>
              <p className="text-xs font-semibold mt-1" style={{ color: colors.weatheredSaddle }}>{stat.label}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Project Health Snapshot */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold flex items-center space-x-2" style={{ color: colors.espresso }}>
            <Activity className="w-5 h-5 text-orange-600" />
            <span>Project Health Snapshot</span>
          </h2>
          <button className="text-sm font-bold hover:underline flex items-center" style={{ color: colors.desertSaddle }}>
            View Full Portfolio <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectHealthData.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-xl p-6 hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-orange-500/20"
              style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-sm" style={{ color: colors.espresso }}>{project.name}</h3>
                  <p className="text-[10px] font-medium mt-1" style={{ color: colors.weatheredSaddle }}>{project.team}</p>
                </div>
                <span 
                  className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: colors.beige,
                    color: project.riskLevel === 'Low' ? colors.espresso :
                           project.riskLevel === 'Medium' ? colors.weatheredSaddle :
                           colors.desertSaddle,
                    border: `1px solid ${project.riskLevel === 'High' ? colors.desertSaddle : colors.weatheredSaddle}40`
                  }}
                >
                  {project.riskLevel} Risk
                </span>
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-[10px] mb-1.5 font-bold">
                    <span style={{ color: colors.weatheredSaddle }}>Current Progress</span>
                    <span style={{ color: colors.espresso }}>{project.progress}%</span>
                  </div>
                  <div className="w-full rounded-full h-1.5 bg-gray-200 shadow-inner">
                    <div 
                      className="h-1.5 rounded-full transition-all duration-1000" 
                      style={{ width: `${project.progress}%`, backgroundColor: colors.desertSaddle }}
                    ></div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold tracking-tight">
                  <div className="p-2 rounded-lg bg-white/50 border border-gray-100">
                    <p style={{ color: colors.weatheredSaddle }}>Overdue Tasks</p>
                    <p className="text-sm mt-0.5" style={{ color: project.overdueTasks > 5 ? colors.desertSaddle : colors.espresso }}>
                      {project.overdueTasks}
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-white/50 border border-gray-100">
                    <p style={{ color: colors.weatheredSaddle }}>CSF Score</p>
                    <p className="text-sm mt-0.5" style={{ color: colors.espresso }}>{project.csfAchievement}%</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Needs Attention Alert Area */}
      <div className="rounded-2xl p-6 shadow-lg shadow-orange-900/5 overflow-hidden relative" style={{ backgroundColor: `${colors.desertSaddle}05`, border: `1px solid ${colors.desertSaddle}30` }}>
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5" style={{ color: colors.desertSaddle }} />
            <h2 className="text-lg font-bold" style={{ color: colors.espresso }}>Immediate Attention Required</h2>
          </div>
          <span className="text-[10px] px-2.5 py-1 rounded-full font-bold text-white bg-orange-600 animate-pulse">
            {attentionItems.length} Critical Notifications
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10">
          {attentionItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-xl p-4 border-l-4 group shadow-sm hover:shadow-md transition-all"
                style={{ 
                  backgroundColor: 'white',
                  borderLeftColor: item.severity === 'high' ? colors.desertSaddle : colors.weatheredSaddle,
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: item.severity === 'high' ? `${colors.desertSaddle}15` : `${colors.weatheredSaddle}15` }}>
                      <Icon className="w-4 h-4" style={{ color: item.severity === 'high' ? colors.desertSaddle : colors.weatheredSaddle }} />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs" style={{ color: colors.espresso }}>{item.title}</h4>
                      <p className="text-[10px] mt-1 line-clamp-2" style={{ color: colors.weatheredSaddle }}>{item.issue}</p>
                    </div>
                  </div>
                  <button className="text-[9px] font-bold uppercase tracking-wider hover:underline whitespace-nowrap ml-2" style={{ color: colors.desertSaddle }}>
                    {item.action}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
        
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-orange-500/5 to-transparent pointer-events-none"></div>
      </div>
    </div>
  );
};

export default OverviewTab;
