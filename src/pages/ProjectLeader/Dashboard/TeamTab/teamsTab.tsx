// @/pages/ProjectLeader/Dashboard/TeamTab/teamsTab.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, ChevronLeft, UserPlus, Send, Search, X, Mail, User, Briefcase,
  LayoutGrid, List, TrendingUp, CheckCircle, Clock, Users, MessageCircle,
  BarChart3, Activity, Download, CalendarDays, Target, Repeat,
  Building2, Phone, MapPin, Github, Linkedin, Globe, Network
} from 'lucide-react';
import {
  LineChart, Line, PieChart as RePieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadialBarChart, RadialBar, ComposedChart
} from 'recharts';
import { sendInvite, getprojectroles, getReceivedProjectRequests, respondToProjectRequest, getSentProjectInvites, getProjectTeamMembers } from '@/services/pis.service';
import { searchUsers as searchUsersApi } from '@/services/auth.service';
import debounce from 'lodash/debounce';

// ==================== COLORS CONSTANT ====================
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
  
  cream: '#FDF8F0',
  espresso: '#2C1810',
  weatheredSaddle: '#8B6914',
  desertSaddle: '#CD853F',
  beige: '#F5E6D3',
  sage: '#87A96B',
  terracotta: '#E2725B',
  olive: '#556B2F',
  parchment: '#F9F6F0',
};

// ==================== TYPES ====================
export type MemberRole = 'frontend' | 'backend' | 'fullstack' | 'ux' | 'qa' | 'devops' | 'senior' | 'product' | 'design' | 'engineering';
export type WorkloadStatus = 'available' | 'manageable' | 'near-limit' | 'at-limit' | 'overloaded';
export type JoinRequestStatus = 'pending' | 'accepted' | 'rejected';
export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';
export type ViewLevel = 'departments' | 'department-members' | 'member-dashboard';
export type DisplayMode = 'list' | 'tree';
export type ListSubMode = 'grid' | 'table';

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

export interface TeamTabProps {
  projectId: string;
}

// ==================== UTILITY FUNCTIONS ====================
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

const formatRoleDisplay = (role: string | undefined): string => {
  if (!role) return 'Team Member';
  const words = role.toLowerCase().split('_');
  const formatted = words.map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
  return formatted;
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

const handleApiError = (error: unknown, defaultMessage: string): string => {
  if (error && typeof error === 'object' && 'response' in error) {
    const err = error as { response?: { data?: { message?: string; error?: string } } };
    return err.response?.data?.message || err.response?.data?.error || defaultMessage;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return defaultMessage;
};

const STORAGE_KEYS = {
  DISPLAY_MODE: 'teamTab_displayMode',
  LIST_SUB_MODE: 'teamTab_listSubMode',
  TREE_VIEW: 'teamTab_treeView',
  SELECTED_DEPARTMENT_ID: 'teamTab_selectedDepartmentId',
  SELECTED_MEMBER_ID: 'teamTab_selectedMemberId',
} as const;

// Helper function to generate recommendation
const generateRecommendation = (completion: number, quality: number, collaboration: number, communication: number): string => {
  if (completion > 85 && quality > 80 && collaboration > 75 && communication > 75) {
    return "Top performer. Consider for lead roles and mentoring opportunities. Maintain current trajectory with focus on knowledge sharing.";
  } else if (completion < 70 || quality < 65) {
    return "Performance improvement plan needed. Focus on deadline management and quality assurance. Schedule weekly check-ins and provide additional training resources.";
  } else if (completion < 80) {
    return "Good quality but needs better time management. Implement agile practices and regular progress tracking to improve delivery consistency.";
  } else if (quality < 75) {
    return "Reliable but quality needs improvement. Invest in code review processes and automated testing to reduce rework cycles.";
  } else {
    return "Solid performer. Continue current practices with emphasis on proactive communication and cross-team collaboration.";
  }
};

// ==================== BREADCRUMB NAV COMPONENT ====================
interface BreadcrumbNavProps {
  breadcrumbs: Array<{ label: string; onClick: () => void }>;
}

const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({ breadcrumbs }) => {
  if (breadcrumbs.length === 0) return null;
  
  return (
    <nav className="flex items-center space-x-2 text-sm mb-6 overflow-x-auto pb-2">
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={index}>
          {index > 0 && <ChevronRight size={14} style={{ color: colors.textTertiary }} />}
          <button
            onClick={crumb.onClick}
            className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
              index === breadcrumbs.length - 1 ? 'font-medium' : ''
            }`}
            style={{
              color: index === breadcrumbs.length - 1 ? colors.primary : colors.textSecondary,
              backgroundColor: index === breadcrumbs.length - 1 ? colors.highlight : 'transparent',
            }}
          >
            {crumb.label}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
};

// ==================== VIEW TOGGLE COMPONENT ====================
interface ViewToggleProps {
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
}

const ViewToggle: React.FC<ViewToggleProps> = ({ displayMode, setDisplayMode }) => (
  <div className="flex items-center gap-2 p-1 rounded-lg" style={{ backgroundColor: colors.highlight }}>
    <button
      onClick={() => setDisplayMode('list')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
      style={{
        backgroundColor: displayMode === 'list' ? colors.surface : 'transparent',
        color: displayMode === 'list' ? colors.primary : colors.textSecondary,
        boxShadow: displayMode === 'list' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
      }}
    >
      <List size={16} />
      <span className="hidden sm:inline">Team View</span>
    </button>
    <button
      onClick={() => setDisplayMode('tree')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
      style={{
        backgroundColor: displayMode === 'tree' ? colors.surface : 'transparent',
        color: displayMode === 'tree' ? colors.primary : colors.textSecondary,
        boxShadow: displayMode === 'tree' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
      }}
    >
      <Network size={16} />
      <span className="hidden sm:inline">Organization View</span>
    </button>
  </div>
);

// ==================== LIST SUB MODE TOGGLE ====================
interface ListSubModeToggleProps {
  listSubMode: ListSubMode;
  setListSubMode: (mode: ListSubMode) => void;
}

const ListSubModeToggleComponent: React.FC<ListSubModeToggleProps> = ({ listSubMode, setListSubMode }) => (
  <div className="flex rounded-lg border" style={{ borderColor: colors.border }}>
    <button
      onClick={() => setListSubMode('grid')}
      className="p-2"
      style={{
        backgroundColor: listSubMode === 'grid' ? colors.highlight : 'transparent',
        borderTopLeftRadius: '0.5rem',
        borderBottomLeftRadius: '0.5rem',
      }}
      title="Grid View"
    >
      <LayoutGrid className="w-4 h-4" style={{ color: colors.textSecondary }} />
    </button>
    <button
      onClick={() => setListSubMode('table')}
      className="p-2"
      style={{
        backgroundColor: listSubMode === 'table' ? colors.highlight : 'transparent',
        borderTopRightRadius: '0.5rem',
        borderBottomRightRadius: '0.5rem',
        borderLeft: `1px solid ${colors.border}`,
      }}
      title="Table View"
    >
      <List className="w-4 h-4" style={{ color: colors.textSecondary }} />
    </button>
  </div>
);

// ==================== INVITE MODAL COMPONENT ====================
interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

interface RoleOption {
  value: string;
  label: string;
  description?: string;
}

const InviteModal: React.FC<InviteModalProps> = ({ isOpen, onClose, projectId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<SearchUser | null>(null);
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteSending, setInviteSending] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TEAM');
  const [inviteType, setInviteType] = useState<'username' | 'email'>('username');
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [availableRoles, setAvailableRoles] = useState<RoleOption[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);

  const categoryOptions = [
    { value: 'TEAM', label: 'Core Team', icon: '⭐', description: 'Full-time team members', color: '#8b5cf6' },
    { value: 'MANAGEMENT', label: 'Management', icon: '👔', description: 'Leadership and management', color: '#3b82f6' },
    { value: 'STAKEHOLDER', label: 'Stakeholder', icon: '🤝', description: 'External stakeholders', color: '#10b981' },
    { value: 'EXTERNAL', label: 'External', icon: '🌐', description: 'External collaborators', color: '#f59e0b' },
    { value: 'CONTRACTOR', label: 'Contractor', icon: '📝', description: 'Contract-based members', color: '#ef4444' },
  ];

  useEffect(() => {
    const fetchProjectRoles = async () => {
      if (!projectId || !isOpen) return;
      
      setIsLoadingRoles(true);
      setRolesError(null);
      
      try {
        const response = await getprojectroles(projectId);
        
        let rolesData = [];
        if (response?.data?.data && Array.isArray(response.data.data)) {
          rolesData = response.data.data;
        } else if (response?.data && Array.isArray(response.data)) {
          rolesData = response.data;
        } else if (Array.isArray(response)) {
          rolesData = response;
        } else if (response?.data?.rolesAndResponsibilities && Array.isArray(response.data.rolesAndResponsibilities)) {
          rolesData = response.data.rolesAndResponsibilities;
        }
        
        if (rolesData.length === 0) {
          setRolesError('No roles defined in project charter. Please define roles first.');
          setAvailableRoles([]);
        } else {
          const roleOptions = rolesData.map((role: any) => ({
            value: role.role.toUpperCase().replace(/\s+/g, '_'),
            label: role.role,
            description: `${role.responsibilities?.length || 0} responsibilities • ${role.expectations?.length || 0} expectations`
          }));
          setAvailableRoles(roleOptions);
          if (roleOptions.length > 0 && !selectedRole) {
            setSelectedRole(roleOptions[0].value);
          }
        }
      } catch (error) {
        console.error('Failed to fetch project roles:', error);
        setRolesError(handleApiError(error, 'Failed to load roles from charter'));
        setAvailableRoles([]);
      } finally {
        setIsLoadingRoles(false);
      }
    };
    
    fetchProjectRoles();
  }, [projectId, isOpen, selectedRole]);

  const searchUsers = useCallback(async (query: string): Promise<SearchUser[]> => {
    try {
      const users = await searchUsersApi(query);
      if (!Array.isArray(users)) return [];
      return users.map((u: any) => ({
        id: u.userId || u.id || `user-${Date.now()}`,
        username: u.username || '',
        fullName: `${u.Firstname || ''} ${u.lastname || ''}`.trim() || u.username || 'Unknown User',
        email: u.username || '',
        bio: u.about || '',
        location: u.city || '',
        skills: u.skills ? (Array.isArray(u.skills) ? u.skills : [u.skills]) : [],
        github: u.links?.github || '',
        linkedin: u.links?.linkedin || '',
        portfolio: u.links?.portfolio || '',
      }));
    } catch (error) {
      setSearchError(handleApiError(error, 'Failed to search users'));
      return [];
    }
  }, []);

  const debouncedSearch = useMemo(
    () => debounce(async (query: string) => {
      if (!query.trim() || query.length < 2) {
        setSearchResults([]);
        setIsSearching(false);
        setSearchError(null);
        return;
      }
      setIsSearching(true);
      setSearchError(null);
      try {
        const users = await searchUsers(query);
        setSearchResults(users);
        if (users.length === 0) setSearchError('No users found');
      } catch (error) {
        setSearchResults([]);
        setSearchError(handleApiError(error, 'Error searching users'));
      } finally {
        setIsSearching(false);
      }
    }, 500),
    [searchUsers]
  );

  useEffect(() => {
    debouncedSearch(searchQuery);
    return () => debouncedSearch.cancel();
  }, [searchQuery, debouncedSearch]);

  const handleSelectUser = (user: SearchUser) => {
    setSelectedUser(user);
    setSearchQuery('');
    setSearchResults([]);
    setSearchError(null);
    setInviteType('username');
  };

  const handleSendInvite = async () => {
    setInviteSending(true);
    setEmailError(null);
    
    try {
      if (!selectedRole) {
        alert('Please select a role for the invitation');
        setInviteSending(false);
        return;
      }
      
      const payload: any = {
        projectId,
        role: selectedRole,
        category: selectedCategory,
        message: inviteMessage.trim() || undefined,
      };

      if (inviteType === 'username') {
        if (!selectedUser) {
          alert('Please select a user to invite');
          setInviteSending(false);
          return;
        }
        payload.username = selectedUser.username;
      } else {
        if (!emailInput.trim()) {
          setEmailError('Please enter an email address');
          setInviteSending(false);
          return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.trim())) {
          setEmailError('Please enter a valid email address');
          setInviteSending(false);
          return;
        }
        payload.email = emailInput.trim();
      }

      const response = await sendInvite(payload);
      
      if (response.status === 201 || response.status === 200) {
        alert(`✨ Invitation sent successfully!`);
        handleClose();
      }
    } catch (error) {
      alert(handleApiError(error, 'Failed to send invitation'));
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
    setSearchError(null);
    setEmailInput('');
    setEmailError(null);
    setSelectedRole('');
    setSelectedCategory('TEAM');
    setInviteType('username');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-50"
        onClick={handleClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl"
             style={{ background: `linear-gradient(135deg, ${colors.surface} 0%, ${colors.background} 100%)`, border: `1px solid ${colors.border}` }}>
          
          <div className="relative px-6 py-5 border-b" style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`, borderColor: colors.divider }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: colors.gradientPrimary }}>
                  <UserPlus size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold" style={{ color: colors.textPrimary }}>Invite Team Member</h3>
                  <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>Add new members to collaborate on your project</p>
                </div>
              </div>
              <button onClick={handleClose} className="p-2 rounded-xl transition-all duration-200 hover:scale-110" style={{ backgroundColor: `${colors.primary}10` }}>
                <X size={18} style={{ color: colors.textSecondary }} />
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)] space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textTertiary }}>Invitation Method</label>
              <div className="flex gap-2 p-1 rounded-xl" style={{ backgroundColor: colors.highlight }}>
                <button 
                  onClick={() => { setInviteType('username'); setSelectedUser(null); setSearchQuery(''); setSearchResults([]); }}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    inviteType === 'username' ? 'text-white shadow-lg' : ''
                  }`}
                  style={inviteType === 'username' ? { background: colors.gradientPrimary } : { color: colors.textSecondary }}>
                  <User size={16} /> By Username
                </button>
                <button 
                  onClick={() => { setInviteType('email'); setSelectedUser(null); setSearchQuery(''); setSearchResults([]); }}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    inviteType === 'email' ? 'text-white shadow-lg' : ''
                  }`}
                  style={inviteType === 'email' ? { background: colors.gradientPrimary } : { color: colors.textSecondary }}>
                  <Mail size={16} /> By Email
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider items-center gap-2" style={{ color: colors.textTertiary }}>
                <Briefcase size={12} />
                Role from Charter <span className="text-red-500">*</span>
              </label>
              
              {isLoadingRoles ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-2" style={{ borderColor: `${colors.primary} transparent ${colors.primary} transparent` }} />
                  <p className="text-xs mt-3" style={{ color: colors.textTertiary }}>Loading roles from charter...</p>
                </div>
              ) : rolesError ? (
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: `${colors.danger}10`, border: `1px solid ${colors.danger}30` }}>
                  <p className="text-sm" style={{ color: colors.danger }}>{rolesError}</p>
                  <p className="text-xs mt-2" style={{ color: colors.textTertiary }}>Please define roles in the project charter first.</p>
                </div>
              ) : availableRoles.length === 0 ? (
                <div className="p-4 rounded-xl text-center" style={{ backgroundColor: `${colors.warning}10`, border: `1px solid ${colors.warning}30` }}>
                  <p className="text-sm" style={{ color: colors.warning }}>No roles defined in project charter</p>
                  <p className="text-xs mt-2" style={{ color: colors.textTertiary }}>Please define roles in the charter before inviting members.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {availableRoles.map((role) => (
                    <motion.button
                      key={role.value}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setSelectedRole(role.value)}
                      className="p-3 rounded-xl text-left transition-all duration-200"
                      style={{
                        background: selectedRole === role.value ? `linear-gradient(135deg, ${colors.primary}20, ${colors.secondary}20)` : colors.background,
                        border: `2px solid ${selectedRole === role.value ? colors.primary : colors.border}`,
                      }}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-semibold" style={{ color: colors.textPrimary }}>{role.label}</p>
                          {role.description && (
                            <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>{role.description}</p>
                          )}
                        </div>
                        {selectedRole === role.value && (
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }} />
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textTertiary }}>Category <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-1 gap-2">
                {categoryOptions.map((category) => (
                  <motion.button
                    key={category.value}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setSelectedCategory(category.value)}
                    className="p-3 rounded-xl text-left transition-all duration-200"
                    style={{
                      background: selectedCategory === category.value ? `linear-gradient(135deg, ${category.color}20, ${category.color}10)` : colors.background,
                      border: `2px solid ${selectedCategory === category.value ? category.color : colors.border}`,
                    }}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: `${category.color}20` }}>{category.icon}</div>
                      <div className="flex-1">
                        <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>{category.label}</p>
                        <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>{category.description}</p>
                      </div>
                      {selectedCategory === category.value && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: category.color }} />}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {inviteType === 'username' ? (
              !selectedUser ? (
                <div className="space-y-3">
                  <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.textTertiary }} />
                    <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by username..."
                      className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2"
                      style={{ backgroundColor: colors.background, color: colors.textPrimary, border: `1px solid ${colors.border}` }} autoFocus />
                  </div>
                  {isSearching && (
                    <div className="text-center py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-2" style={{ borderColor: `${colors.primary} transparent ${colors.primary} transparent` }} />
                      <p className="text-xs mt-3" style={{ color: colors.textTertiary }}>Searching users...</p>
                    </div>
                  )}
                  {searchError && !isSearching && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-6">
                      <p className="text-sm" style={{ color: colors.danger }}>{searchError}</p>
                    </motion.div>
                  )}
                  {!isSearching && searchResults.length > 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 max-h-64 overflow-y-auto">
                      <p className="text-xs font-semibold px-1" style={{ color: colors.textTertiary }}>{searchResults.length} user{searchResults.length !== 1 ? 's' : ''} found</p>
                      {searchResults.map((user, idx) => (
                        <motion.div key={user.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05 }}
                          className="flex items-center justify-between p-3 rounded-xl transition-all duration-200 hover:shadow-md"
                          style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}>
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-medium shrink-0 shadow-sm"
                              style={{ backgroundColor: generateAvatarColor(user.fullName || user.username) }}>
                              {getInitials(user.fullName || user.username)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold truncate" style={{ color: colors.textPrimary }}>{user.fullName || user.username}</p>
                              <p className="text-xs truncate mt-0.5" style={{ color: colors.textTertiary }}>@{user.username}</p>
                            </div>
                          </div>
                          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleSelectUser(user)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200" style={{ background: colors.gradientPrimary, color: 'white' }}>
                            Select
                          </motion.button>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-4 rounded-xl" style={{ background: `linear-gradient(135deg, ${colors.primary}10, ${colors.secondary}10)`, border: `1px solid ${colors.border}` }}>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
                      style={{ backgroundColor: generateAvatarColor(selectedUser?.fullName || selectedUser?.username || '') }}>
                      {getInitials(selectedUser?.fullName || selectedUser?.username || '')}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-base" style={{ color: colors.textPrimary }}>{selectedUser?.fullName || selectedUser?.username}</p>
                      <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>@{selectedUser?.username}</p>
                      <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>{selectedUser?.email}</p>
                    </div>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setSelectedUser(null)} className="p-2 rounded-lg" style={{ backgroundColor: `${colors.danger}20` }}>
                      <X size={14} style={{ color: colors.danger }} />
                    </motion.button>
                  </div>
                </motion.div>
              )
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textTertiary }}>Email Address <span className="text-red-500">*</span></label>
                <input type="email" value={emailInput} onChange={(e) => { setEmailInput(e.target.value); setEmailError(null); }}
                  placeholder="colleague@company.com" className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 ${emailError ? 'border-red-500' : ''}`}
                  style={{ backgroundColor: colors.background, color: colors.textPrimary, border: `1px solid ${emailError ? colors.danger : colors.border}` }} disabled={inviteSending} />
                {emailError && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-xs" style={{ color: colors.danger }}>{emailError}</motion.p>}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textTertiary }}>Personal Message</label>
              <textarea value={inviteMessage} onChange={(e) => setInviteMessage(e.target.value)} placeholder="Add a warm welcome message..." rows={3}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 resize-none"
                style={{ backgroundColor: colors.background, color: colors.textPrimary, border: `1px solid ${colors.border}` }} disabled={inviteSending} />
            </div>

            <div className="flex gap-3 pt-4">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleClose} disabled={inviteSending}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{ backgroundColor: colors.highlight, color: colors.textSecondary, border: `1px solid ${colors.border}`, opacity: inviteSending ? 0.5 : 1 }}>
                Cancel
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSendInvite}
                disabled={inviteSending || (inviteType === 'username' && !selectedUser) || !selectedRole || availableRoles.length === 0}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
                style={{ background: colors.gradientPrimary, opacity: (inviteSending || (inviteType === 'username' && !selectedUser) || !selectedRole || availableRoles.length === 0) ? 0.5 : 1 }}>
                {inviteSending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> 
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} /> 
                    Send Invitation
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

// ==================== JOIN REQUEST MODAL COMPONENT ====================
interface JoinRequestModalProps {
  request: JoinRequest;
  onClose: () => void;
  onAccept: (id: string, role: string, category: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
  isResponding: boolean;
}

const roleOptions = [
  { value: 'FRONTEND_DEV', label: 'Frontend Developer', icon: '💻' },
  { value: 'BACKEND_DEV', label: 'Backend Developer', icon: '⚙️' },
  { value: 'FULLSTACK_DEV', label: 'Fullstack Developer', icon: '🔄' },
  { value: 'UX_DESIGNER', label: 'UX Designer', icon: '🎨' },
  { value: 'QA_ENGINEER', label: 'QA Engineer', icon: '🔍' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps Engineer', icon: '🚀' },
  { value: 'AI_ENGINEER', label: 'AI Engineer', icon: '🤖' },
  { value: 'SENIOR_DEV', label: 'Senior Developer', icon: '👨‍💻' },
  { value: 'PRODUCT_MANAGER', label: 'Product Manager', icon: '📋' },
  { value: 'TEAM_LEAD', label: 'Team Lead', icon: '👥' },
  { value: 'TEAM_MEMBER', label: 'Team Member', icon: '🤝' },
];

const categoryOptionsForRequest = [
  { value: 'TEAM', label: 'Core Team', icon: '⭐', description: 'Full-time team members', color: '#8b5cf6' },
  { value: 'MANAGEMENT', label: 'Management', icon: '👔', description: 'Leadership and management', color: '#3b82f6' },
  { value: 'MENTOR', label: 'Mentor', icon: '🎓', description: 'Guides and mentors', color: '#10b981' },
  { value: 'ADVISOR', label: 'Advisor', icon: '💡', description: 'Strategic advisors', color: '#f59e0b' },
  { value: 'STAKEHOLDER', label: 'Stakeholder', icon: '🤝', description: 'External stakeholders', color: '#06b6d4' },
  { value: 'CONTRACTOR', label: 'Contractor', icon: '📝', description: 'Contract-based members', color: '#ef4444' },
];

const JoinRequestModal: React.FC<JoinRequestModalProps> = ({
  request, onClose, onAccept, onReject, isResponding
}) => {
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showAssignment, setShowAssignment] = useState(false);

  const handleAcceptClick = () => {
    setShowAssignment(true);
  };

  const handleConfirmAccept = () => {
    if (selectedRole && selectedCategory) {
      onAccept(request.id, selectedRole, selectedCategory);
    }
  };

  const handleBack = () => {
    setShowAssignment(false);
    setSelectedRole('');
    setSelectedCategory('');
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-50"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          style={{ border: `1px solid ${colors.border}` }}>
          
          <div className="sticky top-0 bg-white border-b px-6 py-4"
            style={{ background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`, borderColor: colors.divider }}>
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                  {!showAssignment ? 'Join Request Details' : 'Assign Role & Category'}
                </h3>
                <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
                  {!showAssignment ? 'Review applicant profile' : 'Select role and category for this member'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl transition-all duration-200 hover:scale-110"
                style={{ backgroundColor: `${colors.primary}10` }}
                disabled={isResponding}
              >
                <X className="w-5 h-5" style={{ color: colors.textSecondary }} />
              </button>
            </div>
          </div>

          <div className="p-6">
            {!showAssignment ? (
              <div className="space-y-6">
                <div className="p-4 rounded-xl" style={{ backgroundColor: colors.background }}>
                  <div className="flex items-center gap-4 mb-4">
                    <div 
                      className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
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

                {request.bio && (
                  <div>
                    <h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>About</h5>
                    <p className="text-sm p-4 rounded-xl" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>
                      {request.bio}
                    </p>
                  </div>
                )}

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
                    onClick={handleAcceptClick}
                    disabled={isResponding}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2"
                    style={{
                      background: colors.gradientPrimary,
                      opacity: isResponding ? 0.5 : 1,
                      cursor: isResponding ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <ChevronRight size={16} />
                    Continue to Assign
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="p-4 rounded-xl flex items-center gap-3" style={{ backgroundColor: colors.background }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-medium"
                    style={{ backgroundColor: request.avatarColor }}>
                    {getInitials(request.name)}
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: colors.textPrimary }}>{request.name}</p>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>{request.email}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textTertiary }}>
                    Select Role <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                    {roleOptions.map((role) => (
                      <motion.button
                        key={role.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedRole(role.value)}
                        className="relative p-3 rounded-xl text-left transition-all duration-200"
                        style={{
                          background: selectedRole === role.value 
                            ? `linear-gradient(135deg, ${colors.primary}20 0%, ${colors.secondary}20 100%)`
                            : colors.background,
                          border: `2px solid ${selectedRole === role.value ? colors.primary : colors.border}`,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{role.icon}</span>
                          <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                            {role.label}
                          </span>
                        </div>
                        {selectedRole === role.value && (
                          <div className="absolute top-2 right-2 w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }} />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textTertiary }}>
                    Select Category <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {categoryOptionsForRequest.map((category) => (
                      <motion.button
                        key={category.value}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setSelectedCategory(category.value)}
                        className="p-3 rounded-xl text-left transition-all duration-200"
                        style={{
                          background: selectedCategory === category.value 
                            ? `linear-gradient(135deg, ${category.color}20 0%, ${category.color}10 100%)`
                            : colors.background,
                          border: `2px solid ${selectedCategory === category.value ? category.color : colors.border}`,
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                            style={{ backgroundColor: `${category.color}20` }}>
                            {category.icon}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                              {category.label}
                            </p>
                            <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                              {category.description}
                            </p>
                          </div>
                          {selectedCategory === category.value && (
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: category.color }} />
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleBack}
                    disabled={isResponding}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                    style={{
                      backgroundColor: colors.highlight,
                      color: colors.textSecondary,
                      border: `1px solid ${colors.border}`,
                      opacity: isResponding ? 0.5 : 1,
                    }}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleConfirmAccept}
                    disabled={!selectedRole || !selectedCategory || isResponding}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2 shadow-lg"
                    style={{
                      background: colors.gradientPrimary,
                      opacity: (!selectedRole || !selectedCategory || isResponding) ? 0.5 : 1,
                      cursor: (!selectedRole || !selectedCategory || isResponding) ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {isResponding ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        Accepting...
                      </>
                    ) : (
                      <>
                        <ChevronRight size={16} />
                        Confirm & Accept
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
};

// ==================== JOIN REQUESTS SECTION COMPONENT ====================
interface JoinRequestsSectionProps {
  loadingRequests: boolean;
  joinRequests: JoinRequest[];
  invitations: Invitation[];
  requestsError: string | null;
  activeRequestTab: 'requests' | 'invitations';
  setActiveRequestTab: (tab: 'requests' | 'invitations') => void;
  handleViewRequest: (request: JoinRequest) => void;
  handleRefreshRequests: () => Promise<void>;
  setShowInviteModal: (show: boolean) => void;
}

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

const JoinRequestsSection: React.FC<JoinRequestsSectionProps> = ({
  loadingRequests, joinRequests, invitations, requestsError, activeRequestTab,
  setActiveRequestTab, handleViewRequest, handleRefreshRequests, setShowInviteModal
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await handleRefreshRequests();
    setTimeout(() => setIsRefreshing(false), 1000);
  }, [handleRefreshRequests]);

  const renderRequests = () => {
    if (loadingRequests && joinRequests.length === 0) {
      return (<div className="text-center py-8"><div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 mb-3" style={{ borderColor: colors.primary }} />
        <p className="text-xs" style={{ color: colors.textSecondary }}>Loading requests...</p></div>);
    }

    if (requestsError) {
      return (<div className="text-center py-6"><p className="text-xs" style={{ color: colors.danger }}>{requestsError}</p>
        <button onClick={handleRefresh} className="mt-2 text-xs underline" style={{ color: colors.primary }}>Try again</button></div>);
    }

    if (joinRequests.length === 0) {
      return (<div className="text-center py-8"><div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3" style={{ backgroundColor: `${colors.primary}10` }}>
        <UserPlus size={20} style={{ color: colors.primary }} /></div>
        <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>No Join Requests</p>
        <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>You don't have any pending requests</p></div>);
    }

    return (<div className="space-y-2">{joinRequests.slice(0, 3).map((request) => (
      <motion.button key={request.id} onClick={() => handleViewRequest(request)} whileHover={{ x: 2 }}
        className="w-full p-3 rounded-lg text-left transition-all" style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}>
        <div className="flex items-start gap-2"><div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
          style={{ backgroundColor: request.avatarColor }}>{getInitials(request.name)}</div>
          <div className="flex-1 min-w-0"><div className="flex items-start justify-between">
            <div><p className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>{request.name}</p>
              <p className="text-xs truncate" style={{ color: colors.textTertiary }}>{request.role}</p></div>
            <span className={`px-1.5 py-0.5 text-[10px] rounded ${getRequestStatusColor(request.status)}`}>{request.status}</span>
          </div>
          <p className="text-[10px] mt-1" style={{ color: colors.textTertiary }}>{new Date(request.requestedAt).toLocaleDateString()}</p></div>
        </div>
      </motion.button>))}
      {joinRequests.length > 3 && (<button className="w-full text-xs py-2 text-center rounded" style={{ color: colors.primary, backgroundColor: colors.highlight }}>
        View all {joinRequests.length} requests</button>)}
    </div>);
  };

  const renderInvitations = () => {
    if (invitations.length === 0) {
      return (<div className="text-center py-8"><div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3" style={{ backgroundColor: `${colors.primary}10` }}>
        <Send size={20} style={{ color: colors.primary }} /></div>
        <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>No Pending Invitations</p>
        <p className="text-xs mt-1 mb-3" style={{ color: colors.textTertiary }}>Invite members to join your project</p>
        <button onClick={() => setShowInviteModal(true)} className="px-3 py-1.5 rounded-lg text-xs font-medium"
          style={{ background: colors.gradientPrimary, color: 'white' }}>Send Invitation</button></div>);
    }

    return (<div className="space-y-2">{invitations.slice(0, 3).map((invitation) => (
      <div key={invitation.id} className="p-3 rounded-lg" style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}>
        <div className="flex items-start gap-2"><div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
          style={{ backgroundColor: invitation.avatarColor }}>{getInitials(invitation.name)}</div>
          <div className="flex-1 min-w-0"><div className="flex items-start justify-between">
            <div><p className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>{invitation.name}</p>
              <p className="text-xs truncate" style={{ color: colors.textTertiary }}>{invitation.role}</p></div>
            <span className={`px-1.5 py-0.5 text-[10px] rounded ${getInvitationStatusColor(invitation.status)}`}>{invitation.status}</span>
          </div>
          <p className="text-[10px] mt-1" style={{ color: colors.textTertiary }}>Sent: {new Date(invitation.invitedAt).toLocaleDateString()}</p></div>
        </div>
      </div>))}</div>);
  };

  return (
    <div className="rounded-xl p-5" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
      <div className="flex items-center justify-between mb-4"><h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>Requests & Invites</h3>
        <button onClick={handleRefresh} disabled={isRefreshing} className="p-1 rounded" style={{ color: colors.textTertiary }}>
          <Clock size={14} className={isRefreshing ? 'animate-spin' : ''} /></button></div>
      <div className="flex gap-1 mb-4 p-1 rounded-lg" style={{ backgroundColor: colors.highlight }}>
        {(['requests', 'invitations'] as const).map((tab) => (<button key={tab} onClick={() => setActiveRequestTab(tab)}
          className="flex-1 px-2 py-1.5 rounded-md text-xs font-medium transition-all" style={{
            backgroundColor: activeRequestTab === tab ? colors.surface : 'transparent',
            color: activeRequestTab === tab ? colors.primary : colors.textSecondary,
          }}>{tab === 'requests' ? 'Join Requests' : 'Invitations'}
          {tab === 'requests' && joinRequests.length > 0 && (<span className="ml-1 px-1 rounded-full text-[10px]" style={{ backgroundColor: colors.primary, color: 'white' }}>{joinRequests.length}</span>)}
        </button>))}
      </div>
      {activeRequestTab === 'requests' ? renderRequests() : renderInvitations()}
    </div>
  );
};

// ==================== LIST VIEW COMPONENT ====================
interface ListViewProps {
  loadingMembers: boolean;
  membersError: string | null;
  filteredMembers: TeamMember[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  listSubMode: ListSubMode;
  setListSubMode: (mode: ListSubMode) => void;
  departments: Department[];
  setDisplayMode: (mode: 'list' | 'tree') => void;
  setSelectedDepartment: (dept: Department | null) => void;
  setSelectedMember: (member: TeamMember | null) => void;
  setCurrentView: (view: ViewLevel) => void;
  setBreadcrumbs: (crumbs: Array<{ label: string; onClick: () => void }>) => void;
  navigateToDepartments: () => void;
  navigateToDepartment: (dept: Department) => void;
  onOpenPerformanceDashboard: (member: TeamMember, department: Department) => void;
}

const TeamMemberCard: React.FC<{ member: TeamMember; onClick: () => void; index: number }> = ({ member, onClick, index }) => (
  <motion.button onClick={onClick} className="w-full text-left rounded-xl p-5 transition-all hover:shadow-lg"
    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
    whileHover={{ y: -2 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-lg"
          style={{ backgroundColor: member.avatarColor }}>{getInitials(member.name)}</div>
        <div><p className="font-medium" style={{ color: colors.textPrimary }}>{member.name}</p>
          <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>{member.roleDisplay}</p></div>
      </div>
    </div>
    <div className="space-y-2 mt-3">
      <div className="flex items-center gap-2 text-xs"><Mail size={12} style={{ color: colors.textTertiary }} />
        <span className="truncate" style={{ color: colors.textSecondary }}>{member.email}</span></div>
      <div className="flex items-center gap-2"><Building2 size={12} style={{ color: colors.textTertiary }} />
        <span className="text-xs" style={{ color: colors.textSecondary }}>{member.department}</span></div>
      <div className="flex items-center gap-2"><Target size={12} style={{ color: colors.textTertiary }} />
        <div className="flex-1 flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
            <div className="h-full rounded-full" style={{ width: `${member.workload?.percentage || 0}%`, backgroundColor: getWorkloadColor(member.workload?.status || 'manageable') }} />
          </div>
          <span className="text-xs" style={{ color: colors.textSecondary }}>{member.workload?.current || 0}/{member.workload?.capacity || 15}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1 mt-2">{member.skills.slice(0, 3).map((skill, i) => (
        <span key={i} className="px-1.5 py-0.5 text-xs rounded" style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>{skill}</span>
      ))}</div>
    </div>
    <div className="mt-4 pt-3 border-t flex items-center justify-between" style={{ borderColor: colors.divider }}>
      <span className="text-xs" style={{ color: colors.primary }}>View Performance Dashboard</span>
      <ChevronRight size={14} style={{ color: colors.textTertiary }} />
    </div>
  </motion.button>
);

const TeamMemberRow: React.FC<{ member: TeamMember; onClick: () => void }> = ({ member, onClick }) => (
  <motion.tr className="border-t cursor-pointer hover:bg-opacity-50 transition-colors" style={{ borderColor: colors.divider }}
    whileHover={{ backgroundColor: colors.highlight }} onClick={onClick}>
    <td className="px-4 py-3"><div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium"
        style={{ backgroundColor: member.avatarColor }}>{getInitials(member.name)}</div>
      <div><p className="font-medium" style={{ color: colors.textPrimary }}>{member.name}</p>
        <p className="text-xs" style={{ color: colors.textTertiary }}>{member.email}</p></div>
    </div></td>
    <td className="px-4 py-3" style={{ color: colors.textSecondary }}>{member.department}</td>
    <td className="px-4 py-3" style={{ color: colors.textSecondary }}>{member.roleDisplay}</td>
    <td className="px-4 py-3"><div className="flex items-center gap-2">
      <span style={{ color: getWorkloadColor(member.workload?.status || 'manageable') }}>{getWorkloadEmoji(member.workload?.status || 'manageable')}</span>
      <span style={{ color: colors.textSecondary }}>{member.workload?.current || 0}/{member.workload?.capacity || 15}</span>
      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
        <div className="h-full rounded-full" style={{ width: `${member.workload?.percentage || 0}%`, backgroundColor: getWorkloadColor(member.workload?.status || 'manageable') }} />
      </div>
    </div></td>
    <td className="px-4 py-3"><div className="flex gap-1">{member.skills.slice(0, 2).map((skill, i) => (
      <span key={i} className="px-1.5 py-0.5 text-xs rounded" style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>{skill}</span>
    ))}{member.skills.length > 2 && <span className="text-xs" style={{ color: colors.textTertiary }}>+{member.skills.length-2}</span>}</div></td>
    <td className="px-4 py-3"><ChevronRight size={16} style={{ color: colors.textTertiary }} /></td>
  </motion.tr>
);

const ListView: React.FC<ListViewProps> = ({
  loadingMembers, membersError, filteredMembers, searchQuery, setSearchQuery,
  listSubMode, setListSubMode, departments, onOpenPerformanceDashboard
}) => {
  if (loadingMembers) {
    return (<div className="flex items-center justify-center py-16"><div className="text-center">
      <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 mb-4" style={{ borderColor: colors.primary }} />
      <p style={{ color: colors.textSecondary }}>Loading team members...</p>
    </div></div>);
  }

  if (membersError) {
    return (<div className="flex items-center justify-center py-16"><div className="text-center max-w-md">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: `${colors.danger}20` }}>
        <X size={28} style={{ color: colors.danger }} />
      </div>
      <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>Failed to Load</h4>
      <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>{membersError}</p>
      <button onClick={() => window.location.reload()} className="px-6 py-2 rounded-xl text-sm font-medium"
        style={{ background: colors.gradientPrimary, color: 'white' }}>Retry</button>
    </div></div>);
  }

  const handleMemberClick = (member: TeamMember) => {
    const dept = departments.find(d => d.name === member.department);
    if (dept) {
      onOpenPerformanceDashboard(member, dept);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textTertiary }} />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search team members by name, email or role..." className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
            style={{ backgroundColor: colors.background, color: colors.textPrimary, border: `1px solid ${colors.border}` }} />
        </div>
        <div className="flex items-center gap-2 self-end">
          <span className="text-sm" style={{ color: colors.textTertiary }}>{filteredMembers.length} members</span>
          <ListSubModeToggleComponent listSubMode={listSubMode} setListSubMode={setListSubMode} />
        </div>
      </div>

      {listSubMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member, index) => (
            <TeamMemberCard key={member.id} member={member} onClick={() => handleMemberClick(member)} index={index} />
          ))}
          {filteredMembers.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <Users size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
              <p style={{ color: colors.textSecondary }}>No members match your search</p>
              <button onClick={() => setSearchQuery('')} className="mt-2 text-sm underline" style={{ color: colors.primary }}>Clear search</button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden border" style={{ borderColor: colors.border }}>
          <table className="w-full text-sm">
            <thead style={{ backgroundColor: colors.highlight }}>
              <tr><th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Member</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Department</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Role</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Workload</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Skills</th>
                <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}></th></tr>
            </thead>
            <tbody>
              {filteredMembers.map((member) => (
                <TeamMemberRow key={member.id} member={member} onClick={() => handleMemberClick(member)} />
              ))}
              {filteredMembers.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center"><p style={{ color: colors.textTertiary }}>No members found</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ==================== TREE DEPARTMENTS VIEW ====================
interface TreeDepartmentsViewProps {
  loadingMembers: boolean;
  membersError: string | null;
  departments: Department[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setShowInviteModal: (show: boolean) => void;
  navigateToDepartment: (dept: Department) => void;
}

const TreeDepartmentsView: React.FC<TreeDepartmentsViewProps> = ({
  loadingMembers, membersError, departments, searchQuery, setSearchQuery, setShowInviteModal, navigateToDepartment
}) => {
  if (loadingMembers) {
    return (<div className="flex items-center justify-center py-16"><div className="text-center">
      <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 mb-4" style={{ borderColor: colors.primary }} />
      <p style={{ color: colors.textSecondary }}>Loading organization structure...</p>
    </div></div>);
  }

  if (membersError) {
    return (<div className="flex items-center justify-center py-16"><div className="text-center max-w-md">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: `${colors.danger}20` }}>
        <X size={28} style={{ color: colors.danger }} />
      </div>
      <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>Failed to Load</h4>
      <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>{membersError}</p>
      <button onClick={() => window.location.reload()} className="px-6 py-2 rounded-xl text-sm font-medium"
        style={{ background: colors.gradientPrimary, color: 'white' }}>Retry</button>
    </div></div>);
  }

  if (departments.length === 0) {
    return (<div className="flex items-center justify-center py-16"><div className="text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: `${colors.primary}10` }}>
        <Building2 size={28} style={{ color: colors.primary }} />
      </div>
      <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>No Departments Found</h4>
      <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>Start by adding members to your project</p>
      <button onClick={() => setShowInviteModal(true)} className="px-6 py-2 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto"
        style={{ background: colors.gradientPrimary, color: 'white' }}><UserPlus size={16} /> Invite Member</button>
    </div></div>);
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textTertiary }} />
        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search departments or members..." className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
          style={{ backgroundColor: colors.background, color: colors.textPrimary, border: `1px solid ${colors.border}` }} />
      </div>
      <div><h2 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Organization Tree</h2>
        <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>Click on any department to view its members</p></div>

      <div className="space-y-2">
        {departments.map((dept, index) => {
          const filteredDeptMembers = dept.members.filter(member => searchQuery === '' ||
            member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (member.roleDisplay?.toLowerCase() || '').includes(searchQuery.toLowerCase()));

          if (searchQuery !== '' && filteredDeptMembers.length === 0) return null;

          return (<motion.div key={dept.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }} className="relative">
            {index < departments.length - 1 && <div className="absolute left-6 top-12 bottom-0 w-0.5" style={{ backgroundColor: colors.border }} />}
            <div className="relative flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center z-10" style={{ backgroundColor: `${dept.color || colors.primary}20` }}>
                <Building2 size={20} style={{ color: dept.color || colors.primary }} />
              </div>
              <div className="flex-1">
                <motion.button onClick={() => navigateToDepartment(dept)} whileHover={{ x: 4 }}
                  className="w-full text-left rounded-xl overflow-hidden transition-all hover:shadow-lg"
                  style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
                  <div className="p-5">
                    <div className="flex items-start justify-between">
                      <div><h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>{dept.name}</h3>
                        <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>{dept.memberCount} members</p></div>
                      <ChevronRight size={20} style={{ color: colors.textTertiary }} />
                    </div>
                    <div className="mt-4 flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
                        style={{ backgroundColor: dept.hodAvatar || colors.primary }}>{getInitials(dept.hodName || '')}</div>
                      <div className="flex-1 min-w-0"><p className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>{dept.hodName}</p>
                        <p className="text-xs truncate" style={{ color: colors.textTertiary }}>{dept.hodRole} • Head of Department</p></div>
                    </div>
                    <div className="mt-4 space-y-2">
                      {filteredDeptMembers.slice(0, 3).map((member) => (
                        <div key={member.id} className="flex items-center gap-3 pl-2">
                          <div className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.textTertiary }} />
                          <div className="w-6 h-6 rounded-md flex items-center justify-center text-white text-[10px] font-medium"
                            style={{ backgroundColor: member.avatarColor }}>{getInitials(member.name)}</div>
                          <span className="text-xs truncate" style={{ color: colors.textSecondary }}>{member.name}</span>
                          <span className="text-[10px] ml-auto" style={{ color: colors.textTertiary }}>{member.roleDisplay}</span>
                        </div>
                      ))}
                      {filteredDeptMembers.length > 3 && <div className="flex items-center gap-2 pl-2">
                        <div className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.textTertiary }} />
                        <span className="text-xs" style={{ color: colors.primary }}>+{filteredDeptMembers.length - 3} more members</span>
                      </div>}
                    </div>
                  </div>
                </motion.button>
              </div>
            </div>
          </motion.div>);
        })}
        {searchQuery !== '' && departments.filter(dept => dept.members.some(member => 
          member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (member.roleDisplay?.toLowerCase() || '').includes(searchQuery.toLowerCase()))).length === 0 && (
          <div className="py-12 text-center"><Users size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
            <p style={{ color: colors.textSecondary }}>No departments match your search</p>
            <button onClick={() => setSearchQuery('')} className="mt-2 text-sm underline" style={{ color: colors.primary }}>Clear search</button>
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== TREE DEPARTMENT MEMBERS VIEW ====================
interface TreeDepartmentMembersViewProps {
  loadingMembers: boolean;
  selectedDepartment: Department;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredDepartmentMembers: TeamMember[];
  navigateToDepartments: () => void;
  navigateToMemberDashboard: (member: TeamMember) => void;
  onOpenPerformanceDashboard: (member: TeamMember, department: Department) => void;
}

const TreeDepartmentMembersView: React.FC<TreeDepartmentMembersViewProps> = ({
  loadingMembers, selectedDepartment, searchQuery, setSearchQuery,
  filteredDepartmentMembers, navigateToDepartments, onOpenPerformanceDashboard
}) => {
  if (loadingMembers) {
    return (<div className="flex items-center justify-center py-16"><div className="text-center">
      <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 mb-4" style={{ borderColor: colors.primary }} />
      <p style={{ color: colors.textSecondary }}>Loading department members...</p>
    </div></div>);
  }

  const handleMemberClick = (member: TeamMember) => {
    onOpenPerformanceDashboard(member, selectedDepartment);
  };

  return (
    <div className="space-y-6">
      <button onClick={navigateToDepartments} className="flex items-center gap-2 px-3 py-2 rounded-lg md:hidden"
        style={{ backgroundColor: colors.highlight }}><ChevronLeft size={16} style={{ color: colors.textSecondary }} />
        <span style={{ color: colors.textSecondary }}>Back to Departments</span></button>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.textTertiary }} />
        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search members by name, email or role..." className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
          style={{ backgroundColor: colors.background, color: colors.textPrimary, border: `1px solid ${colors.border}` }} />
      </div>

      <div><h2 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>{selectedDepartment.name}</h2>
        <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>{selectedDepartment.description || `View and manage department members`}</p></div>

      <div className="p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-lg"
            style={{ backgroundColor: selectedDepartment.hodAvatar || colors.primary }}>{getInitials(selectedDepartment.hodName || '')}</div>
          <div><p className="text-xs" style={{ color: colors.textTertiary }}>Head of Department</p>
            <p className="font-medium" style={{ color: colors.textPrimary }}>{selectedDepartment.hodName}</p>
            <p className="text-sm" style={{ color: colors.textSecondary }}>{selectedDepartment.hodRole}</p></div>
        </div>
        <button className="px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 self-start md:self-center"
          style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}><Mail size={14} /> Contact HOD</button>
      </div>

      <div className="flex items-center justify-between"><p className="text-sm" style={{ color: colors.textTertiary }}>{filteredDepartmentMembers.length} members</p></div>

      <div className="space-y-2">
        {filteredDepartmentMembers.map((member, index) => (
          <motion.div key={member.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className="relative">
            {index < filteredDepartmentMembers.length - 1 && <div className="absolute left-6 top-12 bottom-0 w-0.5" style={{ backgroundColor: colors.border }} />}
            <div className="relative flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center z-10" style={{ backgroundColor: `${member.avatarColor}20` }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium"
                  style={{ backgroundColor: member.avatarColor }}>{getInitials(member.name)}</div>
              </div>
              <div className="flex-1">
                <motion.button onClick={() => handleMemberClick(member)} whileHover={{ x: 4 }}
                  className="w-full text-left rounded-xl overflow-hidden transition-all hover:shadow-lg"
                  style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1"><p className="font-medium" style={{ color: colors.textPrimary }}>{member.name}</p>
                        <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>{member.roleDisplay}</p></div>
                      <ChevronRight size={16} style={{ color: colors.textTertiary }} />
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2 text-xs"><Mail size={10} style={{ color: colors.textTertiary }} />
                        <span style={{ color: colors.textSecondary }}>{member.email}</span></div>
                      <div className="flex items-center gap-2"><Target size={10} style={{ color: colors.textTertiary }} />
                        <div className="flex-1 flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
                            <div className="h-full rounded-full" style={{ width: `${member.workload?.percentage || 0}%`, backgroundColor: getWorkloadColor(member.workload?.status || 'manageable') }} />
                          </div>
                          <span className="text-xs" style={{ color: colors.textSecondary }}>{member.workload?.current || 0}/{member.workload?.capacity || 15}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">{member.skills.slice(0, 3).map((skill, i) => (
                      <span key={i} className="px-1.5 py-0.5 text-[10px] rounded" style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>{skill}</span>
                    ))}</div>
                    <div className="mt-3 pt-2 border-t text-xs" style={{ borderColor: colors.divider, color: colors.primary }}>
                      Click to view performance dashboard →
                    </div>
                  </div>
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredDepartmentMembers.length === 0 && (
          <div className="py-12 text-center"><Users size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
            <p style={{ color: colors.textSecondary }}>No members match your search</p>
            <button onClick={() => setSearchQuery('')} className="mt-2 text-sm underline" style={{ color: colors.primary }}>Clear search</button>
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== TREE MEMBER DASHBOARD VIEW ====================
interface TreeMemberDashboardViewProps {
  selectedMember: TeamMember;
  selectedDepartment: Department;
  navigateToDepartment: (dept: Department) => void;
}

const TreeMemberDashboardView: React.FC<TreeMemberDashboardViewProps> = ({
  selectedMember, selectedDepartment, navigateToDepartment
}) => {
  return (
    <div className="space-y-6">
      <button onClick={() => navigateToDepartment(selectedDepartment)} className="flex items-center gap-2 px-3 py-2 rounded-lg md:hidden"
        style={{ backgroundColor: colors.highlight }}><ChevronLeft size={16} style={{ color: colors.textSecondary }} />
        <span style={{ color: colors.textSecondary }}>Back to {selectedDepartment.name}</span></button>

      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl"
          style={{ backgroundColor: selectedMember.avatarColor }}>{getInitials(selectedMember.name)}</div>
        <div><h2 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>{selectedMember.name}</h2>
          <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>{selectedMember.roleDisplay} • {selectedDepartment.name}</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="rounded-xl p-5" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
            <h4 className="text-sm font-medium mb-3" style={{ color: colors.textTertiary }}>Contact</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm"><Mail size={14} style={{ color: colors.textTertiary }} />
                <span style={{ color: colors.textSecondary }}>{selectedMember.email}</span></div>
              {selectedMember.phone && <div className="flex items-center gap-2 text-sm"><Phone size={14} style={{ color: colors.textTertiary }} />
                <span style={{ color: colors.textSecondary }}>{selectedMember.phone}</span></div>}
              {selectedMember.location && <div className="flex items-center gap-2 text-sm"><MapPin size={14} style={{ color: colors.textTertiary }} />
                <span style={{ color: colors.textSecondary }}>{selectedMember.location}</span></div>}
              {selectedMember.joinDate && <div className="flex items-center gap-2 text-sm"><CalendarDays size={14} style={{ color: colors.textTertiary }} />
                <span style={{ color: colors.textSecondary }}>Joined {new Date(selectedMember.joinDate).toLocaleDateString()}</span></div>}
            </div>
          </div>

          <div className="rounded-xl p-5" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
            <h4 className="text-sm font-medium mb-3" style={{ color: colors.textTertiary }}>Skills</h4>
            <div className="flex flex-wrap gap-2">{selectedMember.skills.map((skill, idx) => (
              <span key={idx} className="px-3 py-1.5 text-xs rounded-lg"
                style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>{skill}</span>
            ))}</div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-xl p-5" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
            <h4 className="text-sm font-medium mb-4" style={{ color: colors.textTertiary }}>Current Workload</h4>
            <div className="space-y-4">
              <div><div className="flex justify-between text-sm mb-1">
                <span style={{ color: colors.textSecondary }}>Tasks Assigned</span>
                <span style={{ color: getWorkloadColor(selectedMember.workload?.status || 'manageable') }}>{selectedMember.workload?.current || 0}/{selectedMember.workload?.capacity || 15}</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
                <div className="h-full rounded-full" style={{ width: `${selectedMember.workload?.percentage || 0}%`, backgroundColor: getWorkloadColor(selectedMember.workload?.status || 'manageable') }} />
              </div></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>Completed</p>
                  <p className="text-lg font-semibold mt-1" style={{ color: colors.success }}>{selectedMember.completedTasks || 24}</p>
                </div>
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                  <p className="text-xs" style={{ color: colors.textTertiary }}>In Progress</p>
                  <p className="text-lg font-semibold mt-1" style={{ color: colors.warning }}>{selectedMember.currentTasks || 8}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl p-5" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
            <h4 className="text-sm font-medium mb-4" style={{ color: colors.textTertiary }}>Recent Activity</h4>
            <div className="space-y-3">
              {[1, 2, 3].map((_, i) => (<div key={i} className="flex items-start gap-3">
                <div className="w-2 h-2 mt-2 rounded-full" style={{ backgroundColor: colors.primary }} />
                <div><p className="text-sm" style={{ color: colors.textSecondary }}>Completed task: "Implement user authentication"</p>
                  <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>2 hours ago</p></div>
              </div>))}
            </div>
          </div>

          <div className="flex gap-3">
            <button className="flex-1 px-4 py-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
              style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}><MessageCircle size={16} /> Message</button>
            <button className="flex-1 px-4 py-3 rounded-lg text-sm font-medium text-white"
              style={{ background: colors.gradientPrimary }}>Full Dashboard</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== USER PROFILE MODAL (exported but not used in main component) ====================
interface UserProfileModalProps {
  user: SearchUser | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (user: SearchUser) => void;
  showSelectButton?: boolean;
}

const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user, isOpen, onClose, onSelect, showSelectButton = false
}) => {
  if (!isOpen || !user) return null;

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }} transition={{ type: "spring", duration: 0.3 }}
        className="fixed inset-0 flex items-center justify-center z-[60] p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          style={{ border: `1px solid ${colors.border}` }}>
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center" style={{ borderColor: colors.divider }}>
            <h3 className="text-lg font-bold" style={{ color: colors.textPrimary }}>User Profile</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} style={{ color: colors.textSecondary }} /></button>
          </div>

          <div className="p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-20 h-20 rounded-xl flex items-center justify-center text-white font-bold text-2xl"
                style={{ backgroundColor: generateAvatarColor(user.fullName || user.username) }}>
                {getInitials(user.fullName || user.username)}</div>
              <div className="flex-1"><h4 className="text-xl font-bold" style={{ color: colors.textPrimary }}>{user.fullName || user.username}</h4>
                <p className="text-sm mt-1" style={{ color: colors.textSecondary }}><span className="px-2 py-0.5 rounded" style={{ backgroundColor: colors.highlight }}>@{user.username}</span></p></div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                <Mail size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>{user.email}</span></div>
              {user.location && <div className="flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                <MapPin size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>{user.location}</span></div>}
            </div>

            {user.bio && (<div className="mb-6"><h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>About</h5>
              <p className="text-sm p-4 rounded-lg" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>{user.bio}</p></div>)}

            {user.skills && user.skills.length > 0 && (<div className="mb-6"><h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Skills</h5>
              <div className="flex flex-wrap gap-2">{user.skills.map((skill, idx) => (
                <span key={idx} className="px-3 py-1.5 text-xs rounded-lg" style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>{skill}</span>
              ))}</div></div>)}

            {(user.github || user.linkedin || user.portfolio) && (<div className="mb-6"><h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Links</h5>
              <div className="space-y-2">
                {user.github && <a href={user.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                  <Github size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>GitHub</span></a>}
                {user.linkedin && <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                  <Linkedin size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>LinkedIn</span></a>}
                {user.portfolio && <a href={user.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                  <Globe size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>Portfolio</span></a>}
              </div></div>)}

            {showSelectButton && onSelect && (<button onClick={() => { onSelect(user); onClose(); }}
              className="w-full px-4 py-3 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2"
              style={{ background: colors.gradientPrimary }}><UserPlus size={16} /> Select User</button>)}
          </div>
        </div>
      </motion.div>
    </>
  );
};

// ==================== METRIC CARD COMPONENT ====================
interface MetricCardProps {
  title: string;
  value: number;
  unit?: string;
  icon: React.ReactNode;
  trend?: number;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit = '%', icon, trend }) => (
  <motion.div 
    whileHover={{ scale: 1.02 }}
    className="rounded-xl p-4 transition-all shadow-sm hover:shadow-md"
    style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}
  >
    <div className="flex items-center justify-between mb-3">
      <div className="text-sm font-medium" style={{ color: colors.weatheredSaddle }}>{title}</div>
      <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}15` }}>
        {icon}
      </div>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-2xl font-bold" style={{ color: colors.espresso }}>{value.toFixed(1)}</span>
      <span className="text-sm" style={{ color: colors.weatheredSaddle }}>{unit}</span>
      {trend !== undefined && (
        <span className={`text-xs ml-2 ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div className="text-xs mt-2" style={{ color: colors.weatheredSaddle }}>Target: {unit === '%' ? '85%' : 'N/A'}</div>
  </motion.div>
);

// ==================== PERFORMANCE GAUGE COMPONENT ====================
interface PerformanceGaugeProps {
  value: number;
  title: string;
}

const PerformanceGauge: React.FC<PerformanceGaugeProps> = ({ value, title }) => {
  const getColor = () => {
    if (value >= 80) return colors.sage;
    if (value >= 65) return colors.desertSaddle;
    return colors.terracotta;
  };

  return (
    <div className="text-center">
      <ResponsiveContainer width="100%" height={140}>
        <RadialBarChart 
          cx="50%" 
          cy="50%" 
          innerRadius="60%" 
          outerRadius="85%" 
          data={[{ value, fill: getColor() }]} 
          startAngle={180} 
          endAngle={0}
        >
          <RadialBar background={true} dataKey="value" cornerRadius={8} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="text-sm font-medium mt-1" style={{ color: colors.weatheredSaddle }}>{title}</div>
      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{value.toFixed(0)}</div>
    </div>
  );
};

// ==================== PERFORMANCE DASHBOARD DATA GENERATOR ====================
const generateMockPerformanceData = (member: TeamMember): MemberPerformanceData => {
  const baseCompletion = 75 + Math.random() * 20;
  const baseQuality = 70 + Math.random() * 25;
  const baseCollaboration = 60 + Math.random() * 30;
  const baseCommunication = 65 + Math.random() * 25;
  
  return {
    memberId: member.id,
    memberName: member.name,
    role: member.roleDisplay || member.role,
    department: member.department,
    avatarColor: member.avatarColor,
    joinDate: member.joinDate || new Date().toISOString(),
    
    accountability: {
      completionRate: Math.min(98, baseCompletion),
      onTimeDeliveryRate: Math.min(95, baseCompletion - 5 + Math.random() * 10),
      missedDeadlines: Math.floor(Math.random() * 5),
      carriedForwardWork: Math.floor(Math.random() * 3),
      renegedCommitments: Math.floor(Math.random() * 2),
      reliabilityScore: Math.min(98, baseCompletion + Math.random() * 5),
      trendData: [
        { month: 'Jan', completionRate: 82, onTimeDelivery: 78 },
        { month: 'Feb', completionRate: 85, onTimeDelivery: 80 },
        { month: 'Mar', completionRate: 88, onTimeDelivery: 84 },
        { month: 'Apr', completionRate: 87, onTimeDelivery: 85 },
        { month: 'May', completionRate: 90, onTimeDelivery: 88 },
        { month: 'Jun', completionRate: baseCompletion, onTimeDelivery: Math.min(95, baseCompletion - 3) },
      ],
    },
    
    workload: {
      totalAssigned: 12 + Math.floor(Math.random() * 15),
      inProgress: 3 + Math.floor(Math.random() * 5),
      completed: 8 + Math.floor(Math.random() * 10),
      blocked: Math.floor(Math.random() * 2),
      rejected: Math.floor(Math.random() * 3),
      csfsContribution: 65 + Math.random() * 30,
      tasksByPriority: {
        high: 3 + Math.floor(Math.random() * 5),
        medium: 5 + Math.floor(Math.random() * 7),
        low: 2 + Math.floor(Math.random() * 4),
      },
      workloadTrend: [
        { month: 'Jan', assigned: 8, completed: 6 },
        { month: 'Feb', assigned: 10, completed: 8 },
        { month: 'Mar', assigned: 12, completed: 10 },
        { month: 'Apr', assigned: 14, completed: 11 },
        { month: 'May', assigned: 13, completed: 12 },
        { month: 'Jun', assigned: 15, completed: 13 },
      ],
      distributionByType: [
        { name: 'Development', value: 45, color: colors.desertSaddle },
        { name: 'Bug Fixes', value: 25, color: colors.weatheredSaddle },
        { name: 'Code Review', value: 15, color: colors.sage },
        { name: 'Documentation', value: 10, color: colors.terracotta },
        { name: 'Meetings', value: 5, color: '#9CA3AF' },
      ],
    },
    
    quality: {
      submissionRate: 92 + Math.random() * 6,
      reworkRate: 10 + Math.random() * 15,
      avgReworkCycles: 1 + Math.random() * 2,
      firstTimeAcceptance: 75 + Math.random() * 20,
      bugEscapeRate: 5 + Math.random() * 10,
      qualityScore: baseQuality,
      impactScore: -20 + Math.random() * 100,
      reworkBreakdown: {
        minor: Math.floor(Math.random() * 8),
        moderate: Math.floor(Math.random() * 5),
        major: Math.floor(Math.random() * 3),
      },
      trendData: [
        { month: 'Jan', reworkRate: 18, qualityScore: 68 },
        { month: 'Feb', reworkRate: 16, qualityScore: 72 },
        { month: 'Mar', reworkRate: 14, qualityScore: 75 },
        { month: 'Apr', reworkRate: 12, qualityScore: 78 },
        { month: 'May', reworkRate: 11, qualityScore: 80 },
        { month: 'Jun', reworkRate: baseQuality > 80 ? 8 : 15, qualityScore: baseQuality },
      ],
    },
    
    collaboration: {
      whiteboardSessions: 8 + Math.floor(Math.random() * 15),
      chatMessages: 120 + Math.floor(Math.random() * 200),
      standupParticipation: 70 + Math.random() * 30,
      meetingsAttended: 12 + Math.floor(Math.random() * 10),
      knowledgeSharing: 3 + Math.floor(Math.random() * 8),
      peerReviews: 5 + Math.floor(Math.random() * 10),
      collaborationScore: baseCollaboration,
      trendData: [
        { month: 'Jan', participation: 65, contributions: 8 },
        { month: 'Feb', participation: 68, contributions: 10 },
        { month: 'Mar', participation: 72, contributions: 12 },
        { month: 'Apr', participation: 75, contributions: 14 },
        { month: 'May', participation: 78, contributions: 15 },
        { month: 'Jun', participation: baseCollaboration, contributions: 16 },
      ],
    },
    
    communication: {
      updateFrequency: 3 + Math.random() * 5,
      issueFlaggingRate: 0.5 + Math.random() * 1.5,
      negotiationsRaised: Math.floor(Math.random() * 8),
      responseTime: 2 + Math.random() * 8,
      clarityScore: 70 + Math.random() * 25,
      proactiveAlerts: Math.floor(Math.random() * 12),
      communicationScore: baseCommunication,
      trendData: [
        { month: 'Jan', updates: 2.5, issuesFlagged: 3 },
        { month: 'Feb', updates: 2.8, issuesFlagged: 4 },
        { month: 'Mar', updates: 3.2, issuesFlagged: 5 },
        { month: 'Apr', updates: 3.5, issuesFlagged: 6 },
        { month: 'May', updates: 3.8, issuesFlagged: 7 },
        { month: 'Jun', updates: 4.2, issuesFlagged: 8 },
      ],
    },
    
    executiveSummary: {
      overallScore: (baseCompletion + baseQuality + baseCollaboration + baseCommunication) / 4,
      strengths: [
        baseCompletion > 85 ? 'High task completion rate' : 'Consistent task delivery',
        baseQuality > 80 ? 'Excellent quality output' : 'Good quality standards',
        baseCollaboration > 75 ? 'Strong team collaboration' : 'Active team participant',
      ],
      improvements: [
        baseCompletion < 80 ? 'Improve deadline adherence' : 'Maintain delivery consistency',
        baseQuality < 75 ? 'Reduce rework frequency' : 'Enhance first-time acceptance',
        baseCommunication < 70 ? 'Increase proactive communication' : 'Continue regular updates',
      ],
      riskLevel: baseCompletion < 70 || baseQuality < 65 ? 'High' : baseCompletion < 80 ? 'Medium' : 'Low',
      recommendation: generateRecommendation(baseCompletion, baseQuality, baseCollaboration, baseCommunication),
      kpiSummary: [
        { label: 'Reliability Score', value: Math.min(98, baseCompletion + 5), target: 85, trend: 'up' as const },
        { label: 'Quality Score', value: baseQuality, target: 80, trend: baseQuality > 75 ? 'up' as const : 'down' as const },
        { label: 'Collaboration', value: baseCollaboration, target: 75, trend: baseCollaboration > 70 ? 'up' as const : 'stable' as const },
        { label: 'Communication', value: baseCommunication, target: 80, trend: baseCommunication > 75 ? 'up' as const : 'down' as const },
      ],
    },
  };
};

// ==================== MEMBER PERFORMANCE DASHBOARD COMPONENT ====================
interface MemberPerformanceDashboardProps {
  member: TeamMember;
  department: Department;
  onClose: () => void;
}

const MemberPerformanceDashboard: React.FC<MemberPerformanceDashboardProps> = ({ member, onClose }) => {
  const [performanceData, setPerformanceData] = useState<MemberPerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('accountability');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      const data = generateMockPerformanceData(member);
      setPerformanceData(data);
      setLoading(false);
    };
    fetchData();
  }, [member]);

  const tabs = [
    { id: 'accountability', label: 'Accountability', icon: <CheckCircle size={16} /> },
    { id: 'workload', label: 'Workload', icon: <BarChart3 size={16} /> },
    { id: 'quality', label: 'Quality', icon: <Target size={16} /> },
    { id: 'collaboration', label: 'Collaboration', icon: <Users size={16} /> },
    { id: 'communication', label: 'Communication', icon: <MessageCircle size={16} /> },
  ];

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'Low': return colors.sage;
      case 'Medium': return colors.desertSaddle;
      case 'High': return colors.terracotta;
      default: return colors.weatheredSaddle;
    }
  };

  const COLORS = [colors.desertSaddle, colors.weatheredSaddle, colors.sage, colors.terracotta, '#9CA3AF'];

  if (loading || !performanceData) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="rounded-2xl p-8 max-w-md w-full text-center" style={{ backgroundColor: colors.cream }}>
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: colors.desertSaddle }}></div>
          <p className="mt-4 font-medium" style={{ color: colors.espresso }}>Loading performance data...</p>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 overflow-y-auto"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="min-h-screen py-8 px-4 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: colors.parchment }}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 border-b px-6 py-5" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {performanceData.memberName.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold" style={{ color: colors.espresso }}>{performanceData.memberName}</h2>
                    <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>
                      {performanceData.role} • {performanceData.department}
                    </p>
                  </div>
                </div>
                <button onClick={onClose} className="p-2 rounded-lg transition-colors hover:bg-black/5">
                  <X size={20} style={{ color: colors.weatheredSaddle }} />
                </button>
              </div>
            </div>

            {/* Executive Summary */}
            <div className="p-6 border-b" style={{ borderColor: `${colors.weatheredSaddle}20`, backgroundColor: `${colors.desertSaddle}05` }}>
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp size={18} style={{ color: colors.desertSaddle }} />
                <h3 className="font-bold" style={{ color: colors.espresso }}>Executive Summary</h3>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1">
                  <PerformanceGauge value={performanceData.executiveSummary.overallScore} title="Overall Performance" />
                  <div className="mt-3 text-center">
                    <span 
                      className="inline-block px-3 py-1 rounded-full text-xs font-bold"
                      style={{ 
                        backgroundColor: `${getRiskColor(performanceData.executiveSummary.riskLevel)}20`,
                        color: getRiskColor(performanceData.executiveSummary.riskLevel)
                      }}
                    >
                      {performanceData.executiveSummary.riskLevel} Risk Level
                    </span>
                  </div>
                </div>
                
                <div className="lg:col-span-3">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    {performanceData.executiveSummary.kpiSummary.map((kpi, idx) => (
                      <div key={idx} className="rounded-lg p-3" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                        <div className="text-xs font-medium" style={{ color: colors.weatheredSaddle }}>{kpi.label}</div>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-lg font-bold" style={{ color: colors.espresso }}>{kpi.value.toFixed(0)}</span>
                          <span className="text-xs" style={{ color: colors.weatheredSaddle }}>/ {kpi.target}</span>
                          {kpi.trend === 'up' && <TrendingUp size={12} className="text-green-600" />}
                        </div>
                        <div className="w-full rounded-full h-1.5 mt-2 overflow-hidden" style={{ backgroundColor: `${colors.weatheredSaddle}20` }}>
                          <div className="h-full rounded-full transition-all" style={{ width: `${(kpi.value / kpi.target) * 100}%`, backgroundColor: colors.desertSaddle }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="rounded-lg p-4" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                    <p className="text-sm leading-relaxed" style={{ color: colors.espresso }}>
                      {performanceData.executiveSummary.recommendation}
                    </p>
                    <div className="flex flex-wrap gap-4 mt-3">
                      <div className="flex-1 min-w-[180px]">
                        <div className="text-xs font-bold mb-1.5" style={{ color: colors.sage }}>✓ Strengths</div>
                        <ul className="text-xs space-y-1" style={{ color: colors.weatheredSaddle }}>
                          {performanceData.executiveSummary.strengths.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex-1 min-w-[180px]">
                        <div className="text-xs font-bold mb-1.5" style={{ color: colors.terracotta }}>⚠ Areas for Improvement</div>
                        <ul className="text-xs space-y-1" style={{ color: colors.weatheredSaddle }}>
                          {performanceData.executiveSummary.improvements.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b px-6" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
              <div className="flex gap-1 overflow-x-auto">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all relative whitespace-nowrap`}
                    style={{ color: activeTab === tab.id ? colors.desertSaddle : colors.weatheredSaddle }}
                  >
                    {tab.icon}
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5"
                        style={{ backgroundColor: colors.desertSaddle }}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content - Accountability */}
            <div className="p-6">
              {activeTab === 'accountability' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <MetricCard title="Completion Rate" value={performanceData.accountability.completionRate} icon={<CheckCircle size={16} style={{ color: colors.desertSaddle }} />} />
                    <MetricCard title="On-Time Delivery" value={performanceData.accountability.onTimeDeliveryRate} icon={<Clock size={16} style={{ color: colors.desertSaddle }} />} />
                    <MetricCard title="Reliability Score" value={performanceData.accountability.reliabilityScore} icon={<Activity size={16} style={{ color: colors.desertSaddle }} />} />
                    <div className="rounded-xl p-4" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                      <div className="text-sm font-medium mb-3" style={{ color: colors.weatheredSaddle }}>Issues Tracker</div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span style={{ color: colors.weatheredSaddle }}>Missed Deadlines</span>
                          <span className="font-bold" style={{ color: colors.terracotta }}>{performanceData.accountability.missedDeadlines}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span style={{ color: colors.weatheredSaddle }}>Carried Forward</span>
                          <span className="font-bold" style={{ color: colors.desertSaddle }}>{performanceData.accountability.carriedForwardWork}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span style={{ color: colors.weatheredSaddle }}>Reneged Commitments</span>
                          <span className="font-bold" style={{ color: colors.terracotta }}>{performanceData.accountability.renegedCommitments}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                    <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Performance Trends</h4>
                    <ResponsiveContainer width="100%" height={280}>
                      <LineChart data={performanceData.accountability.trendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={`${colors.weatheredSaddle}20`} />
                        <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                        <YAxis domain={[60, 100]} stroke={colors.weatheredSaddle} />
                        <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                        <Legend />
                        <Line type="monotone" dataKey="completionRate" stroke={colors.sage} name="Completion Rate" strokeWidth={2} />
                        <Line type="monotone" dataKey="onTimeDelivery" stroke={colors.desertSaddle} name="On-Time Delivery" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="rounded-xl p-4" style={{ backgroundColor: `${colors.sage}10`, border: `1px solid ${colors.sage}30` }}>
                    <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>Answer: Is the member accountable/reliable?</h4>
                    <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                      {performanceData.accountability.reliabilityScore > 85 
                        ? "✓ This member demonstrates high accountability with exceptional completion and on-time delivery rates. They are highly reliable and can be trusted with critical tasks."
                        : performanceData.accountability.reliabilityScore > 70
                        ? "⚠ This member is generally reliable but has occasional delays. Focus on improving deadline management and reducing carried-forward work."
                        : "✗ This member shows reliability concerns with frequent missed deadlines and carried-forward work. Immediate intervention and performance improvement plan recommended."}
                    </p>
                  </div>
                </div>
              )}

              {/* Workload Tab */}
              {activeTab === 'workload' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <MetricCard title="Tasks Assigned" value={performanceData.workload.totalAssigned} unit="" icon={<Briefcase size={16} style={{ color: colors.desertSaddle }} />} />
                    <MetricCard title="In Progress" value={performanceData.workload.inProgress} unit="" icon={<Clock size={16} style={{ color: colors.desertSaddle }} />} />
                    <MetricCard title="Completed" value={performanceData.workload.completed} unit="" icon={<CheckCircle size={16} style={{ color: colors.desertSaddle }} />} />
                    <MetricCard title="CSF Contribution" value={performanceData.workload.csfsContribution} icon={<Target size={16} style={{ color: colors.desertSaddle }} />} />
                    <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                      <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Blocked/Rejected</div>
                      <div className="flex justify-around">
                        <div>
                          <div className="text-2xl font-bold" style={{ color: colors.terracotta }}>{performanceData.workload.blocked}</div>
                          <div className="text-xs" style={{ color: colors.weatheredSaddle }}>Blocked</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold" style={{ color: colors.desertSaddle }}>{performanceData.workload.rejected}</div>
                          <div className="text-xs" style={{ color: colors.weatheredSaddle }}>Rejected</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                      <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Work Distribution</h4>
                      <ResponsiveContainer width="100%" height={260}>
                        <RePieChart>
                          <Pie
                            data={performanceData.workload.distributionByType}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                          >
                            {performanceData.workload.distributionByType.map((_entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                        </RePieChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                      <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Tasks by Priority</h4>
                      <div className="space-y-4">
                        {[
                          { label: 'High Priority', value: performanceData.workload.tasksByPriority.high, color: colors.terracotta },
                          { label: 'Medium Priority', value: performanceData.workload.tasksByPriority.medium, color: colors.desertSaddle },
                          { label: 'Low Priority', value: performanceData.workload.tasksByPriority.low, color: colors.sage }
                        ].map((priority, idx) => (
                          <div key={idx}>
                            <div className="flex justify-between text-sm mb-1.5">
                              <span className="font-medium" style={{ color: priority.color }}>{priority.label}</span>
                              <span style={{ color: colors.espresso }}>{priority.value}</span>
                            </div>
                            <div className="w-full rounded-full h-2 overflow-hidden" style={{ backgroundColor: `${colors.weatheredSaddle}20` }}>
                              <div className="h-full rounded-full transition-all" style={{ width: `${(priority.value / performanceData.workload.totalAssigned) * 100}%`, backgroundColor: priority.color }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="rounded-xl p-4" style={{ backgroundColor: `${colors.desertSaddle}10`, border: `1px solid ${colors.desertSaddle}30` }}>
                    <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>Answer: What is their workload and contribution?</h4>
                    <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                      {performanceData.workload.csfsContribution > 80
                        ? "✓ This member makes excellent contributions to CSFs with a healthy workload balance. They are effectively managing their tasks with minimal blockers."
                        : performanceData.workload.csfsContribution > 65
                        ? "⚠ This member contributes adequately to CSFs but has room for improvement in handling high-priority tasks. Consider workload rebalancing."
                        : "✗ This member's contribution to CSFs is below expectations. Task distribution needs review, and high-priority tasks should be reassigned."}
                    </p>
                  </div>
                </div>
              )}

              {/* Quality Tab */}
              {activeTab === 'quality' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <MetricCard title="Quality Score" value={performanceData.quality.qualityScore} icon={<Target size={16} style={{ color: colors.desertSaddle }} />} />
                    <MetricCard title="First-Time Acceptance" value={performanceData.quality.firstTimeAcceptance} icon={<CheckCircle size={16} style={{ color: colors.desertSaddle }} />} />
                    <MetricCard title="Rework Rate" value={performanceData.quality.reworkRate} icon={<Repeat size={16} style={{ color: colors.desertSaddle }} />} />
                    <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                      <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Impact on Goals</div>
                      <div className="text-2xl font-bold" style={{ color: performanceData.quality.impactScore > 50 ? colors.sage : colors.terracotta }}>
                        {performanceData.quality.impactScore > 0 ? '+' : ''}{performanceData.quality.impactScore.toFixed(0)}
                      </div>
                      <div className="text-xs mt-1" style={{ color: colors.weatheredSaddle }}>project goals impact</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                      <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Quality Trends</h4>
                      <ResponsiveContainer width="100%" height={260}>
                        <ComposedChart data={performanceData.quality.trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke={`${colors.weatheredSaddle}20`} />
                          <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                          <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                          <YAxis yAxisId="right" orientation="right" stroke={colors.terracotta} />
                          <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                          <Legend />
                          <Area yAxisId="left" type="monotone" dataKey="qualityScore" fill={`${colors.sage}20`} stroke={colors.sage} name="Quality Score" />
                          <Line yAxisId="right" type="monotone" dataKey="reworkRate" stroke={colors.terracotta} name="Rework Rate %" strokeWidth={2} />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                      <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Rework Breakdown</h4>
                      <div className="space-y-4">
                        {[
                          { label: 'Minor Reworks', value: performanceData.quality.reworkBreakdown.minor, color: colors.sage },
                          { label: 'Moderate Reworks', value: performanceData.quality.reworkBreakdown.moderate, color: colors.desertSaddle },
                          { label: 'Major Reworks', value: performanceData.quality.reworkBreakdown.major, color: colors.terracotta }
                        ].map((rework, idx) => {
                          const total = performanceData.quality.reworkBreakdown.minor + performanceData.quality.reworkBreakdown.moderate + performanceData.quality.reworkBreakdown.major;
                          return (
                            <div key={idx}>
                              <div className="flex justify-between text-sm mb-1.5">
                                <span style={{ color: rework.color }}>{rework.label}</span>
                                <span style={{ color: colors.espresso }}>{rework.value}</span>
                              </div>
                              <div className="w-full rounded-full h-2 overflow-hidden" style={{ backgroundColor: `${colors.weatheredSaddle}20` }}>
                                <div className="h-full rounded-full transition-all" style={{ width: `${(rework.value / total) * 100}%`, backgroundColor: rework.color }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-5 p-3 rounded-lg text-center" style={{ backgroundColor: `${colors.weatheredSaddle}10` }}>
                        <div className="text-sm font-medium mb-1" style={{ color: colors.weatheredSaddle }}>Average Rework Cycles</div>
                        <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.quality.avgReworkCycles.toFixed(1)}</div>
                        <div className="text-xs mt-1" style={{ color: colors.weatheredSaddle }}>per task</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="rounded-xl p-4" style={{ backgroundColor: `${colors.sage}10`, border: `1px solid ${colors.sage}30` }}>
                    <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>Answer: What is the quality of their output?</h4>
                    <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                      {performanceData.quality.qualityScore > 80 && performanceData.quality.reworkRate < 10
                        ? "✓ This member delivers exceptional quality with minimal rework. Their work consistently meets standards and positively impacts project goals."
                        : performanceData.quality.qualityScore > 65
                        ? "⚠ Quality is satisfactory but rework frequency needs attention. Implement additional review processes and provide targeted feedback to reduce rework cycles."
                        : "✗ Quality concerns exist with high rework rates and low first-time acceptance. Immediate quality improvement plan required with closer supervision and training."}
                    </p>
                  </div>
                </div>
              )}

              {/* Collaboration Tab */}
              {activeTab === 'collaboration' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <MetricCard title="Collaboration Score" value={performanceData.collaboration.collaborationScore} icon={<Users size={16} style={{ color: colors.desertSaddle }} />} />
                    <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                      <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Whiteboard Sessions</div>
                      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.whiteboardSessions}</div>
                    </div>
                    <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                      <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Standup Participation</div>
                      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.standupParticipation.toFixed(0)}%</div>
                    </div>
                    <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                      <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Peer Reviews</div>
                      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.peerReviews}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                      <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Collaboration Trends</h4>
                      <ResponsiveContainer width="100%" height={260}>
                        <LineChart data={performanceData.collaboration.trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke={`${colors.weatheredSaddle}20`} />
                          <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                          <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                          <YAxis yAxisId="right" orientation="right" stroke={colors.sage} />
                          <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                          <Legend />
                          <Line yAxisId="left" type="monotone" dataKey="participation" stroke={colors.desertSaddle} name="Participation %" strokeWidth={2} />
                          <Line yAxisId="right" type="monotone" dataKey="contributions" stroke={colors.sage} name="Contributions" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                      <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Key Metrics</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 rounded" style={{ backgroundColor: `${colors.weatheredSaddle}05` }}>
                          <span className="text-sm" style={{ color: colors.weatheredSaddle }}>Chat Messages</span>
                          <span className="font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.chatMessages}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 rounded" style={{ backgroundColor: `${colors.weatheredSaddle}05` }}>
                          <span className="text-sm" style={{ color: colors.weatheredSaddle }}>Meetings Attended</span>
                          <span className="font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.meetingsAttended}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 rounded" style={{ backgroundColor: `${colors.weatheredSaddle}05` }}>
                          <span className="text-sm" style={{ color: colors.weatheredSaddle }}>Knowledge Sharing</span>
                          <span className="font-bold" style={{ color: colors.espresso }}>{performanceData.collaboration.knowledgeSharing}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="rounded-xl p-4" style={{ backgroundColor: `${colors.sage}10`, border: `1px solid ${colors.sage}30` }}>
                    <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>Answer: How well do they collaborate with the team?</h4>
                    <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                      {performanceData.collaboration.collaborationScore > 75
                        ? "✓ This member is an excellent team player with strong collaboration habits. They actively participate in team activities and contribute to knowledge sharing."
                        : performanceData.collaboration.collaborationScore > 60
                        ? "⚠ Collaboration is adequate but can be improved. Encourage more active participation in standups and peer review processes."
                        : "✗ This member shows low collaboration engagement. Schedule regular 1:1s to understand barriers and implement team-building activities."}
                    </p>
                  </div>
                </div>
              )}

              {/* Communication Tab */}
              {activeTab === 'communication' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <MetricCard title="Communication Score" value={performanceData.communication.communicationScore} icon={<MessageCircle size={16} style={{ color: colors.desertSaddle }} />} />
                    <MetricCard title="Update Frequency" value={performanceData.communication.updateFrequency} unit="/week" icon={<CalendarDays size={16} style={{ color: colors.desertSaddle }} />} />
                    <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                      <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Response Time</div>
                      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.communication.responseTime.toFixed(1)}h</div>
                    </div>
                    <div className="rounded-xl p-4 text-center" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }}>
                      <div className="text-sm font-medium mb-2" style={{ color: colors.weatheredSaddle }}>Clarity Score</div>
                      <div className="text-2xl font-bold" style={{ color: colors.espresso }}>{performanceData.communication.clarityScore.toFixed(0)}%</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                      <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Communication Trends</h4>
                      <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={performanceData.communication.trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke={`${colors.weatheredSaddle}20`} />
                          <XAxis dataKey="month" stroke={colors.weatheredSaddle} />
                          <YAxis yAxisId="left" stroke={colors.weatheredSaddle} />
                          <YAxis yAxisId="right" orientation="right" stroke={colors.terracotta} />
                          <Tooltip contentStyle={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}30` }} />
                          <Legend />
                          <Area yAxisId="left" type="monotone" dataKey="updates" fill={`${colors.desertSaddle}20`} stroke={colors.desertSaddle} name="Updates/Week" />
                          <Line yAxisId="right" type="monotone" dataKey="issuesFlagged" stroke={colors.terracotta} name="Issues Flagged" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="rounded-xl p-5" style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}>
                      <h4 className="font-bold mb-4" style={{ color: colors.espresso }}>Proactive Communication</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 rounded" style={{ backgroundColor: `${colors.weatheredSaddle}05` }}>
                          <span className="text-sm" style={{ color: colors.weatheredSaddle }}>Issues Flagged</span>
                          <span className="font-bold" style={{ color: colors.terracotta }}>{performanceData.communication.issueFlaggingRate.toFixed(1)} per task</span>
                        </div>
                        <div className="flex justify-between items-center p-2 rounded" style={{ backgroundColor: `${colors.weatheredSaddle}05` }}>
                          <span className="text-sm" style={{ color: colors.weatheredSaddle }}>Negotiations Raised</span>
                          <span className="font-bold" style={{ color: colors.espresso }}>{performanceData.communication.negotiationsRaised}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 rounded" style={{ backgroundColor: `${colors.weatheredSaddle}05` }}>
                          <span className="text-sm" style={{ color: colors.weatheredSaddle }}>Proactive Alerts</span>
                          <span className="font-bold" style={{ color: colors.sage }}>{performanceData.communication.proactiveAlerts}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="rounded-xl p-4" style={{ backgroundColor: `${colors.desertSaddle}10`, border: `1px solid ${colors.desertSaddle}30` }}>
                    <h4 className="font-bold mb-2" style={{ color: colors.espresso }}>Answer: How effective is their communication?</h4>
                    <p className="text-sm" style={{ color: colors.weatheredSaddle }}>
                      {performanceData.communication.communicationScore > 75
                        ? "✓ This member demonstrates excellent communication skills with regular updates and proactive issue flagging. They effectively negotiate and collaborate with stakeholders."
                        : performanceData.communication.communicationScore > 60
                        ? "⚠ Communication is adequate but needs improvement in proactive flagging and update frequency. Encourage more regular status updates."
                        : "✗ Communication gaps exist with infrequent updates and poor issue flagging. Implement communication guidelines and daily check-ins to improve visibility."}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 border-t px-6 py-4 flex justify-end gap-3" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
              <button 
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md"
                style={{ backgroundColor: colors.beige, color: colors.weatheredSaddle }}
              >
                Close
              </button>
              <button 
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md flex items-center gap-2 text-white"
                style={{ background: colors.gradientPrimary }}
              >
                <Download size={16} />
                Export Report
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// ==================== MAIN TEAM TAB COMPONENT ====================
const TeamTab: React.FC<TeamTabProps> = ({ projectId }) => {
  const loadSavedDisplayMode = (): DisplayMode => {
    const saved = localStorage.getItem(STORAGE_KEYS.DISPLAY_MODE);
    return (saved === 'list' || saved === 'tree') ? saved : 'list';
  };

  const loadSavedListSubMode = (): ListSubMode => {
    const saved = localStorage.getItem(STORAGE_KEYS.LIST_SUB_MODE);
    return (saved === 'grid' || saved === 'table') ? saved : 'grid';
  };

  const loadSavedTreeView = (): ViewLevel => {
    const saved = localStorage.getItem(STORAGE_KEYS.TREE_VIEW);
    return (saved === 'departments' || saved === 'department-members' || saved === 'member-dashboard') 
      ? saved : 'departments';
  };

  const [displayMode, setDisplayMode] = useState<DisplayMode>(loadSavedDisplayMode);
  const [listSubMode, setListSubMode] = useState<ListSubMode>(loadSavedListSubMode);
  const [currentView, setCurrentView] = useState<ViewLevel>(loadSavedTreeView);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ label: string; onClick: () => void }>>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingMembers, setLoadingMembers] = useState<boolean>(true);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loadingRequests, setLoadingRequests] = useState<boolean>(true);
  const [requestsError, setRequestsError] = useState<string | null>(null);
  const [activeRequestTab, setActiveRequestTab] = useState<'requests' | 'invitations'>('requests');
  const [selectedRequest, setSelectedRequest] = useState<JoinRequest | null>(null);
  const [showRequestModal, setShowRequestModal] = useState<boolean>(false);
  const [isRespondingToRequest, setIsRespondingToRequest] = useState<boolean>(false);
  const [showInviteModal, setShowInviteModal] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [showPerformanceDashboard, setShowPerformanceDashboard] = useState<boolean>(false);
  const [selectedMemberForDashboard, setSelectedMemberForDashboard] = useState<TeamMember | null>(null);
  const [selectedDepartmentForDashboard, setSelectedDepartmentForDashboard] = useState<Department | null>(null);
 
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISPLAY_MODE, displayMode);
  }, [displayMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LIST_SUB_MODE, listSubMode);
  }, [listSubMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TREE_VIEW, currentView);
  }, [currentView]);

  useEffect(() => {
    const fetchTeamMembers = async () => {
      if (!projectId) {
        setMembersError('Project ID is missing');
        setLoadingMembers(false);
        return;
      }
      
      setLoadingMembers(true);
      setMembersError(null);
      
      try {
        const response = await getProjectTeamMembers(projectId);
        
        let apiMembers: any[] = [];
        
        if (response?.data?.data && Array.isArray(response.data.data)) {
          apiMembers = response.data.data;
        } else if (response?.data && Array.isArray(response.data)) {
          apiMembers = response.data;
        } else if (response?.data?.data && typeof response.data.data === 'object' && !Array.isArray(response.data.data)) {
          apiMembers = response.data.data.members || [];
        } else if (Array.isArray(response)) {
          apiMembers = response;
        } else {
          console.warn('Unexpected API response structure:', response);
          apiMembers = [];
        }
        
        if (!Array.isArray(apiMembers)) {
          throw new Error('Invalid response format: expected array of members');
        }
        
        const formatted: TeamMember[] = apiMembers.map((member: any, index: number) => {
          const roles: MemberRole[] = ['frontend', 'backend', 'fullstack', 'ux', 'qa', 'devops', 'senior', 'product', 'design', 'engineering'];
          
          const randomWorkload = Math.floor(Math.random() * 10) + 5;
          
          let workloadStatus: WorkloadStatus = 'manageable';
          if (randomWorkload >= 14) workloadStatus = 'at-limit';
          if (randomWorkload >= 16) workloadStatus = 'overloaded';
          if (randomWorkload <= 8) workloadStatus = 'available';
          
          const department = member.department || 
            (index % 3 === 0 ? 'Engineering' : 
             index % 3 === 1 ? 'Design' : 'Product');
          
          const rawRole = (member.role as MemberRole) || roles[index % roles.length];
          const roleDisplay = formatRoleDisplay(rawRole);
          
          const memberName = member.name || 
                            (member.Firstname && member.lastname ? `${member.Firstname} ${member.lastname}`.trim() : 
                            member.fullName || 
                            `Team Member ${index + 1}`);
          
          return {
            id: member.userId || member.id || `member-${Date.now()}-${index}`,
            name: memberName,
            email: member.email || `member${index + 1}@example.com`,
            role: rawRole,
            roleDisplay: roleDisplay,
            workload: {
              current: member.currentTasks || randomWorkload,
              capacity: 15,
              percentage: Math.round(((member.currentTasks || randomWorkload) / 15) * 100),
              status: workloadStatus,
            },
            skills: member.skills || ['React', 'TypeScript', 'Node.js', 'Python', 'Figma', 'UI/UX'].slice(0, Math.floor(Math.random() * 3) + 1),
            avatarColor: generateAvatarColor(memberName),
            department: department,
            joinDate: member.joinedAt || member.joinDate || new Date().toISOString(),
            lastActive: member.lastActive || new Date(Date.now() - Math.random() * 3600000).toISOString(),
            availability: member.availability ?? Math.floor(Math.random() * 30) + 70,
            currentTasks: member.currentTasks ?? randomWorkload,
            completedTasks: member.completedTasks ?? Math.floor(Math.random() * 30) + 10,
            performance: member.performance ?? Math.floor(Math.random() * 20) + 80,
            status: member.status || 'active',
          };
        });
        
        setTeamMembers(formatted);
        
        const deptMap = new Map<string, TeamMember[]>();
        formatted.forEach(member => {
          const dept = member.department;
          if (!deptMap.has(dept)) {
            deptMap.set(dept, []);
          }
          deptMap.get(dept)?.push(member);
        });
        
        const deptList: Department[] = Array.from(deptMap.entries()).map(([name, members], index) => {
          const hodNames = ['Dr. Sarah Chen', 'Prof. Michael Roberts', 'Alex Thompson', 'Dr. Emily Parker', 'James Wilson'];
          const hodIndex = index % hodNames.length;
          
          return {
            id: `dept-${Date.now()}-${index}`,
            name,
            hodName: hodNames[hodIndex],
            hodRole: name === 'Engineering' ? 'Engineering Director' :
                    name === 'Design' ? 'Creative Director' : 'Product Lead',
            hodAvatar: generateAvatarColor(hodNames[hodIndex]),
            memberCount: members.length,
            description: `The ${name} department leads our technical innovation and development efforts.`,
            color: [colors.primary, colors.accentWarm, colors.success, colors.accentCool][index % 4],
            members,
          };
        });
        
        setDepartments(deptList);
        setMembersError(null);
        
      } catch (error) {
        console.error('Failed to fetch team members:', error);
        setMembersError(handleApiError(error, 'Failed to load team members'));
        setTeamMembers([]);
        setDepartments([]);
      } finally {
        setLoadingMembers(false);
      }
    };
    
    fetchTeamMembers();
  }, [projectId]);

  const navigateToDepartments = useCallback(() => {
    setCurrentView('departments');
    setSelectedDepartment(null);
    setSelectedMember(null);
    setBreadcrumbs([]);
  }, []);

  const navigateToDepartment = useCallback((department: Department) => {
    setSelectedDepartment(department);
    setCurrentView('department-members');
    setSelectedMember(null);
    setBreadcrumbs([
      { label: 'All Departments', onClick: navigateToDepartments },
      { label: department.name, onClick: () => {} },
    ]);
  }, [navigateToDepartments]);

  const handleOpenPerformanceDashboard = useCallback((member: TeamMember, department: Department) => {
    setSelectedMemberForDashboard(member);
    setSelectedDepartmentForDashboard(department);
    setShowPerformanceDashboard(true);
  }, []);

  const fetchReceivedRequests = useCallback(async () => {
    if (!projectId) {
      setRequestsError('Project ID is missing');
      setLoadingRequests(false);
      return;
    }
    
    setLoadingRequests(true);
    setRequestsError(null);
    
    try {
      const response = await getReceivedProjectRequests();
      const requestsData = (response.data?.requests || response.data?.data || []) as ApiJoinRequest[];
      
      if (!Array.isArray(requestsData)) {
        throw new Error('Invalid response format');
      }
      
      const filtered = requestsData.filter((request: ApiJoinRequest) => 
        request.projectId === projectId || request.project_id === projectId
      );
      
      const transformed: JoinRequest[] = filtered.map((request: ApiJoinRequest) => {
        const profile = request.senderProfile || request.profile || {};
        
        let skillsArray: string[] = [];
        if (Array.isArray(profile.skills)) skillsArray = profile.skills;
        else if (typeof profile.skills === 'string') skillsArray = [profile.skills];
        else if (Array.isArray(request.skills)) skillsArray = request.skills;
        
        const rawRole = request.role || profile.role || 'Team Member';
        const formattedRole = formatRoleDisplay(rawRole);
        
        return {
          id: request.id || request.requestId || `req-${Date.now()}-${Math.random()}`,
          name: profile.fullName || profile.username || request.senderName || 'Unknown User',
          email: profile.email || request.senderEmail || '',
          role: formattedRole,
          skills: skillsArray,
          requestedAt: request.createdAt ? new Date(request.createdAt).toISOString().split('T')[0] : 
                      new Date().toISOString().split('T')[0],
          status: 'pending' as JoinRequestStatus,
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
      setRequestsError(null);
    } catch (error) {
      console.error('Error fetching join requests:', error);
      setRequestsError(handleApiError(error, 'Failed to load join requests'));
      setJoinRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  }, [projectId]);

  const fetchSentInvites = useCallback(async () => {
    if (!projectId) return;
    
    try {
      const res = await getSentProjectInvites();
      const invites = (res.data?.requests || []) as ApiInvitation[];
      
      if (!Array.isArray(invites)) {
        throw new Error('Invalid response format');
      }
      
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
          if (s === 'EXPIRED') return 'expired';
          return 'pending';
        };
        
        const rawRole = inv.roleData?.role || inv.role || 'Team Member';
        const formattedRole = formatRoleDisplay(rawRole);
        
        return {
          id: inv.id,
          name: fullName,
          email: profile.email || 'Not Available',
          role: formattedRole,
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

  const handleViewRequest = (request: JoinRequest) => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  };

  const handleAcceptRequest = async (requestId: string, role: string, category: string) => {
    setIsRespondingToRequest(true);
    try {
      const payload = { 
        requestId, 
        action: 'ACCEPTED' as const,
        role,
        category
      };
      await respondToProjectRequest(payload);
      setJoinRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: 'accepted' } : req
      ));
      setShowRequestModal(false);
      setSelectedRequest(null);
    } catch (error) {
      console.error('Error accepting request:', error);
      alert(handleApiError(error, 'Failed to accept request'));
    } finally {
      setIsRespondingToRequest(false);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    setIsRespondingToRequest(true);
    try {
      const payload = { requestId, action: 'REJECTED' as const };
      await respondToProjectRequest(payload);
      setJoinRequests(prev => prev.map(req => req.id === requestId ? { ...req, status: 'rejected' } : req));
      setShowRequestModal(false);
      setSelectedRequest(null);
    } catch (error) {
      alert(handleApiError(error, 'Failed to reject request'));
    } finally {
      setIsRespondingToRequest(false);
    }
  };

  const handleRefreshRequests = async () => {
    await fetchReceivedRequests();
    await fetchSentInvites();
  };

  const filteredMembers = useMemo(() => {
    return teamMembers.filter(member => {
      const matchesSearch = searchQuery === '' || 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.roleDisplay?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [teamMembers, searchQuery]);

  const filteredDepartmentMembers = useMemo(() => {
    if (!selectedDepartment) return [];
    return selectedDepartment.members.filter(member => {
      const matchesSearch = searchQuery === '' || 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.roleDisplay?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [selectedDepartment, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: colors.textPrimary }}>Team</h1>
          <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
            {displayMode === 'list' ? 'View and manage all team members' : 'Explore your organization hierarchy'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ViewToggle displayMode={displayMode} setDisplayMode={setDisplayMode} />
          <button onClick={() => setShowInviteModal(true)} className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
            style={{ background: colors.gradientPrimary, color: 'white' }}>
            <UserPlus size={18} />
            <span className="hidden sm:inline">Invite Member</span>
          </button>
        </div>
      </div>

      {displayMode === 'tree' && <BreadcrumbNav breadcrumbs={breadcrumbs} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {displayMode === 'list' ? (
            <ListView 
              loadingMembers={loadingMembers}
              membersError={membersError}
              filteredMembers={filteredMembers}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              listSubMode={listSubMode}
              setListSubMode={setListSubMode}
              departments={departments}
              setDisplayMode={setDisplayMode}
              setSelectedDepartment={setSelectedDepartment}
              setSelectedMember={setSelectedMember}
              setCurrentView={setCurrentView}
              setBreadcrumbs={setBreadcrumbs}
              navigateToDepartments={navigateToDepartments}
              navigateToDepartment={navigateToDepartment}
              onOpenPerformanceDashboard={handleOpenPerformanceDashboard}
            />
          ) : (
            <>
              {currentView === 'departments' && (
                <TreeDepartmentsView
                  loadingMembers={loadingMembers}
                  membersError={membersError}
                  departments={departments}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  setShowInviteModal={setShowInviteModal}
                  navigateToDepartment={navigateToDepartment}
                />
              )}
              {currentView === 'department-members' && selectedDepartment && (
                <TreeDepartmentMembersView
                  loadingMembers={loadingMembers}
                  selectedDepartment={selectedDepartment}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filteredDepartmentMembers={filteredDepartmentMembers}
                  navigateToDepartments={navigateToDepartments}
                  navigateToMemberDashboard={() => {}}
                  onOpenPerformanceDashboard={handleOpenPerformanceDashboard}
                />
              )}
              {currentView === 'member-dashboard' && selectedMember && selectedDepartment && (
                <TreeMemberDashboardView
                  selectedMember={selectedMember}
                  selectedDepartment={selectedDepartment}
                  navigateToDepartment={navigateToDepartment}
                />
              )}
            </>
          )}
        </div>
        
        <div className="space-y-6">
          <JoinRequestsSection
            loadingRequests={loadingRequests}
            joinRequests={joinRequests}
            invitations={invitations}
            requestsError={requestsError}
            activeRequestTab={activeRequestTab}
            setActiveRequestTab={setActiveRequestTab}
            handleViewRequest={handleViewRequest}
            handleRefreshRequests={handleRefreshRequests}
            setShowInviteModal={setShowInviteModal}
          />
        </div>
      </div>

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

      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        projectId={projectId}
      />

      <AnimatePresence>
        {showPerformanceDashboard && selectedMemberForDashboard && selectedDepartmentForDashboard && (
          <MemberPerformanceDashboard
            member={selectedMemberForDashboard}
            department={selectedDepartmentForDashboard}
            onClose={() => {
              setShowPerformanceDashboard(false);
              setSelectedMemberForDashboard(null);
              setSelectedDepartmentForDashboard(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeamTab;