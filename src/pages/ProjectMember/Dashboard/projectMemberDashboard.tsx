// @/pages/ProjectMember/projectMemberDashboard.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckSquare,
  TrendingUp,
  Users,
  MessageSquare,
  FileText,
  Calendar,
  Target,
  Star,
  CheckCircle,
  BarChart3,
  Bell,
  Download,
  Upload,
  ChevronRight,
  Search,
  MoreVertical,
  UserCheck,
  Send,
  Paperclip,
  Mic,
  File,
  Eye,
  Clock,
  AlertTriangle,
  Check,
  X,
  RefreshCw,
  PlayCircle,
  FileCode,
  AlertCircle,
  XCircle,
  Image,
  FileSpreadsheet,
  FileAudio,
  FileVideo,
  ArrowUpCircle,
  AlertOctagon,
  MessageSquareText,
  Loader2,
  Grid,
  List} from 'lucide-react';
import { getMyTasks, performTaskAction } from "@/services/tms.service";
import { toast } from "react-hot-toast";
import { useParams } from "react-router-dom";

// ========== Type Definitions (Matched with Backend) ==========
interface Task {
  id: string;
  projectId: string;
  csfId: string;
  creatorId: string;
  assigneeIds: string[];
  title: string;
  description?: string;
  expectedOutcome: string[];
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'ASSIGNED' | 'ACCEPTED' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'BLOCKED' | 'NEGOTIATION' | 'COMPLETED' | 'MISSED' | 'FAILED';
  parentTaskId?: string;
  level: number;
  startDate?: string;
  deadline: string;
  acceptanceSLA?: number;
  progress: number;
  isAtRisk: boolean;
  createdAt: string;
  updatedAt: string;
  subtasks?: Task[];
}

interface TaskAttachment {
  id: string;
  taskId: string;
  fileName: string;
  fileUrl: string;
  uploadedBy: string;
  createdAt?: string;
  updatedAt?: string;
}

interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  message: string;
  createdAt?: string;
  updatedAt?: string;
  user?: {
    name: string;
    role: string;
    avatar?: string;
  };
}

interface TaskVersion {
  id: string;
  taskId: string;
  versionNumber: number;
  changes: Record<string, unknown>;
  createdBy: string;
  createdAt: string;
}

interface PerformanceMetric {
  label: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

interface TeamMessage {
  id: string;
  sender: string;
  senderRole: string;
  content: string;
  timestamp: string;
  type: 'announcement' | 'update' | 'question';
  read: boolean;
}

interface Document {
  id: string;
  name: string;
  type: string;
  owner: string;
  lastModified: string;
  size: string;
  sharedWith: string[];
  category: string;
}

interface Meeting {
  id: string;
  title: string;
  organizer: string;
  date: string;
  time: string;
  duration: number;
  participants: string[];
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  agenda: string[];
}

// ========== Action Types (Matched with Backend Workflow) ==========
type TaskAction = 
  | 'ACCEPT_TASK' 
  | 'REJECT_TASK' 
  | 'START_WORK' 
  | 'SUBMIT_WORK' 
  | 'RAISE_BLOCKER' 
  | 'NEGOTIATE'
  | 'APPROVE_WORK'
  | 'REJECT_WORK'
  | 'RESOLVE_BLOCKER'
  | 'APPROVE_NEGOTIATION'
  | 'REASSIGN_TASK';

// ========== Modal Types ==========
interface TaskSubmissionData {
  workDescription: string;
  attachments: File[];
  notes?: string;
}

interface TaskBlockNegotiateData {
  reason: string;
  details: string;
  suggestedDeadline?: string;
  attachments?: File[];
}

type ModalType = 'taskDetail' | 'taskSubmission' | 'blockNegotiate' | null;

// ========== Main Component ==========
const TeamMemberDashboard: React.FC = () => {
  const { projectId } = useParams();
  // ========== State Management ==========
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'collaboration' | 'documents'>(() => {
    const savedTab = localStorage.getItem('teamMemberDashboardActiveTab');
    return (savedTab as 'dashboard' | 'tasks' | 'collaboration' | 'documents') || 'dashboard';
  });
  
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [taskAttachments, setTaskAttachments] = useState<Record<string, TaskAttachment[]>>({});
  const [taskComments, setTaskComments] = useState<Record<string, TaskComment[]>>({});
  const [taskHistory, setTaskHistory] = useState<Record<string, TaskVersion[]>>({});
  // Modal specific states
  const [submissionData, setSubmissionData] = useState<TaskSubmissionData>({
    workDescription: '',
    attachments: [],
    notes: ''
  });
  
  const [blockNegotiateData, setBlockNegotiateData] = useState<TaskBlockNegotiateData>({
    reason: '',
    details: '',
    suggestedDeadline: '',
    attachments: []
  });
  
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ========== Task State (Matched with Backend) ==========
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (!projectId) return;

    const fetchMyTasks = async () => {
      try {
        setIsLoading(true);
        const res = await getMyTasks(projectId);
        setTasks(res.data.data);
      } catch (err) {
        console.error("Failed to fetch my tasks", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyTasks();
  }, [projectId]);

  const [performanceMetrics] = useState<PerformanceMetric[]>([
    { label: 'Task Completion', value: 85, target: 90, unit: '%', trend: 'up' },
    { label: 'On-time Delivery', value: 92, target: 95, unit: '%', trend: 'stable' },
    { label: 'Code Quality', value: 4.7, target: 4.5, unit: '/5', trend: 'up' },
    { label: 'Peer Feedback', value: 4.8, target: 4.5, unit: '/5', trend: 'up' },
  ]);

  const [teamMessages, setTeamMessages] = useState<TeamMessage[]>([
    { id: '1', sender: 'David Chen', senderRole: 'Project Manager', content: 'Q2 roadmap planning session scheduled for Friday 2 PM', timestamp: '2024-01-15T09:30:00', type: 'announcement', read: false },
    { id: '2', sender: 'Maria Garcia', senderRole: 'UX Lead', content: 'Design system update: New component library available', timestamp: '2024-01-15T11:15:00', type: 'update', read: true },
    { id: '3', sender: 'Alex Johnson', senderRole: 'Backend Lead', content: 'Need help with API rate limiting implementation', timestamp: '2024-01-15T14:45:00', type: 'question', read: false },
    { id: '4', sender: 'Sarah Wilson', senderRole: 'QA Lead', content: 'Regression testing complete for v2.1.0', timestamp: '2024-01-14T16:20:00', type: 'update', read: true },
  ]);

  const [documents] = useState<Document[]>([
    { id: '1', name: 'API Documentation v2.1.pdf', type: 'pdf', owner: 'Alex Johnson', lastModified: '2 hours ago', size: '2.1 MB', sharedWith: ['You', 'Maria Garcia', 'David Chen'], category: 'Technical' },
    { id: '2', name: 'Design System Guide.fig', type: 'figma', owner: 'Maria Garcia', lastModified: '1 day ago', size: '5.4 MB', sharedWith: ['You', 'Alex Johnson', 'Sarah Wilson'], category: 'Design' },
    { id: '3', name: 'Project Requirements.docx', type: 'docx', owner: 'David Chen', lastModified: '3 days ago', size: '1.8 MB', sharedWith: ['All Team Members'], category: 'Project' },
    { id: '4', name: 'Test Cases.xlsx', type: 'excel', owner: 'Sarah Wilson', lastModified: '5 hours ago', size: '850 KB', sharedWith: ['You', 'Alex Johnson'], category: 'Testing' },
    { id: '5', name: 'Deployment Checklist.md', type: 'markdown', owner: 'You', lastModified: '1 hour ago', size: '45 KB', sharedWith: ['Alex Johnson', 'David Chen'], category: 'DevOps' },
  ]);

  const [meetings] = useState<Meeting[]>([
    { id: '1', title: 'Sprint Planning', organizer: 'David Chen', date: '2024-01-16', time: '10:00', duration: 60, participants: ['You', 'Maria Garcia', 'Sarah Wilson', 'Alex Johnson'], status: 'scheduled', agenda: ['Sprint goals', 'Task assignments'] },
    { id: '2', title: 'Code Review', organizer: 'Alex Johnson', date: '2024-01-17', time: '14:00', duration: 45, participants: ['You', 'Alex Johnson'], status: 'scheduled', agenda: ['API integration review'] },
    { id: '3', title: 'Client Demo', organizer: 'David Chen', date: '2024-01-18', time: '11:00', duration: 90, participants: ['All Team Members'], status: 'scheduled', agenda: ['Feature showcase', 'Client feedback'] },
  ]);

  const [collaborationMessages, setCollaborationMessages] = useState([
    { id: '1', sender: 'You', content: 'Has everyone reviewed the latest API documentation?', timestamp: '2024-01-15T10:30:00', type: 'text' },
    { id: '2', sender: 'Maria Garcia', content: 'I\'ve uploaded the new design system components', timestamp: '2024-01-15T11:15:00', type: 'file' },
    { id: '3', sender: 'David Chen', content: 'Team meeting scheduled for tomorrow at 10 AM', timestamp: '2024-01-15T12:00:00', type: 'meeting' },
  ]);

  const [newMessage, setNewMessage] = useState<string>('');
  const [currentTaskFilter, setCurrentTaskFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [documentFilter, setDocumentFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Save active tab to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('teamMemberDashboardActiveTab', activeTab);
  }, [activeTab]);

  // ========== Derived State ==========
  const today = new Date().toISOString().split('T')[0];
  const todaysTasks = tasks.filter(task => task.deadline.startsWith(today));
  const unreadMessages = teamMessages.filter(msg => !msg.read).length;
  const completedTasks = tasks.filter(task => task.status === 'COMPLETED').length;
  const pendingTasks = tasks.filter(task => !['COMPLETED', 'MISSED', 'FAILED'].includes(task.status)).length;
  const atRiskTasks = tasks.filter(task => task.isAtRisk).length;

  // ========== Helper Functions (Updated for Backend Statuses) ==========
  const getStatusColor = (status: Task['status']): string => {
    switch (status) {
      case 'ASSIGNED': return 'bg-blue-50 text-blue-700 border border-blue-100';
      case 'ACCEPTED': return 'bg-purple-50 text-purple-700 border border-purple-100';
      case 'IN_PROGRESS': return 'bg-amber-50 text-amber-700 border border-amber-100';
      case 'UNDER_REVIEW': return 'bg-yellow-50 text-yellow-700 border border-yellow-100';
      case 'BLOCKED': return 'bg-red-50 text-red-700 border border-red-100';
      case 'NEGOTIATION': return 'bg-orange-50 text-orange-700 border border-orange-100';
      case 'COMPLETED': return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
      case 'MISSED': return 'bg-gray-50 text-gray-700 border border-gray-100';
      case 'FAILED': return 'bg-red-50 text-red-700 border border-red-100';
      default: return 'bg-gray-50 text-gray-700 border border-gray-100';
    }
  };

  const getStatusIcon = (status: Task['status']): React.ReactNode => {
    switch (status) {
      case 'ASSIGNED': return <FileCode className="w-4 h-4" />;
      case 'ACCEPTED': return <Check className="w-4 h-4" />;
      case 'IN_PROGRESS': return <PlayCircle className="w-4 h-4" />;
      case 'UNDER_REVIEW': return <Eye className="w-4 h-4" />;
      case 'BLOCKED': return <AlertTriangle className="w-4 h-4" />;
      case 'NEGOTIATION': return <RefreshCw className="w-4 h-4" />;
      case 'COMPLETED': return <CheckCircle className="w-4 h-4" />;
      case 'MISSED': return <Clock className="w-4 h-4" />;
      case 'FAILED': return <X className="w-4 h-4" />;
      default: return <FileCode className="w-4 h-4" />;
    }
  };

  const getStatusLabel = (status: Task['status']): string => {
    return status.replace('_', ' ');
  };

  const getPriorityColor = (priority: Task['priority']): string => {
    switch (priority) {
      case 'HIGH': return 'bg-red-100 text-red-700 border border-red-200';
      case 'MEDIUM': return 'bg-amber-100 text-amber-700 border border-amber-200';
      case 'LOW': return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  const getTrendIcon = (trend: PerformanceMetric['trend']): React.ReactNode => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-emerald-600" />;
      case 'down': return <TrendingUp className="w-4 h-4 text-red-600 rotate-180" />;
      case 'stable': return <div className="w-4 h-1 bg-amber-500 rounded"></div>;
      default: return null;
    }
  };

  const getFileIcon = (type: string): React.ReactNode => {
    switch (type.toLowerCase()) {
      case 'pdf': return <FileText className="w-5 h-5 text-red-500" />;
      case 'figma': return <File className="w-5 h-5 text-purple-500" />;
      case 'docx': return <FileText className="w-5 h-5 text-blue-500" />;
      case 'excel': case 'xlsx': case 'csv': return <FileSpreadsheet className="w-5 h-5 text-emerald-600" />;
      case 'markdown': return <FileText className="w-5 h-5 text-gray-600" />;
      case 'jpg': case 'jpeg': case 'png': case 'gif': return <Image className="w-5 h-5 text-pink-500" />;
      case 'mp3': case 'wav': return <FileAudio className="w-5 h-5 text-orange-500" />;
      case 'mp4': case 'avi': case 'mov': return <FileVideo className="w-5 h-5 text-red-600" />;
      default: return <File className="w-5 h-5 text-gray-500" />;
    }
  };

  const getAvailableActions = (status: Task['status']): TaskAction[] => {
    const workflow: Record<Task['status'], TaskAction[]> = {
      ASSIGNED: ['ACCEPT_TASK', 'REJECT_TASK', 'NEGOTIATE'],
      ACCEPTED: ['START_WORK', 'RAISE_BLOCKER', 'NEGOTIATE'],
      IN_PROGRESS: ['SUBMIT_WORK', 'RAISE_BLOCKER', 'NEGOTIATE'],
      UNDER_REVIEW: [],
      BLOCKED: [],
      NEGOTIATION: [],
      COMPLETED: [],
      MISSED: [],
      FAILED: []
    };

    return workflow[status] || [];
  };

  // ========== API Simulation Functions ==========
  const fetchTaskAttachments = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      const mockAttachments: TaskAttachment[] = [
        {
          id: 'attach-001',
          taskId,
          fileName: 'design-specs.pdf',
          fileUrl: '/files/design-specs.pdf',
          uploadedBy: 'lead-001',
          createdAt: '2024-01-15T10:30:00Z'
        },
        {
          id: 'attach-002',
          taskId,
          fileName: 'api-endpoints.json',
          fileUrl: '/files/api-endpoints.json',
          uploadedBy: 'user-001',
          createdAt: '2024-01-15T14:45:00Z'
        }
      ];
      
      setTaskAttachments(prev => ({
        ...prev,
        [taskId]: mockAttachments
      }));
    } catch (error) {
      console.error('Failed to fetch attachments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTaskComments = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      const mockComments: TaskComment[] = [
        {
          id: 'comment-001',
          taskId,
          userId: 'lead-001',
          message: 'Please ensure all API endpoints are documented.',
          createdAt: '2024-01-15T09:15:00Z',
          user: { name: 'David Chen', role: 'Project Manager' }
        },
        {
          id: 'comment-002',
          taskId,
          userId: 'user-001',
          message: 'Working on the authentication flow. Will update by EOD.',
          createdAt: '2024-01-15T11:30:00Z',
          user: { name: 'You', role: 'Frontend Developer' }
        }
      ];
      
      setTaskComments(prev => ({
        ...prev,
        [taskId]: mockComments
      }));
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTaskHistory = async (taskId: string): Promise<void> => {
    setIsLoading(true);
    try {
      const mockHistory: TaskVersion[] = [
        {
          id: 'version-001',
          taskId,
          versionNumber: 2,
          changes: { status: 'IN_PROGRESS', progress: 65 },
          createdBy: 'user-001',
          createdAt: '2024-01-15T14:30:00Z'
        },
        {
          id: 'version-002',
          taskId,
          versionNumber: 1,
          changes: { status: 'ASSIGNED', assigneeIds: ['user-001'] },
          createdBy: 'lead-001',
          createdAt: '2024-01-10T09:00:00Z'
        }
      ];
      
      setTaskHistory(prev => ({
        ...prev,
        [taskId]: mockHistory
      }));
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // ========== Event Handlers (Updated for Backend Workflow) ==========
  const handleTaskAction = async (
    taskId: string,
    action: TaskAction,
    data?: any
  ) => {
    setIsLoading(true);

    try {
      console.log("🚀 Sending action:", action, "for task:", taskId);
      console.log("📦 Payload:", data);

      const res = await performTaskAction(taskId, action, data);
      const updatedTask = res.data.data;

      setTasks(prev =>
        prev.map(t => (t.id === taskId ? updatedTask : t))
      );

      if (selectedTask?.id === taskId) {
        setSelectedTask(updatedTask);
        fetchTaskHistory(taskId);
      }

      setActiveModal(null);

    } catch (err) {
      console.error("❌ Task action failed:", err);
    } finally {
      setIsLoading(false);
      setIsSubmitting(false);
    }
  };

  const handleSendMessage = (): void => {
    if (!newMessage.trim()) return;

    const message = {
      id: `msg-${Date.now()}`,
      sender: 'You',
      content: newMessage,
      timestamp: new Date().toISOString(),
      type: 'text' as const
    };

    setCollaborationMessages([message, ...collaborationMessages]);
    setNewMessage('');
  };

  const handleMarkAllAsRead = (): void => {
    setTeamMessages(teamMessages.map(msg => ({ ...msg, read: true })));
  };

  const filteredTasks = tasks.filter(task => {
    if (currentTaskFilter !== 'all' && task.status !== currentTaskFilter) return false;
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !task.description?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const filteredDocuments = documents.filter(doc => {
    if (documentFilter !== 'all' && doc.category !== documentFilter) return false;
    return true;
  });

  // ========== Modal Handlers ==========
  const openTaskDetailModal = (task: Task) => {
    setSelectedTask(task);
    setActiveModal('taskDetail');
    
    if (!taskAttachments[task.id]?.length && !taskComments[task.id]?.length && !taskHistory[task.id]?.length) {
      Promise.all([
        fetchTaskAttachments(task.id),
        fetchTaskComments(task.id),
        fetchTaskHistory(task.id)
      ]);
    }
  };

  const openSubmissionModal = (task: Task) => {
    setSelectedTask(task);
    setActiveModal('taskSubmission');
    setSubmissionData({
      workDescription: '',
      attachments: [],
      notes: ''
    });
  };

  const openBlockNegotiateModal = (task: Task, action: 'RAISE_BLOCKER' | 'NEGOTIATE' | 'REJECT_TASK') => {
    setSelectedTask(task);
    setActiveModal('blockNegotiate');
    setBlockNegotiateData({
      reason: '',
      details: '',
      suggestedDeadline: action === 'NEGOTIATE' ? task.deadline : '',
      attachments: []
    });
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedTask(null);
    setSubmissionData({
      workDescription: '',
      attachments: [],
      notes: ''
    });
    setBlockNegotiateData({
      reason: '',
      details: '',
      suggestedDeadline: '',
      attachments: []
    });
    setIsSubmitting(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, isSubmission: boolean) => {
    const files = event.target.files;
    if (!files) return;

    const fileArray = Array.from(files);
    
    if (isSubmission) {
      setSubmissionData(prev => ({
        ...prev,
        attachments: [...prev.attachments, ...fileArray]
      }));
    } else {
      setBlockNegotiateData(prev => ({
        ...prev,
        attachments: [...(prev.attachments || []), ...fileArray]
      }));
    }
  };

  const removeAttachment = (index: number, isSubmission: boolean) => {
    if (isSubmission) {
      setSubmissionData(prev => ({
        ...prev,
        attachments: prev.attachments.filter((_, i) => i !== index)
      }));
    } else {
      setBlockNegotiateData(prev => ({
        ...prev,
        attachments: (prev.attachments || []).filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmitWork = async () => {
    if (!selectedTask || !submissionData.workDescription.trim()) {
      toast.error('Please provide a work description');
      return;
    }

    setIsSubmitting(true);
    await handleTaskAction(selectedTask.id, 'SUBMIT_WORK', submissionData);
  };

  const handleBlockNegotiateSubmit = async (action: 'RAISE_BLOCKER' | 'NEGOTIATE' | 'REJECT_TASK') => {
    if (!selectedTask || !blockNegotiateData.reason.trim() || !blockNegotiateData.details.trim()) {
      toast.error('Please provide reason and details');
      return;
    }

    setIsSubmitting(true);
    await handleTaskAction(selectedTask.id, action, blockNegotiateData);
  };

  // ========== Modal Components ==========
  const renderTaskDetailModal = () => {
    if (!selectedTask || activeModal !== 'taskDetail') return null;

    return (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-gray-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-50 to-amber-100 border-b border-amber-200 p-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h2 className="text-2xl font-semibold text-gray-900">{selectedTask.title}</h2>
                <p className="text-gray-600 mt-1">{selectedTask.description}</p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-4">
              <span className={`px-3 py-1.5 rounded-lg text-sm font-medium ${getPriorityColor(selectedTask.priority)}`}>
                {selectedTask.priority}
              </span>
              <span className={`px-3 py-1.5 rounded-lg text-sm font-medium ${getStatusColor(selectedTask.status)}`}>
                {getStatusLabel(selectedTask.status)}
              </span>
              <span className="px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg font-medium border border-gray-200">
                Due: {new Date(selectedTask.deadline).toLocaleDateString()}
              </span>
              {selectedTask.isAtRisk && (
                <span className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg font-medium border border-red-200 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  At Risk
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[50vh]">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Expected Outcomes</h3>
                <ul className="space-y-2">
                  {selectedTask.expectedOutcome.map((outcome, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      <span className="text-gray-700">{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm text-gray-500 mb-1">Created</h4>
                  <p className="font-medium text-gray-900">{new Date(selectedTask.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <h4 className="text-sm text-gray-500 mb-1">Last Updated</h4>
                  <p className="font-medium text-gray-900">{new Date(selectedTask.updatedAt).toLocaleDateString()}</p>
                </div>
                <div className="col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm text-gray-500">Progress</h4>
                    <span className="font-medium text-gray-900">{selectedTask.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-300"
                      style={{ width: `${selectedTask.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Available Actions */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Actions</h3>
                <div className="flex flex-wrap gap-3">
                  {getAvailableActions(selectedTask.status).map((action) => {
                    if (action === 'SUBMIT_WORK') {
                      return (
                        <motion.button
                          key={action}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => openSubmissionModal(selectedTask)}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:opacity-90 font-medium transition-all"
                        >
                          Submit Work
                        </motion.button>
                      );
                    } else if (action === 'RAISE_BLOCKER' || action === 'NEGOTIATE' || action === 'REJECT_TASK') {
                      return (
                        <motion.button
                          key={action}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => openBlockNegotiateModal(selectedTask, action)}
                          className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            action === 'REJECT_TASK' 
                              ? 'bg-gradient-to-r from-red-500 to-red-600 text-white'
                              : 'bg-gradient-to-r from-amber-500 to-amber-600 text-white'
                          } hover:opacity-90`}
                        >
                          {action.replace('_', ' ')}
                        </motion.button>
                      );
                    } else {
                      return (
                        <motion.button
                          key={action}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleTaskAction(selectedTask.id, action)}
                          disabled={isLoading}
                          className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            action === 'ACCEPT_TASK' || action === 'START_WORK'
                              ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
                              : 'bg-gradient-to-r from-amber-500 to-amber-600 text-white'
                          } hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          {action.replace('_', ' ')}
                        </motion.button>
                      );
                    }
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  const renderSubmissionModal = () => {
    if (!selectedTask || activeModal !== 'taskSubmission') return null;

    return (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden border border-gray-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 border-b border-emerald-200 p-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">Submit Work</h2>
                <p className="text-gray-600 mt-1">Task: {selectedTask.title}</p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            <div className="space-y-6">
              {/* Work Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Work Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={submissionData.workDescription}
                  onChange={(e) => setSubmissionData(prev => ({ ...prev, workDescription: e.target.value }))}
                  placeholder="Describe the work you've completed..."
                  className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none transition-all"
                  disabled={isSubmitting}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Please provide a detailed description of the work completed
                </p>
              </div>

              {/* Additional Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Notes
                </label>
                <textarea
                  value={submissionData.notes}
                  onChange={(e) => setSubmissionData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional notes or comments..."
                  className="w-full h-24 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none transition-all"
                  disabled={isSubmitting}
                />
              </div>

              {/* Attachments */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Attachments
                  </label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
                    disabled={isSubmitting}
                  >
                    <Upload className="w-4 h-4" />
                    Add Files
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    onChange={(e) => handleFileUpload(e, true)}
                    className="hidden"
                    disabled={isSubmitting}
                  />
                </div>
                
                {submissionData.attachments.length > 0 ? (
                  <div className="space-y-2">
                    {submissionData.attachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-amber-600" />
                          <div>
                            <p className="font-medium text-gray-900 truncate max-w-xs">{file.name}</p>
                            <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeAttachment(index, true)}
                          className="p-1 hover:bg-gray-200 rounded text-red-500 transition-colors"
                          disabled={isSubmitting}
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                    <File className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">No files attached</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Upload screenshots, documents, or other relevant files
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-6">
            <div className="flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmitWork}
                disabled={isSubmitting || !submissionData.workDescription.trim()}
                className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 flex items-center gap-2 transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <ArrowUpCircle className="w-4 h-4" />
                    Submit Work
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  const renderBlockNegotiateModal = () => {
    if (!selectedTask || activeModal !== 'blockNegotiate') return null;

    const isNegotiate = getAvailableActions(selectedTask.status).includes('NEGOTIATE');
    const isReject = getAvailableActions(selectedTask.status).includes('REJECT_TASK');

    return (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden border border-gray-200"
        >
          {/* Header */}
          <div className={`bg-gradient-to-r ${
            isReject ? 'from-red-50 to-red-100 border-red-200' : 'from-amber-50 to-amber-100 border-amber-200'
          } border-b p-6`}>
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  {isReject ? 'Reject Task' : isNegotiate ? 'Negotiate Task' : 'Raise Blocker'}
                </h2>
                <p className="text-gray-600 mt-1">Task: {selectedTask.title}</p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            <div className="space-y-6">
              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={blockNegotiateData.reason}
                  onChange={(e) => setBlockNegotiateData(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder={`Enter reason for ${isReject ? 'rejecting' : isNegotiate ? 'negotiating' : 'blocking'} this task...`}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                  disabled={isSubmitting}
                />
              </div>

              {/* Details */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={blockNegotiateData.details}
                  onChange={(e) => setBlockNegotiateData(prev => ({ ...prev, details: e.target.value }))}
                  placeholder="Provide detailed explanation..."
                  className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 resize-none transition-all"
                  disabled={isSubmitting}
                />
              </div>

              {/* Suggested Deadline (for negotiate only) */}
              {isNegotiate && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Suggested Deadline
                  </label>
                  <input
                    type="date"
                    value={blockNegotiateData.suggestedDeadline ? new Date(blockNegotiateData.suggestedDeadline).toISOString().split('T')[0] : ''}
                    onChange={(e) => setBlockNegotiateData(prev => ({ 
                      ...prev, 
                      suggestedDeadline: e.target.value ? new Date(e.target.value).toISOString() : ''
                    }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                    disabled={isSubmitting}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Current deadline: {new Date(selectedTask.deadline).toLocaleDateString()}
                  </p>
                </div>
              )}

              {/* Attachments */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Supporting Documents
                  </label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-sm text-amber-600 hover:text-amber-700 flex items-center gap-1 transition-colors"
                    disabled={isSubmitting}
                  >
                    <Upload className="w-4 h-4" />
                    Add Files
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    onChange={(e) => handleFileUpload(e, false)}
                    className="hidden"
                    disabled={isSubmitting}
                  />
                </div>
                
                {blockNegotiateData.attachments && blockNegotiateData.attachments.length > 0 ? (
                  <div className="space-y-2">
                    {blockNegotiateData.attachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-amber-600" />
                          <div>
                            <p className="font-medium text-gray-900 truncate max-w-xs">{file.name}</p>
                            <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeAttachment(index, false)}
                          className="p-1 hover:bg-gray-200 rounded text-red-500 transition-colors"
                          disabled={isSubmitting}
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                    <Paperclip className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">No supporting documents</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Upload relevant files to support your case
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-2 text-amber-600">
                {isReject ? (
                  <AlertOctagon className="w-5 h-5" />
                ) : (
                  <MessageSquareText className="w-5 h-5" />
                )}
                <p className="text-sm text-gray-600">
                  {isReject 
                    ? 'This action will mark the task as blocked and notify the project lead.'
                    : isNegotiate
                    ? 'This will start a negotiation process with the project lead.'
                    : 'This will block the task and notify the project lead.'}
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={closeModal}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (isReject) {
                      handleBlockNegotiateSubmit('REJECT_TASK');
                    } else if (isNegotiate) {
                      handleBlockNegotiateSubmit('NEGOTIATE');
                    } else {
                      handleBlockNegotiateSubmit('RAISE_BLOCKER');
                    }
                  }}
                  disabled={isSubmitting || !blockNegotiateData.reason.trim() || !blockNegotiateData.details.trim()}
                  className={`px-6 py-2 rounded-lg text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all ${
                    isReject 
                      ? 'bg-gradient-to-r from-red-500 to-red-600'
                      : 'bg-gradient-to-r from-amber-500 to-amber-600'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      {isReject ? <X className="w-4 h-4" /> : <MessageSquareText className="w-4 h-4" />}
                      {isReject ? 'Reject Task' : isNegotiate ? 'Start Negotiation' : 'Raise Blocker'}
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  // ========== Task Action Buttons Renderer ==========
  const renderTaskActions = (task: Task) => {
    const actions = getAvailableActions(task.status);
    
    if (actions.length === 0) return null;

    return (
      <div className="flex flex-wrap gap-2 mt-3">
        {actions.map((action) => {
          if (action === 'SUBMIT_WORK') {
            return (
              <motion.button
                key={action}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openSubmissionModal(task)}
                disabled={isLoading}
                className="px-3 py-1.5 text-xs rounded-lg font-medium bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Submit Work
              </motion.button>
            );
          } else if (action === 'RAISE_BLOCKER' || action === 'NEGOTIATE' || action === 'REJECT_TASK') {
            return (
              <motion.button
                key={action}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openBlockNegotiateModal(task, action)}
                disabled={isLoading}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                  action === 'REJECT_TASK' 
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-amber-500 text-white hover:bg-amber-600'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {action.replace('_', ' ')}
              </motion.button>
            );
          } else {
            return (
              <motion.button
                key={action}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleTaskAction(task.id, action)}
                disabled={isLoading}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                  action === 'ACCEPT_TASK' || action === 'START_WORK' 
                    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                    : 'bg-amber-500 text-white hover:bg-amber-600'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {action.replace('_', ' ')}
              </motion.button>
            );
          }
        })}
      </div>
    );
  };

  // ========== Tab Content Renderers ==========
  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Assigned Tasks</p>
              <p className="text-2xl font-semibold text-gray-900 mt-2">{tasks.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50">
              <CheckSquare className="w-6 h-6 text-amber-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            {completedTasks} completed • {atRiskTasks} at risk
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Unread Messages</p>
              <p className="text-2xl font-semibold text-gray-900 mt-2">{unreadMessages}</p>
            </div>
            <div className="p-3 rounded-xl bg-red-50">
              <Bell className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <button
            onClick={handleMarkAllAsRead}
            className="mt-4 text-sm text-amber-600 hover:text-amber-700 transition-colors"
          >
            Mark all as read
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Performance Score</p>
              <p className="text-2xl font-semibold text-gray-900 mt-2">92%</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-emerald-600">
            ↑ 5% from last week
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">At Risk Tasks</p>
              <p className="text-2xl font-semibold text-gray-900 mt-2">{atRiskTasks}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            Needs immediate attention
          </div>
        </motion.div>
      </div>

      {/* Today's Focus & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Focus */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Today's Focus</h3>
            <Target className="text-amber-600" size={20} />
          </div>
          
          {todaysTasks.length > 0 ? (
            <div className="space-y-4">
              {todaysTasks.map((task) => (
                <motion.div
                  key={task.id}
                  whileHover={{ x: 4 }}
                  className="bg-amber-50 border border-amber-200 p-4 rounded-lg"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(task.status)}
                      <button
                        onClick={() => openTaskDetailModal(task)}
                        className="font-medium text-gray-900 hover:text-amber-700 text-left transition-colors"
                      >
                        {task.title}
                      </button>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
                  
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                      {getStatusLabel(task.status)}
                    </span>
                    {task.isAtRisk && (
                      <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        At Risk
                      </span>
                    )}
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium text-gray-900">{task.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${task.progress}%` }}
                        transition={{ duration: 0.5 }}
                        className={`h-full rounded-full ${
                          task.progress >= 80 ? 'bg-emerald-500' :
                          task.progress >= 50 ? 'bg-amber-500' :
                          'bg-amber-400'
                        }`}
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => openTaskDetailModal(task)}
                      className="flex-1 px-3 py-1.5 text-xs bg-white text-amber-600 border border-amber-200 rounded hover:bg-amber-50 transition-colors"
                    >
                      View Details
                    </button>
                    {renderTaskActions(task)}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <p className="text-gray-600">No tasks due today. Great work!</p>
            </div>
          )}
        </motion.div>

        {/* Performance Dashboard */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Performance Dashboard</h3>
            <BarChart3 className="text-amber-600" size={20} />
          </div>
          
          <div className="space-y-6">
            {performanceMetrics.map((metric, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{metric.label}</span>
                    {getTrendIcon(metric.trend)}
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-semibold text-gray-900">{metric.value}</span>
                    <span className="text-gray-600 ml-1">{metric.unit}</span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(metric.value / metric.target) * 100}%` }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className={`h-full rounded-full ${
                      metric.value >= metric.target ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' :
                      metric.value >= metric.target * 0.8 ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                      'bg-gradient-to-r from-amber-400 to-amber-500'
                    }`}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Current: {metric.value}{metric.unit}</span>
                  <span>Target: {metric.target}{metric.unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Overall Rating */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Overall Rating</p>
                <div className="flex items-center mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-500 fill-current" />
                  ))}
                  <span className="ml-2 text-gray-600">4.7/5.0</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Row: Team Feed & Upcoming Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Collaboration Feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Team Collaboration</h3>
            <Users className="text-amber-600" size={20} />
          </div>
          
          <div className="space-y-4">
            {teamMessages.slice(0, 3).map((message) => (
              <div
                key={message.id}
                className={`p-4 rounded-lg border ${
                  !message.read ? 'bg-amber-50 border-amber-200' : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 flex items-center justify-center text-white text-sm font-semibold">
                      {message.sender.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{message.sender}</p>
                      <p className="text-xs text-gray-500">{message.senderRole}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-gray-700">{message.content}</p>
                <div className="mt-2">
                  <span className={`px-2 py-1 text-xs rounded ${
                    message.type === 'announcement' ? 'bg-amber-100 text-amber-800' :
                    message.type === 'update' ? 'bg-emerald-100 text-emerald-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {message.type}
                  </span>
                  {!message.read && (
                    <span className="ml-2 text-xs text-red-600">NEW</span>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          <button className="w-full mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            View All Messages
          </button>
        </motion.div>

        {/* Upcoming Meetings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Meetings</h3>
            <Calendar className="text-amber-600" size={20} />
          </div>
          
          <div className="space-y-4">
            {meetings.slice(0, 3).map((meeting) => (
              <div key={meeting.id} className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                    <p className="text-sm text-gray-600">Organized by {meeting.organizer}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded ${
                    meeting.status === 'scheduled' ? 'bg-emerald-100 text-emerald-800' :
                    meeting.status === 'in-progress' ? 'bg-amber-100 text-amber-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {meeting.status}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    {meeting.date} at {meeting.time} ({meeting.duration} min)
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Users className="w-4 h-4 mr-2" />
                    {meeting.participants.length} participants
                  </div>
                </div>
                
                <button className="w-full mt-3 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:opacity-90 transition-opacity">
                  Join Meeting
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );

  const renderTasks = () => (
    <div className="space-y-6">
      {/* Tasks Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">My Tasks</h2>
            <p className="text-gray-600">Manage your assigned tasks and deadlines</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentTaskFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  currentTaskFilter === 'all'
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              {['ASSIGNED', 'IN_PROGRESS', 'UNDER_REVIEW', 'BLOCKED', 'COMPLETED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setCurrentTaskFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    currentTaskFilter === status
                      ? 'bg-amber-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search and Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-xl font-semibold text-gray-900">{completedTasks}</p>
            </div>
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-xl font-semibold text-gray-900">{pendingTasks}</p>
            </div>
          </div>
          
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">At Risk Tasks</p>
            <p className="text-xl font-semibold text-gray-900">{atRiskTasks}</p>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Task</th>
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Priority</th>
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Status</th>
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Progress</th>
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Deadline</th>
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <motion.tr
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => openTaskDetailModal(task)}
                >
                  <td className="py-4 px-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {getStatusIcon(task.status)}
                        <span className="font-medium text-gray-900">
                          {task.title}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate max-w-xs">{task.description}</p>
                      {task.isAtRisk && (
                        <span className="inline-flex items-center px-2 py-1 mt-1 text-xs bg-red-100 text-red-800 rounded">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          At Risk
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                      {getStatusLabel(task.status)}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="w-32">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600">{task.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            task.progress >= 80 ? 'bg-emerald-500' :
                            task.progress >= 50 ? 'bg-amber-500' :
                            'bg-amber-400'
                          }`}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className={`font-medium ${
                      new Date(task.deadline) < new Date() && !['COMPLETED', 'MISSED', 'FAILED'].includes(task.status)
                        ? 'text-red-600'
                        : 'text-gray-900'
                    }`}>
                      {new Date(task.deadline).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-wrap gap-2">
                      {getAvailableActions(task.status).map((action) => {
                        if (action === 'SUBMIT_WORK') {
                          return (
                            <motion.button
                              key={action}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => openSubmissionModal(task)}
                              disabled={isLoading}
                              className="px-2 py-1 text-xs rounded font-medium bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                              Submit
                            </motion.button>
                          );
                        } else if (action === 'RAISE_BLOCKER' || action === 'NEGOTIATE' || action === 'REJECT_TASK') {
                          return (
                            <motion.button
                              key={action}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => openBlockNegotiateModal(task, action)}
                              disabled={isLoading}
                              className={`px-2 py-1 text-xs rounded font-medium transition-colors ${
                                action === 'REJECT_TASK' 
                                  ? 'bg-red-500 text-white hover:bg-red-600'
                                  : 'bg-amber-500 text-white hover:bg-amber-600'
                              } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              {action === 'RAISE_BLOCKER' ? 'Block' : action === 'NEGOTIATE' ? 'Negotiate' : 'Reject'}
                            </motion.button>
                          );
                        } else {
                          return (
                            <motion.button
                              key={action}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleTaskAction(task.id, action)}
                              disabled={isLoading}
                              className={`px-2 py-1 text-xs rounded font-medium transition-colors ${
                                action === 'ACCEPT_TASK' || action === 'START_WORK' 
                                  ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                                  : 'bg-amber-500 text-white hover:bg-amber-600'
                              } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              {action === 'ACCEPT_TASK' ? 'Accept' : action === 'START_WORK' ? 'Start' : action}
                            </motion.button>
                          );
                        }
                      })}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTasks.length === 0 && (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No tasks found matching your criteria</p>
            <button
              onClick={() => {
                setCurrentTaskFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-amber-600 hover:text-amber-700 transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderCollaboration = () => (
    <div className="space-y-6">
      {/* Collaboration Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Team Collaboration</h2>
            <p className="text-gray-600">Communicate and collaborate with your team</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Active Members</p>
              <p className="text-2xl font-semibold text-gray-900">12</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Unread Messages</p>
            <p className="text-xl font-semibold text-gray-900">{unreadMessages}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Upcoming Meetings</p>
            <p className="text-xl font-semibold text-gray-900">{meetings.length}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Team Members</p>
            <p className="text-xl font-semibold text-gray-900">24</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Online Now</p>
            <p className="text-xl font-semibold text-gray-900">8</p>
          </div>
        </div>
      </motion.div>

      {/* Chat Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Messages */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Team Messages</h3>
            <MessageSquare className="text-amber-600" size={20} />
          </div>

          {/* Messages List */}
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {collaborationMessages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-lg ${
                  message.sender === 'You' 
                    ? 'bg-amber-50 border border-amber-200 ml-8' 
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-semibold"
                      style={{ 
                        backgroundColor: message.sender === 'You' ? '#d97706' : 
                                       message.sender === 'Maria Garcia' ? '#059669' :
                                       '#dc2626'
                      }}
                    >
                      {message.sender.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{message.sender}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <p className="text-gray-700">{message.content}</p>
                
                {message.type === 'file' && (
                  <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-50 rounded">
                        <FileText className="text-amber-600" size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">design-system.fig</p>
                        <p className="text-sm text-gray-500">Figma • 5.2 MB</p>
                      </div>
                      <button className="ml-auto p-2 hover:bg-gray-100 rounded transition-colors">
                        <Download className="text-amber-600" size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Message Input */}
          <div className="mt-6">
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message here..."
                  className="w-full px-4 py-3 pl-12 bg-gray-50 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex gap-2">
                  <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                    <Paperclip className="text-gray-500" size={18} />
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                    <Mic className="text-gray-500" size={18} />
                  </button>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendMessage}
                className="p-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg"
              >
                <Send size={20} />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Team Directory */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Team Directory</h3>
            <Users className="text-amber-600" size={20} />
          </div>
          
          <div className="space-y-3">
            {[
              { name: 'David Chen', role: 'Project Manager', status: 'online', avatar: 'DC' },
              { name: 'Maria Garcia', role: 'UX Lead', status: 'online', avatar: 'MG' },
              { name: 'Alex Johnson', role: 'Backend Lead', status: 'busy', avatar: 'AJ' },
              { name: 'Sarah Wilson', role: 'QA Lead', status: 'offline', avatar: 'SW' },
              { name: 'John Smith', role: 'Frontend Dev', status: 'online', avatar: 'JS' },
            ].map((member, idx) => (
              <motion.div
                key={idx}
                whileHover={{ x: 4 }}
                className="flex items-center justify-between p-3 hover:bg-amber-50 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 flex items-center justify-center text-white font-semibold">
                      {member.avatar}
                    </div>
                    <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                      member.status === 'online' ? 'bg-emerald-500' :
                      member.status === 'busy' ? 'bg-amber-500' :
                      'bg-gray-400'
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{member.name}</p>
                    <p className="text-sm text-gray-600">{member.role}</p>
                  </div>
                </div>
                <button className="px-3 py-1 text-sm bg-amber-100 text-amber-700 rounded hover:bg-amber-200 transition-colors">
                  Message
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );

  const renderDocuments = () => (
    <div className="space-y-6">
      {/* Documents Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Shared Documents</h2>
            <p className="text-gray-600">Access and manage project files</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-amber-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-amber-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              <Upload className="w-4 h-4 inline mr-2" />
              Upload New
            </motion.button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setDocumentFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              documentFilter === 'all'
                ? 'bg-amber-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Documents
          </button>
          {['Technical', 'Design', 'Project', 'Testing', 'DevOps'].map((category) => (
            <button
              key={category}
              onClick={() => setDocumentFilter(category)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                documentFilter === category
                  ? 'bg-amber-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Documents Grid */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((doc) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-50 rounded-lg">
                    {getFileIcon(doc.type)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 truncate">{doc.name}</h3>
                    <p className="text-sm text-gray-600">By {doc.owner}</p>
                  </div>
                </div>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <MoreVertical className="text-gray-500" size={20} />
                </button>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Category:</span>
                  <span className="font-medium text-gray-900">{doc.category}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Size:</span>
                  <span className="font-medium text-gray-900">{doc.size}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Modified:</span>
                  <span className="font-medium text-gray-900">{doc.lastModified}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shared with:</span>
                  <span className="font-medium text-gray-900">{doc.sharedWith.length} people</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:opacity-90 transition-opacity">
                  <Eye className="w-4 h-4 inline mr-2" />
                  View
                </button>
                <button className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  <Download className="w-4 h-4 inline mr-2" />
                  Download
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        /* Documents List View */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 text-gray-600 font-medium">Name</th>
                  <th className="text-left py-3 px-6 text-gray-600 font-medium">Category</th>
                  <th className="text-left py-3 px-6 text-gray-600 font-medium">Owner</th>
                  <th className="text-left py-3 px-6 text-gray-600 font-medium">Size</th>
                  <th className="text-left py-3 px-6 text-gray-600 font-medium">Last Modified</th>
                  <th className="text-left py-3 px-6 text-gray-600 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-amber-50 rounded">
                          {getFileIcon(doc.type)}
                        </div>
                        <span className="font-medium text-gray-900">{doc.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                        {doc.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-700">{doc.owner}</td>
                    <td className="py-4 px-6 text-gray-700">{doc.size}</td>
                    <td className="py-4 px-6 text-gray-700">{doc.lastModified}</td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        <button className="px-3 py-1.5 text-xs bg-amber-500 text-white rounded hover:bg-amber-600 transition-colors">
                          View
                        </button>
                        <button className="px-3 py-1.5 text-xs border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors">
                          Download
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filteredDocuments.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No documents found in this category</p>
          <button
            onClick={() => setDocumentFilter('all')}
            className="mt-4 px-4 py-2 text-amber-600 hover:text-amber-700 transition-colors"
          >
            View all documents
          </button>
        </div>
      )}

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Document Activity</h3>
          <FileText className="text-amber-600" size={20} />
        </div>
        
        <div className="space-y-3">
          {[
            { action: 'Uploaded', user: 'You', document: 'Deployment Checklist.md', time: '1 hour ago' },
            { action: 'Viewed', user: 'Alex Johnson', document: 'API Documentation v2.1.pdf', time: '2 hours ago' },
            { action: 'Downloaded', user: 'Maria Garcia', document: 'Design System Guide.fig', time: '3 hours ago' },
            { action: 'Shared', user: 'David Chen', document: 'Project Requirements.docx', time: '1 day ago' },
          ].map((activity, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 hover:bg-amber-50 rounded-lg transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 flex items-center justify-center text-white text-sm font-semibold">
                  {activity.user.charAt(0)}
                </div>
                <div>
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{activity.user}</span> {activity.action} {activity.document}
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
              <ChevronRight className="text-gray-400" size={16} />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );

  // ========== Main Render ==========
  const tabsConfig = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'tasks', label: 'My Tasks', icon: <CheckSquare className="w-5 h-5" /> },
    { id: 'collaboration', label: 'Collaboration', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'documents', label: 'Documents', icon: <FileText className="w-5 h-5" /> },
  ];

  const getTabContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'tasks': return renderTasks();
      case 'collaboration': return renderCollaboration();
      case 'documents': return renderDocuments();
      default: return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50/50 p-4 md:p-6">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-8 bg-gradient-to-b from-amber-500 to-amber-600 rounded-full"></div>
              <h1 className="text-2xl font-semibold text-gray-900">Team Member Dashboard</h1>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
                Frontend Developer
              </span>
            </div>
            <p className="text-gray-600">Focus on execution, collaboration, and productivity</p>
          </div>
          
          <div className="flex flex-col items-end">
            <div className="text-right mb-2">
              <p className="text-sm text-gray-500">Welcome back,</p>
              <p className="text-lg font-semibold text-gray-900">John Doe</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <UserCheck className="w-4 h-4" />
              <span>Active • Team: Engineering</span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Navigation Tabs */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mb-8"
      >
        <div className="flex overflow-x-auto pb-2">
          <div className="flex space-x-2">
            {tabsConfig.map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(tab.id as any)}
                className={`
                  flex items-center space-x-2 px-5 py-3 rounded-lg font-medium whitespace-nowrap
                  transition-all duration-200 border
                  ${activeTab === tab.id
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600 shadow-sm'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                  }
                `}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {getTabContent()}
        </motion.div>
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {renderTaskDetailModal()}
        {renderSubmissionModal()}
        {renderBlockNegotiateModal()}
      </AnimatePresence>
    </div>
  );
};

export default TeamMemberDashboard;