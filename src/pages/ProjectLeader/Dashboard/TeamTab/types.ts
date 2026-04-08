// @/pages/ProjectLeader/Dashboard/TeamTab/types.ts

// ==================== TEAM MEMBER TYPES ====================

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  roleDisplay?: string; // Formatted role for display
  department: string;
  email: string;
  phone?: string;
  joinDate?: string;
  lastActive?: string;
  skills: string[];
  availability: number;
  currentTasks: number;
  completedTasks: number;
  performance: number;
  status: 'active' | 'on-leave' | 'offline' | 'busy';
  avatarColor: string;
  workload?: {
    current: number;
    capacity: number;
    percentage: number;
    status: 'available' | 'manageable' | 'near-limit' | 'at-limit' | 'overloaded';
  };
  location?: string;
}

// ==================== DEPARTMENT TYPES ====================

export interface Department {
  id: string;
  name: string;
  description?: string;
  color: string;
  members: TeamMember[];
  subDepartments?: Department[];
  parentId?: string;
  isExpanded?: boolean;
  hodName?: string;
  hodRole?: string;
  hodAvatar?: string;
  memberCount?: number;
}

// ==================== JOIN REQUEST TYPES ====================

export interface JoinRequest {
  id: string;
  name: string;
  email: string;
  role: string;
  skills: string[];
  requestedAt: string;
  status: 'pending' | 'accepted' | 'rejected';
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
  _raw?: Record<string, unknown>;
}

// ==================== INVITATION TYPES ====================

export interface Invitation {
  id: string;
  name: string;
  email: string;
  role: string;
  roleCategory?: string; // NEW: Category from backend (TEAM, MANAGEMENT, etc.)
  invitedAt: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  avatarColor: string;
  invitedBy: string;
  expiresAt: string;
}

// ==================== API RESPONSE TYPES ====================

export interface ApiJoinRequest {
  id?: string;
  requestId?: string;
  senderProfile?: {
    fullName?: string;
    username?: string;
    email?: string;
    role?: string;
    skills?: string[] | string;
    phone?: string;
    phoneNumber?: string;
    location?: string;
    city?: string;
    country?: string;
    experience?: string;
    yearsOfExperience?: string;
    education?: string;
    qualification?: string;
    bio?: string;
    about?: string;
    description?: string;
    portfolio?: string;
    website?: string;
    github?: string;
    githubUrl?: string;
    linkedin?: string;
    linkedinUrl?: string;
    id?: string;
  };
  profile?: {
    fullName?: string;
    username?: string;
    email?: string;
    role?: string;
    skills?: string[] | string;
    phone?: string;
    phoneNumber?: string;
    location?: string;
    city?: string;
    country?: string;
    experience?: string;
    yearsOfExperience?: string;
    education?: string;
    qualification?: string;
    bio?: string;
    about?: string;
    description?: string;
    portfolio?: string;
    website?: string;
    github?: string;
    githubUrl?: string;
    linkedin?: string;
    linkedinUrl?: string;
    id?: string;
  };
  senderName?: string;
  senderId?: string;
  senderEmail?: string;
  role?: string;
  skills?: string[];
  createdAt?: string;
  status?: string;
  projectId?: string;
  project_id?: string;
}

// 🔥 UPDATED: ApiInvitation now includes roleData
export interface ApiInvitation {
  id: string;
  profile?: {
    Firstname?: string;
    lastname?: string;
    username?: string;
    email?: string;
  };
  role?: string;
  roleData?: {           // NEW: Backend now returns roleData
    role: string;        // The actual role value
    category: string;    // The category value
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

export interface ApiResponse {
  data?: {
    requests?: ApiJoinRequest[];
    data?: ApiJoinRequest[];
  };
}

// ==================== SEND INVITE PAYLOAD TYPES ====================

// 🔥 NEW: Invite payload types
export interface SendInvitePayload {
  projectId: string;
  role: string;           // REQUIRED: e.g., 'FRONTEND_DEV', 'BACKEND_DEV', etc.
  category: string;       // REQUIRED: e.g., 'TEAM', 'MANAGEMENT', 'STAKEHOLDER', 'EXTERNAL', 'CONTRACTOR'
  message?: string;       // Optional personal message
  username?: string;      // For internal invites (by username)
  email?: string;         // For external invites (by email)
}

// 🔥 NEW: Role options for dropdown
export interface RoleOption {
  value: string;
  label: string;
}

// 🔥 NEW: Category options for dropdown
export interface CategoryOption {
  value: string;
  label: string;
}

// 🔥 NEW: Invite type
export type InviteType = 'username' | 'email';

// ==================== SEARCH USER TYPES ====================

export interface SearchUser {
  id: string;
  username: string;
  fullName: string;
  email: React.ReactNode;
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

// ==================== COMPONENT PROPS TYPES ====================

export interface TeamTabProps {
  projectId: string;
}

export interface DepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; description: string; color: string }) => void;
  initialData?: { name: string; description: string; color: string };
}

export interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  departmentId: string;
  availableMembers: TeamMember[];
  onAddMember: (deptId: string, memberId: string) => void;
}

export interface MemberProfileModalProps {
  member: TeamMember;
  isOpen: boolean;
  onClose: () => void;
}

export interface JoinRequestModalProps {
  selectedRequest: JoinRequest;
  getRequestStatusColor: (status: JoinRequest['status']) => string;
  setShowRequestModal: (show: boolean) => void;
  handleAcceptRequest: (requestId: string) => void;
  handleRejectRequest: (requestId: string) => void;
  isResponding?: boolean;
}

// 🔥 UPDATED: InviteModalProps with new fields
export interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  onInviteSent?: () => void; // Optional callback after successful invite
}

// 🔥 NEW: InviteModalState for internal state management
export interface InviteModalState {
  searchQuery: string;
  searchResults: SearchUser[];
  selectedUser: SearchUser | null;
  inviteMessage: string;
  inviteSending: boolean;
  isSearching: boolean;
  searchError: string | null;
  selectedRole: string;
  selectedCategory: string;
  inviteType: InviteType;
  emailInput: string;
  emailError: string | null;
}

export interface TeamMemberCardProps {
  member: TeamMember;
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}

export interface TeamMembersGridProps {
  teamMembers: TeamMember[];
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}

export interface TeamMembersListProps {
  teamMembers: TeamMember[];
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}

// ==================== VIEW MODE TYPES ====================

export type ViewLevel = 'departments' | 'department-members' | 'member-dashboard';
export type DisplayMode = 'list' | 'tree';
export type ListSubMode = 'grid' | 'table';

// ==================== WORKLOAD TYPES ====================

export type WorkloadStatus = 'available' | 'manageable' | 'near-limit' | 'at-limit' | 'overloaded';

export interface Workload {
  current: number;
  capacity: number;
  percentage: number;
  status: WorkloadStatus;
}

// ==================== CONSTANTS ====================

// 🔥 NEW: Role options constant
export const ROLE_OPTIONS: RoleOption[] = [
  { value: 'FRONTEND_DEV', label: 'Frontend Developer' },
  { value: 'BACKEND_DEV', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEV', label: 'Fullstack Developer' },
  { value: 'UX_DESIGNER', label: 'UX Designer' },
  { value: 'QA_ENGINEER', label: 'QA Engineer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps Engineer' },
  { value: 'SENIOR_DEV', label: 'Senior Developer' },
  { value: 'PRODUCT_MANAGER', label: 'Product Manager' },
  { value: 'TEAM_LEAD', label: 'Team Lead' },
  { value: 'TEAM_MEMBER', label: 'Team Member' },
];

// 🔥 NEW: Category options constant
export const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: 'TEAM', label: 'Team Member' },
  { value: 'MANAGEMENT', label: 'Management' },
  { value: 'STAKEHOLDER', label: 'Stakeholder' },
  { value: 'EXTERNAL', label: 'External' },
  { value: 'CONTRACTOR', label: 'Contractor' },
];

// ==================== UTILITY FUNCTIONS TYPES ====================

export type FormatRoleDisplay = (role: string | undefined) => string;
export type GenerateAvatarColor = (name: string) => string;
export type GetInitials = (name: string) => string;
export type HandleApiError = (error: unknown, defaultMessage: string) => string;