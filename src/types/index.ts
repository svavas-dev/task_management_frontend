// User types
export type UserRole = 
  | 'project_leader' 
  | 'project_co_leader' 
  | 'project_member' 
  | 'industry_mentor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  projects: string[];
}

export interface ProjectMember extends Omit<User, 'projects'> {
  joinedAt: Date;
  permissions: string[];
}

// Task types
export type TaskStatus = 
  | 'backlog' 
  | 'assigned' 
  | 'in_progress' 
  | 'under_review' 
  | 'completed' 
  | 'blocked' 
  | 'changes_requested' 
  | 'reopened';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskCategory = 
  | 'development' 
  | 'research' 
  | 'documentation' 
  | 'design' 
  | 'testing' 
  | 'meeting' 
  | 'other';

// Fix: Replace 'any' with proper types
export type ActivityDetails = {
  field?: string;
  oldValue?: string | number | Date | string[];
  newValue?: string | number | Date | string[];
  reason?: string;
  files?: Array<{ name: string; url: string }>;
};

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  creatorId: string;
  assignedTo: string[];
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  startDate: Date;
  dueDate: Date;
  estimatedEffort: number;
  actualEffort?: number;
  attachments: Attachment[];
  mentorFeedback: MentorFeedback[];
  comments: Comment[];
  activityLog: ActivityLogEntry[];
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  uploadedBy: string;
  uploadedAt: Date;
}

export interface MentorFeedback {
  id: string;
  mentorId: string;
  content: string;
  suggestions: string[];
  isAddressed: boolean;
  createdAt: Date;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  attachments?: Attachment[];
  createdAt: Date;
  updatedAt?: Date;
}

export interface ActivityLogEntry {
  id: string;
  userId: string;
  action: string;
  timestamp: Date;
  details: ActivityDetails;
}

export interface CreateTaskDto {
  title: string;
  description: string;
  assignedTo: string[];
  category: TaskCategory;
  priority: TaskPriority;
  startDate: Date;
  dueDate: Date;
  estimatedEffort: number;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  assignedTo?: string[];
  category?: TaskCategory;
  priority?: TaskPriority;
  status?: TaskStatus;
  startDate?: Date;
  dueDate?: Date;
  estimatedEffort?: number;
  actualEffort?: number;
}

// Project types
export interface Project {
  id: string;
  name: string;
  description: string;
  leaderId: string;
  coLeaderId?: string;
  members: string[];
  mentors: string[];
  tasks: string[];
  status: 'active' | 'completed' | 'archived';
  startDate: Date;
  deadline?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectWithDetails extends Project {
  leader: User;
  coLeader?: User;
  memberDetails: User[];
  mentorDetails: User[];
  taskDetails: Task[];
}