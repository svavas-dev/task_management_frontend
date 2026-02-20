// @/pages/ProjectLeader/Dashboard/TeamTab/types.ts
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  joinDate: string;
  skills: string[];
  availability: number;
  currentTasks: number;
  completedTasks: number;
  performance: number;
  status: 'active' | 'on-leave' | 'offline' | 'busy';
  avatarColor: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  color: string;
  members: TeamMember[];
  subDepartments?: Department[];
  parentId?: string;
  isExpanded?: boolean;
}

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

export interface Invitation {
  id: string;
  name: string;
  email: string;
  role: string;
  invitedAt: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  avatarColor: string;
  invitedBy: string;
  expiresAt: string;
}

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

export interface ApiResponse {
  data?: {
    requests?: ApiJoinRequest[];
    data?: ApiJoinRequest[];
  };
}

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

export interface InviteModalProps {
  inviteUsername: string;
  setInviteUsername: (username: string) => void;
  inviteMessage: string;
  setInviteMessage: (message: string) => void;
  inviteSending: boolean;
  setShowInviteModal: (show: boolean) => void;
  handleSendInvite: () => void;
  projectId: string;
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