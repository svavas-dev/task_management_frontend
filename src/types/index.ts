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

export interface ProjectAnalytics {
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  tasksByCategory: Record<TaskCategory, number>;
  memberContributions: Array<{
    userId: string;
    taskCount: number;
    completedCount: number;
  }>;
}

/* =========================================================
   EVENT MANAGEMENT INTEGRATED TYPES
========================================================= */

export interface Event {
  id: string;
  client_id: string;
  name: string;
  description: string;
  theme?: string | null;
  type: string;
  event_mode: 'online' | 'offline' | 'hybrid';
  cover_image: string | null;
  banner_image: string | null;
  rules: string | null;
  registration_fields: any | null;
  evaluation_rubrics: any | null;
  rounds: any | null;
  start_date: string;
  end_date: string;
  registration_start_date?: string | null;
  registration_end_date?: string | null;
  is_configured?: boolean;
  created_at: string;
  updated_at: string;
  budget_limit?: number;
  max_registrations?: number;
  dept?: string | null;
  venue_id?: string | null;
  coordinator_id?: string | null;
  guidelines?: any | null;
  volunteer_roles?: any | null;
  volunteers?: any | null;
  status?: string;
  is_judging_active?: boolean;
  institution_name?: string | null;
  institute_logo?: string | null;
  event_logo?: string | null;
  logo_url?: string | null;
  purpose?: string | null;
  scope?: string | null;
  goals?: string | null;
  outcomes_planned?: string | null;
  spoc_name?: string | null;
  spoc_designation?: string | null;
  spoc_email?: string | null;
  spoc_phone?: string | null;
  venue_name?: string | null;
  venue_city?: string | null;
  min_team_size?: number;
  max_team_size?: number;
  require_female_member?: boolean;
  min_female_count?: number;
}

export interface Challenge {
  id: string;
  event_id: string;
  title: string;
  description: string;
  track: string | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  submitting_entity: string | null;
  max_teams: number | null;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  event_id: string;
  challenge_id: string | null;
  name: string;
  invite_code: string;
  submission_url: string | null;
  submission_pitch: string | null;
  submission_repo: string | null;
  logo_url: string | null;
  bio: string | null;
  skills: string[] | null;
  status: 'pending' | 'approved' | 'rejected' | 'disqualified' | string;
  availability: any | null;
  created_at: string;
  updated_at: string;
  TeamMembers?: TeamMember[];
  mentor_id?: string | null;
  mentor_name?: string | null;
  mentor_email?: string | null;
  mentor_status?: 'seeking' | 'invited' | 'assigned' | 'declined' | string | null;
  mentor_invitation?: any;
  faculty_mentor?: any;
  mentor?: any;
  Challenge?: any;
  ps_title?: string;
  [key: string]: any;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  is_leader: boolean;
  User?: any;
}

export interface QAThread {
  id: string;
  event_id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  is_resolved: boolean;
  author?: { display_name: string; email: string };
  QAReplies?: QAReply[];
  created_at: string;
}

export interface QAReply {
  id: string;
  thread_id: string;
  user_id: string;
  content: string;
  is_official: boolean;
  replier?: { display_name: string; role: string };
  created_at: string;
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