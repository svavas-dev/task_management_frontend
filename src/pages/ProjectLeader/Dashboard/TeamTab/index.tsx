// @/pages/ProjectLeader/Dashboard/TeamTab/index.tsx

import React, { useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UserPlus, Send, Search, X, Mail, Phone, MapPin, 
  Briefcase, Github, Linkedin, Globe, User, ChevronRight,
  MessageCircle, Calendar, LayoutGrid, List,
  ChevronLeft, Users, Building2,
  Clock, Target, 
  Network} from 'lucide-react';
import { sendInvite } from '@/services/pis.service';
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
type MemberRole = 'frontend' | 'backend' | 'fullstack' | 'ux' | 'qa' | 'devops' | 'senior' | 'product' | 'design' | 'engineering';
type WorkloadStatus = 'available' | 'manageable' | 'near-limit' | 'at-limit' | 'overloaded';

interface TeamMember {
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
}

// Department Type
interface Department {
  id: string;
  name: string;
  hodName: string;
  hodRole?: string;
  hodAvatar?: string;
  memberCount: number;
  description?: string;
  color?: string;
  members: TeamMember[];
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
  roleData?: {
    role: string;
    category: string;
  };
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
}

// Navigation Types
type ViewLevel = 'departments' | 'department-members' | 'member-dashboard';
type DisplayMode = 'list' | 'tree';
type ListSubMode = 'grid' | 'table';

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

const formatRoleDisplay = (role: string | undefined): string => {
  if (!role) return 'Team Member';
  
  // Convert from SNAKE_CASE or UPPER_CASE to Title Case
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

// Error handler utility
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

// Local storage keys
const STORAGE_KEYS = {
  DISPLAY_MODE: 'teamTab_displayMode',
  LIST_SUB_MODE: 'teamTab_listSubMode',
  TREE_VIEW: 'teamTab_treeView',
  SELECTED_DEPARTMENT_ID: 'teamTab_selectedDepartmentId',
  SELECTED_MEMBER_ID: 'teamTab_selectedMemberId',
} as const;

// ==================== MAIN COMPONENT ====================

const TeamTab: React.FC<TeamTabProps> = ({ projectId }) => {
  // Load saved preferences from localStorage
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

  // View Mode State with persistence
  const [displayMode, setDisplayMode] = useState<DisplayMode>(loadSavedDisplayMode);
  const [listSubMode, setListSubMode] = useState<ListSubMode>(loadSavedListSubMode);
  
  // Navigation State (for tree view)
  const [currentView, setCurrentView] = useState<ViewLevel>(loadSavedTreeView);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ label: string; onClick: () => void }>>([]);

  // Team Data State
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingMembers, setLoadingMembers] = useState<boolean>(true);
  const [membersError, setMembersError] = useState<string | null>(null);
  
  // Join Requests State
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loadingRequests, setLoadingRequests] = useState<boolean>(true);
  const [requestsError, setRequestsError] = useState<string | null>(null);
  const [activeRequestTab, setActiveRequestTab] = useState<'requests' | 'invitations'>('requests');
  const [selectedRequest, setSelectedRequest] = useState<JoinRequest | null>(null);
  const [showRequestModal, setShowRequestModal] = useState<boolean>(false);
  const [isRespondingToRequest, setIsRespondingToRequest] = useState<boolean>(false);
  
  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState<boolean>(false);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Flag to indicate if we've attempted to restore saved state
  const [restoreAttempted, setRestoreAttempted] = useState<boolean>(false);

  // Save preferences to localStorage when they change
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
    if (selectedDepartment) {
      localStorage.setItem(STORAGE_KEYS.SELECTED_DEPARTMENT_ID, selectedDepartment.id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SELECTED_DEPARTMENT_ID);
    }
  }, [selectedDepartment]);

  useEffect(() => {
    if (selectedMember) {
      localStorage.setItem(STORAGE_KEYS.SELECTED_MEMBER_ID, selectedMember.id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SELECTED_MEMBER_ID);
    }
  }, [selectedMember]);

  // ==================== DATA FETCHING ====================

  // Fetch Team Members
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
        const res = await getallprojectmembers(projectId);
        const apiMembers = res as ApiMember[];
        
        if (!Array.isArray(apiMembers)) {
          throw new Error('Invalid response format');
        }
        
        const formatted: TeamMember[] = apiMembers.map((m: ApiMember, index: number) => {
          const roles: MemberRole[] = ['frontend', 'backend', 'fullstack', 'ux', 'qa', 'devops', 'senior', 'product', 'design', 'engineering'];
          const randomWorkload = Math.floor(Math.random() * 6) + 10;
          
          let workloadStatus: WorkloadStatus = 'manageable';
          if (randomWorkload >= 15) workloadStatus = 'at-limit';
          if (randomWorkload >= 16) workloadStatus = 'overloaded';
          if (randomWorkload <= 11) workloadStatus = 'available';
          
          const department = m.department || 
            (index % 3 === 0 ? 'Engineering' : 
             index % 3 === 1 ? 'Design' : 'Product');
          
          // Format the role display properly
          const rawRole = m.role || roles[index % roles.length];
          const roleDisplay = formatRoleDisplay(rawRole);
          
          return {
            id: m.id || `member-${Date.now()}-${index}`,
            name: m.name || `Team Member ${index + 1}`,
            email: m.email || `member${index + 1}@example.com`,
            role: roles[index % roles.length],
            roleDisplay: roleDisplay,
            workload: {
              current: randomWorkload,
              capacity: 15,
              percentage: Math.round((randomWorkload / 15) * 100),
              status: workloadStatus,
            },
            skills: ['React', 'TypeScript', 'Node.js', 'Python', 'Figma', 'UI/UX'].slice(0, Math.floor(Math.random() * 3) + 1),
            avatarColor: generateAvatarColor(m.name || `Member ${index}`),
            department: department,
            joinDate: m.joinedAt || new Date().toISOString(),
            lastActive: new Date(Date.now() - Math.random() * 3600000).toISOString(),
          };
        });
        
        setTeamMembers(formatted);
        
        // Group members into departments
        const deptMap = new Map<string, TeamMember[]>();
        formatted.forEach(member => {
          const dept = member.department;
          if (!deptMap.has(dept)) {
            deptMap.set(dept, []);
          }
          deptMap.get(dept)?.push(member);
        });
        
        // Create department objects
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

  // Restore saved state after data is loaded
  useEffect(() => {
    if (!loadingMembers && departments.length > 0 && !restoreAttempted) {
      const savedDeptId = localStorage.getItem(STORAGE_KEYS.SELECTED_DEPARTMENT_ID);
      const savedMemberId = localStorage.getItem(STORAGE_KEYS.SELECTED_MEMBER_ID);
      const savedView = localStorage.getItem(STORAGE_KEYS.TREE_VIEW) as ViewLevel | null;
      
      if (savedDeptId && displayMode === 'tree') {
        const dept = departments.find(d => d.id === savedDeptId);
        if (dept) {
          setSelectedDepartment(dept);
          
          if (savedMemberId && savedView === 'member-dashboard') {
            const member = dept.members.find(m => m.id === savedMemberId);
            if (member) {
              setSelectedMember(member);
              setCurrentView('member-dashboard');
              setBreadcrumbs([
                { label: 'All Departments', onClick: navigateToDepartments },
                { label: dept.name, onClick: () => navigateToDepartment(dept) },
                { label: member.name, onClick: () => {} },
              ]);
            } else {
              setCurrentView('department-members');
              setBreadcrumbs([
                { label: 'All Departments', onClick: navigateToDepartments },
                { label: dept.name, onClick: () => {} },
              ]);
            }
          } else if (savedView === 'department-members' || !savedView) {
            setCurrentView('department-members');
            setBreadcrumbs([
              { label: 'All Departments', onClick: navigateToDepartments },
              { label: dept.name, onClick: () => {} },
            ]);
          }
        } else {
          // Saved department not found, reset to departments view
          setCurrentView('departments');
          setSelectedDepartment(null);
          setSelectedMember(null);
          setBreadcrumbs([]);
        }
      } else {
        // No saved department or not in tree mode, ensure we're in correct view
        if (displayMode === 'tree') {
          setCurrentView('departments');
          setSelectedDepartment(null);
          setSelectedMember(null);
          setBreadcrumbs([]);
        }
      }
      
      setRestoreAttempted(true);
    }
  }, [loadingMembers, departments, displayMode]);

  // Fetch Received Join Requests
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
        
        // Format the role properly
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
      setRequestsError(null);
    } catch (error) {
      console.error('Error fetching join requests:', error);
      setRequestsError(handleApiError(error, 'Failed to load join requests'));
      setJoinRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  }, [projectId]);

  // Fetch Sent Invitations - FIXED: Now uses roleData.role instead of inv.role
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
        
        // 🔥 FIX: Use roleData.role if available, fallback to inv.role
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

  // ==================== NAVIGATION HANDLERS (for tree view) ====================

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

  const navigateToMemberDashboard = useCallback((member: TeamMember) => {
    if (!selectedDepartment) return;
    
    setSelectedMember(member);
    setCurrentView('member-dashboard');
    setBreadcrumbs([
      { label: 'All Departments', onClick: navigateToDepartments },
      { label: selectedDepartment.name, onClick: () => navigateToDepartment(selectedDepartment) },
      { label: member.name, onClick: () => {} },
    ]);
    
    // Just show the stats UI, no navigation away
    console.log('Showing stats for member:', member.id);
  }, [selectedDepartment, navigateToDepartments, navigateToDepartment]);

  // ==================== HANDLERS ====================

  const handleViewRequest = useCallback((request: JoinRequest): void => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  }, []);

  const handleAcceptRequest = useCallback(async (requestId: string): Promise<void> => {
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
      alert(handleApiError(error, 'Failed to accept request'));
    } finally {
      setIsRespondingToRequest(false);
    }
  }, []);

  const handleRejectRequest = useCallback(async (requestId: string): Promise<void> => {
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
      alert(handleApiError(error, 'Failed to reject request'));
    } finally {
      setIsRespondingToRequest(false);
    }
  }, []);

  const handleRefreshRequests = useCallback(async (): Promise<void> => {
    await fetchReceivedRequests();
    await fetchSentInvites();
  }, [fetchReceivedRequests, fetchSentInvites]);

  // Filter team members (for list view)
  const filteredMembers = useMemo((): TeamMember[] => {
    return teamMembers.filter(member => {
      const matchesSearch = searchQuery === '' || 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.roleDisplay.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesSearch;
    });
  }, [teamMembers, searchQuery]);

  // Filter department members (for tree view)
  const filteredDepartmentMembers = useMemo((): TeamMember[] => {
    if (!selectedDepartment) return [];
    
    return selectedDepartment.members.filter(member => {
      const matchesSearch = searchQuery === '' || 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.roleDisplay.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesSearch;
    });
  }, [selectedDepartment, searchQuery]);

  // ==================== RENDER COMPONENTS ====================

  // View Toggle
  const ViewToggle: React.FC = () => (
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

  // List View Sub-mode Toggle
  const ListSubModeToggle: React.FC = () => (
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

  // Breadcrumb Navigation (for tree view)
  const BreadcrumbNav: React.FC = () => {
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

  // ==================== LIST VIEW ====================

  const ListView: React.FC = () => {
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

    if (membersError) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="text-center max-w-md">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                 style={{ backgroundColor: `${colors.danger}20` }}>
              <X size={28} style={{ color: colors.danger }} />
            </div>
            <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>Failed to Load</h4>
            <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>{membersError}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 rounded-xl text-sm font-medium"
              style={{ background: colors.gradientPrimary, color: 'white' }}
            >
              Retry
            </button>
          </div>
        </div>
      );
    }
    
    return (
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" 
                    style={{ color: colors.textTertiary }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team members by name, email or role..."
              className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
              style={{
                backgroundColor: colors.background,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
              }}
            />
          </div>
          
          <div className="flex items-center gap-2 self-end">
            <span className="text-sm" style={{ color: colors.textTertiary }}>
              {filteredMembers.length} members
            </span>
            <ListSubModeToggle />
          </div>
        </div>
        
        {/* Team Directory */}
        {listSubMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMembers.map((member, index) => (
              <motion.button
                key={member.id}
                onClick={() => {
                  // Find the department for this member
                  const dept = departments.find(d => d.name === member.department);
                  if (dept) {
                    // Switch to tree view and show member stats
                    setDisplayMode('tree');
                    setSelectedDepartment(dept);
                    setSelectedMember(member);
                    setCurrentView('member-dashboard');
                    setBreadcrumbs([
                      { label: 'All Departments', onClick: navigateToDepartments },
                      { label: dept.name, onClick: () => navigateToDepartment(dept) },
                      { label: member.name, onClick: () => {} },
                    ]);
                  }
                }}
                className="w-full text-left rounded-xl p-5 transition-all hover:shadow-lg"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
                whileHover={{ y: -2 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-lg"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {getInitials(member.name)}
                    </div>
                    <div>
                      <p className="font-medium" style={{ color: colors.textPrimary }}>{member.name}</p>
                      <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>{member.roleDisplay}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mt-3">
                  <div className="flex items-center gap-2 text-xs">
                    <Mail size={12} style={{ color: colors.textTertiary }} />
                    <span className="truncate" style={{ color: colors.textSecondary }}>{member.email}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Building2 size={12} style={{ color: colors.textTertiary }} />
                    <span className="text-xs" style={{ color: colors.textSecondary }}>{member.department}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Target size={12} style={{ color: colors.textTertiary }} />
                    <div className="flex-1 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
                        <div 
                          className="h-full rounded-full" 
                          style={{ 
                            width: `${member.workload.percentage}%`,
                            backgroundColor: getWorkloadColor(member.workload.status)
                          }} 
                        />
                      </div>
                      <span className="text-xs" style={{ color: colors.textSecondary }}>
                        {member.workload.current}/{member.workload.capacity}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {member.skills.slice(0, 3).map((skill, i) => (
                      <span key={i} className="px-1.5 py-0.5 text-xs rounded" 
                            style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t flex items-center justify-between"
                     style={{ borderColor: colors.divider }}>
                  <span className="text-xs" style={{ color: colors.primary }}>
                    View Details
                  </span>
                  <ChevronRight size={14} style={{ color: colors.textTertiary }} />
                </div>
              </motion.button>
            ))}

            {filteredMembers.length === 0 && (
              <div className="col-span-full py-12 text-center">
                <Users size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
                <p style={{ color: colors.textSecondary }}>No members match your search</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-sm underline"
                  style={{ color: colors.primary }}
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        ) : (
          // Table View
          <div className="rounded-xl overflow-hidden border" style={{ borderColor: colors.border }}>
            <table className="w-full text-sm">
              <thead style={{ backgroundColor: colors.highlight }}>
                <tr>
                  <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Member</th>
                  <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Department</th>
                  <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Role</th>
                  <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Workload</th>
                  <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}>Skills</th>
                  <th className="px-4 py-3 text-left font-medium" style={{ color: colors.textSecondary }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => (
                  <motion.tr 
                    key={member.id} 
                    className="border-t cursor-pointer hover:bg-opacity-50 transition-colors"
                    style={{ borderColor: colors.divider }}
                    whileHover={{ backgroundColor: colors.highlight }}
                    onClick={() => {
                      // Find the department for this member
                      const dept = departments.find(d => d.name === member.department);
                      if (dept) {
                        // Switch to tree view and show member stats
                        setDisplayMode('tree');
                        setSelectedDepartment(dept);
                        setSelectedMember(member);
                        setCurrentView('member-dashboard');
                        setBreadcrumbs([
                          { label: 'All Departments', onClick: navigateToDepartments },
                          { label: dept.name, onClick: () => navigateToDepartment(dept) },
                          { label: member.name, onClick: () => {} },
                        ]);
                      }
                    }}
                  >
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
                    <td className="px-4 py-3" style={{ color: colors.textSecondary }}>{member.department}</td>
                    <td className="px-4 py-3" style={{ color: colors.textSecondary }}>{member.roleDisplay}</td>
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
                      <ChevronRight size={16} style={{ color: colors.textTertiary }} />
                    </td>
                  </motion.tr>
                ))}

                {filteredMembers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center">
                      <p style={{ color: colors.textTertiary }}>No members found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  // ==================== TREE VIEW ====================

  // Departments View (Top Level)
  const TreeDepartmentsView: React.FC = () => {
    if (loadingMembers) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 mb-4" 
                 style={{ borderColor: colors.primary }} />
            <p style={{ color: colors.textSecondary }}>Loading organization structure...</p>
          </div>
        </div>
      );
    }

    if (membersError) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="text-center max-w-md">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                 style={{ backgroundColor: `${colors.danger}20` }}>
              <X size={28} style={{ color: colors.danger }} />
            </div>
            <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>Failed to Load</h4>
            <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>{membersError}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 rounded-xl text-sm font-medium"
              style={{ background: colors.gradientPrimary, color: 'white' }}
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    if (departments.length === 0) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                 style={{ backgroundColor: `${colors.primary}10` }}>
              <Building2 size={28} style={{ color: colors.primary }} />
            </div>
            <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>No Departments Found</h4>
            <p className="text-sm mb-6" style={{ color: colors.textTertiary }}>
              Start by adding members to your project
            </p>
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-6 py-2 rounded-xl text-sm font-medium flex items-center gap-2 mx-auto"
              style={{ background: colors.gradientPrimary, color: 'white' }}
            >
              <UserPlus size={16} />
              Invite Member
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" 
                  style={{ color: colors.textTertiary }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search departments or members..."
            className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
            style={{
              backgroundColor: colors.background,
              color: colors.textPrimary,
              border: `1px solid ${colors.border}`,
            }}
          />
        </div>

        <div>
          <h2 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Organization Tree</h2>
          <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
            Click on any department to view its members
          </p>
        </div>

        {/* Tree Structure */}
        <div className="space-y-2">
          {departments.map((dept, index) => {
            // Filter members based on search
            const filteredDeptMembers = dept.members.filter(member => 
              searchQuery === '' ||
              member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
              member.roleDisplay.toLowerCase().includes(searchQuery.toLowerCase())
            );

            // Don't show department if no members match search and search is not empty
            if (searchQuery !== '' && filteredDeptMembers.length === 0) {
              return null;
            }

            return (
              <motion.div
                key={dept.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                {/* Tree Line */}
                {index < departments.length - 1 && (
                  <div 
                    className="absolute left-6 top-12 bottom-0 w-0.5"
                    style={{ backgroundColor: colors.border }}
                  />
                )}
                
                {/* Department Node */}
                <div className="relative flex items-start gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center z-10"
                    style={{ backgroundColor: `${dept.color || colors.primary}20` }}
                  >
                    <Building2 size={20} style={{ color: dept.color || colors.primary }} />
                  </div>
                  
                  <div className="flex-1">
                    <motion.button
                      onClick={() => navigateToDepartment(dept)}
                      className="w-full text-left rounded-xl overflow-hidden transition-all hover:shadow-lg"
                      style={{ 
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                      }}
                      whileHover={{ x: 4 }}
                    >
                      <div className="p-5">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>{dept.name}</h3>
                            <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                              {dept.memberCount} members
                            </p>
                          </div>
                          <ChevronRight size={20} style={{ color: colors.textTertiary }} />
                        </div>

                        {/* HOD Info */}
                        <div className="mt-4 flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
                            style={{ backgroundColor: dept.hodAvatar }}
                          >
                            {getInitials(dept.hodName)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>
                              {dept.hodName}
                            </p>
                            <p className="text-xs truncate" style={{ color: colors.textTertiary }}>
                              {dept.hodRole} • Head of Department
                            </p>
                          </div>
                        </div>

                        {/* Member Previews - Show filtered or all based on search */}
                        <div className="mt-4 space-y-2">
                          {filteredDeptMembers.slice(0, 3).map((member) => (
                            <div key={member.id} className="flex items-center gap-3 pl-2">
                              <div className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.textTertiary }} />
                              <div 
                                className="w-6 h-6 rounded-md flex items-center justify-center text-white text-[10px] font-medium"
                                style={{ backgroundColor: member.avatarColor }}
                              >
                                {getInitials(member.name)}
                              </div>
                              <span className="text-xs truncate" style={{ color: colors.textSecondary }}>
                                {member.name}
                              </span>
                              <span className="text-[10px] ml-auto" style={{ color: colors.textTertiary }}>
                                {member.roleDisplay}
                              </span>
                            </div>
                          ))}
                          {filteredDeptMembers.length > 3 && (
                            <div className="flex items-center gap-2 pl-2">
                              <div className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.textTertiary }} />
                              <span className="text-xs" style={{ color: colors.primary }}>
                                +{filteredDeptMembers.length - 3} more members
                              </span>
                            </div>
                          )}
                          {searchQuery !== '' && filteredDeptMembers.length === 0 && (
                            <div className="pl-2 text-xs" style={{ color: colors.textTertiary }}>
                              No matching members
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {searchQuery !== '' && departments.filter(dept => 
            dept.members.some(member => 
              member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
              member.roleDisplay.toLowerCase().includes(searchQuery.toLowerCase())
            )
          ).length === 0 && (
            <div className="py-12 text-center">
              <Users size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
              <p style={{ color: colors.textSecondary }}>No departments match your search</p>
              <button
                onClick={() => setSearchQuery('')}
                className="mt-2 text-sm underline"
                style={{ color: colors.primary }}
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Department Members View (Second Level)
  const TreeDepartmentMembersView: React.FC = () => {
    if (!selectedDepartment) return null;

    if (loadingMembers) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 mb-4" 
                 style={{ borderColor: colors.primary }} />
            <p style={{ color: colors.textSecondary }}>Loading department members...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Back Button (Mobile) */}
        <button
          onClick={navigateToDepartments}
          className="flex items-center gap-2 px-3 py-2 rounded-lg md:hidden"
          style={{ backgroundColor: colors.highlight }}
        >
          <ChevronLeft size={16} style={{ color: colors.textSecondary }} />
          <span style={{ color: colors.textSecondary }}>Back to Departments</span>
        </button>

        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" 
                  style={{ color: colors.textTertiary }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search members by name, email or role..."
            className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
            style={{
              backgroundColor: colors.background,
              color: colors.textPrimary,
              border: `1px solid ${colors.border}`,
            }}
          />
        </div>

        {/* Department Header */}
        <div>
          <h2 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>
            {selectedDepartment.name}
          </h2>
          <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
            {selectedDepartment.description || `View and manage department members`}
          </p>
        </div>

        {/* HOD Card */}
        <div 
          className="p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
        >
          <div className="flex items-center gap-4">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium text-lg"
              style={{ backgroundColor: selectedDepartment.hodAvatar }}
            >
              {getInitials(selectedDepartment.hodName)}
            </div>
            <div>
              <p className="text-xs" style={{ color: colors.textTertiary }}>Head of Department</p>
              <p className="font-medium" style={{ color: colors.textPrimary }}>{selectedDepartment.hodName}</p>
              <p className="text-sm" style={{ color: colors.textSecondary }}>{selectedDepartment.hodRole}</p>
            </div>
          </div>
          <button 
            className="px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 self-start md:self-center"
            style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}
          >
            <Mail size={14} />
            Contact HOD
          </button>
        </div>

        {/* Members Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm" style={{ color: colors.textTertiary }}>
            {filteredDepartmentMembers.length} members
          </p>
        </div>

        {/* Members Tree */}
        <div className="space-y-2">
          {filteredDepartmentMembers.map((member, index) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative"
            >
              {/* Tree Line */}
              {index < filteredDepartmentMembers.length - 1 && (
                <div 
                  className="absolute left-6 top-12 bottom-0 w-0.5"
                  style={{ backgroundColor: colors.border }}
                />
              )}
              
              {/* Member Node */}
              <div className="relative flex items-start gap-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center z-10"
                  style={{ backgroundColor: `${member.avatarColor}20` }}
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {getInitials(member.name)}
                  </div>
                </div>
                
                <div className="flex-1">
                  <motion.button
                    onClick={() => navigateToMemberDashboard(member)}
                    className="w-full text-left rounded-xl overflow-hidden transition-all hover:shadow-lg"
                    style={{ 
                      backgroundColor: colors.surface,
                      border: `1px solid ${colors.border}`,
                    }}
                    whileHover={{ x: 4 }}
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium" style={{ color: colors.textPrimary }}>{member.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>{member.roleDisplay}</p>
                        </div>
                        <ChevronRight size={16} style={{ color: colors.textTertiary }} />
                      </div>

                      <div className="mt-3 space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Mail size={10} style={{ color: colors.textTertiary }} />
                          <span style={{ color: colors.textSecondary }}>{member.email}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Target size={10} style={{ color: colors.textTertiary }} />
                          <div className="flex-1 flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
                              <div 
                                className="h-full rounded-full" 
                                style={{ 
                                  width: `${member.workload.percentage}%`,
                                  backgroundColor: getWorkloadColor(member.workload.status)
                                }} 
                              />
                            </div>
                            <span className="text-xs" style={{ color: colors.textSecondary }}>
                              {member.workload.current}/{member.workload.capacity}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1">
                        {member.skills.slice(0, 3).map((skill, i) => (
                          <span key={i} className="px-1.5 py-0.5 text-[10px] rounded" 
                                style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}

          {filteredDepartmentMembers.length === 0 && (
            <div className="py-12 text-center">
              <Users size={32} className="mx-auto mb-3" style={{ color: colors.textTertiary }} />
              <p style={{ color: colors.textSecondary }}>No members match your search</p>
              <button
                onClick={() => setSearchQuery('')}
                className="mt-2 text-sm underline"
                style={{ color: colors.primary }}
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Member Dashboard View (Third Level) - Stats UI
  const TreeMemberDashboardView: React.FC = () => {
    if (!selectedMember || !selectedDepartment) return null;

    return (
      <div className="space-y-6">
        {/* Back Button (Mobile) */}
        <button
          onClick={() => navigateToDepartment(selectedDepartment)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg md:hidden"
          style={{ backgroundColor: colors.highlight }}
        >
          <ChevronLeft size={16} style={{ color: colors.textSecondary }} />
          <span style={{ color: colors.textSecondary }}>Back to {selectedDepartment.name}</span>
        </button>

        {/* Member Header */}
        <div className="flex items-center gap-4">
          <div 
            className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl"
            style={{ backgroundColor: selectedMember.avatarColor }}
          >
            {getInitials(selectedMember.name)}
          </div>
          <div>
            <h2 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>
              {selectedMember.name}
            </h2>
            <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
              {selectedMember.roleDisplay} • {selectedDepartment.name}
            </p>
          </div>
        </div>

        {/* Member Stats Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            {/* Contact Card */}
            <div 
              className="rounded-xl p-5"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <h4 className="text-sm font-medium mb-3" style={{ color: colors.textTertiary }}>Contact</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Mail size={14} style={{ color: colors.textTertiary }} />
                  <span style={{ color: colors.textSecondary }}>{selectedMember.email}</span>
                </div>
                {selectedMember.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone size={14} style={{ color: colors.textTertiary }} />
                    <span style={{ color: colors.textSecondary }}>{selectedMember.phone}</span>
                  </div>
                )}
                {selectedMember.location && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin size={14} style={{ color: colors.textTertiary }} />
                    <span style={{ color: colors.textSecondary }}>{selectedMember.location}</span>
                  </div>
                )}
                {selectedMember.joinDate && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar size={14} style={{ color: colors.textTertiary }} />
                    <span style={{ color: colors.textSecondary }}>
                      Joined {new Date(selectedMember.joinDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Skills Card */}
            <div 
              className="rounded-xl p-5"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <h4 className="text-sm font-medium mb-3" style={{ color: colors.textTertiary }}>Skills</h4>
              <div className="flex flex-wrap gap-2">
                {selectedMember.skills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1.5 text-xs rounded-lg"
                        style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {/* Workload Card */}
            <div 
              className="rounded-xl p-5"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <h4 className="text-sm font-medium mb-4" style={{ color: colors.textTertiary }}>Current Workload</h4>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: colors.textSecondary }}>Tasks Assigned</span>
                    <span style={{ color: getWorkloadColor(selectedMember.workload.status) }}>
                      {selectedMember.workload.current}/{selectedMember.workload.capacity}
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.highlight }}>
                    <div 
                      className="h-full rounded-full" 
                      style={{ 
                        width: `${selectedMember.workload.percentage}%`,
                        backgroundColor: getWorkloadColor(selectedMember.workload.status)
                      }} 
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>Completed</p>
                    <p className="text-lg font-semibold mt-1" style={{ color: colors.success }}>24</p>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>In Progress</p>
                    <p className="text-lg font-semibold mt-1" style={{ color: colors.warning }}>8</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div 
              className="rounded-xl p-5"
              style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
            >
              <h4 className="text-sm font-medium mb-4" style={{ color: colors.textTertiary }}>Recent Activity</h4>
              <div className="space-y-3">
                {[1, 2, 3].map((_, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-2 h-2 mt-2 rounded-full" style={{ backgroundColor: colors.primary }} />
                    <div>
                      <p className="text-sm" style={{ color: colors.textSecondary }}>
                        Completed task: "Implement user authentication"
                      </p>
                      <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>2 hours ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-3">
              <button 
                className="flex-1 px-4 py-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}
              >
                <MessageCircle size={16} />
                Message
              </button>
              <button 
                className="flex-1 px-4 py-3 rounded-lg text-sm font-medium text-white"
                style={{ background: colors.gradientPrimary }}
              >
                Full Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Join Requests Section
  const JoinRequestsSection: React.FC = () => {
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
    
    const handleRefresh = useCallback(async (): Promise<void> => {
      setIsRefreshing(true);
      await handleRefreshRequests();
      setTimeout(() => setIsRefreshing(false), 1000);
    }, [handleRefreshRequests]);
    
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
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 mb-3"
                 style={{ borderColor: colors.primary }} />
            <p className="text-xs" style={{ color: colors.textSecondary }}>Loading requests...</p>
          </div>
        );
      }

      if (requestsError) {
        return (
          <div className="text-center py-6">
            <p className="text-xs" style={{ color: colors.danger }}>{requestsError}</p>
            <button
              onClick={handleRefresh}
              className="mt-2 text-xs underline"
              style={{ color: colors.primary }}
            >
              Try again
            </button>
          </div>
        );
      }
      
      if (joinRequests.length === 0) {
        return (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3"
                 style={{ backgroundColor: `${colors.primary}10` }}>
              <UserPlus size={20} style={{ color: colors.primary }} />
            </div>
            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>No Join Requests</p>
            <p className="text-xs mt-1" style={{ color: colors.textTertiary }}>
              You don't have any pending requests
            </p>
          </div>
        );
      }
      
      return (
        <div className="space-y-2">
          {joinRequests.slice(0, 3).map((request) => (
            <motion.button
              key={request.id}
              onClick={() => handleViewRequest(request)}
              whileHover={{ x: 2 }}
              className="w-full p-3 rounded-lg text-left transition-all"
              style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}
            >
              <div className="flex items-start gap-2">
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
                  style={{ backgroundColor: request.avatarColor }}
                >
                  {getInitials(request.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>
                        {request.name}
                      </p>
                      <p className="text-xs truncate" style={{ color: colors.textTertiary }}>{request.role}</p>
                    </div>
                    <span className={`px-1.5 py-0.5 text-[10px] rounded ${getRequestStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: colors.textTertiary }}>
                    {new Date(request.requestedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
          
          {joinRequests.length > 3 && (
            <button 
              className="w-full text-xs py-2 text-center rounded"
              style={{ color: colors.primary, backgroundColor: colors.highlight }}
            >
              View all {joinRequests.length} requests
            </button>
          )}
        </div>
      );
    };
    
    const renderInvitations = () => {
      if (invitations.length === 0) {
        return (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3"
                 style={{ backgroundColor: `${colors.primary}10` }}>
              <Send size={20} style={{ color: colors.primary }} />
            </div>
            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>No Pending Invitations</p>
            <p className="text-xs mt-1 mb-3" style={{ color: colors.textTertiary }}>
              Invite members to join your project
            </p>
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{ background: colors.gradientPrimary, color: 'white' }}
            >
              Send Invitation
            </button>
          </div>
        );
      }
      
      return (
        <div className="space-y-2">
          {invitations.slice(0, 3).map((invitation) => (
            <div key={invitation.id} className="p-3 rounded-lg"
                 style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}>
              <div className="flex items-start gap-2">
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-medium shrink-0"
                  style={{ backgroundColor: invitation.avatarColor }}
                >
                  {getInitials(invitation.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium truncate" style={{ color: colors.textPrimary }}>
                        {invitation.name}
                      </p>
                      <p className="text-xs truncate" style={{ color: colors.textTertiary }}>{invitation.role}</p>
                    </div>
                    <span className={`px-1.5 py-0.5 text-[10px] rounded ${getInvitationStatusColor(invitation.status)}`}>
                      {invitation.status}
                    </span>
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: colors.textTertiary }}>
                    Sent: {new Date(invitation.invitedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    };
    
    return (
      <div className="rounded-xl p-5" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>Requests & Invites</h3>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-1 rounded"
            style={{ color: colors.textTertiary }}
          >
            <Clock size={14} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>
        
        <div className="flex gap-1 mb-4 p-1 rounded-lg" style={{ backgroundColor: colors.highlight }}>
          {([
            { key: 'requests', label: 'Join Requests' },
            { key: 'invitations', label: 'Invitations' }
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveRequestTab(tab.key)}
              className="flex-1 px-2 py-1.5 rounded-md text-xs font-medium transition-all"
              style={{
                backgroundColor: activeRequestTab === tab.key ? colors.surface : 'transparent',
                color: activeRequestTab === tab.key ? colors.primary : colors.textSecondary,
              }}
            >
              {tab.label}
              {tab.key === 'requests' && joinRequests.length > 0 && (
                <span className="ml-1 px-1 rounded-full text-[10px]"
                      style={{ backgroundColor: colors.primary, color: 'white' }}>
                  {joinRequests.length}
                </span>
              )}
            </button>
          ))}
        </div>
        
        {activeRequestTab === 'requests' ? renderRequests() : renderInvitations()}
      </div>
    );
  };

  // ==================== MAIN RENDER ====================

  return (
    <div className="space-y-6">
      {/* Header with View Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: colors.textPrimary }}>Team</h1>
          <p className="text-sm mt-1" style={{ color: colors.textTertiary }}>
            {displayMode === 'list' 
              ? 'View and manage all team members' 
              : 'Explore your organization hierarchy'}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <ViewToggle />
          <button
            onClick={() => setShowInviteModal(true)}
            className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
            style={{ background: colors.gradientPrimary, color: 'white' }}
          >
            <UserPlus size={18} />
            <span className="hidden sm:inline">Invite Member</span>
          </button>
        </div>
      </div>

      {/* Breadcrumbs (for tree view) */}
      {displayMode === 'tree' && <BreadcrumbNav />}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main View */}
        <div className="lg:col-span-2 space-y-6">
          {displayMode === 'list' ? (
            <ListView />
          ) : (
            <>
              {currentView === 'departments' && <TreeDepartmentsView />}
              {currentView === 'department-members' && <TreeDepartmentMembersView />}
              {currentView === 'member-dashboard' && <TreeMemberDashboardView />}
            </>
          )}
        </div>
        
        {/* Right Column - Requests & Invitations */}
        <div className="space-y-6">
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

// ==================== INVITE MODAL - UPDATED WITH ROLE + CATEGORY ====================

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
  const [searchError, setSearchError] = useState<string | null>(null);
  
  // 🔥 NEW: Role and Category states
  const [selectedRole, setSelectedRole] = useState<string>('TEAM_MEMBER');
  const [selectedCategory, setSelectedCategory] = useState<string>('TEAM');
  const [inviteType, setInviteType] = useState<'username' | 'email'>('username');
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);

  // Role options based on backend expectations
  const roleOptions = [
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

  // Category options
  const categoryOptions = [
    { value: 'TEAM', label: 'Team Member' },
    { value: 'MANAGEMENT', label: 'Management' },
    { value: 'STAKEHOLDER', label: 'Stakeholder' },
    { value: 'EXTERNAL', label: 'External' },
    { value: 'CONTRACTOR', label: 'Contractor' },
  ];

  const searchUsers = useCallback(async (query: string): Promise<SearchUser[]> => {
    try {
      const users = await searchUsersApi(query);
      if (!Array.isArray(users)) {
        throw new Error('Invalid response format');
      }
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
      console.error('Search API failed:', error);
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
        if (users.length === 0) {
          setSearchError('No users found');
        }
      } catch (error) {
        console.error('Error searching users:', error);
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
    return () => {
      debouncedSearch.cancel();
    };
  }, [searchQuery, debouncedSearch]);

  const handleSelectUser = useCallback((user: SearchUser) => {
    setSelectedUser(user);
    setSearchQuery('');
    setSearchResults([]);
    setSearchError(null);
    setInviteType('username');
  }, []);

  const handleViewProfile = useCallback((user: SearchUser) => {
    setProfileUser(user);
    setShowProfileModal(true);
  }, []);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // 🔥 UPDATED: Send invite with role + category
  const handleSendInvite = useCallback(async () => {
    setInviteSending(true);
    setEmailError(null);
    
    try {
      let payload: any = {
        projectId: projectId,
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
        if (!validateEmail(emailInput.trim())) {
          setEmailError('Please enter a valid email address');
          setInviteSending(false);
          return;
        }
        payload.email = emailInput.trim();
      }

      // 🔥 Using the updated sendInvite function
      const response = await sendInvite(payload);
      
      if (response.status === 201 || response.status === 200) {
        const successMessage = inviteType === 'username' 
          ? `Invitation sent successfully to ${selectedUser?.fullName || selectedUser?.username}!`
          : `Invitation sent successfully to ${emailInput}!`;
        alert(successMessage);
        handleClose();
      }
    } catch (error: unknown) {
      console.error('Error sending invite:', error);
      
      const errorMessage = handleApiError(error, 'Unknown error occurred');
      
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { response?: { status?: number } };
        if (err.response?.status === 404) {
          if (inviteType === 'username') {
            alert(`User "${selectedUser?.username}" not found.`);
          } else {
            alert(`User with email "${emailInput}" not found.`);
          }
        } else if (err.response?.status === 400) {
          if (errorMessage.toLowerCase().includes('cannot invite yourself')) {
            alert('You cannot invite yourself to the project.');
          } else if (errorMessage.toLowerCase().includes('already')) {
            const identifier = inviteType === 'username' ? selectedUser?.username : emailInput;
            alert(`An invitation has already been sent to ${identifier}.`);
          } else {
            alert(`Invalid request: ${errorMessage}`);
          }
        } else {
          alert(`Failed to send invitation: ${errorMessage}`);
        }
      } else {
        alert(`Failed to send invitation: ${errorMessage}`);
      }
    } finally {
      setInviteSending(false);
    }
  }, [selectedUser, projectId, inviteMessage, inviteType, emailInput, selectedRole, selectedCategory]);

  const handleClose = useCallback(() => {
    setSearchQuery('');
    setSearchResults([]);
    setSelectedUser(null);
    setInviteMessage('');
    setInviteSending(false);
    setSearchError(null);
    setEmailInput('');
    setEmailError(null);
    setSelectedRole('TEAM_MEMBER');
    setSelectedCategory('TEAM');
    setInviteType('username');
    onClose();
  }, [onClose]);

  const resetAndSwitchToUsername = useCallback(() => {
    setInviteType('username');
    setEmailInput('');
    setEmailError(null);
    setSelectedUser(null);
    setSearchQuery('');
    setSearchResults([]);
  }, []);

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
                Send an invitation to join your project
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
            {/* 🔥 NEW: Invite Type Toggle */}
            <div className="mb-6">
              <label className="block text-xs font-medium mb-2" style={{ color: colors.textTertiary }}>
                Invite Method
              </label>
              <div className="flex gap-2 p-1 rounded-lg" style={{ backgroundColor: colors.highlight }}>
                <button
                  onClick={() => resetAndSwitchToUsername()}
                  className={`flex-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    inviteType === 'username'
                      ? 'bg-white shadow-sm'
                      : 'text-gray-600'
                  }`}
                  style={{
                    backgroundColor: inviteType === 'username' ? colors.surface : 'transparent',
                    color: inviteType === 'username' ? colors.primary : colors.textSecondary,
                  }}
                >
                  By Username
                </button>
                <button
                  onClick={() => {
                    setInviteType('email');
                    setSelectedUser(null);
                    setSearchQuery('');
                    setSearchResults([]);
                  }}
                  className={`flex-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    inviteType === 'email'
                      ? 'bg-white shadow-sm'
                      : 'text-gray-600'
                  }`}
                  style={{
                    backgroundColor: inviteType === 'email' ? colors.surface : 'transparent',
                    color: inviteType === 'email' ? colors.primary : colors.textSecondary,
                  }}
                >
                  By Email
                </button>
              </div>
            </div>

            {/* 🔥 NEW: Role Selection */}
            <div className="mb-4">
              <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                Role <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{
                  backgroundColor: colors.background,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`,
                }}
                disabled={inviteSending}
              >
                {roleOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 🔥 NEW: Category Selection */}
            <div className="mb-4">
              <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                style={{
                  backgroundColor: colors.background,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`,
                }}
                disabled={inviteSending}
              >
                {categoryOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* User Selection / Email Input */}
            {inviteType === 'username' ? (
              !selectedUser ? (
                <div className="space-y-4 mb-4">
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
                    <div className="text-center py-4">
                      <div className="inline-block animate-spin rounded-full h-5 w-5 border-t-2 border-b-2"
                           style={{ borderColor: colors.primary }} />
                      <p className="text-xs mt-2" style={{ color: colors.textTertiary }}>Searching users...</p>
                    </div>
                  )}

                  {searchError && !isSearching && (
                    <div className="text-center py-3">
                      <p className="text-xs" style={{ color: colors.danger }}>{searchError}</p>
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
                </div>
              ) : (
                <div className="space-y-4 mb-4">
                  <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
                    <div className="flex items-center gap-3 mb-3">
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-medium text-lg shrink-0"
                        style={{ backgroundColor: generateAvatarColor(selectedUser?.fullName || selectedUser?.username || '') }}
                      >
                        {getInitials(selectedUser?.fullName || selectedUser?.username || '')}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium" style={{ color: colors.textPrimary }}>
                          {selectedUser?.fullName || selectedUser?.username}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>@{selectedUser?.username}</p>
                      </div>
                      <button
                        onClick={() => setSelectedUser(null)}
                        className="p-1.5 rounded-md"
                        style={{ backgroundColor: colors.highlight }}
                      >
                        <X size={14} style={{ color: colors.textSecondary }} />
                      </button>
                    </div>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>{selectedUser?.email}</p>
                  </div>
                </div>
              )
            ) : (
              <div className="mb-4">
                <label className="block text-xs font-medium mb-1.5" style={{ color: colors.textTertiary }}>
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setEmailError(null);
                  }}
                  placeholder="user@example.com"
                  className={`w-full px-3 py-2 rounded-lg text-sm outline-none ${
                    emailError ? 'border-red-500' : ''
                  }`}
                  style={{
                    backgroundColor: colors.background,
                    color: colors.textPrimary,
                    border: `1px solid ${emailError ? colors.danger : colors.border}`,
                  }}
                  disabled={inviteSending}
                />
                {emailError && (
                  <p className="text-xs mt-1" style={{ color: colors.danger }}>{emailError}</p>
                )}
              </div>
            )}

            {/* Message Input */}
            <div className="mb-4">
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

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleClose}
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
                Cancel
              </button>
              <button
                onClick={handleSendInvite}
                disabled={inviteSending || (inviteType === 'username' && !selectedUser)}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-white transition-all flex items-center justify-center gap-2"
                style={{
                  background: colors.gradientPrimary,
                  opacity: (inviteSending || (inviteType === 'username' && !selectedUser)) ? 0.5 : 1,
                  cursor: (inviteSending || (inviteType === 'username' && !selectedUser)) ? 'not-allowed' : 'pointer',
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

// ==================== USER PROFILE MODAL ====================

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
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default TeamTab;