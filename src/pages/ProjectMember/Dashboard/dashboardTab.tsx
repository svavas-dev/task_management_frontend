// @/pages/ProjectMember/Dashboard/dashboardTab.tsx

import React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Calendar,
  Target,
  Star,
  CheckCircle,
  BarChart3,
  Bell,
  AlertTriangle,
  AlertCircle,
  Clock,
  Flag,
  Shield,
  Award,
  Activity,
  PieChart
} from 'lucide-react';
import { Task, PerformanceMetric, TeamMessage, Meeting, TaskAction, TaskSubmissionData, TaskBlockNegotiateData, ModalType } from '@/pages/ProjectMember/Dashboard/types';

// Professional color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 255, 255)",
  cardBg: "rgb(255, 255, 255)",
  textPrimary: "rgb(30, 30, 30)",
  textSecondary: "rgb(102, 102, 102)",
  textTertiary: "rgb(153, 153, 153)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(0, 0, 0, 0.06)",
  divider: "rgba(0, 0, 0, 0.03)",
  shadow: "0 4px 12px rgba(0, 0, 0, 0.03)",
  shadowHover: "0 8px 24px rgba(0, 0, 0, 0.06)",
};

interface DashboardTabProps {
  tasks: Task[];
  performanceMetrics: PerformanceMetric[];
  teamMessages: TeamMessage[];
  meetings: Meeting[];
  unreadMessages: number;
  completedTasks: number;
  atRiskTasks: number;
  tasksCount: number;
  isLoading: boolean;
  selectedTask: Task | null;
  activeModal: ModalType;
  submissionData: TaskSubmissionData;
  blockNegotiateData: TaskBlockNegotiateData;
  isSubmitting: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  
  // Subtask props
  shouldShowParentTaskActions?: (task: Task) => boolean;
  getAvailableActionsForTask?: (task: Task) => TaskAction[];
  onOpenSubtaskSubmissionModal?: (task: Task, subtask: any) => void;
  onUpdateSubTaskStatus?: (taskId: string, subTaskId: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED') => void;
  onMarkTaskAsDone?: (taskId: string) => Promise<void>;
  areAllSubtasksCompleted?: (task: Task) => boolean;
  
  // Handlers
  onMarkAllAsRead: () => void;
  onOpenTaskDetailModal: (task: Task) => void;
  onOpenSubmissionModal: (task: Task) => void;
  onOpenBlockNegotiateModal: (task: Task, action: 'RAISE_BLOCKER' | 'NEGOTIATE' | 'REJECT_TASK') => void;
  onTaskAction: (taskId: string, action: TaskAction, data?: any) => Promise<void>;
  onCloseModal: () => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>, isSubmission: boolean) => void;
  onRemoveAttachment: (index: number, isSubmission: boolean) => void;
  onSubmitWork: () => Promise<void>;
  onBlockNegotiateSubmit: (action: 'RAISE_BLOCKER' | 'NEGOTIATE' | 'REJECT_TASK') => Promise<void>;
  onSetSubmissionData: React.Dispatch<React.SetStateAction<TaskSubmissionData>>;
  onSetBlockNegotiateData: React.Dispatch<React.SetStateAction<TaskBlockNegotiateData>>;
  
  // Helper functions
  getStatusIcon: (status: Task['status']) => React.ReactNode;
  getStatusColor: (status: Task['status']) => string;
  getStatusLabel: (status: Task['status']) => string;
  getPriorityColor: (priority: Task['priority']) => string;
  getTrendIcon: (trend: PerformanceMetric['trend']) => React.ReactNode;
  getAvailableActions: (status: Task['status']) => TaskAction[];
}

const DashboardTab: React.FC<DashboardTabProps> = ({
  tasks,
  teamMessages,
  unreadMessages,
  completedTasks,
  atRiskTasks,
  tasksCount,
  selectedTask,
  activeModal,
  onMarkAllAsRead,
  onOpenTaskDetailModal,
  getStatusIcon,
  getStatusLabel,
  getPriorityColor}) => {
  // ========== Metrics Calculations ==========
  const today = new Date().toISOString().split('T')[0];
  const todaysTasks = tasks.filter(task => task.deadline?.startsWith(today));
  
  const completionRate = tasksCount > 0 
    ? Math.round((completedTasks / tasksCount) * 100) 
    : 0;
  
  const onTimeDelivery = tasks.filter(task => 
    task.status === 'COMPLETED' && 
    task.deadline && 
    new Date(task.deadline) >= new Date(task.updatedAt || task.createdAt)
  ).length;
  
  const onTimeRate = completedTasks > 0 
    ? Math.round((onTimeDelivery / completedTasks) * 100) 
    : 0;
  
  const upcomingMilestones = tasks
    .filter(task => 
      task.level === 0 && 
      task.deadline && 
      new Date(task.deadline) > new Date()
    )
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
    .slice(0, 5);

  const inProgressTasks = tasks.filter(task => 
    task.status === 'IN_PROGRESS'
  ).length;

  const blockedTasks = tasks.filter(task => 
    task.status === 'BLOCKED'
  ).length;

  // ========== Today's Focus Component ==========
  const TodaysFocus = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl overflow-hidden"
      style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: colors.shadow
      }}
    >
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
            <Target size={16} color={colors.primary} />
          </div>
          <h3 className="font-medium" style={{ color: colors.textPrimary }}>Today's Focus</h3>
        </div>
        <span className="text-xs px-2 py-1 rounded-full" style={{ 
          backgroundColor: `${colors.primary}08`,
          color: colors.textSecondary 
        }}>
          {todaysTasks.length} tasks
        </span>
      </div>

      <div className="p-5">
        {todaysTasks.length > 0 ? (
          <div className="space-y-3">
            {todaysTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-lg cursor-pointer hover:shadow-sm transition-all"
                style={{ 
                  backgroundColor: colors.background,
                  border: `1px solid ${colors.border}`,
                  borderLeft: `3px solid ${
                    task.isAtRisk ? colors.danger :
                    task.priority === 'HIGH' ? colors.warning :
                    colors.primary
                  }`
                }}
                onClick={() => onOpenTaskDetailModal(task)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded" style={{ backgroundColor: `${colors.primary}10` }}>
                      {getStatusIcon(task.status)}
                    </div>
                    <h4 className="text-sm font-medium" style={{ color: colors.textPrimary }}>{task.title}</h4>
                  </div>
                  <span className="text-[10px] px-2 py-1 rounded-full" style={{ 
                    backgroundColor: getPriorityColor(task.priority).replace(')', ', 0.1)').replace('rgb', 'rgba'),
                    color: getPriorityColor(task.priority)
                  }}>
                    {task.priority}
                  </span>
                </div>

                {task.description && (
                  <p className="text-xs mb-3 line-clamp-2" style={{ color: colors.textTertiary }}>
                    {task.description}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Clock size={10} color={colors.textTertiary} />
                      <span className="text-[10px]" style={{ color: colors.textSecondary }}>
                        {getStatusLabel(task.status)}
                      </span>
                    </div>
                    {task.deadline && (
                      <div className="flex items-center gap-1">
                        <Calendar size={10} color={colors.textTertiary} />
                        <span className="text-[10px]" style={{ color: colors.textSecondary }}>
                          {new Date(task.deadline).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-16">
                      <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                        <div className="h-full rounded-full" style={{ 
                          width: `${task.progress || 0}%`,
                          background: `linear-gradient(90deg, ${colors.primary}, ${colors.primaryLight})`
                        }} />
                      </div>
                    </div>
                    <span className="text-[10px] font-medium" style={{ color: colors.textSecondary }}>
                      {task.progress || 0}%
                    </span>
                  </div>
                </div>

                {task.isAtRisk && (
                  <div className="mt-2 flex items-center gap-1">
                    <AlertTriangle size={10} color={colors.danger} />
                    <span className="text-[9px]" style={{ color: colors.danger }}>At risk - needs attention</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center" style={{ backgroundColor: `${colors.success}10` }}>
              <CheckCircle size={20} color={colors.success} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>All clear for today</p>
            <p className="text-xs" style={{ color: colors.textTertiary }}>No tasks due today. Great job!</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  // ========== Performance Analytics Component ==========
  const PerformanceAnalytics = () => {
    const metrics = [
      {
        label: 'Completion Rate',
        value: completionRate,
        target: 80,
        icon: PieChart,
        color: colors.primary,
        suffix: '%'
      },
      {
        label: 'On-Time Delivery',
        value: onTimeRate,
        target: 85,
        icon: Clock,
        color: colors.success,
        suffix: '%'
      },
      {
        label: 'Tasks In Progress',
        value: inProgressTasks,
        target: tasksCount,
        icon: Activity,
        color: colors.warning,
        suffix: ''
      },
      {
        label: 'Blocked Tasks',
        value: blockedTasks,
        target: 0,
        icon: Shield,
        color: colors.danger,
        suffix: '',
        isInverse: true
      }
    ];

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl overflow-hidden"
        style={{ 
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: colors.shadow
        }}
      >
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
              <BarChart3 size={16} color={colors.primary} />
            </div>
            <h3 className="font-medium" style={{ color: colors.textPrimary }}>Performance Analytics</h3>
          </div>
          <span className="text-xs" style={{ color: colors.textSecondary }}>Last 30 days</span>
        </div>

        <div className="p-5 space-y-4">
          {metrics.map((metric, idx) => {
            const percentage = metric.target > 0 
              ? Math.min(100, Math.round((metric.value / metric.target) * 100))
              : metric.value > 0 ? 100 : 0;
            
            const isGood = metric.isInverse 
              ? metric.value <= metric.target
              : metric.value >= metric.target;

            return (
              <div key={idx} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded" style={{ backgroundColor: `${metric.color}10` }}>
                      <metric.icon size={12} color={metric.color} />
                    </div>
                    <span className="text-xs" style={{ color: colors.textSecondary }}>{metric.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                      {metric.value}{metric.suffix}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ 
                      backgroundColor: isGood ? `${colors.success}10` : `${colors.danger}10`,
                      color: isGood ? colors.success : colors.danger
                    }}>
                      {isGood ? '✓ Good' : '⚠ Needs attention'}
                    </span>
                  </div>
                </div>
                
                <div className="relative">
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className="h-full rounded-full"
                      style={{ 
                        background: `linear-gradient(90deg, ${metric.color}, ${metric.color}dd)`,
                        opacity: isGood ? 1 : 0.7
                      }}
                    />
                  </div>
                  
                  {/* Target marker */}
                  <div 
                    className="absolute top-0 w-0.5 h-3 -mt-0.5 rounded-full"
                    style={{ 
                      left: `${Math.min(100, (metric.target / (metric.target || 1)) * 100)}%`,
                      backgroundColor: colors.textTertiary,
                      opacity: 0.5
                    }}
                  />
                </div>
                
                <div className="flex justify-between text-[9px]">
                  <span style={{ color: colors.textTertiary }}>Current: {metric.value}{metric.suffix}</span>
                  <span style={{ color: colors.textTertiary }}>Target: {metric.target}{metric.suffix}</span>
                </div>
              </div>
            );
          })}

          {/* Overall Rating Card */}
          <div className="mt-4 pt-4 border-t" style={{ borderColor: colors.divider }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.warning}10` }}>
                  <Award size={16} color={colors.warning} />
                </div>
                <div>
                  <p className="text-xs font-medium" style={{ color: colors.textSecondary }}>Overall Performance Rating</p>
                  <p className="text-[9px]" style={{ color: colors.textTertiary }}>Based on all metrics</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1">
                  <span className="text-2xl font-semibold" style={{ color: colors.textPrimary }}>
                    {Math.round((completionRate + onTimeRate + (100 - blockedTasks * 10)) / 3)}
                  </span>
                  <span className="text-xs" style={{ color: colors.textTertiary }}>/100</span>
                </div>
                <div className="flex items-center gap-0.5 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const rating = Math.round((completionRate + onTimeRate + (100 - blockedTasks * 10)) / 3) / 20;
                    return (
                      <Star 
                        key={star}
                        size={12}
                        style={{ 
                          color: star <= rating ? colors.warning : colors.divider,
                          fill: star <= rating ? colors.warning : 'none'
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  // ========== Upcoming Milestones Component ==========
  const UpcomingMilestones = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-xl overflow-hidden"
      style={{ 
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: colors.shadow
      }}
    >
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
            <Flag size={16} color={colors.primary} />
          </div>
          <h3 className="font-medium" style={{ color: colors.textPrimary }}>Upcoming Milestones</h3>
        </div>
        <span className="text-xs px-2 py-1 rounded-full" style={{ 
          backgroundColor: `${colors.primary}08`,
          color: colors.textSecondary 
        }}>
          Next 5
        </span>
      </div>

      <div className="p-5">
        {upcomingMilestones.length > 0 ? (
          <div className="space-y-3">
            {upcomingMilestones.map((milestone, idx) => {
              const daysUntil = Math.ceil(
                (new Date(milestone.deadline!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );
              
              return (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-4 rounded-lg cursor-pointer hover:shadow-sm transition-all"
                  style={{ 
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                  }}
                  onClick={() => onOpenTaskDetailModal(milestone)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="text-sm font-medium" style={{ color: colors.textPrimary }}>{milestone.title}</h4>
                    <span className="text-[10px] px-2 py-1 rounded-full" style={{ 
                      backgroundColor: daysUntil <= 2 ? `${colors.danger}10` : `${colors.success}10`,
                      color: daysUntil <= 2 ? colors.danger : colors.success
                    }}>
                      {daysUntil === 0 ? 'Today' :
                       daysUntil === 1 ? 'Tomorrow' :
                       `${daysUntil} days`}
                    </span>
                  </div>

                  {milestone.description && (
                    <p className="text-xs mb-3 line-clamp-1" style={{ color: colors.textTertiary }}>
                      {milestone.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Calendar size={10} color={colors.textTertiary} />
                        <span className="text-[10px]" style={{ color: colors.textSecondary }}>
                          {new Date(milestone.deadline!).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ 
                        backgroundColor: getPriorityColor(milestone.priority).replace(')', ', 0.1)').replace('rgb', 'rgba'),
                        color: getPriorityColor(milestone.priority)
                      }}>
                        {milestone.priority}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-16">
                        <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                          <div className="h-full rounded-full" style={{ 
                            width: `${milestone.progress || 0}%`,
                            background: `linear-gradient(90deg, ${colors.primary}, ${colors.primaryLight})`
                          }} />
                        </div>
                      </div>
                      <span className="text-[10px] font-medium" style={{ color: colors.textSecondary }}>
                        {milestone.progress || 0}%
                      </span>
                    </div>
                  </div>

                  {daysUntil <= 2 && (
                    <div className="mt-2 flex items-center gap-1">
                      <AlertCircle size={10} color={daysUntil === 0 ? colors.danger : colors.warning} />
                      <span className="text-[9px]" style={{ 
                        color: daysUntil === 0 ? colors.danger : colors.warning 
                      }}>
                        {daysUntil === 0 ? 'Due today' : 'Due soon - needs attention'}
                      </span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center" style={{ backgroundColor: `${colors.primary}10` }}>
              <Flag size={20} color={colors.primary} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>No upcoming milestones</p>
            <p className="text-xs" style={{ color: colors.textTertiary }}>Take a moment to plan your next goals</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  // ========== Main Dashboard Layout ==========
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
            Welcome back! Here's your overview for today
          </p>
        </div>
        
        {/* Quick Stats Badges */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg" style={{ backgroundColor: `${colors.success}10` }}>
            <CheckCircle size={14} color={colors.success} />
            <span className="text-xs" style={{ color: colors.success }}>{completedTasks} completed</span>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg" style={{ backgroundColor: `${colors.danger}10` }}>
            <AlertTriangle size={14} color={colors.danger} />
            <span className="text-xs" style={{ color: colors.danger }}>{atRiskTasks} at risk</span>
          </div>
          <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
            <Users size={14} color={colors.primary} />
            <span className="text-xs" style={{ color: colors.primary }}>{unreadMessages} unread</span>
          </div>
        </div>
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Column 1: Today's Focus */}
        <div className="lg:col-span-1">
          <TodaysFocus />
        </div>

        {/* Column 2: Performance Analytics */}
        <div className="lg:col-span-1">
          <PerformanceAnalytics />
        </div>

        {/* Column 3: Upcoming Milestones */}
        <div className="lg:col-span-1">
          <UpcomingMilestones />
        </div>
      </div>

      {/* Optional: Recent Team Activity (can be toggled) */}
      {teamMessages.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl overflow-hidden"
          style={{ 
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: colors.shadow
          }}
        >
          <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
                <Bell size={16} color={colors.primary} />
              </div>
              <h3 className="font-medium" style={{ color: colors.textPrimary }}>Recent Activity</h3>
            </div>
            <button
              onClick={onMarkAllAsRead}
              className="text-xs px-3 py-1.5 rounded-lg hover:bg-black/5 transition-colors"
              style={{ color: colors.primary }}
            >
              Mark all read
            </button>
          </div>

          <div className="p-5">
            <div className="space-y-3">
              {teamMessages.slice(0, 3).map((message) => (
                <div 
                  key={message.id}
                  className="flex items-start gap-3 p-3 rounded-lg"
                  style={{ 
                    backgroundColor: !message.read ? `${colors.primary}05` : 'transparent',
                  }}
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ 
                    backgroundColor: `${colors.primary}15`,
                    color: colors.primary
                  }}>
                    {message.sender.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>{message.sender}</span>
                      <span className="text-[9px]" style={{ color: colors.textTertiary }}>
                        {new Date(message.timestamp).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>{message.content}</p>
                    <span className="text-[8px] px-1.5 py-0.5 rounded-full" style={{ 
                      backgroundColor: `${colors.primary}10`,
                      color: colors.primary
                    }}>
                      {message.type}
                    </span>
                  </div>
                  {!message.read && (
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.primary }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Modals */}
      {selectedTask && activeModal === 'taskDetail' && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-[100]" style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
          {/* Modal content - can be moved to separate component */}
        </div>
      )}
    </div>
  );
};

export default DashboardTab;