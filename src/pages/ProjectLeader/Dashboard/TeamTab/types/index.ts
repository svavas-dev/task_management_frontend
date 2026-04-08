// types/index.ts
import { ReactNode } from 'react';

// ==================== TYPE EXPORTS ====================
export type MemberRole = 'frontend' | 'backend' | 'fullstack' | 'ux' | 'qa' | 'devops' | 'senior' | 'product' | 'design' | 'engineering';
export type WorkloadStatus = 'available' | 'manageable' | 'near-limit' | 'at-limit' | 'overloaded';
export type JoinRequestStatus = 'pending' | 'accepted' | 'rejected';
export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';
export type ViewLevel = 'departments' | 'department-members' | 'member-dashboard';
export type DisplayMode = 'list' | 'tree';
export type ListSubMode = 'grid' | 'table';

// ==================== INTERFACE EXPORTS ====================
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  roleDisplay: string;
  workload: {
    current: number;
    capacity: number;
    percentage: number;
    status: WorkloadStatus;
  };
  skills: string[];
  avatarColor: string;
  department: string;
  phone?: string;
  location?: string;
  joinDate?: string;
  lastActive?: string;
  availability: number;
  currentTasks: number;
  completedTasks: number;
  performance: number;
  status: 'active' | 'on-leave' | 'offline' | 'busy';
}

export interface Department {
  id: string;
  name: string;
  hodName: string;
  hodRole?: string;
  hodAvatar?: string;
  memberCount: number;
  description?: string;
  color: string;
  members: TeamMember[];
}

export interface JoinRequest {
  id: string;
  name: string;
  email: string;
  role: string;
  skills: string[];
  requestedAt: string;
  status: JoinRequestStatus;
  avatarColor: string;
  phone?: string;
  location?: string;
  experience?: string;
  education?: string;
  bio?: string;
  portfolio?: string;
  github?: string;
  linkedin?: string;
  projectId?: string;
  userId?: string;
}

export interface Invitation {
  id: string;
  name: string;
  email: string;
  role: string;
  invitedAt: string;
  status: InvitationStatus;
  avatarColor: string;
  invitedBy: string;
  expiresAt: string;
}

export interface SearchUser {
  id: string;
  username: string;
  fullName: string;
  email: ReactNode;
  avatarColor?: string;
  role?: string;
  department?: string;
  bio?: string;
  location?: string;
  skills?: string[];
  github?: string;
  linkedin?: string;
  portfolio?: string;
}

export interface ApiJoinRequest {
  id?: string;
  requestId?: string;
  senderProfile?: Record<string, any>;
  profile?: Record<string, any>;
  senderName?: string;
  senderId?: string;
  senderEmail?: string;
  role?: string;
  skills?: string[] | string;
  createdAt?: string;
  status?: string;
  projectId?: string;
  project_id?: string;
}

export interface ApiInvitation {
  id: string;
  profile?: {
    Firstname?: string;
    lastname?: string;
    username?: string;
    email?: string;
  };
  role?: string;
  roleData?: {
    role: string;
    category: string;
  };
  createdAt?: string;
  status?: string;
  projectId?: string;
}

export interface ApiMember {
  id: string;
  name?: string;
  role?: string;
  department?: string;
  email?: string;
  joinedAt?: string;
}

export interface TeamTabProps {
  projectId: string;
}

// Also export everything as default for compatibility
const types = {
  MemberRole: {} as MemberRole,
  WorkloadStatus: {} as WorkloadStatus,
  JoinRequestStatus: {} as JoinRequestStatus,
  InvitationStatus: {} as InvitationStatus,
  ViewLevel: {} as ViewLevel,
  DisplayMode: {} as DisplayMode,
  ListSubMode: {} as ListSubMode,
  TeamMember: {} as TeamMember,
  Department: {} as Department,
  JoinRequest: {} as JoinRequest,
  Invitation: {} as Invitation,
  SearchUser: {} as SearchUser,
  ApiJoinRequest: {} as ApiJoinRequest,
  ApiInvitation: {} as ApiInvitation,
  ApiMember: {} as ApiMember,
  TeamTabProps: {} as TeamTabProps,
};

export default types;