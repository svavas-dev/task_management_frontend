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

// Performance Dashboard Types
export interface MemberPerformanceData {
  memberId: string;
  memberName: string;
  role: string;
  department: string;
  avatarColor: string;
  joinDate: string;
  
  accountability: {
    completionRate: number;
    onTimeDeliveryRate: number;
    missedDeadlines: number;
    carriedForwardWork: number;
    renegedCommitments: number;
    reliabilityScore: number;
    trendData: Array<{ month: string; completionRate: number; onTimeDelivery: number }>;
  };
  
  workload: {
    totalAssigned: number;
    inProgress: number;
    completed: number;
    blocked: number;
    rejected: number;
    csfsContribution: number;
    tasksByPriority: { high: number; medium: number; low: number };
    workloadTrend: Array<{ month: string; assigned: number; completed: number }>;
    distributionByType: Array<{ name: string; value: number; color: string }>;
  };
  
  quality: {
    submissionRate: number;
    reworkRate: number;
    avgReworkCycles: number;
    firstTimeAcceptance: number;
    bugEscapeRate: number;
    qualityScore: number;
    impactScore: number;
    reworkBreakdown: { minor: number; moderate: number; major: number };
    trendData: Array<{ month: string; reworkRate: number; qualityScore: number }>;
  };
  
  collaboration: {
    whiteboardSessions: number;
    chatMessages: number;
    standupParticipation: number;
    meetingsAttended: number;
    knowledgeSharing: number;
    peerReviews: number;
    collaborationScore: number;
    trendData: Array<{ month: string; participation: number; contributions: number }>;
  };
  
  communication: {
    updateFrequency: number;
    issueFlaggingRate: number;
    negotiationsRaised: number;
    responseTime: number;
    clarityScore: number;
    proactiveAlerts: number;
    communicationScore: number;
    trendData: Array<{ month: string; updates: number; issuesFlagged: number }>;
  };
  
  executiveSummary: {
    overallScore: number;
    strengths: string[];
    improvements: string[];
    riskLevel: 'Low' | 'Medium' | 'High';
    recommendation: string;
    kpiSummary: Array<{ label: string; value: number; target: number; trend: 'up' | 'down' | 'stable' }>;
  };
}

export interface MemberPerformanceDashboardProps {
  member: TeamMember;
  department: Department;
  onClose: () => void;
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
  MemberPerformanceData: {} as MemberPerformanceData,
  MemberPerformanceDashboardProps: {} as MemberPerformanceDashboardProps,
};

export default types;