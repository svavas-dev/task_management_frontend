// @/pages/ProjectLeader/Dashboard/TeamTab/index.tsx

import React, { useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UserPlus, Send, Search, X, Mail, Phone, MapPin, 
  Briefcase, Github, Linkedin, Globe, User, ChevronRight,
  MessageCircle, Calendar, 
  CheckCircle, LayoutGrid, List
} from 'lucide-react';
import { sendInviteByUsername } from '@/services/pis.service';
import { searchUsers as searchUsersApi } from '@/services/auth.service';
import { 
  getReceivedProjectRequests, 
  respondToProjectRequest, 
  getSentProjectInvites,
  getallprojectmembers 
} from '@/services/pis.service';
import debounce from 'lodash/debounce';

// ==================== COLOR THEME ====================
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.05)",
  highlight: "rgba(139, 105, 73, 0.08)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
};

// ==================== TYPES ====================

interface TeamTabProps {
  projectId: string;
}

// Team Member Types
type MemberStatus = 'active' | 'away' | 'busy' | 'offline' | 'ooo' | 'sick';
type MemberRole = 'frontend' | 'backend' | 'fullstack' | 'ux' | 'qa' | 'devops' | 'senior';
type WorkloadStatus = 'available' | 'manageable' | 'near-limit' | 'at-limit' | 'overloaded';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  roleDisplay: string;
  status: MemberStatus;
  statusDisplay: string;
  workload: {
    current: number;
    capacity: number;
    percentage: number;
    status: WorkloadStatus;
  };
  skills: string[];
  avatarColor: string;
  department?: string;
  phone?: string;
  location?: string;
  joinDate?: string;
  lastActive?: string;
}

// Join Request Types
type JoinRequestStatus = 'pending' | 'accepted' | 'rejected';

interface JoinRequest {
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

// Invitation Types
type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';

interface Invitation {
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

// Search User Types
interface SearchUser {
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

// API Response Types
interface ApiJoinRequest {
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

interface ApiInvitation {
  id: string;
  profile?: {
    Firstname?: string;
    lastname?: string;
    username?: string;
    email?: string;
  };
  role?: string;
  createdAt?: string;
  status?: string;
  projectId?: string;
}

interface ApiMember {
  id: string;
  name?: string;
  role?: string;
  department?: string;
  email?: string;
  joinedAt?: string;
  status?: string;
}

// ==================== HELPER FUNCTIONS ====================

const generateAvatarColor = (name: string): string => {
  if (!name) return colors.primary;
  const colorValues = [
    colors.primary, colors.primaryLight, colors.primaryDark,
    colors.accentWarm, colors.accentCool, colors.success,
    colors.warning, colors.danger
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colorValues[Math.abs(hash) % colorValues.length];
};

const getInitials = (name: string): string => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

const mapRequestStatus = (status: string | undefined): JoinRequestStatus => {
  if (!status) return 'pending';
  const upper = status.toUpperCase();
  if (upper === 'ACCEPTED' || upper === 'APPROVED') return 'accepted';
  if (upper === 'REJECTED' || upper === 'DECLINED') return 'rejected';
  return 'pending';
};

const getStatusIcon = (status: MemberStatus): React.ReactNode => {
  switch (status) {
    case 'active': return <div className="w-2.5 h-2.5 rounded-full bg-green-500" />;
    case 'away': return <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />;
    case 'busy': return <div className="w-2.5 h-2.5 rounded-full bg-red-500" />;
    case 'offline': return <div className="w-2.5 h-2.5 rounded-full bg-gray-400" />;
    case 'ooo': return <div className="w-2.5 h-2.5 rounded-full bg-purple-500" />;
    case 'sick': return <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />;
    default: return <div className="w-2.5 h-2.5 rounded-full bg-gray-400" />;
  }
};

const getWorkloadColor = (status: WorkloadStatus): string => {
  switch (status) {
    case 'available': return colors.success;
    case 'manageable': return colors.success;
    case 'near-limit': return colors.warning;
    case 'at-limit': return colors.warning;
    case 'overloaded': return colors.danger;
    default: return colors.textTertiary;
  }
};

const getWorkloadEmoji = (status: WorkloadStatus): string => {
  switch (status) {
    case 'available': return '✅';
    case 'manageable': return '✅';
    case 'near-limit': return '⚠️';
    case 'at-limit': return '⚠️';
    case 'overloaded': return '🔴';
    default: return '•';
  }
};

// ==================== MAIN COMPONENT ====================

const TeamTab: React.FC<TeamTabProps> = ({ projectId }) => {
  // Team Directory State
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState<boolean>(true);
  
  // Join Requests State
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loadingRequests, setLoadingRequests] = useState<boolean>(true);
  const [activeRequestTab, setActiveRequestTab] = useState<'requests' | 'invitations'>('requests');
  const [selectedRequest, setSelectedRequest] = useState<JoinRequest | null>(null);
  const [showRequestModal, setShowRequestModal] = useState<boolean>(false);
  const [isRespondingToRequest, setIsRespondingToRequest] = useState<boolean>(false);
  
  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState<boolean>(false);
  
  // Filter/Search State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // ==================== DATA FETCHING ====================

  // Fetch Team Members
  useEffect(() => {
    const fetchTeamMembers = async () => {
      if (!projectId) return;
      
      setLoadingMembers(true);
      try {
        const res = await getallprojectmembers(projectId);
        const apiMembers = res as ApiMember[];
        
        const formatted: TeamMember[] = apiMembers.map((m: ApiMember, index: number) => {
          const roles: MemberRole[] = ['frontend', 'backend', 'fullstack', 'ux', 'qa', 'devops', 'senior'];
          const statuses: MemberStatus[] = ['active', 'away', 'busy', 'offline', 'ooo', 'sick'];
          const randomWorkload = Math.floor(Math.random() * 6) + 10; // 10-15 tasks
          
          let workloadStatus: WorkloadStatus = 'manageable';
          if (randomWorkload >= 15) workloadStatus = 'at-limit';
          if (randomWorkload >= 16) workloadStatus = 'overloaded';
          if (randomWorkload <= 11) workloadStatus = 'available';
          
          return {
            id: m.id || `member-${index}`,
            name: m.name || `Team Member ${index + 1}`,
            email: m.email || `member${index + 1}@example.com`,
            role: roles[index % roles.length],
            roleDisplay: m.role || 
              (roles[index % roles.length] === 'frontend' ? 'Frontend Developer' :
               roles[index % roles.length] === 'backend' ? 'Backend Developer' :
               roles[index % roles.length] === 'fullstack' ? 'Full Stack Developer' :
               roles[index % roles.length] === 'ux' ? 'UX Designer' :
               roles[index % roles.length] === 'qa' ? 'QA Engineer' :
               roles[index % roles.length] === 'devops' ? 'DevOps Engineer' : 'Senior Developer'),
            status: statuses[index % statuses.length],
            statusDisplay: statuses[index % statuses.length].charAt(0).toUpperCase() + 
                          statuses[index % statuses.length].slice(1),
            workload: {
              current: randomWorkload,
              capacity: 15,
              percentage: Math.round((randomWorkload / 15) * 100),
              status: workloadStatus,
            },
            skills: ['React', 'TypeScript', 'Node.js', 'Python'].slice(0, Math.floor(Math.random() * 3) + 1),
            avatarColor: generateAvatarColor(m.name || `Member ${index}`),
            department: m.department || 'Engineering',
            joinDate: m.joinedAt || new Date().toISOString(),
            lastActive: new Date(Date.now() - Math.random() * 3600000).toISOString(),
          };
        });
        
        setTeamMembers(formatted);
      } catch (error) {
        console.error('Failed to fetch team members:', error);
      } finally {
        setLoadingMembers(false);
      }
    };
    
    fetchTeamMembers();
  }, [projectId]);

  // Fetch Received Join Requests
  const fetchReceivedRequests = useCallback(async () => {
    if (!projectId) return;
    
    setLoadingRequests(true);
    try {
      const response = await getReceivedProjectRequests();
      let requestsData = (response.data?.requests || response.data?.data || []) as ApiJoinRequest[];
      
      requestsData = requestsData.filter((request: ApiJoinRequest) => 
        request.projectId === projectId || request.project_id === projectId
      );
      
      const transformed: JoinRequest[] = requestsData.map((request: ApiJoinRequest) => {
        const profile = request.senderProfile || request.profile || {};
        
        let skillsArray: string[] = [];
        if (Array.isArray(profile.skills)) skillsArray = profile.skills;
        else if (typeof profile.skills === 'string') skillsArray = [profile.skills];
        else if (Array.isArray(request.skills)) skillsArray = request.skills;
        
        return {
          id: request.id || request.requestId || `req-${Date.now()}`,
          name: profile.fullName || profile.username || request.senderName || 'Unknown User',
          email: profile.email || request.senderEmail || '',
          role: request.role || profile.role || 'Team Member',
          skills: skillsArray,
          requestedAt: request.createdAt ? new Date(request.createdAt).toISOString().split('T')[0] : 
                      new Date().toISOString().split('T')[0],
          status: mapRequestStatus(request.status),
          avatarColor: generateAvatarColor(profile.fullName || profile.username || ''),
          phone: profile.phone || profile.phoneNumber || '',
          location: profile.location || profile.city || profile.country || '',
          experience: profile.experience || profile.yearsOfExperience || '',
          education: profile.education || profile.qualification || '',
          bio: profile.bio || profile.about || profile.description || '',
          portfolio: profile.portfolio || profile.website || '',
          github: profile.github || profile.githubUrl || '',
          linkedin: profile.linkedin || profile.linkedinUrl || '',
          projectId: request.projectId || projectId,
          userId: request.senderId || profile.id,
        };
      });
      
      setJoinRequests(transformed);
    } catch (error) {
      console.error('Error fetching join requests:', error);
      setJoinRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  }, [projectId]);

  // Fetch Sent Invitations
  const fetchSentInvites = useCallback(async () => {
    if (!projectId) return;
    
    try {
      const res = await getSentProjectInvites();
      const invites = (res.data?.requests || []) as ApiInvitation[];
      
      const filtered = invites.filter((inv: ApiInvitation) => inv.projectId === projectId);
      
      const formatted: Invitation[] = filtered.map((inv: ApiInvitation) => {
        const profile = inv.profile || {};
        const fullName = profile.Firstname && profile.lastname
          ? `${profile.Firstname} ${profile.lastname}`
          : profile.username || 'Unknown User';
        
        const normalizeStatus = (status?: string): InvitationStatus => {
          if (!status) return 'pending';
          const s = status.toUpperCase();
          if (s === 'PENDING') return 'pending';
          if (s === 'ACCEPTED') return 'accepted';
          if (s === 'REJECTED') return 'declined';
          return 'pending';
        };
        
        return {
          id: inv.id,
          name: fullName,
          email: profile.email || 'Not Available',
          role: inv.role || 'Team Member',
          invitedAt: inv.createdAt ? inv.createdAt.split('T')[0] : '',
          status: normalizeStatus(inv.status),
          avatarColor: generateAvatarColor(fullName),
          invitedBy: 'You',
          expiresAt: '',
        };
      });
      
      setInvitations(formatted);
    } catch (error) {
      console.error('Failed to fetch sent invites:', error);
      setInvitations([]);
    }
  }, [projectId]);

  useEffect(() => {
    fetchReceivedRequests();
    fetchSentInvites();
  }, [fetchReceivedRequests, fetchSentInvites]);

  // ==================== HANDLERS ====================

  const handleViewRequest = (request: JoinRequest): void => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  };

  const handleAcceptRequest = async (requestId: string): Promise<void> => {
    setIsRespondingToRequest(true);
    try {
      const payload = { requestId, action: 'ACCEPTED' as const };
      await respondToProjectRequest(payload);
      
      setJoinRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: 'accepted' } : req
      ));
      
      setShowRequestModal(false);
      setSelectedRequest(null);
    } catch (error) {
      console.error('Error accepting request:', error);
    } finally {
      setIsRespondingToRequest(false);
    }
  };

  const handleRejectRequest = async (requestId: string): Promise<void> => {
    setIsRespondingToRequest(true);
    try {
      const payload = { requestId, action: 'REJECTED' as const };
      await respondToProjectRequest(payload);
      
      setJoinRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: 'rejected' } : req
      ));
      
      setShowRequestModal(false);
      setSelectedRequest(null);
    } catch (error) {
      console.error('Error rejecting request:', error);
    } finally {
      setIsRespondingToRequest(false);
    }
  };

  const handleRefreshRequests = async (): Promise<void> => {
    await fetchReceivedRequests();
    await fetchSentInvites();
  };

  // Filter team members
  const filteredMembers = useMemo((): TeamMember[] => {
    return teamMembers.filter(member => {
      const matchesSearch = searchQuery === '' || 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.roleDisplay.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = roleFilter === 'all' || member.role === roleFilter;
      const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
      
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [teamMembers, searchQuery, roleFilter, statusFilter]);

  // ==================== RENDER COMPONENTS ====================

  // Team Directory Component
  const TeamDirectory: React.FC = () => {
    const roleOptions = [
      { value: 'all', label: 'All Roles' },
      { value: 'frontend', label: 'Frontend' },
      { value: 'backend', label: 'Backend' },
      { value: 'fullstack', label: 'Full Stack' },
      { value: 'ux', label: 'UX/Design' },
      { value: 'qa', label: 'QA' },
      { value: 'devops', label: 'DevOps' },
      { value: 'senior', label: 'Senior' },
    ];
    
    const statusOptions = [
      { value: 'all', label: 'All Status' },
      { value: 'active', label: 'Active' },
      { value: 'away', label: 'Away' },
      { value: 'busy', label: 'Busy' },
      { value: 'offline', label: 'Offline' },
      { value: 'ooo', label: 'OOO' },
      { value: 'sick', label: 'Sick' },
    ];
    
    if (loadingMembers) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 mb-4" 
                 style={{ borderColor: colors.primary }} />
            <p style={{ color: colors.textSecondary }}>Loading team members...</p>
          </div>
        </div>
      );
    }
    
    return (
      <div className="space-y-4">
        {/* Search and Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex-1 flex gap-2">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" 
                      style={{ color: colors.textTertiary }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team members..."
                className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
                style={{
                  backgroundColor: colors.background,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`,
                }}
              />
            </div>
            
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
              style={{
                backgroundColor: colors.background,
                color: colors.textSecondary,
                border: `1px solid ${colors.border}`,
              }}
            >
              {roleOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
              style={{
                backgroundColor: colors.background,
                color: colors.textSecondary,
                border: `1px solid ${colors.border}`,
              }}
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm" style={{ color: colors.textTertiary }}>
              {filteredMembers.length} members
            </span>
            <div className="flex rounded-lg border" style={{ borderColor: colors.border }}>
              <button
                onClick={() => setViewMode('grid')}
                className="p-2"
                style={{
                  backgroundColor: viewMode === 'grid' ? colors.highlight : 'transparent',
                  borderTopLeftRadius: '0.5rem',
                  borderBottomLeftRadius: '0.5rem',
                }}
              >
                <LayoutGrid className="w-4 h-4" style={{ color: colors.textSecondary }} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className="p-2"
                style={{
                  backgroundColor: viewMode === 'list' ? colors.highlight : 'transparent',
                  borderTopRightRadius: '0.5rem',
                  borderBottomRightRadius: '0.5rem',
                  borderLeft: `1px solid ${colors.border}`,
                }}
              >
                <List className="w-4 h-4" style={{ color: colors.textSecondary }} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Team Directory Table */}
        <div className="rounded-xl overflow-hidden border" style={{ borderColor: colors.border }}>
          <table className="w-full text-sm">
            <thead style={{ backgroundColor: colors.highlight }}>
              <tr>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Member</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Role</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Status</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Workload</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Skills</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member) => (
                <tr key={member.id} className="border-t" style={{ borderColor: colors.divider }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: member.avatarColor }}
                      >
                        {getInitials(member.name)}
                      </div>
                      <div>
                        <p className="font-medium" style={{ color: colors.textPrimary }}>{member.name}</p>
                        <p className="text-xs" style={{ color: colors.textTertiary }}>{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3" style={{ color: colors.textSecondary }}>{member.roleDisplay}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(member.status)}
                      <span style={{ color: colors.textSecondary }}>{member.statusDisplay}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span style={{ color: getWorkloadColor(member.workload.status) }}>
                        {getWorkloadEmoji(member.workload.status)}
                      </span>
                      <span style={{ color: colors.textSecondary }}>
                        {member.workload.current}/{member.workload.capacity}
                      </span>
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
                        <div 
                          className="h-full rounded-full" 
                          style={{ 
                            width: `${member.workload.percentage}%`,
                            backgroundColor: getWorkloadColor(member.workload.status)
                          }} 
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {member.skills.slice(0, 2).map((skill, i) => (
                        <span key={i} className="px-1.5 py-0.5 text-xs rounded" 
                              style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>
                          {skill}
                        </span>
                      ))}
                      {member.skills.length > 2 && (
                        <span className="text-xs" style={{ color: colors.textTertiary }}>+{member.skills.length-2}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 rounded-md hover:bg-opacity-20 transition-all"
                              style={{ color: colors.textSecondary, backgroundColor: colors.highlight }}
                              title="Send Message">
                        <MessageCircle className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-opacity-20 transition-all"
                              style={{ color: colors.textSecondary, backgroundColor: colors.highlight }}
                              title="View Workload">
                        <Briefcase className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-opacity-20 transition-all"
                              style={{ color: colors.textSecondary, backgroundColor: colors.highlight }}
                              title="View Tasks">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center">
                    <p style={{ color: colors.textTertiary }}>No team members found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Team Workload Component
  const TeamWorkload: React.FC = () => {
    const sortedMembers = useMemo(() => {
      return [...teamMembers].sort((a, b) => b.workload.percentage - a.workload.percentage);
    }, []);
    
    const overloadedCount = teamMembers.filter(m => m.workload.status === 'overloaded').length;
    const availableCount = teamMembers.filter(m => m.workload.status === 'available').length;
    
    return (
      <div className="rounded-xl p-5" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>Team Workload - Current Sprint</h3>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.success }} />
              <span style={{ color: colors.textTertiary }}>Available</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.warning }} />
              <span style={{ color: colors.textTertiary }}>Near Limit</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.danger }} />
              <span style={{ color: colors.textTertiary }}>Overloaded</span>
            </span>
          </div>
        </div>
        
        <div className="space-y-3 mb-4">
          {sortedMembers.map((member) => (
            <div key={member.id} className="flex items-center gap-3">
              <div className="w-32 flex items-center gap-2">
                <div 
                  className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-medium"
                  style={{ backgroundColor: member.avatarColor }}
                >
                  {getInitials(member.name)}
                </div>
                <span className="text-xs truncate" style={{ color: colors.textSecondary }}>{member.name.split(' ')[0]}</span>
              </div>
              
              <div className="flex-1 flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
                  <div 
                    className="h-full rounded-full" 
                    style={{ 
                      width: `${member.workload.percentage}%`,
                      backgroundColor: getWorkloadColor(member.workload.status)
                    }} 
                  />
                </div>
                <span className="text-xs w-16" style={{ color: colors.textSecondary }}>
                  {member.workload.current}/{member.workload.capacity} tasks
                </span>
                <span className="text-xs w-16" style={{ color: getWorkloadColor(member.workload.status) }}>
                  {member.workload.status === 'available' ? '✅ Available' :
                   member.workload.status === 'manageable' ? '✅ Manageable' :
                   member.workload.status === 'near-limit' ? '⚠️ Near Limit' :
                   member.workload.status === 'at-limit' ? '⚠️ At Limit' : '🔴 Overloaded'}
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: colors.divider }}>
          <p className="text-xs" style={{ color: colors.textTertiary }}>
            ➡️ {overloadedCount} overloaded | {availableCount} available for new work
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-xs rounded-lg transition-all"
                    style={{ backgroundColor: colors.highlight, color: colors.primary }}>
              Rebalance Tasks
            </button>
            {overloadedCount > 0 && (
              <button className="px-3 py-1.5 text-xs rounded-lg transition-all"
                      style={{ backgroundColor: colors.highlight, color: colors.primary }}>
                Schedule 1:1
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Join Requests & Invitations Component (from your existing code)
  const JoinRequestsSection: React.FC = () => {
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
    
    const handleRefresh = async (): Promise<void> => {
      setIsRefreshing(true);
      await handleRefreshRequests();
      setTimeout(() => setIsRefreshing(false), 1000);
    };
    
    const getRequestStatusColor = (status: JoinRequestStatus): string => {
      switch (status) {
        case 'pending': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
        case 'accepted': return 'bg-green-100 text-green-800 border border-green-200';
        case 'rejected': return 'bg-red-100 text-red-800 border border-red-200';
        default: return 'bg-gray-100 text-gray-800 border border-gray-200';
      }
    };
    
    const getInvitationStatusColor = (status: InvitationStatus): string => {
      switch (status) {
        case 'pending': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
        case 'accepted': return 'bg-green-100 text-green-800 border border-green-200';
        case 'declined': return 'bg-red-100 text-red-800 border border-red-200';
        case 'expired': return 'bg-gray-100 text-gray-800 border border-gray-200';
        default: return 'bg-gray-100 text-gray-800 border border-gray-200';
      }
    };
    
    const renderRequests = () => {
      if (loadingRequests && joinRequests.length === 0) {
        return (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 mb-4"
                 style={{ borderColor: colors.primary }} />
            <p style={{ color: colors.textSecondary }}>Loading join requests...</p>
          </div>
        );
      }
      
      if (joinRequests.length === 0) {
        return (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                 style={{ backgroundColor: `${colors.primary}10` }}>
              <UserPlus size={28} style={{ color: colors.primary }} />
            </div>
            <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>No Join Requests</h4>
            <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>
              You don't have any pending join requests at the moment.
            </p>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="px-6 py-2 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto"
              style={{ background: colors.gradientPrimary, color: 'white' }}
            >
              {isRefreshing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Checking...
                </>
              ) : (
                'Check for new requests'
              )}
            </button>
          </div>
        );
      }
      
      return (
        <div className="space-y-3">
          {joinRequests.map((request) => (
            <motion.button
              key={request.id}
              onClick={() => handleViewRequest(request)}
              whileHover={{ y: -2 }}
              className="w-full p-4 rounded-xl text-left transition-all"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-medium shrink-0"
                    style={{ backgroundColor: request.avatarColor }}
                  >
                    {getInitials(request.name)}
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: colors.textPrimary }}>{request.name}</p>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>{request.role}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded ${getRequestStatusColor(request.status)}`}>
                  {request.status}
                </span>
              </div>
              
              <div className="flex items-center gap-4 text-xs mb-2">
                <div className="flex items-center gap-1">
                  <Mail size={12} style={{ color: colors.textTertiary }} />
                  <span style={{ color: colors.textSecondary }}>{request.email}</span>
                </div>
                <span style={{ color: colors.textTertiary }}>
                  Requested: {new Date(request.requestedAt).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex gap-1 mb-2">
                {request.skills.slice(0, 3).map((skill, idx) => (
                  <span key={idx} className="px-2 py-0.5 text-xs rounded"
                        style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>
                    {skill}
                  </span>
                ))}
              </div>
              
              <div className="flex items-center gap-1 text-xs" style={{ color: colors.primary }}>
                Click to review
                <ChevronRight size={12} />
              </div>
            </motion.button>
          ))}
        </div>
      );
    };
    
    const renderInvitations = () => {
      if (invitations.length === 0) {
        return (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                 style={{ backgroundColor: `${colors.primary}10` }}>
              <Send size={28} style={{ color: colors.primary }} />
            </div>
            <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>No Pending Invitations</h4>
            <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>
              You haven't sent any invitations.
            </p>
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-6 py-2 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto"
              style={{ background: colors.gradientPrimary, color: 'white' }}
            >
              <UserPlus size={16} />
              Send Invitation
            </button>
          </div>
        );
      }
      
      return (
        <div className="space-y-3">
          {invitations.map((invitation) => (
            <div key={invitation.id} className="p-4 rounded-xl"
                 style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-medium shrink-0"
                    style={{ backgroundColor: invitation.avatarColor }}
                  >
                    {getInitials(invitation.name)}
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: colors.textPrimary }}>{invitation.name}</p>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>{invitation.role}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded ${getInvitationStatusColor(invitation.status)}`}>
                  {invitation.status}
                </span>
              </div>
              
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <Mail size={12} style={{ color: colors.textTertiary }} />
                  <span style={{ color: colors.textSecondary }}>{invitation.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User size={12} style={{ color: colors.textTertiary }} />
                  <span style={{ color: colors.textSecondary }}>Invited by: {invitation.invitedBy}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={12} style={{ color: colors.textTertiary }} />
                  <span style={{ color: colors.textTertiary }}>Sent: {new Date(invitation.invitedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    };
    
    return (
      <div className="rounded-xl p-5" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div>
            <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>Join Requests & Invitations</h3>
            <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
              Manage pending requests and invitations
            </p>
          </div>
          
          <div className="flex bg-opacity-10 rounded-lg p-1" style={{ backgroundColor: colors.highlight }}>
            {([
              { key: 'requests', label: 'Requests', count: joinRequests.length },
              { key: 'invitations', label: 'Invitations', count: invitations.length }
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveRequestTab(tab.key)}
                className="px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all"
                style={{
                  backgroundColor: activeRequestTab === tab.key ? colors.surface : 'transparent',
                  color: activeRequestTab === tab.key ? colors.primary : colors.textSecondary,
                  boxShadow: activeRequestTab === tab.key ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                }}
              >
                {tab.label}
                <span className="px-1.5 py-0.5 rounded-full text-xs"
                      style={{ 
                        backgroundColor: activeRequestTab === tab.key ? colors.primary : colors.highlight,
                        color: activeRequestTab === tab.key ? 'white' : colors.textSecondary
                      }}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
        
        {activeRequestTab === 'requests' ? renderRequests() : renderInvitations()}
      </div>
    );
  };

  // ==================== MAIN RENDER ====================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: colors.textPrimary }}>Team</h1>
          <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
            Manage your team members, workload, and pending requests
          </p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
          style={{ background: colors.gradientPrimary, color: 'white' }}
        >
          <UserPlus size={18} />
          Invite Member
        </button>
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Team Directory (Takes 2 columns) */}
        <div className="lg:col-span-2 space-y-6">
          <TeamDirectory />
        </div>
        
        {/* Right Column - Workload + Requests */}
        <div className="space-y-6">
          <TeamWorkload />
          <JoinRequestsSection />
        </div>
      </div>

      {/* Join Request Modal */}
      <AnimatePresence>
        {showRequestModal && selectedRequest && (
          <JoinRequestModal
            request={selectedRequest}
            onClose={() => setShowRequestModal(false)}
            onAccept={handleAcceptRequest}
            onReject={handleRejectRequest}
            isResponding={isRespondingToRequest}
          />
        )}
      </AnimatePresence>

      {/* Invite Modal */}
      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        projectId={projectId}
      />
    </div>
  );
};

// ==================== MODAL COMPONENTS ====================

const JoinRequestModal: React.FC<{
  request: JoinRequest;
  onClose: () => void;
  onAccept: (id: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
  isResponding: boolean;
}> = ({ request, onClose, onAccept, onReject, isResponding }) => {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
             style={{ border: `1px solid ${colors.border}` }}>
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-bold" style={{ color: colors.textPrimary }}>Join Request Details</h3>
                <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>Review applicant profile</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={isResponding}
              >
                <X className="w-5 h-5" style={{ color: colors.textSecondary }} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Basic Info */}
              <div className="p-4 rounded-xl" style={{ backgroundColor: colors.background }}>
                <div className="flex items-center gap-4 mb-4">
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl"
                    style={{ backgroundColor: request.avatarColor }}
                  >
                    {getInitials(request.name)}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold" style={{ color: colors.textPrimary }}>{request.name}</h4>
                    <p className="text-sm" style={{ color: colors.textSecondary }}>{request.role}</p>
                    <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                      Requested: {new Date(request.requestedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Mail size={14} style={{ color: colors.textTertiary }} />
                    <span className="text-sm" style={{ color: colors.textSecondary }}>{request.email}</span>
                  </div>
                  {request.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={14} style={{ color: colors.textTertiary }} />
                      <span className="text-sm" style={{ color: colors.textSecondary }}>{request.phone}</span>
                    </div>
                  )}
                  {request.location && (
                    <div className="flex items-center gap-2">
                      <MapPin size={14} style={{ color: colors.textTertiary }} />
                      <span className="text-sm" style={{ color: colors.textSecondary }}>{request.location}</span>
                    </div>
                  )}
                  {request.experience && (
                    <div className="flex items-center gap-2">
                      <Briefcase size={14} style={{ color: colors.textTertiary }} />
                      <span className="text-sm" style={{ color: colors.textSecondary }}>{request.experience}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bio */}
              {request.bio && (
                <div>
                  <h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>About</h5>
                  <p className="text-sm p-4 rounded-xl" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>
                    {request.bio}
                  </p>
                </div>
              )}

              {/* Skills */}
              <div>
                <h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Skills</h5>
                <div className="flex flex-wrap gap-2">
                  {request.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1.5 text-xs rounded-lg"
                          style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Education & Links */}
              {(request.education || request.portfolio || request.github || request.linkedin) && (
                <div className="grid grid-cols-2 gap-4">
                  {request.education && (
                    <div>
                      <h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Education</h5>
                      <p className="text-xs p-3 rounded-lg" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>
                        {request.education}
                      </p>
                    </div>
                  )}
                  
                  {(request.portfolio || request.github || request.linkedin) && (
                    <div>
                      <h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Links</h5>
                      <div className="space-y-2">
                        {request.portfolio && (
                          <div className="text-xs flex items-center gap-2">
                            <Globe size={12} style={{ color: colors.textTertiary }} />
                            <span style={{ color: colors.textSecondary }}>{request.portfolio}</span>
                          </div>
                        )}
                        {request.github && (
                          <div className="text-xs flex items-center gap-2">
                            <Github size={12} style={{ color: colors.textTertiary }} />
                            <span style={{ color: colors.textSecondary }}>{request.github}</span>
                          </div>
                        )}
                        {request.linkedin && (
                          <div className="text-xs flex items-center gap-2">
                            <Linkedin size={12} style={{ color: colors.textTertiary }} />
                            <span style={{ color: colors.textSecondary }}>{request.linkedin}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => onReject(request.id)}
                  disabled={isResponding}
                  className="flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                  style={{
                    backgroundColor: colors.highlight,
                    color: colors.textSecondary,
                    border: `1px solid ${colors.border}`,
                    opacity: isResponding ? 0.5 : 1,
                    cursor: isResponding ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isResponding ? 'Processing...' : 'Reject'}
                </button>
                <button
                  onClick={() => onAccept(request.id)}
                  disabled={isResponding}
                  className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white transition-all"
                  style={{
                    background: colors.gradientPrimary,
                    opacity: isResponding ? 0.5 : 1,
                    cursor: isResponding ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isResponding ? 'Processing...' : 'Accept to Team'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

// ==================== INVITE MODAL (from your existing code) ====================

const InviteModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}> = ({ isOpen, onClose, projectId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<SearchUser | null>(null);
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteSending, setInviteSending] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileUser, setProfileUser] = useState<SearchUser | null>(null);

  const searchUsers = async (query: string): Promise<SearchUser[]> => {
    try {
      const users = await searchUsersApi(query);
      return users.map((u: any) => ({
        id: u.userId || u.id,
        username: u.username,
        fullName: `${u.Firstname || ''} ${u.lastname || ''}`.trim() || u.username,
        email: u.username,
        bio: u.about,
        location: u.city,
        skills: u.skills ? [u.skills] : [],
        github: u.links?.github,
        linkedin: u.links?.linkedin,
        portfolio: u.links?.portfolio,
      }));
    } catch (error) {
      console.error('Search API failed:', error);
      return [];
    }
  };

  const debouncedSearch = useMemo(
    () => debounce(async (query: string) => {
      if (!query.trim() || query.length < 2) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      try {
        const users = await searchUsers(query);
        setSearchResults(users);
      } catch (error) {
        console.error('Error searching users:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 500),
    []
  );

  useEffect(() => {
    debouncedSearch(searchQuery);
    return () => {
      debouncedSearch.cancel();
    };
  }, [searchQuery, debouncedSearch]);

  const handleSelectUser = (user: SearchUser) => {
    setSelectedUser(user);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleViewProfile = (user: SearchUser) => {
    setProfileUser(user);
    setShowProfileModal(true);
  };

  const handleSendInvite = async () => {
    if (!selectedUser) {
      alert('Please select a user to invite');
      return;
    }

    setInviteSending(true);
    
    try {
      const payload = {
        projectId: projectId,
        username: selectedUser.username,
        message: inviteMessage.trim() || undefined,
      };

      const response = await sendInviteByUsername(payload);
      
      if (response.status === 201 || response.status === 200) {
        alert(`Invitation sent successfully to ${selectedUser.fullName || selectedUser.username}!`);
        handleClose();
      }
    } catch (error: unknown) {
      console.error('Error sending invite:', error);
      
      const err = error as { 
        response?: { 
          status?: number; 
          data?: { 
            message?: string; 
            error?: string 
          } 
        }; 
        message?: string 
      };
      
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          err.message || 
                          'Unknown error occurred';
      
      if (err.response?.status === 404) {
        alert(`User "${selectedUser.username}" not found.`);
      } else if (err.response?.status === 400) {
        if (errorMessage.toLowerCase().includes('cannot invite yourself')) {
          alert('You cannot invite yourself to the project.');
        } else if (errorMessage.toLowerCase().includes('already')) {
          alert(`An invitation has already been sent to ${selectedUser.username}.`);
        } else {
          alert(`Invalid request: ${errorMessage}`);
        }
      } else {
        alert(`Failed to send invitation: ${errorMessage}`);
      }
    } finally {
      setInviteSending(false);
    }
  };

  const handleClose = () => {
    setSearchQuery('');
    setSearchResults([]);
    setSelectedUser(null);
    setInviteMessage('');
    setInviteSending(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={handleClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", duration: 0.3 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden"
             style={{ border: `1px solid ${colors.border}` }}>
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center"
               style={{ borderColor: colors.divider }}>
            <div>
              <h3 className="text-lg font-bold" style={{ color: colors.textPrimary }}>Invite Team Member</h3>
              <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                Search and invite users to join your project
              </p>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              disabled={inviteSending}
            >
              <X size={18} style={{ color: colors.textSecondary }} />
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            {!selectedUser ? (
              <div className="space-y-4">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2"
                          style={{ color: colors.textTertiary }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by username..."
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                    }}
                    autoFocus
                  />
                </div>

                {isSearching && (
                  <div className="text-center py-6">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2"
                         style={{ borderColor: colors.primary }} />
                    <p className="text-xs mt-2" style={{ color: colors.textTertiary }}>Searching users...</p>
                  </div>
                )}

                {!isSearching && searchResults.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium" style={{ color: colors.textTertiary }}>Search Results</p>
                    {searchResults.map((user) => (
                      <div key={user.id}
                           className="flex items-center justify-between p-3 rounded-lg"
                           style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}>
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
                            style={{ backgroundColor: generateAvatarColor(user.fullName || user.username) }}
                          >
                            {getInitials(user.fullName || user.username)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate" style={{ color: colors.textPrimary }}>
                              {user.fullName || user.username}
                            </p>
                            <p className="text-xs truncate" style={{ color: colors.textTertiary }}>
                              @{user.username}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 ml-2">
                          <button
                            onClick={() => handleViewProfile(user)}
                            className="p-1.5 rounded-md transition-colors"
                            style={{ color: colors.textSecondary, backgroundColor: colors.highlight }}
                            title="View Profile"
                          >
                            <User size={14} />
                          </button>
                          <button
                            onClick={() => handleSelectUser(user)}
                            className="px-2 py-1 rounded-md text-xs font-medium"
                            style={{ background: colors.gradientPrimary, color: 'white' }}
                          >
                            Select
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {!isSearching && searchQuery.length >= 2 && searchResults.length === 0 && (
                  <div className="text-center py-8">
                    <User size={32} className="mx-auto mb-2" style={{ color: colors.textTertiary }} />
                    <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>No users found</p>
                    <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>Try a different search term</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-medium text-lg shrink-0"
                      style={{ backgroundColor: generateAvatarColor(selectedUser.fullName || selectedUser.username) }}
                    >
                      {getInitials(selectedUser.fullName || selectedUser.username)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium" style={{ color: colors.textPrimary }}>
                        {selectedUser.fullName || selectedUser.username}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>@{selectedUser.username}</p>
                    </div>
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="p-1.5 rounded-md"
                      style={{ backgroundColor: colors.highlight }}
                    >
                      <X size={14} style={{ color: colors.textSecondary }} />
                    </button>
                  </div>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>{selectedUser.email}</p>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                    Invitation Message (Optional)
                  </label>
                  <textarea
                    value={inviteMessage}
                    onChange={(e) => setInviteMessage(e.target.value)}
                    placeholder="Add a personal message..."
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg text-sm outline-none resize-none"
                    style={{
                      backgroundColor: colors.background,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                    }}
                    disabled={inviteSending}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setSelectedUser(null)}
                    disabled={inviteSending}
                    className="flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                    style={{
                      backgroundColor: colors.highlight,
                      color: colors.textSecondary,
                      border: `1px solid ${colors.border}`,
                      opacity: inviteSending ? 0.5 : 1,
                      cursor: inviteSending ? 'not-allowed' : 'pointer',
                    }}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSendInvite}
                    disabled={inviteSending}
                    className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-white transition-all flex items-center justify-center gap-2"
                    style={{
                      background: colors.gradientPrimary,
                      opacity: inviteSending ? 0.5 : 1,
                      cursor: inviteSending ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {inviteSending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        Send Invite
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Profile Modal */}
      {profileUser && (
        <UserProfileModal
          user={profileUser}
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          onSelect={handleSelectUser}
          showSelectButton={true}
        />
      )}
    </>
  );
};

// ==================== USER PROFILE MODAL (from your existing code) ====================

const UserProfileModal: React.FC<{
  user: SearchUser | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (user: SearchUser) => void;
  showSelectButton?: boolean;
}> = ({ user, isOpen, onClose, onSelect, showSelectButton = false }) => {
  if (!isOpen || !user) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", duration: 0.3 }}
        className="fixed inset-0 flex items-center justify-center z-[60] p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
             style={{ border: `1px solid ${colors.border}` }}>
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center"
               style={{ borderColor: colors.divider }}>
            <h3 className="text-lg font-bold" style={{ color: colors.textPrimary }}>User Profile</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} style={{ color: colors.textSecondary }} />
            </button>
          </div>

          <div className="p-6">
            {/* Header */}
            <div className="flex items-start gap-4 mb-6">
              <div 
                className="w-20 h-20 rounded-xl flex items-center justify-center text-white font-bold text-2xl"
                style={{ backgroundColor: generateAvatarColor(user.fullName || user.username) }}
              >
                {getInitials(user.fullName || user.username)}
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                  {user.fullName || user.username}
                </h4>
                <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                  <span className="px-2 py-0.5 rounded" style={{ backgroundColor: colors.highlight }}>
                    @{user.username}
                  </span>
                </p>
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                <Mail size={14} style={{ color: colors.textTertiary }} />
                <span className="text-sm" style={{ color: colors.textSecondary }}>{user.email}</span>
              </div>
              {user.location && (
                <div className="flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                  <MapPin size={14} style={{ color: colors.textTertiary }} />
                  <span className="text-sm" style={{ color: colors.textSecondary }}>{user.location}</span>
                </div>
              )}
            </div>

            {/* Bio */}
            {user.bio && (
              <div className="mb-6">
                <h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>About</h5>
                <p className="text-sm p-4 rounded-lg" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>
                  {user.bio}
                </p>
              </div>
            )}

            {/* Skills */}
            {user.skills && user.skills.length > 0 && (
              <div className="mb-6">
                <h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Skills</h5>
                <div className="flex flex-wrap gap-2">
                  {user.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1.5 text-xs rounded-lg"
                          style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Links */}
            {(user.github || user.linkedin || user.portfolio) && (
              <div className="mb-6">
                <h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Links</h5>
                <div className="space-y-2">
                  {user.github && (
                    <a href={user.github} target="_blank" rel="noopener noreferrer"
                       className="flex items-center gap-3 p-3 rounded-lg"
                       style={{ backgroundColor: colors.background }}>
                      <Github size={14} style={{ color: colors.textTertiary }} />
                      <span className="text-sm" style={{ color: colors.textSecondary }}>GitHub</span>
                    </a>
                  )}
                  {user.linkedin && (
                    <a href={user.linkedin} target="_blank" rel="noopener noreferrer"
                       className="flex items-center gap-3 p-3 rounded-lg"
                       style={{ backgroundColor: colors.background }}>
                      <Linkedin size={14} style={{ color: colors.textTertiary }} />
                      <span className="text-sm" style={{ color: colors.textSecondary }}>LinkedIn</span>
                    </a>
                  )}
                  {user.portfolio && (
                    <a href={user.portfolio} target="_blank" rel="noopener noreferrer"
                       className="flex items-center gap-3 p-3 rounded-lg"
                       style={{ backgroundColor: colors.background }}>
                      <Globe size={14} style={{ color: colors.textTertiary }} />
                      <span className="text-sm" style={{ color: colors.textSecondary }}>Portfolio</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Action Button */}
            {showSelectButton && onSelect && (
              <button
                onClick={() => {
                  onSelect(user);
                  onClose();
                }}
                className="w-full px-4 py-3 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2"
                style={{ background: colors.gradientPrimary }}
              >
                <UserPlus size={16} />
                Select User
              </button>
            )}
          </div>*-
        </div>
      </motion.div>
    </>
  );
};

export default TeamTab;