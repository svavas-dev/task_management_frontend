export type ProjectRole = 'leader' | 'co_leader' | 'member' | 'mentor';

export interface ProjectMember {
  id: string;
  name: string;
  email: string;
  role: ProjectRole;
  avatar: string;
  joinedAt: string;
  tasksAssigned: number;
  tasksCompleted: number;
}

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: 'backlog' | 'assigned' | 'in_progress' | 'under_review' | 'completed' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigneeIds: string;
  assigneeName: string;
  dueDate: string;
  estimatedEffort: number;
  actualEffort?: number;
  projectId: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: 'upcoming' | 'in_progress' | 'completed' | 'delayed';
  tasksCount: number;
  completedTasks: number;
}

export interface ProjectMetrics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  teamMembers: number;
  activeMentors: number;
  progressPercentage: number;
  avgTaskCompletionTime: number;
  budgetUtilization: number;
}

export interface ProjectDiscussion {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: string;
  isMentor: boolean;
  replies: number;
}

export interface ProjectResource {
  id: string;
  name: string;
  type: 'document' | 'design' | 'code' | 'meeting' | 'other';
  uploadedBy: string;
  uploadedAt: string;
  size: string;
  url: string;
}