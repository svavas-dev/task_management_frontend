// @/pages/ProjectLeader/Dashboard/TeamTab/index.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import { 
  getReceivedProjectRequests, 
  respondToProjectRequest, 
  getSentProjectInvites,
  getallprojectmembers 
} from '@/services/pis.service';

// Import components
import { ViewToggle } from './components/ViewToggle';
import { BreadcrumbNav } from './components/BreadcrumbNav';
import { InviteModal } from './components/InviteModal';

// Import types
// Import types
import type { 
  TeamMember, Department, JoinRequest, Invitation, 
  ApiMember, ApiJoinRequest, ApiInvitation,
  MemberRole, WorkloadStatus, ViewLevel, DisplayMode, ListSubMode,
  TeamTabProps, JoinRequestStatus, InvitationStatus
} from './types';

// Import utilities
import { colors } from './constants/colors';
import { 
  generateAvatarColor, formatRoleDisplay, 
  handleApiError, STORAGE_KEYS 
} from './utils/helpers';

// Import other sub-components
import { ListView } from './components/ListView';
import { TreeDepartmentsView } from './components/TreeDepartmentsView';
import { TreeDepartmentMembersView } from './components/TreeDepartmentMembersView';
import { TreeMemberDashboardView } from './components/TreeMemberDashboardView';
import { JoinRequestsSection } from './components/JoinRequestsSection';
import { JoinRequestModal } from './components/JoinRequestModal';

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
 

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISPLAY_MODE, displayMode);
  }, [displayMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LIST_SUB_MODE, listSubMode);
  }, [listSubMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TREE_VIEW, currentView);
  }, [currentView]);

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
            // Add required fields
            availability: 85,
            currentTasks: randomWorkload,
            completedTasks: 24,
            performance: 92,
            status: 'active' as const,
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

  // Navigation Handlers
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
  }, [selectedDepartment, navigateToDepartments, navigateToDepartment]);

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

  // Fetch Sent Invitations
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

  // Filter team members - FIXED: added optional chaining for roleDisplay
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
      {/* Header */}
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

      {/* Breadcrumbs */}
      {displayMode === 'tree' && <BreadcrumbNav breadcrumbs={breadcrumbs} />}

      {/* Main Content */}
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
                  navigateToMemberDashboard={navigateToMemberDashboard}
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

      {/* Modals */}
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
    </div>
  );
};

export default TeamTab;