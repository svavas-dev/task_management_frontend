// @/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/teamViewTab.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutGrid, List, Mail, Phone, MapPin, Briefcase, 
  GraduationCap, Code, UserCheck, Send, User, Calendar,
  GitBranch, Star, Award, Eye, Users, 
  ChevronRight
} from 'lucide-react';
import { getReceivedProjectRequests, respondToProjectRequest, getSentProjectInvites, getallprojectmembers } from '@/services/pis.service';

// ==================== TYPES ====================
interface TeamMember {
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

interface JoinRequest {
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

interface Invitation {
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

// Define proper types for API responses
interface ApiMember {
  id: string;
  name?: string;
  role?: string;
  department?: string;
  email?: string;
  joinedAt?: string;
  status?: string;
  [key: string]: unknown;
}

interface ApiResponse {
  data?: {
    requests?: ApiJoinRequest[];
    data?: ApiJoinRequest[] | ApiMember[];
  };
}

interface TeamViewTabProps {
  projectId: string;
}

// ==================== ICON COMPONENTS ====================
const X = ({ className, size = 20 }: { className?: string; size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const Check = ({ className, size = 20 }: { className?: string; size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

// ==================== MAIN COMPONENT ====================
const TeamViewTab: React.FC<TeamViewTabProps> = ({ projectId }) => {
  // Team members state
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  
  // UI state
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  // Remove unused state - commenting out instead of deleting to preserve line numbers
  // const [isLoadingInvites, setIsLoadingInvites] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'requests' | 'invitations'>('requests');
  const [activeView, setActiveView] = useState<'grid' | 'list'>('grid');
  const [showRequestModal, setShowRequestModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<JoinRequest | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isLoadingRequests, setIsLoadingRequests] = useState<boolean>(true);
  const [isRespondingToRequest, setIsRespondingToRequest] = useState<boolean>(false);

  // Helper function to generate consistent avatar color based on name
  const generateAvatarColor = (name?: string): string => {
    if (!name) return '#8B4513';
    const colors = ['#8B4513', '#D2691E', '#228B22', '#B22222', '#DAA520', '#4682B4', '#8A2BE2'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  // Helper function to map API status to local status
  const mapRequestStatus = (apiStatus: string | undefined): JoinRequest['status'] => {
    if (!apiStatus) return 'pending';
    const statusString = String(apiStatus).toUpperCase();
    switch (statusString) {
      case 'PENDING': return 'pending';
      case 'ACCEPTED': 
      case 'APPROVED': return 'accepted';
      case 'REJECTED': 
      case 'DECLINED': return 'rejected';
      default: return 'pending';
    }
  };

  // Fetch project team members
  useEffect(() => {
    const fetchMembers = async () => {
      if (!projectId) return;
      
      try {
        const res = await getallprojectmembers(projectId);
        console.log("RAW RESPONSE:", res);
console.log("RES.DATA:", res.data);
console.log("RES.DATA.DATA:", res.data?.data);
      const apiMembers = res as ApiMember[];


        const formatted: TeamMember[] = apiMembers.map((m: ApiMember) => {
          const safeName = m.name || "Unknown User";
          const safeJoinDate = m.joinedAt
            ? m.joinedAt.split("T")[0]
            : new Date().toISOString().split("T")[0];
          return {
          id: m.id,

            name: safeName,
            role: m.role || "TEAM_MEMBER",
            department: m.department || "Unassigned",
            email: m.email || "N/A",
            phone: "",
            joinDate: safeJoinDate,
            skills: [],
            availability: 100,
            currentTasks: 0,
            completedTasks: 0,
            performance: 0,
            status: (m.status as TeamMember['status']) || "active",
            avatarColor: generateAvatarColor(safeName),
          };
        });
        setTeamMembers(formatted);
      } catch (err) {
        console.error("Failed to fetch team members", err);
      }
      
    };
    fetchMembers();
  }, [projectId]);

  // Fetch sent invitations
const fetchSentInvites = useCallback(async () => {
  if (!projectId) return;

  try {
    const res = await getSentProjectInvites();
    const invites = res.data?.requests || [];

    const filtered = invites.filter(
      (inv: any) => inv.projectId === projectId
    );

    const normalizeStatus = (status?: string): Invitation["status"] => {
      if (!status) return "pending";
      const s = status.toUpperCase();
      if (s === "PENDING") return "pending";
      if (s === "ACCEPTED") return "accepted";
      if (s === "REJECTED") return "declined";
      return "pending";
    };

    const formatted: Invitation[] = filtered.map((inv: any) => {
      const profile = inv.profile || {};

      const fullName =
        profile.Firstname && profile.lastname
          ? `${profile.Firstname} ${profile.lastname}`
          : profile.username || "Unknown User";

      return {
        id: inv.id,
        name: fullName,
        email: profile.email || "Not Available",
        role: inv.role || "Team Member",
        invitedAt: inv.createdAt
          ? inv.createdAt.split("T")[0]
          : "",
        status: normalizeStatus(inv.status),
        avatarColor: generateAvatarColor(fullName),
        invitedBy: "You",
        expiresAt: "", // remove invalid date
      };
    });

    setInvitations(formatted);
  } catch (err) {
    console.error("Failed to fetch sent invites", err);
    setInvitations([]);
  }
}, [projectId]);

  // Fetch received project requests
  const fetchReceivedRequests = useCallback(async () => {
    if (!projectId) {
      console.warn('No projectId available, skipping fetch');
      setIsLoadingRequests(false);
      return;
    }

    setIsLoadingRequests(true);
    try {
      const response: ApiResponse = await getReceivedProjectRequests();
      console.log('Received project requests API response:', response.data);
      
      let requestsData = response.data?.requests || response.data?.data || [];
      requestsData = (requestsData as ApiJoinRequest[]).filter((request: ApiJoinRequest) => 
        request.projectId === projectId || request.project_id === projectId
      );
      
      if (!Array.isArray(requestsData)) {
        console.warn('Expected array but got:', typeof requestsData, requestsData);
        requestsData = [];
      }
      
      const transformedRequests: JoinRequest[] = (requestsData as ApiJoinRequest[]).map((request: ApiJoinRequest) => {
        const profile = request.senderProfile || request.profile || {};
        const requestData = request;
        
        let skillsArray: string[] = [];
        if (Array.isArray(profile.skills)) {
          skillsArray = profile.skills;
        } else if (typeof profile.skills === 'string') {
          skillsArray = [profile.skills];
        } else if (Array.isArray(requestData.skills)) {
          skillsArray = requestData.skills;
        }
        
        return {
          id: requestData.id || requestData.requestId || `req-${Date.now()}-${Math.random()}`,
          name: profile.fullName || profile.username || requestData.senderName || requestData.senderId || 'Unknown User',
          email: profile.email || requestData.senderEmail || '',
          role: requestData.role || profile.role || 'Team Member',
          skills: skillsArray,
          requestedAt: requestData.createdAt ? 
            new Date(requestData.createdAt).toISOString().split('T')[0] : 
            new Date().toISOString().split('T')[0],
          status: mapRequestStatus(requestData.status),
          avatarColor: generateAvatarColor(profile.fullName || profile.username || requestData.senderId || ''),
          phone: profile.phone || profile.phoneNumber || '',
          location: profile.location || profile.city || profile.country || '',
          experience: profile.experience || profile.yearsOfExperience || '',
          education: profile.education || profile.qualification || '',
          bio: profile.bio || profile.about || profile.description || '',
          portfolio: profile.portfolio || profile.website || '',
          github: profile.github || profile.githubUrl || '',
          linkedin: profile.linkedin || profile.linkedinUrl || '',
          projectId: requestData.projectId || projectId,
          userId: requestData.senderId || profile.id,
          _raw: { requestData, profile }
        };
      });
      
      console.log('Transformed requests:', transformedRequests);
      setJoinRequests(transformedRequests);
      
    } catch (error: unknown) {
      console.error('Error fetching received project requests:', error);
      const err = error as { response?: { data?: unknown } };
      console.error('Error details:', err.response?.data);
      setJoinRequests([]);
    } finally {
      setIsLoadingRequests(false);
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

  const handleAcceptRequest = async (requestId: string) => {
    setIsRespondingToRequest(true);
    try {
      const payload = {
        requestId: requestId,
        action: "ACCEPTED" as const
      };
      
      const response = await respondToProjectRequest(payload);
      console.log('Accept request response:', response.data);
      
      setJoinRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: 'accepted' } : req
      ));
      
      const request = joinRequests.find(req => req.id === requestId);
      if (request && request.status === 'pending') {
        const newMember: TeamMember = {
          id: `tm${Date.now()}`,
          name: request.name,
          role: request.role,
          department: 'Unassigned',
          email: request.email,
          phone: request.phone || 'N/A',
          joinDate: new Date().toISOString().split('T')[0],
          skills: request.skills,
          availability: 100,
          currentTasks: 0,
          completedTasks: 0,
          performance: 4.0,
          status: 'active',
          avatarColor: request.avatarColor
        };
        
        setTeamMembers(prev => [...prev, newMember]);
      }
      
      alert('Join request accepted successfully!');
      
    } catch (error: unknown) {
      console.error('Error accepting request:', error);
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      const errorMessage = err.response?.data?.message || err.message || 'Failed to accept request';
      alert(`Error: ${errorMessage}`);
      
      setJoinRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: 'pending' } : req
      ));
    } finally {
      setIsRespondingToRequest(false);
      setShowRequestModal(false);
      setSelectedRequest(null);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    setIsRespondingToRequest(true);
    try {
      const payload = {
        requestId: requestId,
        action: "REJECTED" as const
      };
      
      const response = await respondToProjectRequest(payload);
      console.log('Reject request response:', response.data);
      
      setJoinRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: 'rejected' } : req
      ));
      
      alert('Join request rejected successfully!');
      
    } catch (error: unknown) {
      console.error('Error rejecting request:', error);
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      const errorMessage = err.response?.data?.message || err.message || 'Failed to reject request';
      alert(`Error: ${errorMessage}`);
      
      setJoinRequests(prev => prev.map(req => 
        req.id === requestId ? { ...req, status: 'pending' } : req
      ));
    } finally {
      setIsRespondingToRequest(false);
      setShowRequestModal(false);
      setSelectedRequest(null);
    }
  };

  const handleViewProfile = (member: TeamMember) => {
    setSelectedMember(member);
    setShowProfileModal(true);
  };

  const getStatusColor = (status: TeamMember['status']): string => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border border-green-200';
      case 'busy': return 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'on-leave': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'offline': return 'bg-gray-100 text-gray-800 border border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getRequestStatusColor = (status: JoinRequest['status']): string => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'accepted': return 'bg-green-100 text-green-800 border border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border border-red-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getInvitationStatusColor = (status: Invitation['status']): string => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'accepted': return 'bg-green-100 text-green-800 border border-green-200';
      case 'declined': return 'bg-red-100 text-red-800 border border-red-200';
      case 'expired': return 'bg-gray-100 text-gray-800 border border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  return (
    <motion.div
      key="team-tab"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Join Requests Section */}
      <JoinRequestsSection
        joinRequests={joinRequests}
        invitations={invitations}
        getRequestStatusColor={getRequestStatusColor}
        getInvitationStatusColor={getInvitationStatusColor}
        handleViewRequest={handleViewRequest}
        activeSubTab={activeSubTab}
        setActiveSubTab={setActiveSubTab}
        isLoading={isLoadingRequests}
        onRefresh={fetchReceivedRequests}
      />

      {/* Team Members Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-[#D2691E]/20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-[#2C1810]">
              Team Members ({teamMembers.length})
            </h3>
            <p className="text-sm text-[#8B4513]">
              Manage your project team members
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#8B4513]">View:</span>
              <div className="flex gap-1">
                {(['grid', 'list'] as const).map((view) => (
                  <motion.button
                    key={view}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveView(view)}
                    className={`p-2 rounded-lg transition-all ${
                      activeView === view
                        ? 'bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white shadow-md'
                        : 'bg-gray-100 text-[#2C1810] hover:bg-gray-200 border border-gray-300'
                    }`}
                    title={`${view === 'grid' ? 'Grid' : 'List'} View`}
                  >
                    {view === 'grid' ? <LayoutGrid size={20} /> : <List size={20} />}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {activeView === 'grid' ? (
          <TeamMembersGrid
            teamMembers={teamMembers}
            getStatusColor={getStatusColor}
            onViewProfile={handleViewProfile}
          />
        ) : (
          <TeamMembersList
            teamMembers={teamMembers}
            getStatusColor={getStatusColor}
            onViewProfile={handleViewProfile}
          />
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showRequestModal && selectedRequest && (
          <JoinRequestModal
            selectedRequest={selectedRequest}
            getRequestStatusColor={getRequestStatusColor}
            setShowRequestModal={setShowRequestModal}
            handleAcceptRequest={handleAcceptRequest}
            handleRejectRequest={handleRejectRequest}
            isResponding={isRespondingToRequest}
          />
        )}
        {showProfileModal && selectedMember && (
          <MemberProfileModal
            member={selectedMember}
            isOpen={showProfileModal}
            onClose={() => {
              setShowProfileModal(false);
              setSelectedMember(null);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ==================== SUB-COMPONENTS ====================

// Join Requests Section Component
const JoinRequestsSection: React.FC<{
  joinRequests: JoinRequest[];
  invitations: Invitation[];
  getRequestStatusColor: (status: JoinRequest['status']) => string;
  getInvitationStatusColor: (status: Invitation['status']) => string;
  handleViewRequest: (request: JoinRequest) => void;
  activeSubTab: 'requests' | 'invitations';
  setActiveSubTab: (tab: 'requests' | 'invitations') => void;
  isLoading?: boolean;
  onRefresh?: () => void;
}> = ({
  joinRequests,
  invitations,
  getRequestStatusColor,
  getInvitationStatusColor,
  handleViewRequest,
  activeSubTab,
  setActiveSubTab,
  isLoading = false,
  onRefresh,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 3000);
  };

  const renderRequests = () => {
    if (isLoading && joinRequests.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#8B4513] mb-4"></div>
          <p className="text-[#8B4513] font-medium">Loading join requests...</p>
        </div>
      );
    }

    if (joinRequests.length === 0) {
      return (
        <div className="text-center py-12 bg-white/50 rounded-xl border border-[#D2691E]/10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#8B4513]/10 mb-4">
            <UserCheck className="text-[#8B4513]" size={28} />
          </div>
          <h4 className="text-lg font-semibold text-[#2C1810] mb-2">No Join Requests</h4>
          <p className="text-[#8B4513] max-w-md mx-auto mb-6">
            You don't have any pending join requests at the moment.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-6 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-md transition-shadow font-medium flex items-center gap-2 mx-auto"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Checking...
              </>
            ) : (
              'Check for new requests'
            )}
          </motion.button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {joinRequests.map((request) => (
          <motion.button
            key={request.id}
            onClick={() => handleViewRequest(request)}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white/90 p-5 rounded-xl shadow-sm border border-[#8B4513]/10 text-left w-full hover:shadow-md transition-all backdrop-blur-sm"
            disabled={isLoading}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-medium shrink-0 shadow-md"
                  style={{ backgroundColor: request.avatarColor }}
                >
                  {request.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#2C1810] truncate text-lg">{request.name}</p>
                  <p className="text-sm text-[#8B4513] truncate max-w-[140px]">{request.role}</p>
                </div>
              </div>
              <span className={`px-3 py-1 text-xs rounded-lg ${getRequestStatusColor(request.status)} shrink-0 ml-2 border`}>
                {request.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">{request.email}</span>
              </div>
              <div className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
                Requested: {new Date(request.requestedAt).toLocaleDateString()}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {request.skills.slice(0, 2).map((skill, idx) => (
                <span key={idx} className="px-2 py-1 text-xs bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg truncate max-w-[100px] border border-[#8B4513]/20">
                  {skill}
                </span>
              ))}
              {request.skills.length > 2 && (
                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-lg border">
                  +{request.skills.length - 2}
                </span>
              )}
            </div>

            <div className="text-sm text-[#8B4513] font-medium flex items-center gap-1">
              Click to review
              <ChevronRight size={16} />
            </div>
          </motion.button>
        ))}
      </div>
    );
  };

  const renderInvitations = () => {
    if (invitations.length === 0) {
      return (
        <div className="text-center py-12 bg-white/50 rounded-xl border border-[#D2691E]/10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#8B4513]/10 mb-4">
            <Send className="text-[#8B4513]" size={28} />
          </div>
          <h4 className="text-lg font-semibold text-[#2C1810] mb-2">No Pending Invitations</h4>
          <p className="text-[#8B4513] max-w-md mx-auto mb-6">
            You haven't sent any invitations or all invitations have been responded to.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-6 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-md transition-shadow font-medium flex items-center gap-2 mx-auto"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Refreshing...
              </>
            ) : (
              'Refresh invitations'
            )}
          </motion.button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {invitations.map((invitation) => (
          <motion.div
            key={invitation.id}
            whileHover={{ y: -4, scale: 1.02 }}
            className="bg-white/90 p-5 rounded-xl shadow-sm border border-[#8B4513]/10 backdrop-blur-sm"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-medium shrink-0 shadow-md"
                  style={{ backgroundColor: invitation.avatarColor }}
                >
                  {invitation.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#2C1810] truncate text-lg">{invitation.name}</p>
                  <p className="text-sm text-[#8B4513] truncate max-w-[140px]">{invitation.role}</p>
                </div>
              </div>
              <span className={`px-3 py-1 text-xs rounded-lg ${getInvitationStatusColor(invitation.status)} shrink-0 ml-2 border`}>
                {invitation.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">{invitation.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <User size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">Invited by: {invitation.invitedBy}</span>
              </div>
              <div className="flex flex-col gap-1 text-xs">
                <div className="text-gray-600 bg-gray-50 px-2 py-1 rounded">
                  Sent: {new Date(invitation.invitedAt).toLocaleDateString()}
                </div>
                {invitation.status === 'pending' && (
                  <div className="text-amber-600 bg-amber-50 px-2 py-1 rounded flex items-center gap-1">
                 
                  </div>
                )}
              </div>
            </div>

            <div className="text-sm text-[#8B4513] font-medium flex items-center justify-between">
              <div className="flex items-center gap-1">
                Status: {invitation.status}
              </div>
              {invitation.status === 'pending' && (
                <button className="px-3 py-1 text-xs bg-red-50 text-red-600 rounded-lg border border-red-200 hover:bg-red-100 transition-colors">
                 
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6 border border-[#D2691E]/20"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] rounded-lg">
            <UserCheck className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#2C1810]">Join Requests & Invitations</h3>
            <p className="text-sm text-[#8B4513]">Manage join requests and sent invitations</p>
          </div>
        </div>

        <div className="flex bg-[#8B4513]/10 rounded-xl p-1">
          {([
            { key: 'requests', label: 'Join Requests', icon: <UserCheck size={16} /> },
            { key: 'invitations', label: 'Invitations', icon: <Send size={16} /> }
          ] as const).map((tab) => (
            <motion.button
              key={tab.key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveSubTab(tab.key)}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${
                activeSubTab === tab.key
                  ? 'bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white shadow-md'
                  : 'text-[#8B4513] hover:bg-[#8B4513]/10'
              }`}
            >
              {tab.icon}
              {tab.label}
            </motion.button>
          ))}
        </div>
      </div>

      {activeSubTab === 'requests' ? renderRequests() : renderInvitations()}
    </motion.div>
  );
};

// Team Member Card Component
const TeamMemberCard: React.FC<{
  member: TeamMember;
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}> = ({ member, getStatusColor, onViewProfile }) => {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:border-[#D2691E]/30 hover:shadow-xl transition-all cursor-pointer"
      onClick={() => onViewProfile(member)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
            style={{ backgroundColor: member.avatarColor }}
          >
            {member.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h3 className="font-bold text-[#2C1810] text-lg">{member.name}</h3>
            <p className="text-sm text-[#8B4513]">{member.role}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(member.status)} border`}>
          {member.status}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-[#8B4513]">
          <Mail size={16} />
          <span className="truncate">{member.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#8B4513]">
          <Calendar size={16} />
          <span>Joined {new Date(member.joinDate).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#8B4513]">
          <GitBranch size={16} />
          <span>{member.department}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="text-center p-3 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 rounded-xl border border-[#8B4513]/20">
          <p className="text-sm text-[#8B4513]">Tasks</p>
          <p className="text-xl font-bold text-[#2C1810]">{member.currentTasks}</p>
        </div>
        <div className="text-center p-3 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 rounded-xl border border-[#8B4513]/20">
          <p className="text-sm text-[#8B4513]">Performance</p>
          <div className="flex items-center justify-center">
            <Star size={16} className="text-[#DAA520] fill-current" />
            <span className="text-xl font-bold text-[#2C1810] ml-1">{member.performance}</span>
          </div>
        </div>
      </div>

      <div className="text-center">
        <button className="text-sm text-[#8B4513] font-medium hover:text-[#D2691E] transition-colors flex items-center gap-1 justify-center">
          <Eye size={16} />
          View Profile
        </button>
      </div>
    </motion.div>
  );
};

// Team Members Grid Component
const TeamMembersGrid: React.FC<{
  teamMembers: TeamMember[];
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}> = ({ teamMembers, getStatusColor, onViewProfile }) => {
  if (teamMembers.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-300">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#8B4513]/10 mb-6">
          <Users className="text-[#8B4513]" size={32} />
        </div>
        <h4 className="text-xl font-semibold text-[#2C1810] mb-3">No Team Members</h4>
        <p className="text-[#8B4513] max-w-md mx-auto">
          Invite team members to join your project or accept join requests to build your team.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {teamMembers.map((member) => (
        <TeamMemberCard
          key={member.id}
          member={member}
          getStatusColor={getStatusColor}
          onViewProfile={onViewProfile}
        />
      ))}
    </div>
  );
};

// Team Members List Component
const TeamMembersList: React.FC<{
  teamMembers: TeamMember[];
  getStatusColor: (status: TeamMember['status']) => string;
  onViewProfile: (member: TeamMember) => void;
}> = ({ teamMembers, getStatusColor, onViewProfile }) => {
  if (teamMembers.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-300">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#8B4513]/10 mb-6">
          <List className="text-[#8B4513]" size={32} />
        </div>
        <h4 className="text-xl font-semibold text-[#2C1810] mb-3">No Team Members</h4>
        <p className="text-[#8B4513] max-w-md mx-auto">
          Invite team members to join your project or accept join requests to build your team.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10">
          <tr>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Team Member</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Department</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Tasks</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Performance</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Status</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {teamMembers.map((member) => (
            <motion.tr
              key={member.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="border-t border-gray-100 hover:bg-gray-50"
            >
              <td className="py-4 px-6">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-medium shadow-sm"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-[#2C1810]">{member.name}</p>
                    <p className="text-sm text-[#8B4513]">{member.role}</p>
                  </div>
                </div>
              </td>
              <td className="py-4 px-6">
                <span className="px-3 py-1 rounded-lg text-sm font-medium bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] border border-[#8B4513]/20">
                  {member.department}
                </span>
              </td>
              <td className="py-4 px-6">
                <div>
                  <p className="font-medium text-[#2C1810]">{member.currentTasks} active</p>
                  <p className="text-sm text-[#8B4513]">{member.completedTasks} completed</p>
                </div>
              </td>
              <td className="py-4 px-6">
                <div className="flex items-center">
                  <Star size={16} className="text-[#DAA520] fill-current" />
                  <span className="ml-2 font-medium text-[#2C1810]">{member.performance}</span>
                  <span className="text-sm text-[#8B4513] ml-2">/5.0</span>
                </div>
              </td>
              <td className="py-4 px-6">
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(member.status)} border`}>
                  {member.status}
                </span>
              </td>
              <td className="py-4 px-6">
                <button
                  onClick={() => onViewProfile(member)}
                  className="px-3 py-1 text-sm bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:shadow-md transition-shadow"
                >
                  View
                </button>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Join Request Modal Component
const JoinRequestModal: React.FC<{
  selectedRequest: JoinRequest;
  getRequestStatusColor: (status: JoinRequest['status']) => string;
  setShowRequestModal: (show: boolean) => void;
  handleAcceptRequest: (requestId: string) => void;
  handleRejectRequest: (requestId: string) => void;
  isResponding?: boolean;
}> = ({
  selectedRequest,
  getRequestStatusColor,
  setShowRequestModal,
  handleAcceptRequest,
  handleRejectRequest,
  isResponding = false,
}) => {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={() => setShowRequestModal(false)}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-[#D2691E]/20">
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-[#2C1810]">Join Request Details</h3>
                <p className="text-sm text-[#8B4513]">Review applicant profile before making a decision</p>
              </div>
              <button
                onClick={() => setShowRequestModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={isResponding}
              >
                <X className="w-5 h-5 text-[#8B4513]" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Basic Info */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
                    style={{ backgroundColor: selectedRequest.avatarColor }}
                  >
                    {selectedRequest.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[#2C1810]">{selectedRequest.name}</h4>
                    <p className="text-lg text-[#8B4513]">{selectedRequest.role}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getRequestStatusColor(selectedRequest.status)} border`}>
                        {selectedRequest.status}
                      </span>
                      <span className="text-sm text-gray-600">
                        Requested: {new Date(selectedRequest.requestedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">{selectedRequest.email}</span>
                    </div>
                    {selectedRequest.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">{selectedRequest.phone}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    {selectedRequest.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">{selectedRequest.location}</span>
                      </div>
                    )}
                    {selectedRequest.experience && (
                      <div className="flex items-center gap-2">
                        <Briefcase size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">{selectedRequest.experience}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bio */}
              {selectedRequest.bio && (
                <div>
                  <h4 className="text-sm font-medium text-[#8B4513] mb-3">About</h4>
                  <p className="text-[#2C1810] bg-gray-50 p-4 rounded-xl border border-gray-200">
                    {selectedRequest.bio}
                  </p>
                </div>
              )}

              {/* Skills */}
              <div>
                <h4 className="text-sm font-medium text-[#8B4513] mb-3">Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedRequest.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-2 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg font-medium border border-[#8B4513]/20">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Education & Links */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedRequest.education && (
                  <div>
                    <h4 className="text-sm font-medium text-[#8B4513] mb-3 flex items-center gap-2">
                      <GraduationCap size={16} />
                      Education
                    </h4>
                    <p className="text-[#2C1810] bg-gray-50 p-4 rounded-xl border border-gray-200">
                      {selectedRequest.education}
                    </p>
                  </div>
                )}

                {(selectedRequest.portfolio || selectedRequest.github || selectedRequest.linkedin) && (
                  <div>
                    <h4 className="text-sm font-medium text-[#8B4513] mb-3 flex items-center gap-2">
                      <Code size={16} />
                      Links
                    </h4>
                    <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
                      {selectedRequest.portfolio && (
                        <div>
                          <span className="text-sm text-[#8B4513]">Portfolio:</span>
                          <p className="text-[#2C1810] font-medium">{selectedRequest.portfolio}</p>
                        </div>
                      )}
                      {selectedRequest.github && (
                        <div>
                          <span className="text-sm text-[#8B4513]">GitHub:</span>
                          <p className="text-[#2C1810] font-medium">{selectedRequest.github}</p>
                        </div>
                      )}
                      {selectedRequest.linkedin && (
                        <div>
                          <span className="text-sm text-[#8B4513]">LinkedIn:</span>
                          <p className="text-[#2C1810] font-medium">{selectedRequest.linkedin}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {selectedRequest.status === 'pending' && (
                <div className="flex gap-4 pt-6">
                  <button
                    onClick={() => handleRejectRequest(selectedRequest.id)}
                    disabled={isResponding}
                    className={`flex-1 px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      isResponding 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200' 
                        : 'bg-gray-100 text-[#2C1810] hover:bg-gray-200 border border-gray-300'
                    }`}
                  >
                    <X size={20} />
                    {isResponding ? 'Processing...' : 'Reject Request'}
                  </button>
                  <button
                    onClick={() => handleAcceptRequest(selectedRequest.id)}
                    disabled={isResponding}
                    className={`flex-1 px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      isResponding 
                        ? 'bg-gradient-to-r from-gray-400 to-gray-500 text-white cursor-not-allowed border border-gray-400' 
                        : 'bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white hover:shadow-lg border border-[#228B22]/30'
                    }`}
                  >
                    <Check size={20} />
                    {isResponding ? 'Processing...' : 'Accept to Team'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

// Member Profile Modal Component
const MemberProfileModal: React.FC<{
  member: TeamMember;
  isOpen: boolean;
  onClose: () => void;
}> = ({ member, isOpen, onClose }) => {
  if (!isOpen) return null;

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
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-[#D2691E]/20">
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-[#2C1810]">Member Profile</h3>
                <p className="text-sm text-[#8B4513]">View detailed information about {member.name}</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-[#8B4513]" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Basic Info */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div 
                    className="w-20 h-20 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-md"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-[#2C1810]">{member.name}</h4>
                    <p className="text-lg text-[#8B4513]">{member.role}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        member.status === 'active' ? 'bg-green-100 text-green-800 border border-green-200' :
                        member.status === 'busy' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        'bg-gray-100 text-gray-800 border border-gray-200'
                      }`}>
                        {member.status}
                      </span>
                      <span className="text-sm text-gray-600">
                        Joined: {new Date(member.joinDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">{member.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">{member.phone}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <GitBranch size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">{member.department}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">Since {new Date(member.joinDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Current Tasks</p>
                  <p className="text-2xl font-bold text-[#2C1810]">{member.currentTasks}</p>
                </div>
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Performance</p>
                  <div className="flex items-center">
                    <Star size={20} className="text-[#DAA520] fill-current" />
                    <span className="text-2xl font-bold text-[#2C1810] ml-2">{member.performance}</span>
                    <span className="text-sm text-[#8B4513] ml-2">/5.0</span>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Completed Tasks</p>
                  <p className="text-2xl font-bold text-[#2C1810]">{member.completedTasks}</p>
                </div>
              </div>

              {/* Skills */}
              <div>
                <h4 className="text-lg font-semibold text-[#2C1810] mb-3 flex items-center gap-2">
                  <Award size={20} className="text-[#8B4513]" />
                  Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {member.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-2 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg font-medium border border-[#8B4513]/20">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default TeamViewTab;