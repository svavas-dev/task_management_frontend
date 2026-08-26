import React from "react";

// Base Project Types
export interface BaseProject {
  id: string;
  projectTitle: string;
  Teamname: string;
  projectCategory: string;
  memberCount: number;
  progress?: number;
  status?: string;
}

// Remove index signature to fix type errors
export interface DashboardProject extends BaseProject {
  // Add any additional dashboard-specific fields here
  description?: string;
  technologies?: string[];
  members?: Array<{ 
    id?: string;
    name: string; 
    role: string;
    email?: string;
    avatar?: string;
  }>;
  [key: string]: string | number | boolean | undefined | object | unknown[]; // More flexible index signature
}

// Task Types
export interface Task {
  id: string;
  projectId?: string;
  title: string;
  description: string;
  expectedOutcome: string[];
  status: "assigned" | "accepted" | "in-progress" | "under-review" | "completed";
  priority: "low" | "medium" | "high";
  assignee: string;
  assigneeIds: string[];
  startDate: string;
  deadline: string;
  duration: number;
  csfId: string;
  createdAt: string;
  tags: string[];
}

// ============ INVITATION & JOIN REQUEST TYPES ============

// Base interface for all project interactions
export interface BaseProjectInteraction {
  id: string;
  projectId: string;
  projectTitle: string;
  projectName?: string;
  Teamname: string;
  teamName?: string;
  projectCategory: string;
  category?: string;
  memberCount: number;
  teamSize?: number;
  status: "pending" | "accepted" | "rejected" | "declined";
  createdAt?: string;
  sentAt?: string;
  invitedAt?: string;
  message?: string;
  description?: string;
}

// JOIN REQUESTS - Sent by user to join a project
export interface JoinRequest extends BaseProjectInteraction {
  // Join request specific fields
  userId?: string;
  userName?: string;
  userEmail?: string;
  requestedRole?: string;
  // Override status types for join requests
  status: "pending" | "accepted" | "rejected";
}

// INVITATIONS - Received by user to join a project
export interface Invitation extends BaseProjectInteraction {
  // Invitation specific fields
  invitedBy: string;
  senderName?: string;
  inviterId?: string;
  role: string;
  status: "pending" | "accepted" | "declined";
}

// ============ SEARCH & PROJECT DETAILS ============

export interface SearchResult {
  id: string;
  projectTitle: string;
  projectName?: string;
  Teamname: string;
  teamName?: string;
  createdAt?: string;
  projectCategory?: string;
  category?: string;
  memberCount?: number;
  teamSize?: number;
}

export interface ProjectDetails {
  id: string;
  projectTitle: string;
  projectName?: string;
  Teamname: string;
  teamName?: string;
  projectCategory: string;
  category?: string;
  createdAt: string;
  description?: string;
  members?: Array<{ 
    id?: string;
    name: string; 
    role: string;
    email?: string;
    avatar?: string;
  }>;
  technologies?: string[];
  owner?: {
    id: string;
    name: string;
    email: string;
  };
  teamLead?: {
    id: string;
    name: string;
  };
}

// ============ MODAL PROPS ============

export interface HeaderProps {
  setShowJoinModal: (show: boolean) => void;
  setShowCreateModal: (show: boolean) => void;
}

export interface EmptyStateProps {
  setShowJoinModal: (show: boolean) => void;
  setShowCreateModal: (show: boolean) => void;
  isProfileComplete?: boolean;
  setUserHasProjects?: (value: boolean) => void;
  refreshProjects?: () => Promise<void>;
}

export interface ProjectsSectionProps {
  projects: DashboardProject[];
  events?: any[];
  navigate: (path: string) => void;
  setShowCreateModal: (show: boolean) => void;
  onProjectClick: (project: DashboardProject) => void;
  onEventClick?: (event: any) => void;
}

export interface InvitationsSectionProps {
  // Join requests sent by the user
  sentInvitations: JoinRequest[];
  // Invitations received by the user
  receivedInvitations: Invitation[];
  onProjectClick: (project: JoinRequest | Invitation) => void;
  onAcceptInvitation?: (invitationId: string) => Promise<void>;
  onRejectInvitation?: (invitationId: string) => Promise<void>;
  onCancelRequest?: (requestId: string) => Promise<void>;
}

export interface TaskStatsProps {
  tasks: Task[];
  onRefreshTasks?: () => Promise<void>;
}

export interface KanbanViewProps {
  tasks: Task[];
  handleTaskClick: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
  getStatusIcon: (status: Task["status"]) => React.ReactNode;
}

export interface StatusTabViewsProps {
  tasks: Task[];
  handleTaskClick: (taskId: string) => Promise<void>;
  getPriorityColor: (priority: Task["priority"]) => string;
}

export interface ProjectDetailsModalProps {
  project: DashboardProject | JoinRequest | Invitation | null;
  isOpen: boolean;
  onClose: () => void;
  type: "myProject" | "joinRequest" | "invitation";
}

export interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Make all the old props optional since the modal will now manage its own state
  teamName?: string;
  setTeamName?: (name: string) => void;
  projectTitle?: string;
  setProjectTitle?: (title: string) => void;
  projectCategory?: string;
  setProjectCategory?: (category: string) => void;
  isCreating?: boolean;
  setIsCreating?: (creating: boolean) => void;
  handleCreateProjectSubmit?: () => Promise<void>;
  // New props
  setUserHasProjects?: (value: boolean) => void;
  refreshProjects?: () => Promise<void>;
}

export interface JoinProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  isJoining: boolean;
  setIsJoining: (joining: boolean) => void;
  setUserHasProjects?: (hasProjects: boolean) => void;
}

// ============ API TYPES ============

export interface ApiTask {
  id: string;
  title: string;
  description?: string;
  expectedOutcome?: string[];
  status?: string;
  priority?: string;
  assigneeIds: string;
  startDate: string;
  deadline: string;
  duration?: number;
  csfId?: string;
  createdAt: string;
  tags?: string[];
}

export interface ApiJoinRequest {
  id: string;
  projectId: string;
  userId: string;
  message?: string;
  status: "pending" | "accepted" | "rejected";
  requestedRole?: string;
  createdAt: string;
  updatedAt?: string;
  // Populated fields
  project?: {
    id: string;
    title: string;
    teamName: string;
    category: string;
    memberCount: number;
  };
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface ApiInvitation {
  id: string;
  projectId: string;
  inviterId: string;
  inviteeId: string;
  role: string;
  message?: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
  updatedAt?: string;
  // Populated fields
  project?: {
    id: string;
    title: string;
    teamName: string;
    category: string;
    memberCount: number;
  };
  inviter?: {
    id: string;
    name: string;
    email: string;
  };
  invitee?: {
    id: string;
    name: string;
    email: string;
  };
}

// ============ UTILITY FUNCTIONS ============

// Define a proper type for the API response data
export interface ApiJoinRequestData {
  id?: string;
  _id?: string;
  projectId?: string;
  project?: {
    id?: string;
    title?: string;
    teamName?: string;
    category?: string;
    memberCount?: number;
  };
  projectTitle?: string;
  projectName?: string;
  Teamname?: string;
  teamName?: string;
  projectCategory?: string;
  category?: string;
  memberCount?: number;
  teamSize?: number;
  status?: string;
  createdAt?: string;
  sentAt?: string;
  message?: string;
  userId?: string;
  user?: {
    id?: string;
    name?: string;
    email?: string;
  };
  userName?: string;
  userEmail?: string;
  requestedRole?: string;
  role?: string;
}

export interface ApiInvitationData {
  id?: string;
  _id?: string;
  projectId?: string;
  project?: {
    id?: string;
    title?: string;
    teamName?: string;
    category?: string;
    memberCount?: number;
  };
  projectTitle?: string;
  projectName?: string;
  Teamname?: string;
  teamName?: string;
  projectCategory?: string;
  category?: string;
  memberCount?: number;
  teamSize?: number;
  status?: string;
  createdAt?: string;
  sentAt?: string;
  invitedAt?: string;
  message?: string;
  invitedBy?: string;
  senderName?: string;
  inviter?: {
    id?: string;
    name?: string;
    email?: string;
  };
  inviterId?: string;
  role?: string;
}

// Helper to normalize JoinRequest from various API response formats
export function normalizeJoinRequest(data: ApiJoinRequestData): JoinRequest {
  return {
    id: data.id || data._id || "",
    projectId: data.projectId || data.project?.id || "",
    projectTitle: data.projectTitle || data.project?.title || data.projectName || "Untitled Project",
    projectName: data.projectName || data.project?.title,
    Teamname: data.Teamname || data.teamName || data.project?.teamName || "Unknown Team",
    teamName: data.teamName || data.project?.teamName,
    projectCategory: data.projectCategory || data.category || data.project?.category || "Uncategorized",
    category: data.category || data.project?.category,
    memberCount: data.memberCount || data.teamSize || data.project?.memberCount || 0,
    teamSize: data.teamSize || data.project?.memberCount,
    status: (data.status as "pending" | "accepted" | "rejected") || "pending",
    createdAt: data.createdAt || data.sentAt,
    sentAt: data.sentAt || data.createdAt,
    message: data.message || "",
    userId: data.userId || data.user?.id,
    userName: data.userName || data.user?.name,
    userEmail: data.userEmail || data.user?.email,
    requestedRole: data.requestedRole || data.role,
  };
}

// Helper to normalize Invitation from various API response formats
export function normalizeInvitation(data: ApiInvitationData): Invitation {
  return {
    id: data.id || data._id || "",
    projectId: data.projectId || data.project?.id || "",
    projectTitle: data.projectTitle || data.project?.title || data.projectName || "Untitled Project",
    projectName: data.projectName || data.project?.title,
    Teamname: data.Teamname || data.teamName || data.project?.teamName || "Unknown Team",
    teamName: data.teamName || data.project?.teamName,
    projectCategory: data.projectCategory || data.category || data.project?.category || "Uncategorized",
    category: data.category || data.project?.category,
    memberCount: data.memberCount || data.teamSize || data.project?.memberCount || 0,
    teamSize: data.teamSize || data.project?.memberCount,
    status: (data.status as "pending" | "accepted" | "declined") || "pending",
    createdAt: data.createdAt || data.sentAt || data.invitedAt,
    sentAt: data.sentAt || data.createdAt,
    invitedAt: data.invitedAt || data.createdAt,
    message: data.message || "",
    invitedBy: data.invitedBy || data.senderName || data.inviter?.name || "Unknown",
    senderName: data.senderName || data.inviter?.name,
    inviterId: data.inviterId || data.inviter?.id,
    role: data.role || "Member",
  };
}