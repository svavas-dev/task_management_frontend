// @/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/index.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, List } from 'lucide-react';
import { getReceivedProjectRequests, respondToProjectRequest, getSentProjectInvites } from '@/services/pis.service';
import JoinRequestsSection from '@/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/joinRequestsSection';
import TeamMembersGrid from '@/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/teamMembersGrid';
import TeamMembersList from '@/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/teamMembersList';
import JoinRequestModal from '@/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/joinRequestModal';
import MemberProfileModal from '@/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/memberProfileModal';
import { TeamMember, JoinRequest, Invitation, ApiJoinRequest, ApiResponse, TeamViewTabProps } from '@/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/types';
import { getProjectTeamMembers } from "@/services/pis.service";

const TeamViewTab: React.FC<TeamViewTabProps> = ({ projectId }) => {
  // Team members state
 const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
useEffect(() => {
  const fetchMembers = async () => {
    if (!projectId) return;

    try {
      const res = await getProjectTeamMembers(projectId);
      const apiMembers = res.data.data;

    const formatted: TeamMember[] = apiMembers.map((m: any) => {
  const safeName = m.name || "Unknown User";
  const safeJoinDate = m.joinedAt
    ? m.joinedAt.split("T")[0]
    : new Date().toISOString().split("T")[0];

  return {
    id: m.userId,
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
    status: m.status || "active",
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


  // UI state
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
 const [invitations, setInvitations] = useState<Invitation[]>([]);
const [, setIsLoadingInvites] = useState(false);
const fetchSentInvites = useCallback(async () => {
  if (!projectId) return;

  setIsLoadingInvites(true);
  try {
    const res = await getSentProjectInvites();
  const invites = res.data?.requests || [];


    const filtered = invites.filter((inv: any) => inv.projectId === projectId);
const normalizeStatus = (status?: string) => {
  if (!status) return "pending";
  const s = status.toUpperCase();
  if (s === "PENDING") return "pending";
  if (s === "ACCEPTED") return "accepted";
  if (s === "REJECTED") return "declined";
  return "pending";
};

    const formatted: Invitation[] = filtered.map((inv: any) => ({
      id: inv.id,
      name: inv.receiverName || inv.username || "Unknown User",
      email: inv.receiverEmail || "N/A",
      role: inv.role || "Team Member",
      invitedAt: inv.createdAt?.split("T")[0] || "",
   status: normalizeStatus(inv.status),

      avatarColor: generateAvatarColor(inv.receiverName),
      invitedBy: inv.invitedByName || "You",
      expiresAt: inv.expiresAt?.split("T")[0] || "",
    }));

    setInvitations(formatted);
  } catch (err) {
    console.error("Failed to fetch sent invites", err);
    setInvitations([]);
  } finally {
    setIsLoadingInvites(false);
  }
}, [projectId]);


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

  // Fetch received project requests on component mount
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
      
      requestsData = requestsData.filter((request: ApiJoinRequest) => 
        request.projectId === projectId || request.project_id === projectId
      );
      
      if (!Array.isArray(requestsData)) {
        console.warn('Expected array but got:', typeof requestsData, requestsData);
        requestsData = [];
      }
      
      const transformedRequests: JoinRequest[] = requestsData.map((request: ApiJoinRequest) => {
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
  fetchSentInvites();   // 🔥 ADD THIS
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

export default TeamViewTab;