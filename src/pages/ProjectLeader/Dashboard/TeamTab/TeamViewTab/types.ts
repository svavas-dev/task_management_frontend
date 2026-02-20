// ==================== TYPES ====================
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

export interface TeamViewTabProps {
  projectId: string;
}

// JoinRequestsSection Props
export interface JoinRequestsSectionProps {
  joinRequests: JoinRequest[];
  invitations: Invitation[];
  getRequestStatusColor: (status: JoinRequest['status']) => string;
  getInvitationStatusColor: (status: Invitation['status']) => string;
  handleViewRequest: (request: JoinRequest) => void;
  activeSubTab: 'requests' | 'invitations';
  setActiveSubTab: (tab: 'requests' | 'invitations') => void;
  isLoading?: boolean;
  onRefresh?: () => void;
}

// TeamMemberCard Props
export interface TeamMemberCardProps {
  member: TeamMember;
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}

// TeamMembersGrid Props
export interface TeamMembersGridProps {
  teamMembers: TeamMember[];
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}

// TeamMembersList Props
export interface TeamMembersListProps {
  teamMembers: TeamMember[];
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}

// JoinRequestModal Props
export interface JoinRequestModalProps {
  selectedRequest: JoinRequest;
  getRequestStatusColor: (status: JoinRequest['status']) => string;
  setShowRequestModal: (show: boolean) => void;
  handleAcceptRequest: (requestId: string) => void;
  handleRejectRequest: (requestId: string) => void;
  isResponding?: boolean;
}

// MemberProfileModal Props
export interface MemberProfileModalProps {
  member: TeamMember;
  isOpen: boolean;
  onClose: () => void;
}