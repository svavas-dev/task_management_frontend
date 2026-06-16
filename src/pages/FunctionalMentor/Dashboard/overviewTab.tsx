// src/pages/FunctionalMentor/Dashboard/overviewTab.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  Activity, 
  CheckSquare, 
  AlertTriangle, 
  Clock,
  Loader2,
  UserPlus,
  Check,
  X
} from 'lucide-react';
import { getReceivedProjectInvites, respondToProjectInvite } from '@/services/pis.service';
import { toast } from 'react-hot-toast';
import { ProjectHealth, AttentionItem } from '@/pages/FunctionalMentor/types';

interface OverviewTabProps {
  colors: any;
  projects: any[];
  isLoading: boolean;
  refreshProjects?: () => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ colors, projects, isLoading, refreshProjects }) => {
  const navigate = useNavigate();
  const [invites, setInvites] = React.useState<any[]>([]);
  const [respondingInviteId, setRespondingInviteId] = React.useState<string | null>(null);

  const fetchInvites = React.useCallback(async () => {
    try {
      const res = await getReceivedProjectInvites();
      const invitesListRaw = res.data?.invites || res.data?.data || res.data || [];
      const invitesList = Array.isArray(invitesListRaw) ? invitesListRaw : [];
      const validInvites = invitesList.filter((invite: any) => invite && invite.projectId && invite.projectName);
      setInvites(validInvites);
    } catch (error) {
      console.error("Failed to fetch received project invites:", error);
    }
  }, []);

  React.useEffect(() => {
    fetchInvites();
  }, [fetchInvites]);

  const handleRespond = async (inviteId: string, action: "ACCEPTED" | "REJECTED") => {
    try {
      setRespondingInviteId(inviteId);
      await respondToProjectInvite({ inviteId, action });
      toast.success(action === "ACCEPTED" ? "Invitation accepted successfully!" : "Invitation declined.");
      setInvites((prev) => prev.filter((inv) => (inv.id || inv._id) !== inviteId));
      if (action === "ACCEPTED" && refreshProjects) {
        refreshProjects();
      }
    } catch (error) {
      console.error(`Failed to ${action.toLowerCase()} invitation:`, error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setRespondingInviteId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center py-20 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.desertSaddle }} />
        <p className="text-sm font-semibold" style={{ color: colors.weatheredSaddle }}>Loading project metrics...</p>
      </div>
    );
  }

  // Portfolio Overview Data
  const portfolioMetrics = {
    totalProjects: projects.length,
    activeProjects: projects.filter(p => p.progress > 0 && p.progress < 100).length,
    completedProjects: projects.filter(p => p.progress === 100).length,
    atRiskProjects: projects.filter(p => p.riskLevel === 'High').length,
    avgTeamProgress: projects.length > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length) : 0,
    upcomingDeadlines: projects.reduce((sum, p) => sum + p.overdueTasks, 0),
    successRate: projects.length > 0 ? Math.round((projects.filter(p => p.progress === 100).length / projects.length) * 100) : 0
  };

  // Project Health Cards Data
  const projectHealthData: ProjectHealth[] = projects.map(p => ({
    id: p.id,
    name: p.projectTitle,
    team: p.Teamname,
    progress: p.progress,
    riskLevel: p.riskLevel,
    overdueTasks: p.overdueTasks,
    lastActivity: p.lastActivity || 'Updated recently',
    csfAchievement: p.csfAchievement ?? p.progress
  }));

  // Needs Attention Items - generated dynamically from live data
  const attentionItems: AttentionItem[] = [];
  projects.forEach((project) => {
    if (project.overdueTasks > 0) {
      attentionItems.push({
        id: `attention-overdue-${project.id}`,
        type: 'overdue',
        title: project.projectTitle,
        issue: `${project.overdueTasks} task(s) currently overdue in this project.`,
        severity: project.riskLevel === 'High' ? 'high' : 'medium',
        icon: AlertTriangle,
        action: 'Check Tasks'
      });
    }
    if (project.progress === 0) {
      attentionItems.push({
        id: `attention-planning-${project.id}`,
        type: 'inactive',
        title: project.projectTitle,
        issue: 'Project is in planning phase (0% progress).',
        severity: 'low',
        icon: Clock,
        action: 'Review Project'
      });
    }
  });

  return (
    <div className="space-y-8">
      {/* Received Invitations Section */}
      {invites.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-6 border shadow-sm"
          style={{ backgroundColor: colors.cream, borderColor: `${colors.desertSaddle}30` }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[#C66B3D]/10">
              <UserPlus className="w-6 h-6" style={{ color: colors.desertSaddle }} />
            </div>
            <div>
              <h2 className="text-xl font-bold" style={{ color: colors.espresso }}>Project Invitations</h2>
              <p className="text-sm font-semibold" style={{ color: colors.weatheredSaddle }}>You have been invited to join the following projects</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {invites.map((invite) => {
              const inviteId = invite.id || invite._id;
              return (
                <motion.div
                  key={inviteId}
                  whileHover={{ y: -4 }}
                  className="bg-white rounded-2xl p-5 border shadow-sm flex flex-col justify-between transition-all duration-300"
                  style={{ borderColor: `${colors.weatheredSaddle}20` }}
                >
                  <div>
                    <h3 className="font-bold text-base line-clamp-1 mb-1" style={{ color: colors.espresso }}>
                      {invite.projectName}
                    </h3>
                    <span 
                      className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4 border"
                      style={{ 
                        backgroundColor: colors.beige,
                        color: colors.espresso,
                        borderColor: `${colors.weatheredSaddle}30`
                      }}
                    >
                      Role: {invite.role || "Mentor"}
                    </span>
                    <p className="text-xs leading-relaxed" style={{ color: colors.weatheredSaddle }}>
                      Invited by <span className="font-bold">{invite.invitedBy?.name || invite.invitedBy?.email || "Team Leader"}</span>
                    </p>
                    {invite.message && (
                      <div className="mt-3 p-3 rounded-xl text-[11px] leading-relaxed italic border" style={{ backgroundColor: colors.beige, borderColor: `${colors.weatheredSaddle}10`, color: colors.espresso }}>
                        "{invite.message}"
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mt-6">
                    <button
                      onClick={() => handleRespond(inviteId, "ACCEPTED")}
                      disabled={respondingInviteId !== null}
                      className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all shadow-sm hover:shadow"
                      style={{ backgroundColor: colors.desertSaddle }}
                    >
                      {respondingInviteId === inviteId ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" /> Accept
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleRespond(inviteId, "REJECTED")}
                      disabled={respondingInviteId !== null}
                      className="py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all hover:bg-gray-50"
                      style={{ 
                        color: colors.espresso, 
                        borderColor: `${colors.weatheredSaddle}40`,
                        backgroundColor: 'transparent'
                      }}
                    >
                      <X className="w-3.5 h-3.5" /> Decline
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Main projects metrics or empty state */}
      {projects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 rounded-3xl"
          style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center bg-white/60">
            <Briefcase className="w-6 h-6" style={{ color: colors.weatheredSaddle }} />
          </div>
          <h3 className="text-lg font-bold mb-2" style={{ color: colors.espresso }}>No Assigned Projects</h3>
          <p className="text-sm max-w-md mx-auto" style={{ color: colors.weatheredSaddle }}>
            You currently have no projects assigned to you as a mentor or advisor.
          </p>
        </motion.div>
      ) : (
        <>
          {/* Portfolio Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: 'Total Projects', value: portfolioMetrics.totalProjects, icon: Briefcase, trend: `${portfolioMetrics.completedProjects} Completed` },
              { label: 'Active Projects', value: portfolioMetrics.activeProjects, icon: Activity, trend: `${portfolioMetrics.avgTeamProgress}% Avg Progress` },
              { label: 'Success Rate', value: `${portfolioMetrics.successRate}%`, icon: CheckSquare, trend: `${portfolioMetrics.completedProjects} Successes` },
              { label: 'At-Risk', value: portfolioMetrics.atRiskProjects, icon: AlertTriangle, trend: `${portfolioMetrics.upcomingDeadlines} Overdue Tasks` },
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group cursor-pointer"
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
            </div>
            {projectHealthData.length === 1 ? (
              (() => {
                const project = projectHealthData[0];
                return (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="rounded-3xl p-8 hover:shadow-xl transition-all cursor-pointer border border-transparent hover:border-orange-500/20 shadow-md group relative overflow-hidden"
                    style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}
                  >
                    <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-[#C66B3D]/5 to-transparent pointer-events-none" />
                    
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
                      {/* Left: General Info & Status */}
                      <div className="md:col-span-7 space-y-6">
                        <div className="flex flex-wrap items-center gap-3">
                          <span 
                            className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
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
                          <span className="text-xs font-semibold text-gray-400">•</span>
                          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                            Featured Project
                          </span>
                        </div>
                        
                        <div>
                          <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight group-hover:text-orange-600 transition-colors" style={{ color: colors.espresso }}>
                            {project.name}
                          </h3>
                          <p className="text-sm font-semibold mt-2" style={{ color: colors.weatheredSaddle }}>
                            Team: {project.team || "Not Assigned"}
                          </p>
                        </div>

                        <div className="text-xs font-semibold" style={{ color: colors.weatheredSaddle }}>
                          Last active: <span className="font-bold text-gray-700">{project.lastActivity}</span>
                        </div>

                        {/* CTA button */}
                        <div className="pt-2">
                          <span
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white shadow-sm transition-all duration-300 transform group-hover:translate-x-1"
                            style={{ backgroundColor: colors.desertSaddle }}
                          >
                            Enter Project Dashboard
                            <motion.span
                              animate={{ x: [0, 4, 0] }}
                              transition={{ repeat: Infinity, duration: 1.5 }}
                              className="inline-block"
                            >
                              →
                            </motion.span>
                          </span>
                        </div>
                      </div>

                      {/* Right: Progress Visualizer & Stats */}
                      <div className="md:col-span-5 space-y-6 bg-white/60 p-6 rounded-2xl border border-gray-100/50 backdrop-blur-sm">
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-2">
                            <span style={{ color: colors.weatheredSaddle }}>Project Progress</span>
                            <span style={{ color: colors.espresso }}>{project.progress}%</span>
                          </div>
                          <div className="w-full rounded-full h-3 bg-gray-200 shadow-inner overflow-hidden">
                            <div 
                              className="h-3 rounded-full transition-all duration-1000 bg-gradient-to-r from-orange-500 to-[#C66B3D]" 
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-white border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-left" style={{ color: colors.weatheredSaddle }}>Overdue Tasks</p>
                            <p className="text-2xl font-black mt-1 text-left" style={{ color: project.overdueTasks > 0 ? colors.desertSaddle : colors.espresso }}>
                              {project.overdueTasks}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-1 font-semibold text-left">Requires attention</p>
                          </div>
                          <div className="p-4 rounded-xl bg-white border border-gray-100 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-left" style={{ color: colors.weatheredSaddle }}>CSF Score</p>
                            <p className="text-2xl font-black mt-1 text-left" style={{ color: colors.espresso }}>
                              {project.csfAchievement}%
                            </p>
                            <p className="text-[10px] text-gray-400 mt-1 font-semibold text-left">Critical Success Factors</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })()
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projectHealthData.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="rounded-3xl p-6 hover:shadow-xl transition-all cursor-pointer border border-transparent hover:border-orange-500/20 shadow-sm"
                    style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-sm line-clamp-1" style={{ color: colors.espresso }}>{project.name}</h3>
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
                        <div className="w-full rounded-full h-1.5 bg-gray-200 shadow-inner overflow-hidden">
                          <div 
                            className="h-1.5 rounded-full transition-all duration-1000 animate-pulse" 
                            style={{ width: `${project.progress}%`, backgroundColor: colors.desertSaddle }}
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold tracking-tight">
                        <div className="p-2 rounded-lg bg-white/50 border border-gray-100">
                          <p style={{ color: colors.weatheredSaddle }}>Overdue Tasks</p>
                          <p className="text-sm mt-0.5" style={{ color: project.overdueTasks > 0 ? colors.desertSaddle : colors.espresso }}>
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
            )}
          </div>

          {/* Needs Attention Alert Area */}
          {attentionItems.length > 0 && (
            <div className="rounded-3xl p-6 shadow-lg shadow-orange-900/5 overflow-hidden relative" style={{ backgroundColor: `${colors.desertSaddle}05`, border: `1px solid ${colors.desertSaddle}30` }}>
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
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              
              {/* Background Accent */}
              <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-orange-500/5 to-transparent pointer-events-none"></div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default OverviewTab;
