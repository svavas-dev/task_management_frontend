import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckSquare,
  Search,
  X,
  FileText,
  AlertCircle,
  ArrowUpCircle,
  Loader2,
  Upload,
  XCircle,
  Paperclip,
  MessageSquareText,
  ChevronDown,
  ChevronRight,
  Check,
  Clock,
  ListTodo,
  Play,
  Trash2,
  PlusCircle,
  Flag,
  Filter,
  Calendar,
  GanttChartSquare,
  Shield,
  ShieldAlert,
  Handshake,
  Ban,
  UserCheck} from 'lucide-react';
import { Task, TaskAction, TaskSubmissionData, TaskBlockNegotiateData, ModalType, SubTask } from './types';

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
  
  submitted: "rgb(135, 157, 115)",
  review: "rgb(204, 160, 85)",
  blocked: "rgb(200, 130, 120)",
  progress: "rgb(139, 105, 73)",
  negotiation: "rgb(204, 160, 85)",
};

interface TimelineItem {
  id: string;
  title: string;
  startDate: Date;
  deadline: Date;
  progress: number;
  status: Task['status'];
  priority: Task['priority'];
  level: number;
}

interface TasksTabProps {
  tasks: Task[];
  completedTasks: number;
  pendingTasks: number;
  atRiskTasks: number;
  blockedTasks: number;
  currentTaskFilter: string;
  searchQuery: string;
  isLoading: boolean;
  selectedTask: Task | null;
  activeModal: ModalType;
  submissionData: TaskSubmissionData;
  blockNegotiateData: TaskBlockNegotiateData;
  isSubmitting: boolean;
  fileInputRef: React.RefObject<HTMLInputElement>;
  
  getAvailableActionsForTask?: (task: Task) => TaskAction[];
  getTaskStatus: (taskId: string) => Task['status'];
  
  expandedTasks: string[];
  expandedSubTasks: string[];
  onToggleTaskExpansion: (taskId: string) => void;
  onToggleSubTaskExpansion: (subTaskId: string) => void;
  onAddSubTask: (taskId: string, parentTaskId: string | null, title: string, description?: string) => Promise<void>;
  onUpdateSubTaskStatus: (taskId: string, subTaskId: string, status: SubTask['status']) => Promise<void>;
  onDeleteSubTask: (taskId: string, subTaskId: string) => Promise<void>;
  
  onSetCurrentTaskFilter: (filter: string) => void;
  onSetSearchQuery: (query: string) => void;
  onOpenTaskDetailModal: (task: Task) => void;
  onOpenSubmissionModal: (task: Task) => void;
  onOpenSubtaskSubmissionModal: (task: Task, subtask: SubTask) => void;
  onOpenBlockNegotiateModal: (task: Task, action: 'RAISE_BLOCKER' | 'NEGOTIATE' | 'REJECT_TASK') => void;
  onOpenBlockModal: (task: Task) => void;
  onTaskAction: (taskId: string, action: TaskAction, data?: Record<string, unknown>) => Promise<void>;
  onCloseModal: () => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>, isSubmission: boolean) => void;
  onRemoveAttachment: (index: number, isSubmission: boolean) => void;
  onSubmitWork: () => Promise<void>;
  onBlockNegotiateSubmit: (action: 'RAISE_BLOCKER' | 'NEGOTIATE' | 'REJECT_TASK') => Promise<void>;
  onSetSubmissionData: React.Dispatch<React.SetStateAction<TaskSubmissionData>>;
  onSetBlockNegotiateData: React.Dispatch<React.SetStateAction<TaskBlockNegotiateData>>;
  onMarkTaskAsDone: (taskId: string) => Promise<void>;
  onResolveBlock?: (taskId: string) => Promise<void>;
  onCancelNegotiation: (taskId: string) => Promise<void>;
  
  getStatusIcon: (status: Task['status']) => React.ReactNode;
  getStatusColor: (status: Task['status']) => string;
  getStatusLabel: (status: Task['status']) => string;
  getPriorityColor: (priority: Task['priority']) => string;
  getAvailableActions: (status: Task['status']) => TaskAction[];
  areAllSubtasksCompleted: (task: Task) => boolean;
  isTaskBlocked: (task: Task) => boolean;
  getBlockReason: (task: Task) => string | null;
  
  // ADD THIS LINE - the missing prop
  taskDropdownList: Array<{
    id: string;
    title: string;
    status: string;
    assigneeName?: string;
    progress?: number;
  }>;
}

const TasksTab: React.FC<TasksTabProps> = (props) => {
  const {
    tasks = [],
    completedTasks = 0,
    pendingTasks = 0,
    atRiskTasks = 0,
    blockedTasks = 0,
    currentTaskFilter = 'all',
    searchQuery = '',
    isLoading = false,
    activeModal = null,
    selectedTask,
    submissionData,
    blockNegotiateData,
    isSubmitting = false,
    fileInputRef,
    
    expandedTasks = [],
    expandedSubTasks = [],
    onToggleTaskExpansion,
    onToggleSubTaskExpansion,
    onAddSubTask,
    onUpdateSubTaskStatus,
    onDeleteSubTask,
    
    onSetCurrentTaskFilter,
    onSetSearchQuery,
    onOpenSubtaskSubmissionModal,
    onOpenBlockNegotiateModal,
    onOpenBlockModal,
    onTaskAction,
    onCloseModal,
    onFileUpload,
    onRemoveAttachment,
    onSubmitWork,
    onBlockNegotiateSubmit,
    onSetSubmissionData,
    onSetBlockNegotiateData,
    onMarkTaskAsDone,

    onCancelNegotiation,
    
    getStatusIcon,
    getStatusColor,
    getPriorityColor,
    areAllSubtasksCompleted,
    isTaskBlocked,
    getBlockReason,
      
    taskDropdownList = [],
  } = props;

  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'board' | 'gantt'>('list');
  const [ganttZoom, setGanttZoom] = useState<'week' | 'month' | 'quarter'>('week');
  
  const [newSubTaskInput, setNewSubTaskInput] = useState<Record<string, string>>({});
  const [addingSubTaskFor, setAddingSubTaskFor] = useState<string | null>(null);
  const [newSubTaskDescription, setNewSubTaskDescription] = useState<Record<string, string>>({});

  const filteredTasks = tasks.filter((task) => {
    if (currentTaskFilter !== 'all') {
      if (currentTaskFilter === 'blocked' && !isTaskBlocked(task)) return false;
      if (currentTaskFilter !== 'blocked' && task.status !== currentTaskFilter) return false;
    }
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !task.description?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const getSubtasks = React.useCallback((task: Task): SubTask[] => {
    if (!task) return [];
    const subtasks = (task as { subtasks?: SubTask[] }).subtasks || [];
    return Array.isArray(subtasks) ? subtasks : [];
  }, []);

  const handleAddSubTask = async (taskId: string, parentTaskId: string | null = null): Promise<void> => {
    const inputKey = `${taskId}-${parentTaskId || 'main'}`;
    const input = newSubTaskInput[inputKey]?.trim();
    const description = newSubTaskDescription[inputKey]?.trim();
    
    if (!input) return;
    
    await onAddSubTask(taskId, parentTaskId, input, description);
    setNewSubTaskInput(prev => ({ ...prev, [inputKey]: '' }));
    setNewSubTaskDescription(prev => ({ ...prev, [inputKey]: '' }));
    setAddingSubTaskFor(null);
  };

  const renderSubTaskAccordion = (task: Task, subtask: SubTask, depth: number = 0): React.ReactNode => {
    const allSubtasks = getSubtasks(task);
    const childSubtasks = allSubtasks.filter(st => st.parentTaskId === subtask.id);
    const isExpanded = expandedSubTasks.includes(subtask.id);
    const hasChildren = childSubtasks.length > 0;
    
    const parentTask = tasks.find(t => t.id === task.id);
    const parentTaskStatus = parentTask?.status || 'ASSIGNED';
    const isBlocked = isTaskBlocked(task);
    
    const isMainSubTask = depth === 0;
    const isSubSubTask = depth >= 1;
    
    const isSubmitted = subtask.status === 'SUBMITTED';
    const isCompleted = subtask.status === 'COMPLETED';
    
    const showSubmitButton = isMainSubTask && 
                           parentTaskStatus === 'IN_PROGRESS' && 
                           subtask.status === 'IN_PROGRESS' && 
                           !subtask.isExpectedOutcome &&
                           !isBlocked;
    
    const showMarkCompleteButton = isSubSubTask && 
                                 parentTaskStatus === 'IN_PROGRESS' && 
                                 subtask.status === 'IN_PROGRESS' &&
                                 !isBlocked;
    
    const canAddSubSubTasks = isMainSubTask && 
                            !subtask.isExpectedOutcome && 
                            parentTaskStatus === 'IN_PROGRESS' && 
                            subtask.status === 'IN_PROGRESS' &&
                            !isBlocked;
    
    const canDelete = isSubSubTask && !subtask.isExpectedOutcome && subtask.status === 'IN_PROGRESS' && !isBlocked;

    const getStatusStyle = () => {
      if (isSubmitted) return { bg: 'rgba(135, 157, 115, 0.08)', border: colors.submitted };
      if (isCompleted) return { bg: 'rgba(139, 105, 73, 0.08)', border: colors.primary };
      if (subtask.status === 'IN_PROGRESS') return { bg: 'rgba(139, 105, 73, 0.08)', border: colors.progress };
      return { bg: 'rgba(0, 0, 0, 0.02)', border: colors.border };
    };

    const style = getStatusStyle();

    return (
      <div className="mt-2" key={subtask.id}>
        <div 
          className="flex items-center gap-2 p-3 rounded-xl transition-all hover:shadow-sm"
          style={{ 
            backgroundColor: style.bg,
            borderLeft: `3px solid ${style.border}`,
          }}
        >
          {hasChildren && (
            <button
              onClick={() => onToggleSubTaskExpansion(subtask.id)}
              className="p-1 hover:bg-white/50 rounded transition-colors flex-shrink-0"
              type="button"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" style={{ color: colors.textSecondary }} />
              ) : (
                <ChevronRight className="w-4 h-4" style={{ color: colors.textSecondary }} />
              )}
            </button>
          )}
          
          <div 
            className="p-1.5 rounded-lg flex-shrink-0"
            style={{ backgroundColor: 'rgba(255,255,255,0.5)' }}
          >
            {isSubmitted && <ArrowUpCircle className="w-4 h-4" style={{ color: colors.submitted }} />}
            {isCompleted && <Check className="w-4 h-4" style={{ color: colors.primary }} />}
            {subtask.status === 'IN_PROGRESS' && <Loader2 className="w-4 h-4 animate-spin" style={{ color: colors.progress }} />}
          </div>
          
          <div 
            className="flex-1 min-w-0 cursor-pointer"
            onClick={() => hasChildren && onToggleSubTaskExpansion(subtask.id)}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                {subtask.title}
              </span>
              {subtask.isExpectedOutcome && (
                <span 
                  className="px-2 py-0.5 text-xs rounded-full"
                  style={{ 
                    backgroundColor: 'rgba(139, 105, 73, 0.1)',
                    color: colors.primary
                  }}
                >
                  Expected
                </span>
              )}
              
              {isSubmitted && (
                <span className="px-2 py-0.5 text-xs rounded-full" style={{ backgroundColor: 'rgba(135, 157, 115, 0.1)', color: colors.submitted }}>
                  Submitted
                </span>
              )}
              {isCompleted && (
                <span className="px-2 py-0.5 text-xs rounded-full" style={{ backgroundColor: 'rgba(139, 105, 73, 0.1)', color: colors.primary }}>
                  Completed
                </span>
              )}
            </div>
            {subtask.description && (
              <p className="text-xs mt-1 truncate" style={{ color: colors.textSecondary }}>{subtask.description}</p>
            )}
          </div>
          
          {parentTaskStatus === 'IN_PROGRESS' && !isBlocked && (
            <div className="flex items-center gap-1 flex-shrink-0">
              {showSubmitButton && (
                <button
                  onClick={() => onOpenSubtaskSubmissionModal(task, subtask)}
                  className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
                  style={{ 
                    backgroundColor: colors.submitted,
                    color: 'white'
                  }}
                  type="button"
                >
                  <ArrowUpCircle className="w-3 h-3" />
                  Submit
                </button>
              )}
              
              {showMarkCompleteButton && (
                <button
                  onClick={() => onUpdateSubTaskStatus(task.id, subtask.id, 'SUBMITTED')}
                  className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
                  style={{ 
                    backgroundColor: colors.primary,
                    color: 'white'
                  }}
                  type="button"
                >
                  <Check className="w-3 h-3" />
                  Complete
                </button>
              )}
              
              {canAddSubSubTasks && (
                <button
                  onClick={() => {
                    setAddingSubTaskFor(subtask.id);
                    setNewSubTaskInput(prev => ({ ...prev, [`${task.id}-${subtask.id}`]: '' }));
                  }}
                  className="p-1.5 rounded-lg transition-colors"
                  style={{ color: colors.primary }}
                  title="Add sub-task"
                  type="button"
                >
                  <PlusCircle className="w-4 h-4" />
                </button>
              )}
              
              {canDelete && (
                <button
                  onClick={() => onDeleteSubTask(task.id, subtask.id)}
                  className="p-1.5 rounded-lg transition-colors"
                  style={{ color: colors.danger }}
                  title="Delete"
                  type="button"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        <AnimatePresence>
          {addingSubTaskFor === subtask.id && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="ml-12 mt-2 overflow-hidden"
            >
              <div 
                className="p-4 rounded-xl space-y-3"
                style={{ 
                  backgroundColor: colors.background,
                  border: `1px solid ${colors.border}`
                }}
              >
                <input
                  type="text"
                  value={newSubTaskInput[`${task.id}-${subtask.id}`] || ''}
                  onChange={(e) => setNewSubTaskInput(prev => ({
                    ...prev,
                    [`${task.id}-${subtask.id}`]: e.target.value
                  }))}
                  placeholder="Enter sub-task title..."
                  className="w-full px-3 py-2 text-sm rounded-lg transition-all"
                  style={{ 
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary
                  }}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSubTask(task.id, subtask.id)}
                />
                <textarea
                  value={newSubTaskDescription[`${task.id}-${subtask.id}`] || ''}
                  onChange={(e) => setNewSubTaskDescription(prev => ({
                    ...prev,
                    [`${task.id}-${subtask.id}`]: e.target.value
                  }))}
                  placeholder="Description (optional)"
                  className="w-full px-3 py-2 text-sm rounded-lg resize-none h-20"
                  style={{ 
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary
                  }}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddSubTask(task.id, subtask.id)}
                    disabled={!newSubTaskInput[`${task.id}-${subtask.id}`]?.trim()}
                    className="flex-1 px-3 py-2 text-sm rounded-lg transition-all hover:shadow-sm disabled:opacity-50"
                    style={{ 
                      backgroundColor: colors.primary,
                      color: 'white'
                    }}
                    type="button"
                  >
                    Add Sub-task
                  </button>
                  <button
                    onClick={() => {
                      setAddingSubTaskFor(null);
                      setNewSubTaskInput(prev => ({ ...prev, [`${task.id}-${subtask.id}`]: '' }));
                    }}
                    className="flex-1 px-3 py-2 text-sm rounded-lg transition-colors"
                    style={{ 
                      backgroundColor: 'transparent',
                      border: `1px solid ${colors.border}`,
                      color: colors.textSecondary
                    }}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isExpanded && hasChildren && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="ml-8 mt-2 pl-4 border-l-2 overflow-hidden"
              style={{ borderColor: colors.divider }}
            >
              {childSubtasks.map(child => (
                <div key={child.id} className="mb-2">
                  {renderSubTaskAccordion(task, child, depth + 1)}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderTaskAccordion = (task: Task): React.ReactNode => {
    const isExpanded = expandedTasks.includes(task.id);
    const subtasks = getSubtasks(task);
    const rootSubtasks = subtasks.filter(st => !st.parentTaskId || st.parentTaskId === task.id);
    
    const allSubtasksSubmitted = areAllSubtasksCompleted(task);
    const totalSubtasks = subtasks.length;
    const progress = task.progress || 0;
    const isBlocked = isTaskBlocked(task);
    const blockReason = getBlockReason(task);
    
    const showMarkAsDoneButton = task.status === 'IN_PROGRESS' && 
                               task.level === 0 && 
                               allSubtasksSubmitted && 
                               totalSubtasks > 0 &&
                               !isBlocked;

  // Determine which buttons to show based on task status and block state
// In renderTaskButtons function - update the button logic
const renderTaskButtons = () => {
  // If task is pending approval - show waiting message, no buttons
  if (task.status === 'BLOCKER_PENDING_APPROVAL') {
    return (
      <div 
        className="px-3 py-1.5 text-xs rounded-lg flex items-center gap-2"
        style={{ 
          backgroundColor: `${colors.warning}20`,
          color: colors.warning
        }}
      >
        <Clock className="w-3 h-3 animate-pulse" />
        Waiting for Team Leader Approval
      </div>
    );
  }

  // If task is truly blocked - show block details, NO resolve button
  if (isBlocked && task.status === 'BLOCKED') {
    return (
      <button
        onClick={(e) => { e.stopPropagation(); onOpenBlockModal(task); }}
        className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
        style={{ 
          backgroundColor: colors.info,
          color: 'white'
        }}
        type="button"
      >
        <ShieldAlert className="w-3 h-3" />
        View Block Details
      </button>
    );
  }

  // If in negotiation state
  if (task.status === 'NEGOTIATION') {
    return (
      <>
        <button
          onClick={(e) => { e.stopPropagation(); onOpenBlockNegotiateModal(task, 'NEGOTIATE'); }}
          className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
          style={{ 
            backgroundColor: colors.warning,
            color: 'white'
          }}
          type="button"
        >
          <Handshake className="w-3 h-3" />
          Update Negotiation
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onCancelNegotiation(task.id); }}
          className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
          style={{ 
            backgroundColor: colors.danger,
            color: 'white'
          }}
          type="button"
        >
          <Ban className="w-3 h-3" />
          Cancel Negotiation
        </button>
      </>
    );
  }
  
  // Normal flow for Team Member - Raise Blocker now goes to BLOCKER_PENDING_APPROVAL
  switch(task.status) {
    case 'ASSIGNED':
      return (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); onTaskAction(task.id, 'ACCEPT_TASK'); }}
            className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
            style={{ backgroundColor: colors.success, color: 'white' }}
            type="button"
          >
            <Check className="w-3 h-3" />
            Accept
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onOpenBlockNegotiateModal(task, 'REJECT_TASK'); }}
            className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
            style={{ backgroundColor: colors.danger, color: 'white' }}
            type="button"
          >
            <X className="w-3 h-3" />
            Reject
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onOpenBlockNegotiateModal(task, 'NEGOTIATE'); }}
            className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
            style={{ backgroundColor: colors.warning, color: 'white' }}
            type="button"
          >
            <MessageSquareText className="w-3 h-3" />
            Negotiate
          </button>
        </>
      );
    
    case 'ACCEPTED':
      return (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); onTaskAction(task.id, 'START_WORK'); }}
            className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
            style={{ backgroundColor: colors.primary, color: 'white' }}
            type="button"
          >
            <Play className="w-3 h-3" />
            Start Task
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onOpenBlockNegotiateModal(task, 'NEGOTIATE'); }}
            className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
            style={{ backgroundColor: colors.warning, color: 'white' }}
            type="button"
          >
            <MessageSquareText className="w-3 h-3" />
            Negotiate
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onOpenBlockNegotiateModal(task, 'RAISE_BLOCKER'); }}
            className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
            style={{ backgroundColor: colors.danger, color: 'white' }}
            type="button"
          >
            <Shield className="w-3 h-3" />
            Raise Blocker
          </button>
        </>
      );
    
    case 'IN_PROGRESS':
      if (showMarkAsDoneButton) {
        return (
          <button
            onClick={(e) => { e.stopPropagation(); onMarkTaskAsDone(task.id); }}
            className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
            style={{ backgroundColor: colors.primary, color: 'white' }}
            type="button"
          >
            <Flag className="w-3 h-3" />
            Mark as Done
          </button>
        );
      }
      return (
        <button
          onClick={(e) => { e.stopPropagation(); onOpenBlockNegotiateModal(task, 'RAISE_BLOCKER'); }}
          className="px-3 py-1.5 text-xs rounded-lg transition-all hover:shadow-sm flex items-center gap-1"
          style={{ backgroundColor: colors.danger, color: 'white' }}
          type="button"
        >
          <Shield className="w-3 h-3" />
          Raise Blocker
        </button>
      );
    
    default:
      return null;
  }
};

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-xl overflow-hidden mb-4 shadow-sm hover:shadow-md transition-all cursor-pointer ${
          isBlocked ? 'ring-2 ring-offset-2' : ''
        }`}
        style={{ 
          backgroundColor: colors.surface,
          border: `1px solid ${isBlocked ? colors.danger : colors.border}`,
          boxShadow: isBlocked ? `0 0 0 1px ${colors.danger}20` : colors.shadow
        }}
        onClick={() => onToggleTaskExpansion(task.id)}
      >
        <div className="p-5">
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg transition-colors mt-1" style={{ backgroundColor: colors.divider }}>
              {isExpanded ? (
                <ChevronDown className="w-5 h-5" style={{ color: colors.primary }} />
              ) : (
                <ChevronRight className="w-5 h-5" style={{ color: colors.primary }} />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 rounded-lg" style={{ backgroundColor: colors.divider }}>
                  {getStatusIcon(task.status)}
                </div>
                <h3 className="font-semibold text-lg" style={{ color: colors.textPrimary }}>
                  {task.title}
                </h3>
                {task.level === 0 && (
                  <span 
                    className="px-2 py-0.5 text-xs rounded-full"
                    style={{ 
                      backgroundColor: 'rgba(139, 105, 73, 0.1)',
                      color: colors.primary
                    }}
                  >
                    Parent
                  </span>
                )}
                {isBlocked && (
                  <span 
                    className="px-2 py-0.5 text-xs rounded-full flex items-center gap-1"
                    style={{ 
                      backgroundColor: `${colors.danger}20`,
                      color: colors.danger
                    }}
                  >
                    <ShieldAlert className="w-3 h-3" />
                    Blocked
                  </span>
                )}
                {task.status === 'NEGOTIATION' && (
                  <span 
                    className="px-2 py-0.5 text-xs rounded-full flex items-center gap-1"
                    style={{ 
                      backgroundColor: `${colors.warning}20`,
                      color: colors.warning
                    }}
                  >
                    <Handshake className="w-3 h-3" />
                    Negotiation
                  </span>
                )}
              </div>
              
              {task.description && (
                <p className="text-sm mb-3 line-clamp-2" style={{ color: colors.textSecondary }}>
                  {task.description}
                </p>
              )}
              
           {isBlocked && blockReason && (
  <div 
    className="mb-3 p-2 rounded-lg flex items-start gap-2"
    style={{ 
      backgroundColor: `${colors.danger}10`,
      borderLeft: `3px solid ${colors.danger}`
    }}
  >
    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: colors.danger }} />
    <p className="text-xs" style={{ color: colors.textSecondary }}>
      <span className="font-medium" style={{ color: colors.danger }}>Blocked: </span>
      {blockReason}
    </p>
  </div>
)}

{/* ✅ STEP 6: Show block details for BLOCKED tasks - MOVED OUTSIDE */}
{isBlocked && task.status === 'BLOCKED' && (
  <div className="mt-2 mb-3 p-2 rounded-lg" style={{ backgroundColor: `${colors.danger}10` }}>
    {task.blockType === 'DEPENDENCY_TASK' && (
      <div className="flex items-center gap-2">
        <Shield className="w-3 h-3" style={{ color: colors.danger }} />
        <span className="text-xs">Blocked by: <span className="font-medium">{task.blockedByTaskTitle || 'Another Task'}</span></span>
      </div>
    )}
    {task.blockType === 'REQUIREMENTS_MISSING' && (
      <div className="flex items-start gap-2">
        <Shield className="w-3 h-3 mt-0.5" style={{ color: colors.danger }} />
        <div className="text-xs">
          <span className="font-medium">Missing Requirements:</span>
          <ul className="list-disc list-inside mt-1">
            {task.missingRequirementsList?.map((req: string, idx: number) => (
              <li key={idx}>{req}</li>
            ))}
          </ul>
        </div>
      </div>
    )}
    {task.blockType === 'EXTERNAL_DEPENDENCY' && (
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Shield className="w-3 h-3" style={{ color: colors.danger }} />
          <span className="text-xs">External: <span className="font-medium">{task.externalDependencyName}</span></span>
        </div>
        {task.externalDependencyEta && (
          <p className="text-xs ml-5" style={{ color: colors.textTertiary }}>
            Expected: {new Date(task.externalDependencyEta).toLocaleDateString()}
          </p>
        )}
      </div>
    )}
    {!task.blockType && (
      <div className="flex items-center gap-2">
        <Shield className="w-3 h-3" style={{ color: colors.danger }} />
        <span className="text-xs">Blocked: {task.blockReason || 'Task is blocked'}</span>
      </div>
    )}
  </div>
)}

{/* ✅ STEP 7: Show timeline message based on status - MOVED OUTSIDE */}
{task.status === 'BLOCKER_PENDING_APPROVAL' && (
  <div className="mt-2 mb-3 p-2 rounded-lg flex items-center gap-2" style={{ backgroundColor: `${colors.warning}10` }}>
    <Clock className="w-3 h-3 animate-pulse" style={{ color: colors.warning }} />
    <span className="text-xs" style={{ color: colors.warning }}>
      Blocker Raised • Waiting for Team Leader Approval
    </span>
  </div>
)}

{task.status === 'BLOCKED' && task.blockedAt && (
  <div className="mt-2 mb-3 p-2 rounded-lg flex items-center gap-2" style={{ backgroundColor: `${colors.danger}10` }}>
    <ShieldAlert className="w-3 h-3" style={{ color: colors.danger }} />
    <span className="text-xs" style={{ color: colors.danger }}>
      Blocker Approved • Task Paused
    </span>
  </div>
)}
              
              <div className="flex flex-wrap items-center gap-3">
                <span 
                  className="px-2 py-1 text-xs rounded-lg font-medium"
                  style={{ 
                    backgroundColor: getPriorityColor(task.priority).replace(')', ', 0.1)').replace('rgb', 'rgba'),
                    color: getPriorityColor(task.priority)
                  }}
                >
                  {task.priority}
                </span>
                <span 
                  className="px-2 py-1 text-xs rounded-lg font-medium"
                  style={{ 
                    backgroundColor: getStatusColor(task.status).replace(')', ', 0.1)').replace('rgb', 'rgba'),
                    color: getStatusColor(task.status)
                  }}
                >
                  {task.status.replace(/_/g, ' ')}
                </span>
                {task.isAtRisk && (
                  <span 
                    className="px-2 py-1 text-xs rounded-lg font-medium flex items-center gap-1"
                    style={{ 
                      backgroundColor: 'rgba(200, 130, 120, 0.1)',
                      color: colors.danger
                    }}
                  >
                    <AlertCircle className="w-3 h-3" />
                    At Risk
                  </span>
                )}
                <span className="text-xs flex items-center gap-1" style={{ color: colors.textTertiary }}>
                  <Calendar className="w-3 h-3" />
                  {task.deadline ? new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No deadline'}
                </span>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-3 flex-shrink-0 w-48" onClick={(e) => e.stopPropagation()}>
              <div className="w-full">
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: colors.textSecondary }}>Progress</span>
                  <span className="font-medium" style={{ color: colors.textPrimary }}>{progress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full rounded-full"
                    style={{ 
                      background: progress >= 80 ? `linear-gradient(90deg, ${colors.success}, ${colors.primary})` :
                                 progress >= 50 ? `linear-gradient(90deg, ${colors.warning}, ${colors.secondary})` :
                                 `linear-gradient(90deg, ${colors.danger}, ${colors.warning})`
                    }}
                  />
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 justify-end">
                {renderTaskButtons()}
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t"
              style={{ borderColor: colors.divider }}
            >
              <div className="p-5" style={{ backgroundColor: colors.background }}>
                <div className="flex items-center gap-2 mb-4">
                  <ListTodo className="w-4 h-4" style={{ color: colors.primary }} />
                  <h4 className="font-medium" style={{ color: colors.textPrimary }}>
                    Task Breakdown
                  </h4>
                  {isBlocked && (
                    <span 
                      className="px-2 py-0.5 text-xs rounded-full"
                      style={{ 
                        backgroundColor: `${colors.danger}20`,
                        color: colors.danger
                      }}
                    >
                      Actions Disabled - Task Blocked
                    </span>
                  )}
                </div>
                
                {rootSubtasks.length > 0 ? (
                  <div className="space-y-3">
                    {rootSubtasks.map(subtask => (
                      <div key={subtask.id}>
                        {renderSubTaskAccordion(task, subtask, 0)}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 rounded-xl border-2 border-dashed"
                    style={{ borderColor: colors.divider }}
                  >
                    <ListTodo className="w-12 h-12 mx-auto mb-3" style={{ color: colors.textTertiary }} />
                    <p style={{ color: colors.textSecondary }}>No subtasks yet</p>
                    <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
                      Subtasks will appear here once the task is accepted
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const renderBoardView = () => {
    const columns = [
      { id: 'assigned', label: 'Assigned', statuses: ['ASSIGNED'], color: colors.textTertiary },
      { id: 'accepted', label: 'Accepted', statuses: ['ACCEPTED'], color: colors.warning },
      { id: 'progress', label: 'In Progress', statuses: ['IN_PROGRESS'], color: colors.progress },
      { id: 'blocked', label: 'Blocked', statuses: ['BLOCKED'], color: colors.danger },
      { id: 'negotiation', label: 'Negotiation', statuses: ['NEGOTIATION'], color: colors.warning },
      { id: 'done', label: 'Done', statuses: ['COMPLETED', 'MARK_AS_DONE'], color: colors.success }
    ];

    return (
      <div className="grid grid-cols-6 gap-4 h-[calc(100vh-280px)]">
        {columns.map(column => {
          const columnTasks = filteredTasks.filter(t => column.statuses.includes(t.status));
          
          return (
            <div key={column.id} className="flex flex-col h-full">
              <div className="flex items-center justify-between mb-3 px-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: column.color }} />
                  <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>{column.label}</span>
                </div>
                <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: colors.divider, color: colors.textSecondary }}>
                  {columnTasks.length}
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                {columnTasks.map(task => (
                  <motion.div
                    key={task.id}
                    layout
                    className={`p-4 rounded-xl cursor-pointer transition-all hover:shadow-lg ${
                      isTaskBlocked(task) ? 'ring-1 ring-offset-1' : ''
                    }`}
                    style={{ 
                      backgroundColor: colors.surface,
                      border: `1px solid ${isTaskBlocked(task) ? colors.danger : colors.border}`,
                      boxShadow: colors.shadow
                    }}
                    onClick={() => onToggleTaskExpansion(task.id)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}08` }}>
                        {getStatusIcon(task.status)}
                      </div>
                      {isTaskBlocked(task) && (
                        <ShieldAlert className="w-4 h-4" style={{ color: colors.danger }} />
                      )}
                    </div>
                    
                    <h4 className="text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                      {task.title}
                    </h4>
                    
                    {task.description && (
                      <p className="text-xs mb-3 line-clamp-2" style={{ color: colors.textTertiary }}>
                        {task.description}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] px-2 py-1 rounded-full" style={{ 
                        backgroundColor: getPriorityColor(task.priority).replace(')', ', 0.1)').replace('rgb', 'rgba'),
                        color: getPriorityColor(task.priority)
                      }}>
                        {task.priority}
                      </span>
                      {task.deadline && (
                        <span className="text-[10px] flex items-center gap-1" style={{ color: colors.textTertiary }}>
                          <Calendar size={10} />
                          {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                    
                    <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                      <div className="h-full rounded-full" style={{ 
                        width: `${task.progress || 0}%`,
                        background: `linear-gradient(90deg, ${colors.primary}, ${colors.primaryLight})`
                      }} />
                    </div>
                    
                    {isTaskBlocked(task) && getBlockReason(task) && (
                      <p className="text-[10px] mt-2 truncate" style={{ color: colors.danger }}>
                        Blocked: {getBlockReason(task)}
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderGanttView = () => {
    const timelineData: TimelineItem[] = [];
    filteredTasks.forEach(task => {
      if (task.deadline) {
        const deadline = new Date(task.deadline);
        const startDate = task.startDate ? new Date(task.startDate) : new Date(deadline.getTime() - 7 * 24 * 60 * 60 * 1000);
        timelineData.push({ 
          id: task.id, 
          title: task.title, 
          startDate, 
          deadline, 
          progress: task.progress || 0, 
          status: task.status, 
          priority: task.priority, 
          level: task.level || 0 
        });
      }
    });
    timelineData.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    if (timelineData.length === 0) {
      return (
        <div className="py-16 text-center rounded-xl" style={{ backgroundColor: colors.surface }}>
          <GanttChartSquare size={32} className="mx-auto mb-3" color={colors.textTertiary} />
          <p className="text-sm" style={{ color: colors.textSecondary }}>No timeline data available</p>
        </div>
      );
    }

    const dateRange = { 
      start: timelineData[0].startDate, 
      end: timelineData[timelineData.length - 1].deadline 
    };
    const today = new Date();
    
    const days: Date[] = [];
    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    start.setDate(start.getDate() - 3);
    end.setDate(end.getDate() + 3);
    
    const current = new Date(start);
    while (current <= end) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    const dayWidth = ganttZoom === 'week' ? 28 : ganttZoom === 'month' ? 20 : 14;

    return (
      <div className="rounded-xl border overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="overflow-x-auto">
          <div style={{ minWidth: `${days.length * dayWidth + 240}px` }}>
            <div className="flex border-b" style={{ borderColor: colors.divider }}>
              <div className="w-[240px] flex-shrink-0 p-3 text-sm font-medium" style={{ color: colors.textSecondary }}>
                Tasks
              </div>
              <div className="flex">
                {days.map((day, i) => (
                  <div 
                    key={i}
                    className="flex-shrink-0 p-2 text-center border-l text-xs"
                    style={{ 
                      width: dayWidth,
                      borderColor: colors.divider,
                      backgroundColor: day.toDateString() === today.toDateString() ? `${colors.primary}08` : 'transparent',
                      color: day.toDateString() === today.toDateString() ? colors.primary : colors.textTertiary
                    }}
                  >
                    <div>{day.getDate()}</div>
                    <div className="text-[9px]">{day.toLocaleDateString('en-US', { month: 'short' })}</div>
                  </div>
                ))}
              </div>
            </div>

            {timelineData.map((item) => {
              const startX = days.findIndex(d => d.toDateString() === item.startDate.toDateString());
              const endX = days.findIndex(d => d.toDateString() === item.deadline.toDateString());
              if (startX === -1 || endX === -1) return null;
              
              const task = tasks.find(t => t.id === item.id);
              const isBlocked = task ? isTaskBlocked(task) : false;
              
              return (
                <div key={item.id} className="flex border-b" style={{ borderColor: colors.divider }}>
                  <div className="w-[240px] flex-shrink-0 p-3 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ 
                      backgroundColor: 
                        item.status === 'COMPLETED' ? colors.success :
                        item.status === 'IN_PROGRESS' ? colors.primary :
                        item.status === 'BLOCKED' ? colors.danger :
                        colors.warning
                    }} />
                    <span className="text-sm truncate" style={{ 
                      color: colors.textPrimary,
                      marginLeft: item.level * 16
                    }}>
                      {item.title}
                    </span>
                    {isBlocked && (
                      <ShieldAlert className="w-3 h-3 flex-shrink-0" style={{ color: colors.danger }} />
                    )}
                  </div>
                  
                  <div className="flex relative">
                    <div style={{ width: startX * dayWidth }} />
                    
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: (endX - startX) * dayWidth }}
                      className={`relative h-8 rounded cursor-pointer group ${
                        isBlocked ? 'opacity-60' : ''
                      }`}
                      style={{ 
                        backgroundColor: `${isBlocked ? colors.danger : colors.primary}08`,
                        border: `1px solid ${isBlocked ? colors.danger : colors.primary}20`,
                        marginTop: 4
                      }}
                      onClick={() => onToggleTaskExpansion(item.id)}
                    >
                      <div 
                        className="absolute inset-y-0 left-0 rounded-l"
                        style={{ 
                          width: `${item.progress}%`,
                          background: `linear-gradient(90deg, ${isBlocked ? colors.danger : colors.primary}, ${isBlocked ? colors.danger : colors.primaryLight})`,
                          opacity: 0.8
                        }} 
                      />
                      
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                        <div className="px-2 py-1 rounded text-xs whitespace-nowrap" style={{ 
                          backgroundColor: colors.primaryDark,
                          color: 'white'
                        }}>
                          {item.progress}% complete {isBlocked ? '(Blocked)' : ''}
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      <div className="border-b" style={{ borderColor: colors.divider, backgroundColor: colors.surface }}>
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Tasks</h1>
              <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Manage and track your work
              </p>
            </div>
            
            <div className="flex items-center gap-2 p-1 rounded-lg" style={{ backgroundColor: colors.background }}>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                  viewMode === 'list' ? 'bg-white shadow-sm' : ''
                }`}
                style={{ color: viewMode === 'list' ? colors.primary : colors.textSecondary }}
              >
                List
              </button>
              <button
                onClick={() => setViewMode('board')}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                  viewMode === 'board' ? 'bg-white shadow-sm' : ''
                }`}
                style={{ color: viewMode === 'board' ? colors.primary : colors.textSecondary }}
              >
                Board
              </button>
              <button
                onClick={() => setViewMode('gantt')}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                  viewMode === 'gantt' ? 'bg-white shadow-sm' : ''
                }`}
                style={{ color: viewMode === 'gantt' ? colors.primary : colors.textSecondary }}
              >
                Timeline
              </button>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-4">
            <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
                  <ListTodo size={18} color={colors.primary} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>Total Tasks</p>
                  <p className="text-xl font-semibold" style={{ color: colors.textPrimary }}>{tasks.length}</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.warning}10` }}>
                  <Clock size={18} color={colors.warning} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>In Progress</p>
                  <p className="text-xl font-semibold" style={{ color: colors.textPrimary }}>{pendingTasks}</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.success}10` }}>
                  <Check size={18} color={colors.success} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>Completed</p>
                  <p className="text-xl font-semibold" style={{ color: colors.textPrimary }}>{completedTasks}</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.danger}10` }}>
                  <ShieldAlert size={18} color={colors.danger} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>Blocked</p>
                  <p className="text-xl font-semibold" style={{ color: colors.textPrimary }}>{blockedTasks}</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.danger}10` }}>
                  <AlertCircle size={18} color={colors.danger} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>At Risk</p>
                  <p className="text-xl font-semibold" style={{ color: colors.textPrimary }}>{atRiskTasks}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-4">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2" color={colors.textTertiary} />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => onSetSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg"
                style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}
              />
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 text-sm rounded-lg flex items-center gap-2"
              style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}
            >
              <Filter size={16} color={colors.textSecondary} />
              Filters
              {currentTaskFilter !== 'all' && (
                <span className="w-5 h-5 rounded-full text-xs flex items-center justify-center" style={{ 
                  backgroundColor: colors.primary,
                  color: 'white'
                }}>
                  1
                </span>
              )}
            </button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 pt-4">
                  {['all', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'BLOCKED', 'NEGOTIATION', 'COMPLETED'].map(filter => (
                    <button
                      key={filter}
                      onClick={() => onSetCurrentTaskFilter(filter)}
                      className={`px-3 py-1.5 text-xs rounded-lg transition-all ${
                        currentTaskFilter === filter ? 'bg-white shadow-sm' : ''
                      }`}
                      style={{ 
                        backgroundColor: currentTaskFilter === filter ? 'white' : colors.background,
                        color: currentTaskFilter === filter ? colors.primary : colors.textSecondary,
                        border: `1px solid ${colors.border}`
                      }}
                    >
                      {filter === 'all' ? 'All Tasks' : filter.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="p-6">
        {viewMode === 'gantt' && (
          <div className="flex justify-end mb-4">
            <div className="flex gap-1 p-1 rounded-lg" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
              {(['week', 'month', 'quarter'] as const).map(zoom => (
                <button
                  key={zoom}
                  onClick={() => setGanttZoom(zoom)}
                  className={`px-3 py-1 text-xs rounded-md transition-all ${
                    ganttZoom === zoom ? 'bg-white shadow-sm' : ''
                  }`}
                  style={{ color: ganttZoom === zoom ? colors.primary : colors.textSecondary }}
                >
                  {zoom}
                </button>
              ))}
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={24} className="animate-spin" color={colors.primary} />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="py-16 text-center rounded-xl" style={{ backgroundColor: colors.surface }}>
            <CheckSquare size={40} className="mx-auto mb-4" color={colors.textTertiary} />
            <h3 className="text-lg font-medium mb-2" style={{ color: colors.textPrimary }}>No tasks found</h3>
            <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>Try adjusting your filters</p>
            <button
              onClick={() => {
                onSetCurrentTaskFilter('all');
                onSetSearchQuery('');
              }}
              className="px-4 py-2 text-sm rounded-lg"
              style={{ backgroundColor: colors.primary, color: 'white' }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {viewMode === 'list' && (
              <div className="space-y-4">
                {filteredTasks.map(task => renderTaskAccordion(task))}
              </div>
            )}
            {viewMode === 'board' && renderBoardView()}
            {viewMode === 'gantt' && renderGanttView()}
          </>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {activeModal === 'subtaskSubmission' && (
          <div 
            className="fixed inset-0 flex items-center justify-center p-4 z-[100]"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
            onClick={onCloseModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-lg shadow-xl w-full max-w-md overflow-hidden"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
                <h3 className="text-sm font-medium" style={{ color: colors.textPrimary }}>Submit Work</h3>
                <button onClick={onCloseModal} className="p-1 rounded hover:bg-black/5">
                  <X size={14} color={colors.textTertiary} />
                </button>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <label className="block text-[10px] font-medium mb-1" style={{ color: colors.textSecondary }}>
                    Description <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <textarea
                    value={submissionData?.workDescription || ''}
                    onChange={(e) => onSetSubmissionData(prev => ({ ...prev, workDescription: e.target.value }))}
                    placeholder="What did you complete?"
                    rows={3}
                    className="w-full px-2 py-1.5 text-xs rounded"
                    style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-medium mb-1" style={{ color: colors.textSecondary }}>Notes</label>
                  <textarea
                    value={submissionData?.notes || ''}
                    onChange={(e) => onSetSubmissionData(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Additional notes..."
                    rows={2}
                    className="w-full px-2 py-1.5 text-xs rounded"
                    style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium" style={{ color: colors.textSecondary }}>Attachments</span>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[10px] flex items-center gap-1"
                      style={{ color: colors.primary }}
                    >
                      <Upload size={10} />
                      Add
                    </button>
                  </div>
                  <input type="file" ref={fileInputRef} multiple onChange={(e) => onFileUpload(e, true)} className="hidden" />
                  
                  {submissionData?.attachments?.length > 0 ? (
                    <div className="space-y-1">
                      {submissionData.attachments.map((file, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: colors.background }}>
                          <div className="flex items-center gap-2">
                            <FileText size={10} color={colors.primary} />
                            <span className="text-[10px]" style={{ color: colors.textPrimary }}>{file.name}</span>
                          </div>
                          <button onClick={() => onRemoveAttachment(i, true)} className="p-0.5">
                            <XCircle size={10} color={colors.danger} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-3 rounded" style={{ backgroundColor: colors.background }}>
                      <Paperclip size={14} className="mx-auto mb-1" color={colors.textTertiary} />
                      <p className="text-[10px]" style={{ color: colors.textTertiary }}>No files</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t flex justify-end gap-1" style={{ borderColor: colors.divider }}>
                <button onClick={onCloseModal} className="px-3 py-1.5 text-xs rounded" style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}>
                  Cancel
                </button>
                <button
                  onClick={onSubmitWork}
                  disabled={isSubmitting || !submissionData?.workDescription?.trim()}
                  className="px-3 py-1.5 text-xs rounded disabled:opacity-50"
                  style={{ backgroundColor: colors.success, color: 'white' }}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

{activeModal === 'blockNegotiate' && blockNegotiateData && (
  <div 
    className="fixed inset-0 flex items-center justify-center p-4 z-[100]"
    style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
    onClick={onCloseModal}
  >
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-lg shadow-xl w-full max-w-md overflow-hidden"
      style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
        <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textPrimary }}>
          {blockNegotiateData.action === 'REJECT_TASK' ? (
            <>
              <X size={16} style={{ color: colors.danger }} />
              Reject Task
            </>
          ) : blockNegotiateData.action === 'NEGOTIATE' ? (
            <>
              <Handshake size={16} style={{ color: colors.warning }} />
              Negotiate Task
            </>
          ) : (
            <>
              <Shield size={16} style={{ color: colors.danger }} />
              Raise Blocker
            </>
          )}
        </h3>
        <button onClick={onCloseModal} className="p-1 rounded hover:bg-black/5 transition-colors">
          <X size={14} color={colors.textTertiary} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* NEGOTIATE or REJECT_TASK flow - simple reason/details */}
        {(blockNegotiateData.action === 'NEGOTIATE' || blockNegotiateData.action === 'REJECT_TASK') && (
          <>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                {blockNegotiateData.action === 'NEGOTIATE' ? 'Negotiation Summary' : 'Rejection Reason'} <span style={{ color: colors.danger }}>*</span>
              </label>
              <input
                type="text"
                value={blockNegotiateData.reason || ''}
                onChange={(e) => onSetBlockNegotiateData(prev => ({ ...prev, reason: e.target.value }))}
                placeholder={blockNegotiateData.action === 'NEGOTIATE' ? 
                  "What would you like to negotiate?" : 
                  "Why are you rejecting this task?"}
                className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1"
                style={{ 
                  backgroundColor: colors.background, 
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary
                }}
              />
              {blockNegotiateData.reason && blockNegotiateData.reason.length < 5 && (
                <p className="text-[10px] mt-1" style={{ color: colors.danger }}>
                  Please provide at least 5 characters
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                Detailed Explanation <span style={{ color: colors.danger }}>*</span>
              </label>
              <textarea
                value={blockNegotiateData.details || ''}
                onChange={(e) => onSetBlockNegotiateData(prev => ({ ...prev, details: e.target.value }))}
                placeholder="Provide detailed explanation..."
                rows={4}
                className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1 resize-none"
                style={{ 
                  backgroundColor: colors.background, 
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary
                }}
              />
              {blockNegotiateData.details && blockNegotiateData.details.length < 10 && (
                <p className="text-[10px] mt-1" style={{ color: colors.danger }}>
                  Please provide at least 10 characters
                </p>
              )}
            </div>

            {blockNegotiateData.action === 'NEGOTIATE' && (
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                  Suggested Deadline <span style={{ color: colors.textTertiary }}>(Optional)</span>
                </label>
                <input
                  type="date"
                  value={blockNegotiateData.suggestedDeadline?.split('T')[0] || ''}
                  onChange={(e) => onSetBlockNegotiateData(prev => ({ 
                    ...prev, 
                    suggestedDeadline: e.target.value ? new Date(e.target.value).toISOString() : ''
                  }))}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1"
                  style={{ 
                    backgroundColor: colors.background, 
                    border: `1px solid ${colors.border}`,
                    color: colors.textPrimary
                  }}
                />
              </div>
            )}
          </>
        )}

        {/* RAISE_BLOCKER flow - dynamic fields based on blockerType */}
        {blockNegotiateData.action === 'RAISE_BLOCKER' && (
          <>
            {/* Blocker Type Dropdown */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                What is blocking this task? <span style={{ color: colors.danger }}>*</span>
              </label>
              <select
                value={blockNegotiateData.blockerType || ''}
                onChange={(e) => {
                  const newType = e.target.value;
                  onSetBlockNegotiateData(prev => ({ 
                    ...prev, 
                    blockerType: newType,
                    blockedByTaskId: undefined,
                    missingRequirements: undefined,
                    externalDependencyName: undefined,
                    externalDependencyEta: undefined,
                    reason: undefined,
                    details: undefined,
                  }));
                }}
                className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1"
                style={{ 
                  backgroundColor: colors.background, 
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary
                }}
              >
                <option value="">Select blocker type...</option>
                <option value="DEPENDENCY_TASK">Blocked by Another Task</option>
                <option value="REQUIREMENTS_MISSING">Requirements Missing</option>
                <option value="EXTERNAL_DEPENDENCY">External Dependency</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* DEPENDENCY_TASK Fields */}
            {blockNegotiateData.blockerType === 'DEPENDENCY_TASK' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                    Select blocking task <span style={{ color: colors.danger }}>*</span>
                  </label>
              <select
  value={blockNegotiateData.blockedByTaskId || ''}
  onChange={(e) => {
    console.log("Selected blocking task:", e.target.value);

    onSetBlockNegotiateData(prev => ({
      ...prev,
      blockedByTaskId: e.target.value
    }));
  }}

                    className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1"
                    style={{ 
                      backgroundColor: colors.background, 
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  >
                    <option value="">Select a task...</option>
                    {taskDropdownList.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.title} ({task.status})
                      </option>
                    ))}
                  </select>
                  
                  {/* Show selected task details */}
                  {blockNegotiateData.blockedByTaskId && (
                    <div 
                      className="mt-2 p-3 rounded-lg"
                      style={{ 
                        backgroundColor: `${colors.info}10`,
                        border: `1px solid ${colors.info}20`
                      }}
                    >
                      {(() => {
                        const selectedTask = taskDropdownList.find(t => t.id === blockNegotiateData.blockedByTaskId);
                        return selectedTask ? (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                                Task #{selectedTask.id.slice(0, 8)}
                              </span>
                              <span 
                                className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                                style={{ 
                                  backgroundColor: selectedTask.status === 'IN_PROGRESS' ? `${colors.warning}20` : 
                                                 selectedTask.status === 'COMPLETED' ? `${colors.success}20` : 
                                                 `${colors.danger}20`,
                                  color: selectedTask.status === 'IN_PROGRESS' ? colors.warning : 
                                         selectedTask.status === 'COMPLETED' ? colors.success : 
                                         colors.danger
                                }}
                              >
                                {selectedTask.status}
                              </span>
                            </div>
                            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                              {selectedTask.title}
                            </p>
                            {selectedTask.assigneeName && (
                              <p className="text-xs flex items-center gap-1" style={{ color: colors.textSecondary }}>
                                <UserCheck size={12} />
                                Owner: {selectedTask.assigneeName}
                              </p>
                            )}
                            {selectedTask.progress !== undefined && (
                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px]">
                                  <span style={{ color: colors.textSecondary }}>Progress</span>
                                  <span style={{ color: colors.textPrimary }}>{selectedTask.progress}%</span>
                                </div>
                                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.divider }}>
                                  <div 
                                    className="h-full rounded-full transition-all" 
                                    style={{ 
                                      width: `${selectedTask.progress}%`,
                                      backgroundColor: colors.success
                                    }} 
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        ) : null;
                      })()}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                    Why does this task block you? <span style={{ color: colors.textTertiary }}>(Optional)</span>
                  </label>
                  <textarea
                    value={blockNegotiateData.details || ''}
                    onChange={(e) => onSetBlockNegotiateData(prev => ({ ...prev, details: e.target.value }))}
                    placeholder="Explain how this task is blocking your progress..."
                    rows={3}
                    className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1 resize-none"
                    style={{ 
                      backgroundColor: colors.background, 
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  />
                </div>
              </div>
            )}

            {/* REQUIREMENTS_MISSING Fields */}
            {blockNegotiateData.blockerType === 'REQUIREMENTS_MISSING' && (
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                  Missing Requirements <span style={{ color: colors.danger }}>*</span>
                </label>
                <div className="space-y-2">
                  {(blockNegotiateData.missingRequirements?.length ? blockNegotiateData.missingRequirements : ['']).map((req, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={req || ''}
                        onChange={(e) => {
                          const newReqs = [...(blockNegotiateData.missingRequirements || [''])];
                          newReqs[index] = e.target.value;
                          onSetBlockNegotiateData(prev => ({ ...prev, missingRequirements: newReqs }));
                        }}
                        placeholder="e.g., Laptop access, API credentials, Staging URL"
                        className="flex-1 px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1"
                        style={{ 
                          backgroundColor: colors.background, 
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                      />
                      {index > 0 && (
                        <button
                          onClick={() => {
                            const newReqs = (blockNegotiateData.missingRequirements || []).filter((_, i) => i !== index);
                            onSetBlockNegotiateData(prev => ({ ...prev, missingRequirements: newReqs }));
                          }}
                          className="p-2 rounded-lg hover:bg-black/5 transition-colors"
                          type="button"
                        >
                          <X size={16} style={{ color: colors.danger }} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      const newReqs = [...(blockNegotiateData.missingRequirements || []), ''];
                      onSetBlockNegotiateData(prev => ({ ...prev, missingRequirements: newReqs }));
                    }}
                    className="text-xs flex items-center gap-1 mt-2 transition-colors hover:opacity-70"
                    style={{ color: colors.primary }}
                    type="button"
                  >
                    <PlusCircle size={12} />
                    Add Requirement
                  </button>
                </div>
                
                <div className="mt-3">
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                    Additional Notes <span style={{ color: colors.textTertiary }}>(Optional)</span>
                  </label>
                  <textarea
                    value={blockNegotiateData.details || ''}
                    onChange={(e) => onSetBlockNegotiateData(prev => ({ ...prev, details: e.target.value }))}
                    placeholder="Any additional context..."
                    rows={2}
                    className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1 resize-none"
                    style={{ 
                      backgroundColor: colors.background, 
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  />
                </div>
              </div>
            )}

            {/* EXTERNAL_DEPENDENCY Fields */}
            {blockNegotiateData.blockerType === 'EXTERNAL_DEPENDENCY' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                    Dependency Name <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={blockNegotiateData.externalDependencyName || ''}
                    onChange={(e) => onSetBlockNegotiateData(prev => ({ ...prev, externalDependencyName: e.target.value }))}
                    placeholder="e.g., Client Approval, Vendor Response, Legal Review"
                    className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1"
                    style={{ 
                      backgroundColor: colors.background, 
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                    Expected Resolution Date <span style={{ color: colors.textTertiary }}>(Optional)</span>
                  </label>
                  <input
                    type="date"
                    value={blockNegotiateData.externalDependencyEta?.split('T')[0] || ''}
                    onChange={(e) => onSetBlockNegotiateData(prev => ({ 
                      ...prev, 
                      externalDependencyEta: e.target.value ? new Date(e.target.value).toISOString() : ''
                    }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1"
                    style={{ 
                      backgroundColor: colors.background, 
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                    Details <span style={{ color: colors.textTertiary }}>(Optional)</span>
                  </label>
                  <textarea
                    value={blockNegotiateData.details || ''}
                    onChange={(e) => onSetBlockNegotiateData(prev => ({ ...prev, details: e.target.value }))}
                    placeholder="Additional details about this external dependency..."
                    rows={3}
                    className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1 resize-none"
                    style={{ 
                      backgroundColor: colors.background, 
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  />
                </div>
              </div>
            )}

            {/* OTHER Fields */}
            {blockNegotiateData.blockerType === 'OTHER' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                    Reason <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={blockNegotiateData.reason || ''}
                    onChange={(e) => onSetBlockNegotiateData(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="What's blocking your progress?"
                    className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1"
                    style={{ 
                      backgroundColor: colors.background, 
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  />
                  {blockNegotiateData.reason && blockNegotiateData.reason.length < 5 && (
                    <p className="text-[10px] mt-1" style={{ color: colors.danger }}>
                      Please provide at least 5 characters
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
                    Detailed Explanation <span style={{ color: colors.danger }}>*</span>
                  </label>
                  <textarea
                    value={blockNegotiateData.details || ''}
                    onChange={(e) => onSetBlockNegotiateData(prev => ({ ...prev, details: e.target.value }))}
                    placeholder="Provide detailed explanation..."
                    rows={4}
                    className="w-full px-3 py-2 text-sm rounded-lg transition-all focus:outline-none focus:ring-1 resize-none"
                    style={{ 
                      backgroundColor: colors.background, 
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                  />
                  {blockNegotiateData.details && blockNegotiateData.details.length < 10 && (
                    <p className="text-[10px] mt-1" style={{ color: colors.danger }}>
                      Please provide at least 10 characters
                    </p>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Attachments (Always available) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium" style={{ color: colors.textSecondary }}>
              Attachments <span className="text-[10px]" style={{ color: colors.textTertiary }}>(Optional)</span>
            </label>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs flex items-center gap-1 transition-colors hover:opacity-70"
              style={{ color: colors.primary }}
              type="button"
            >
              <Upload size={12} />
              Add files
            </button>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            multiple 
            onChange={(e) => onFileUpload(e, false)} 
            className="hidden" 
          />
          
          {blockNegotiateData.attachments && blockNegotiateData.attachments.length > 0 ? (
            <div className="space-y-1.5 mt-2">
              {blockNegotiateData.attachments.map((file, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between p-2 rounded-lg transition-all"
                  style={{ backgroundColor: colors.background }}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Paperclip size={12} style={{ color: colors.primary }} className="flex-shrink-0" />
                    <span className="text-xs truncate" style={{ color: colors.textPrimary }}>{file.name}</span>
                    <span className="text-[10px] flex-shrink-0" style={{ color: colors.textTertiary }}>
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button 
                    onClick={() => onRemoveAttachment(i, false)} 
                    className="p-1 rounded hover:bg-black/5 transition-colors flex-shrink-0 ml-2"
                  >
                    <X size={12} style={{ color: colors.danger }} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div 
              className="text-center py-4 rounded-lg border border-dashed transition-all cursor-pointer hover:opacity-70"
              style={{ 
                backgroundColor: colors.background, 
                borderColor: colors.border 
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip size={16} className="mx-auto mb-1" style={{ color: colors.textTertiary }} />
              <p className="text-[10px]" style={{ color: colors.textTertiary }}>
                Click to add attachments
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-3 border-t flex justify-end gap-2" style={{ borderColor: colors.divider }}>
        <button 
          onClick={onCloseModal} 
          className="px-4 py-1.5 text-sm rounded-lg transition-all hover:opacity-70"
          style={{ 
            backgroundColor: 'transparent', 
            border: `1px solid ${colors.border}`,
            color: colors.textSecondary 
          }}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          onClick={() => onBlockNegotiateSubmit(blockNegotiateData.action)}
          disabled={(() => {
            if (isSubmitting) return true;
            if (blockNegotiateData.action === 'RAISE_BLOCKER') {
              if (!blockNegotiateData.blockerType) return true;
              switch (blockNegotiateData.blockerType) {
                case 'DEPENDENCY_TASK':
                  return !blockNegotiateData.blockedByTaskId;
                case 'REQUIREMENTS_MISSING':
                  return !blockNegotiateData.missingRequirements?.length || 
                         blockNegotiateData.missingRequirements.every(r => !r?.trim());
                case 'EXTERNAL_DEPENDENCY':
                  return !blockNegotiateData.externalDependencyName?.trim();
                case 'OTHER':
                  return !blockNegotiateData.reason?.trim() || blockNegotiateData.reason.length < 5 ||
                         !blockNegotiateData.details?.trim() || blockNegotiateData.details.length < 10;
                default:
                  return true;
              }
            } else if (blockNegotiateData.action === 'NEGOTIATE' || blockNegotiateData.action === 'REJECT_TASK') {
              return !blockNegotiateData.reason?.trim() || blockNegotiateData.reason.length < 5 ||
                     !blockNegotiateData.details?.trim() || blockNegotiateData.details.length < 10;
            }
            return false;
          })()}
          className="px-4 py-1.5 text-sm rounded-lg transition-all hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ 
            backgroundColor: blockNegotiateData.action === 'REJECT_TASK' ? colors.danger : 
                           blockNegotiateData.action === 'NEGOTIATE' ? colors.warning : colors.danger,
            color: 'white'
          }}
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" />
              <span>
                {blockNegotiateData.action === 'REJECT_TASK' ? 'Rejecting...' : 
                 blockNegotiateData.action === 'NEGOTIATE' ? 'Submitting...' : 
                 blockNegotiateData.blockerType === 'DEPENDENCY_TASK' ? 'Blocking on Task...' :
                 blockNegotiateData.blockerType === 'REQUIREMENTS_MISSING' ? 'Requesting Requirements...' :
                 blockNegotiateData.blockerType === 'EXTERNAL_DEPENDENCY' ? 'Raising External Blocker...' :
                 'Raising Blocker...'}
              </span>
            </div>
          ) : (
            <span>
              {blockNegotiateData.action === 'REJECT_TASK' ? 'Reject Task' : 
               blockNegotiateData.action === 'NEGOTIATE' ? 'Submit Negotiation' :
               blockNegotiateData.blockerType === 'DEPENDENCY_TASK' ? 'Block on Task' :
               blockNegotiateData.blockerType === 'REQUIREMENTS_MISSING' ? 'Request Requirements' :
               blockNegotiateData.blockerType === 'EXTERNAL_DEPENDENCY' ? 'Raise External Blocker' :
               'Raise Blocker'}
            </span>
          )}
        </button>
      </div>
    </motion.div>
  </div>
)}

        {activeModal === 'viewBlock' && selectedTask && (
          <div 
            className="fixed inset-0 flex items-center justify-center p-4 z-[100]"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
            onClick={onCloseModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-lg shadow-xl w-full max-w-md overflow-hidden"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: colors.divider }}>
                <h3 className="text-sm font-medium flex items-center gap-2" style={{ color: colors.textPrimary }}>
                  <ShieldAlert size={16} style={{ color: colors.danger }} />
                  Task Blocked
                </h3>
                <button onClick={onCloseModal} className="p-1 rounded hover:bg-black/5 transition-colors">
                  <X size={14} color={colors.textTertiary} />
                </button>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <label className="block text-[10px] font-medium mb-1 uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                    Block Reason
                  </label>
                  <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: colors.background, color: colors.textPrimary }}>
                    {selectedTask.blockReason || blockNegotiateData?.reason || 'No reason provided'}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium mb-1 uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                    Details
                  </label>
                  <div className="p-3 rounded-lg text-sm whitespace-pre-wrap" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>
                    {selectedTask.blockDetails || blockNegotiateData?.details || 'No details provided'}
                  </div>
                </div>

                {selectedTask.blockedAt && (
                  <div>
                    <label className="block text-[10px] font-medium mb-1 uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                      Blocked On
                    </label>
                    <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: colors.background, color: colors.textPrimary }}>
                      {new Date(selectedTask.blockedAt).toLocaleString()}
                    </div>
                  </div>
                )}

                {(selectedTask.suggestedDeadline || blockNegotiateData?.suggestedDeadline) && (
                  <div>
                    <label className="block text-[10px] font-medium mb-1 uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                      Suggested Deadline
                    </label>
                    <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: colors.background, color: colors.textPrimary }}>
                      {new Date(selectedTask.suggestedDeadline || blockNegotiateData?.suggestedDeadline || '').toLocaleDateString()}
                    </div>
                  </div>
                )}

                {selectedTask.negotiationCount !== undefined && selectedTask.negotiationCount > 0 && (
                  <div>
                    <label className="block text-[10px] font-medium mb-1 uppercase tracking-wider" style={{ color: colors.textSecondary }}>
                      Negotiation Attempts
                    </label>
                    <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: colors.background, color: colors.textPrimary }}>
                      {selectedTask.negotiationCount}
                    </div>
                  </div>
                )}
              </div>

              <div className="px-4 py-3 border-t flex justify-end gap-2" style={{ borderColor: colors.divider }}>
                <button 
                  onClick={onCloseModal} 
                  className="px-4 py-1.5 text-sm rounded-lg transition-all hover:shadow-sm"
                  style={{ backgroundColor: colors.primary, color: 'white' }}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TasksTab;